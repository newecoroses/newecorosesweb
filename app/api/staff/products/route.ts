import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getStaffSession } from '@/lib/staff-session';
import { logStaffActivity } from '@/lib/staff-activity';
import { getProductPriceOverrides, setProductPriceOverride } from '@/lib/product-pricing';
import { getAllProductMetadata, setProductMetadata } from '@/lib/product-metadata';
import { computeOriginalPrice } from '@/lib/pricing-utils';
import { PRODUCTS, COLLECTIONS } from '@/lib/products';
import { ADDON_ITEMS, ADDON_CATEGORIES, addonHasImage } from '@/lib/addons';
import { applyAddonOverrides, getAddonOverrides } from '@/lib/addon-overrides';

export const dynamic = 'force-dynamic';

const AVAILABLE_TAGS = [
    'Standard',
    'New Arrival',
    'Best Seller',
    'Trending',
    'Sale',
    'Limited Edition',
];

const isUUID = (val?: string | null) =>
    typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

export async function GET() {
    try {
        const session = await getStaffSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 1 & 2 & 4: Run independent Supabase queries in parallel
        const [dbProdsResult, priceOverrides, extraMetaMap, dbColsResult, addonOverrides] = await Promise.all([
            (supabaseAdmin as any)
                .from('products')
                .select('*')
                .order('sort_order', { ascending: true })
                .then((res: any) => res?.data || [])
                .catch((e: any) => {
                    console.error('Error fetching DB products:', e);
                    return [];
                }),
            getProductPriceOverrides(),
            getAllProductMetadata(),
            (supabaseAdmin as any)
                .from('collections')
                .select('*')
                .order('sort_order', { ascending: true })
                .then((res: any) => res?.data || [])
                .catch(() => []),
            getAddonOverrides(),
        ]);

        const dbProds: any[] = (dbProdsResult || []).filter(
            (p: any) => p.collection_slug !== 'admin-testing' && p.slug !== 'demo-testing-product-1rs'
        );

        // 3. Merge with static products if not in DB
        const dbSlugs = new Set(dbProds.map(p => String(p.slug || '').toLowerCase().trim()));
        const extraStatic = PRODUCTS.filter(p => !dbSlugs.has(p.slug.toLowerCase().trim())).map((p, idx) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description || '',
            collection_name: p.collection || 'General',
            collection_slug: p.collectionSlug || 'general',
            relationships: p.relationships || [],
            celebrations: p.celebrations || [],
            tag: p.tag || 'Standard',
            image_url: p.image_url || '',
            images: p.images || [p.image_url],
            image_scale: p.imageScale ?? 1,
            stock: p.stock ?? 10,
            is_visible: true,
            is_featured: p.tag === 'Best Seller' || p.tag === 'New Arrival',
            sort_order: 1000 + idx,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            item_count: p.itemCount ?? 1,
        }));

        const allProducts = [...dbProds, ...extraStatic].map(p => {
            const override = priceOverrides[p.id] || priceOverrides[p.slug];
            const extraMeta = extraMetaMap[p.id] || extraMetaMap[p.slug] || {};
            return {
                ...p,
                price: override?.price !== undefined ? override.price : (p.price ?? null),
                original_price: override?.original_price !== undefined ? override.original_price : (p.original_price ?? null),
                pre_order: extraMeta.pre_order ?? p.pre_order ?? false,
                same_day_delivery: extraMeta.same_day_delivery ?? p.same_day_delivery ?? true,
                prep_hours: extraMeta.prep_hours ?? p.prep_hours ?? 3,
                same_day_cutoff: extraMeta.same_day_cutoff ?? p.same_day_cutoff ?? '16:00',
                delivery_lead_days: extraMeta.delivery_lead_days ?? p.delivery_lead_days ?? 1,
                preorder_days: extraMeta.preorder_days ?? p.preorder_days ?? 2,
                delivery_note: extraMeta.delivery_note ?? p.delivery_note ?? '',
                variants: extraMeta.variants ?? p.variants ?? [],
            };
        });

        let collections: any[] = dbColsResult || [];
        if (collections.length === 0) {
            collections = COLLECTIONS.map((c, i) => ({
                id: `col-${i}`,
                name: c.name,
                slug: c.slug,
                sort_order: i,
            }));
        }

        const addons = applyAddonOverrides(ADDON_ITEMS.filter(addonHasImage), addonOverrides);

        return NextResponse.json({
            products: allProducts,
            collections,
            tags: AVAILABLE_TAGS,
            addons,
            addonCategories: ADDON_CATEGORIES,
        });
    } catch (err: any) {
        console.error('Products GET error:', err);
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await getStaffSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            productId,
            slug,
            name,
            description,
            price,
            original_price,
            stock,
            is_visible,
            is_featured,
            sort_order,
            tag,
            collection_name,
            collection_slug,
            item_count,
            pre_order,
            same_day_delivery,
            prep_hours,
            same_day_cutoff,
            delivery_lead_days,
            preorder_days,
            delivery_note,
            variants,
            relationships,
            celebrations,
        } = body;

        if (!productId && !slug) {
            return NextResponse.json({ error: 'Product ID or Slug is required' }, { status: 400 });
        }

        const changesList: string[] = [];
        const isDirector = session.role === 'director';

        // ── 1. Safely query existing DB product first so unchanged fields never trigger permission errors ──
        let existing: any = null;

        if (isUUID(productId)) {
            const { data } = await (supabaseAdmin as any)
                .from('products')
                .select('*')
                .eq('id', productId)
                .maybeSingle();
            existing = data;
        }

        if (!existing && slug) {
            const { data } = await (supabaseAdmin as any)
                .from('products')
                .select('*')
                .eq('slug', slug)
                .maybeSingle();
            existing = data;
        }

        if (!existing && productId && !isUUID(productId)) {
            const { data } = await (supabaseAdmin as any)
                .from('products')
                .select('*')
                .eq('slug', productId)
                .maybeSingle();
            existing = data;
        }

        // Filter out fields that match the existing DB row so non-director staff only get checked on actual changes
        const effectiveName = name !== undefined && (!existing || name !== existing.name) ? name : undefined;
        const effectiveDescription = description !== undefined && (!existing || description !== (existing.description ?? '')) ? description : undefined;
        const effectiveStock = stock !== undefined && (!existing || Number(stock) !== Number(existing.stock ?? 0)) ? stock : undefined;
        const effectiveVisible = is_visible !== undefined && (!existing || Boolean(is_visible) !== Boolean(existing.is_visible)) ? is_visible : undefined;
        const effectiveFeatured = is_featured !== undefined && (!existing || Boolean(is_featured) !== Boolean(existing.is_featured)) ? is_featured : undefined;
        const effectiveSort = sort_order !== undefined && (!existing || Number(sort_order) !== Number(existing.sort_order ?? 0)) ? sort_order : undefined;
        const effectiveTag = tag !== undefined && (!existing || tag !== (existing.tag ?? 'Standard')) ? tag : undefined;
        const effectiveColName = collection_name !== undefined && (!existing || collection_name !== existing.collection_name) ? collection_name : undefined;
        const effectiveColSlug = collection_slug !== undefined && (!existing || collection_slug !== existing.collection_slug) ? collection_slug : undefined;

        // ── 2. Validate permissions for changed fields ──
        if (effectiveName !== undefined || effectiveDescription !== undefined) {
            if (!isDirector && !session.permissions?.canEditDetails) {
                return NextResponse.json({ error: 'Permission denied: Cannot edit product details' }, { status: 403 });
            }
            if (effectiveName !== undefined) changesList.push('Name updated');
            if (effectiveDescription !== undefined) changesList.push('Description updated');
        }

        if (effectiveVisible !== undefined) {
            if (!isDirector && !session.permissions?.canEditVisibility) {
                return NextResponse.json({ error: 'Permission denied: Cannot toggle visibility' }, { status: 403 });
            }
            changesList.push(`Visibility set to ${effectiveVisible ? 'Visible' : 'Hidden'}`);
        }

        if (effectiveStock !== undefined) {
            if (!isDirector && !session.permissions?.canEditStock) {
                return NextResponse.json({ error: 'Permission denied: Cannot edit stock' }, { status: 403 });
            }
            changesList.push(`Stock set to ${effectiveStock}`);
        }

        if (effectiveColName !== undefined || effectiveColSlug !== undefined) {
            if (!isDirector && !session.permissions?.canManageCategories) {
                return NextResponse.json({ error: 'Permission denied: Cannot manage categories' }, { status: 403 });
            }
            changesList.push(`Category updated to ${effectiveColName || effectiveColSlug}`);
        }

        if (effectiveFeatured !== undefined || effectiveSort !== undefined || effectiveTag !== undefined) {
            if (!isDirector && !session.permissions?.canManageHomepage) {
                return NextResponse.json({ error: 'Permission denied: Cannot manage homepage/tags' }, { status: 403 });
            }
            if (effectiveFeatured !== undefined) changesList.push(`Featured set to ${effectiveFeatured}`);
            if (effectiveTag !== undefined) changesList.push(`Tag set to ${effectiveTag}`);
        }

        // ── 3. Handle Price Update ──
        if (price !== undefined) {
            if (!isDirector && !session.permissions?.canEditPrices) {
                return NextResponse.json({ error: 'Permission denied: Cannot edit product price' }, { status: 403 });
            }
            const numPrice = price === null || price === '' ? 0 : Number(price);
            const numOrig = original_price
                ? Number(original_price)
                : (numPrice > 0 ? computeOriginalPrice(numPrice, slug || productId || name).originalPrice : 0);
            
            const priceKeys = [productId, existing?.id, slug, existing?.slug].filter((k): k is string => Boolean(k));
            if (priceKeys.length > 0) {
                const saved = await setProductPriceOverride(priceKeys, numPrice, numOrig, session.name);
                if (!saved) {
                    return NextResponse.json(
                        { error: 'The price could not be saved to the database. Nothing was changed, please try again.' },
                        { status: 500 }
                    );
                }
            }
            changesList.push(numPrice > 0 ? `Price updated to ₹${numPrice}` : 'Price removed');
        }

        // ── 4. Check if DB columns are being updated ──
        const hasDbColumnChanges =
            effectiveName !== undefined ||
            effectiveDescription !== undefined ||
            effectiveStock !== undefined ||
            effectiveVisible !== undefined ||
            effectiveFeatured !== undefined ||
            effectiveSort !== undefined ||
            effectiveTag !== undefined ||
            effectiveColName !== undefined ||
            effectiveColSlug !== undefined ||
            item_count !== undefined ||
            pre_order !== undefined ||
            same_day_delivery !== undefined ||
            prep_hours !== undefined ||
            same_day_cutoff !== undefined ||
            delivery_lead_days !== undefined ||
            preorder_days !== undefined ||
            delivery_note !== undefined ||
            variants !== undefined ||
            relationships !== undefined ||
            celebrations !== undefined;

        let updatedProduct: any = existing;
        let productName = effectiveName || existing?.name || name || slug || productId;

        // If no DB column changes, we're done with just the price update!
        if (!hasDbColumnChanges) {
            void logStaffActivity({
                staffId: session.id,
                staffName: session.name,
                action: 'Updated Product Price',
                productId: productId || slug,
                productName: productName,
                details: changesList.join('; '),
            });

            return NextResponse.json({
                success: true,
                price,
                original_price,
                changes: changesList,
            });
        }

        if (item_count !== undefined) changesList.push(`Item count updated to ${item_count}`);
        if (pre_order !== undefined) changesList.push(`Pre-order set to ${pre_order}`);
        if (same_day_delivery !== undefined) changesList.push(`Same-day delivery set to ${same_day_delivery}`);
        if (prep_hours !== undefined || same_day_cutoff !== undefined || delivery_lead_days !== undefined || preorder_days !== undefined || delivery_note !== undefined) changesList.push('Delivery settings updated');
        if (variants !== undefined) changesList.push('Variants/pricing updated');
        if (relationships !== undefined) changesList.push('Relationships updated');
        if (celebrations !== undefined) changesList.push('Celebrations updated');

        // Persist extra metadata (pre_order, same_day_delivery, variants) to site_settings
        const hasDeliveryMeta = prep_hours !== undefined || same_day_cutoff !== undefined || delivery_lead_days !== undefined || preorder_days !== undefined || delivery_note !== undefined;
        if (pre_order !== undefined || same_day_delivery !== undefined || variants !== undefined || hasDeliveryMeta) {
            const metaKeys = [productId, existing?.id, slug, existing?.slug].filter((k): k is string => Boolean(k));
            const metaUpdates: any = {};
            if (pre_order !== undefined) metaUpdates.pre_order = Boolean(pre_order);
            if (same_day_delivery !== undefined) metaUpdates.same_day_delivery = Boolean(same_day_delivery);
            if (prep_hours !== undefined) metaUpdates.prep_hours = Math.max(1, Math.min(48, Number(prep_hours) || 3));
            if (same_day_cutoff !== undefined) metaUpdates.same_day_cutoff = /^\d{2}:\d{2}$/.test(String(same_day_cutoff)) ? String(same_day_cutoff) : '16:00';
            if (delivery_lead_days !== undefined) metaUpdates.delivery_lead_days = Math.max(0, Math.min(30, Number(delivery_lead_days) || 0));
            if (preorder_days !== undefined) metaUpdates.preorder_days = Math.max(1, Math.min(60, Number(preorder_days) || 1));
            if (delivery_note !== undefined) metaUpdates.delivery_note = String(delivery_note).slice(0, 160);
            if (variants !== undefined) metaUpdates.variants = variants;
            if (metaKeys.length > 0) {
                const metaSaved = await setProductMetadata(metaKeys, metaUpdates, session.name);
                if (!metaSaved) {
                    return NextResponse.json(
                        { error: 'Delivery / variant settings could not be saved to the database. Please try again.' },
                        { status: 500 }
                    );
                }
            }
        }

        const dbUpdates: Record<string, any> = {
            updated_at: new Date().toISOString(),
        };
        if (effectiveName !== undefined) dbUpdates.name = effectiveName;
        if (effectiveDescription !== undefined) dbUpdates.description = effectiveDescription;
        if (effectiveStock !== undefined) dbUpdates.stock = Number(effectiveStock);
        if (effectiveVisible !== undefined) dbUpdates.is_visible = Boolean(effectiveVisible);
        if (effectiveFeatured !== undefined) dbUpdates.is_featured = Boolean(effectiveFeatured);
        if (effectiveSort !== undefined) dbUpdates.sort_order = Number(effectiveSort);
        if (effectiveTag !== undefined) dbUpdates.tag = effectiveTag;
        if (effectiveColName !== undefined) dbUpdates.collection_name = effectiveColName;
        if (effectiveColSlug !== undefined) dbUpdates.collection_slug = effectiveColSlug;
        if (item_count !== undefined) dbUpdates.item_count = Number(item_count);
        if (relationships !== undefined) dbUpdates.relationships = relationships;
        if (celebrations !== undefined) dbUpdates.celebrations = celebrations;

        if (existing) {
            const { data, error }: any = await (supabaseAdmin as any)
                .from('products')
                .update(dbUpdates)
                .eq('id', existing.id)
                .select()
                .single();

            if (error) {
                console.error('Error updating product in Supabase:', error);
                throw error;
            }
            updatedProduct = data;
            productName = data.name;
        } else {
            // Static product: Insert into DB, ensuring valid UUID
            const staticMatch = PRODUCTS.find(p => p.id === productId || p.slug === slug);
            const newRow: Record<string, any> = {
                name: name || staticMatch?.name || 'Product',
                slug: slug || staticMatch?.slug || `prod-${Date.now()}`,
                description: description || staticMatch?.description || '',
                collection_name: collection_name || staticMatch?.collection || 'General',
                collection_slug: collection_slug || staticMatch?.collectionSlug || 'general',
                relationships: staticMatch?.relationships || [],
                celebrations: staticMatch?.celebrations || [],
                tag: tag || staticMatch?.tag || 'Standard',
                image_url: staticMatch?.image_url || '',
                images: staticMatch?.images || (staticMatch?.image_url ? [staticMatch.image_url] : []),
                image_scale: staticMatch?.imageScale ?? 1,
                stock: stock !== undefined ? Number(stock) : (staticMatch?.stock ?? 10),
                is_visible: is_visible !== undefined ? Boolean(is_visible) : true,
                is_featured: is_featured !== undefined ? Boolean(is_featured) : false,
                sort_order: sort_order !== undefined ? Number(sort_order) : 0,
                ...dbUpdates,
            };

            // ONLY provide `id` if it's a valid UUID; otherwise let Postgres generate one
            if (isUUID(productId)) {
                newRow.id = productId;
            }

            const { data, error }: any = await (supabaseAdmin as any)
                .from('products')
                .insert(newRow)
                .select()
                .single();

            if (error) {
                console.error('Error inserting product in Supabase:', error);
                throw error;
            }
            updatedProduct = data;
            productName = data.name;
        }

        // ── 5. Record Activity ──
        void logStaffActivity({
            staffId: session.id,
            staffName: session.name,
            action: 'Updated Product',
            productId: updatedProduct?.id || productId,
            productName,
            details: changesList.join('; '),
        });

        return NextResponse.json({
            success: true,
            product: updatedProduct,
            changes: changesList,
        });
    } catch (err: any) {
        console.error('Products PATCH error:', err);
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}
