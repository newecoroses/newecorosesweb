import { PRODUCTS, COLLECTIONS } from './products';
import { createClient } from '@supabase/supabase-js';
import { resolveProductPricing } from './pricing-utils';

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tdttgbmoaskpmmkvjenq.supabase.co';
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRkdHRnYm1vYXNrcG1ta3ZqZW5xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NDM4ODksImV4cCI6MjA4NzMxOTg4OX0.DXExFLSYSrtUf5636QmMvEwzNxoRCd88lVKTcHitzMM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ── Safe In-Flight Deduplication & Tiered Cache ──
// 1. In-flight deduplication: Concurrent callers share the exact same active Promise.
//    (e.g., 20 ProductCards mounting simultaneously only fire 1 WhatsApp settings query).
// 2. Short TTL tiered caching: Static metadata (60s), product listings (15s).
// 3. Checkout, cart, orders, and payment verification are NEVER cached.
interface CacheEntry<T> {
    data: T;
    timestamp: number;
    ttlMs: number;
}

const queryCache = new Map<string, CacheEntry<unknown>>();
const inflightQueries = new Map<string, Promise<unknown>>();

/**
 * Manually invalidate cached queries (e.g., after staff updates products or settings in admin panel).
 */
export function invalidateCache(keyPrefix?: string): void {
    if (!keyPrefix) {
        queryCache.clear();
        inflightQueries.clear();
        return;
    }
    for (const key of queryCache.keys()) {
        if (key.startsWith(keyPrefix)) {
            queryCache.delete(key);
        }
    }
}

/**
 * Executes a query with in-flight deduplication and optional short-lived TTL caching.
 */
async function dedupedQuery<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs = 0
): Promise<T> {
    // 1. Check TTL cache if enabled for this tier
    if (ttlMs > 0) {
        const cached = queryCache.get(key) as CacheEntry<T> | undefined;
        if (cached && Date.now() - cached.timestamp < cached.ttlMs) {
            return cached.data;
        }
    }

    // 2. Check if identical request is currently in-flight to prevent duplicate network calls
    const existing = inflightQueries.get(key) as Promise<T> | undefined;
    if (existing) {
        return existing;
    }

    // 3. Initiate request and register in inflight map
    const promise = fetcher()
        .then((data) => {
            if (ttlMs > 0) {
                queryCache.set(key, { data, timestamp: Date.now(), ttlMs });
            }
            return data;
        })
        .finally(() => {
            inflightQueries.delete(key);
        });

    inflightQueries.set(key, promise as Promise<unknown>);
    return promise;
}

// Retain backwards-compatible cachedQuery alias
const cachedQuery = dedupedQuery;

/** Fetch product price overrides with shared 15s cache and in-flight deduplication */
export function fetchProductPriceOverrides(): Promise<Record<string, { price: number; original_price?: number }>> {
    return dedupedQuery('settings:product_prices', async () => {
        try {
            const { data } = await supabase
                .from('site_settings')
                .select('value')
                .eq('key', 'product_prices')
                .single();
            if (data?.value) {
                return JSON.parse(data.value);
            }
        } catch (_) {}
        return {};
    }, 15_000);
}

// ── DB Types ──────────────────────────────────────────────
export interface DBProduct {
    id: string; name: string; slug: string; description: string;
    collection_name: string; collection_slug: string;
    relationships: string[]; celebrations: string[];
    tag: string; image_url: string; images: string[];
    image_scale: number; stock: number; is_visible: boolean;
    is_featured: boolean; sort_order: number;
    created_at: string; updated_at: string;
    item_count?: number;
    price?: number | null;
    original_price?: number | null;
}

export interface DBCollection {
    id: string; name: string; slug: string; image_url: string;
    description: string; is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBCelebration {
    id: string; name: string; date_label: string; image_url: string;
    is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBRelationship {
    id: string; name: string; slug: string; image_url: string;
    is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBTestimonial {
    id: string; customer_name: string; review_text: string;
    rating: number; is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBBanner {
    id: string; title: string; subtitle: string; image_url: string;
    link_url: string; link_text: string; position: string;
    is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBFeaturedItem {
    id: string; label: string; image_url: string; section: string;
    is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBSiteSetting {
    id: string; key: string; value: string; label: string; type: string; updated_at: string;
}

export interface DBBannedWord {
    id: string; word: string; is_active: boolean; created_at: string;
}

export interface DBWhatsappSettings {
    id: string; phone_number: string; default_message: string;
    is_float_visible: boolean; updated_at: string;
}

export interface DBAnnouncement {
    id: string; text: string; is_visible: boolean; sort_order: number; created_at: string;
}

export interface DBReviewVideo {
    id: string; video_url: string; title: string;
    is_visible: boolean; sort_order: number; created_at: string;
}

const isCorruptedOrBorrowedImage = (url: string | null | undefined): boolean => {
    if (!url || typeof url !== 'string') return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    if (trimmed.startsWith('HIDDEN::')) return true;
    if (trimmed.includes('/images/placeholder')) return true;
    if (trimmed.includes('/images/collections/')) return true;
    return false;
};

/** Percent-encode local image paths (spaces, &, curly apostrophes, #, ? in file names) so they always load. */
export const safeImageSrc = (url: string): string => {
    if (!url || !url.startsWith('/')) return url;
    const qIdx = url.indexOf('?');
    const pathPart = qIdx >= 0 ? url.slice(0, qIdx) : url;
    const query = qIdx >= 0 ? url.slice(qIdx) : '';
    const encoded = pathPart.split('/').map(seg => {
        let raw = seg;
        try { raw = decodeURIComponent(seg); } catch (_) {}
        return encodeURIComponent(raw);
    }).join('/');
    return encoded + query;
};

const resolveImage = (url: string | null | undefined): string => {
    if (!url || url.startsWith('HIDDEN::')) return '/images/placeholder.webp';
    return safeImageSrc(url);
};

const resolveImages = (images: string[] | null | undefined): string[] => {
    if (!images || images.length === 0) return ['/images/placeholder.webp'];
    const valid = images.filter(img => img && !img.startsWith('HIDDEN::') && !img.includes('/images/placeholder') && !img.includes('/images/collections/'));
    return valid.length > 0 ? valid.map(safeImageSrc) : ['/images/placeholder.webp'];
};

// ── Frontend Helpers ──────────────────────────────────────

function staticToDBProduct(p: any): DBProduct {
    return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || '',
        collection_name: p.collection || 'General',
        collection_slug: p.collectionSlug || 'general',
        relationships: p.relationships || [],
        celebrations: p.celebrations || [],
        tag: p.tag || 'Standard',
        image_url: resolveImage(p.image_url),
        images: resolveImages(p.images || [p.image_url]),
        image_scale: p.imageScale ?? 1,
        stock: p.stock ?? 10,
        is_visible: true,
        is_featured: p.tag === 'Best Seller' || p.tag === 'New Arrival',
        sort_order: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        item_count: p.itemCount ?? 1,
    };
}

/** Fetch all visible products from Supabase merged with static fallback catalog */
export function fetchProducts(): Promise<DBProduct[]> {
    return dedupedQuery('products:all', async () => {
        let dbProds: DBProduct[] = [];
        const dbSlugs = new Set<string>();
        const dbIds = new Set<string>();
        const hiddenSlugs = new Set<string>();
        const hiddenIds = new Set<string>();

        try {
            // Fetch products from Supabase to track visibility state
            const { data } = await supabase
                .from('products')
                .select('id, name, slug, description, collection_name, collection_slug, tag, image_url, images, image_scale, stock, is_visible, is_featured, sort_order, item_count, created_at')
                .order('created_at', { ascending: false });

            if (data && Array.isArray(data)) {
                for (const p of data) {
                    const slugKey = (p.slug || '').toLowerCase().trim();
                    const idKey = String(p.id || '').trim();

                    if (slugKey) dbSlugs.add(slugKey);
                    if (idKey) dbIds.add(idKey);

                    if (p.is_visible === false || isCorruptedOrBorrowedImage(p.image_url)) {
                        if (slugKey) hiddenSlugs.add(slugKey);
                        if (idKey) hiddenIds.add(idKey);
                    } else {
                        dbProds.push({
                            ...p,
                            image_url: resolveImage(p.image_url),
                            images: resolveImages(p.images),
                        } as DBProduct);
                    }
                }
            }
        } catch (_) {}

        // Fetch price overrides with shared in-flight deduplication
        const priceOverrides = await fetchProductPriceOverrides();

        // Never resurrect a product from static catalog if it's already in DB, hidden, or lacks a real image
        const extraStatic = PRODUCTS.filter(p => {
            const slugKey = (p.slug || '').toLowerCase().trim();
            const idKey = String(p.id || '').trim();
            if (hiddenSlugs.has(slugKey) || hiddenIds.has(idKey)) return false;
            if (dbSlugs.has(slugKey) || dbIds.has(idKey)) return false;
            if (isCorruptedOrBorrowedImage(p.image_url)) return false;
            return true;
        }).map(staticToDBProduct);

        const oct16Items = extraStatic.filter(p => p.id.startsWith('oct16-'));
        const oct1Items = extraStatic.filter(p => p.id.startsWith('oct1-'));
        const sep28Items = extraStatic.filter(p => p.id.startsWith('sep28-'));
        const ganeshItems = extraStatic.filter(p => !oct16Items.includes(p) && !oct1Items.includes(p) && !sep28Items.includes(p) && ((p.celebrations ?? []).includes('Ganesh Chaturthi') || p.name.toLowerCase().includes('ganesh')));
        const otherExtra = extraStatic.filter(p => !oct16Items.includes(p) && !oct1Items.includes(p) && !sep28Items.includes(p) && !ganeshItems.includes(p));

        const all = [...oct16Items, ...oct1Items, ...sep28Items, ...ganeshItems, ...dbProds, ...otherExtra];

        const rankRecency = (p: DBProduct): number => {
            const img = p.image_url || '';
            const id = String(p.id || '');
            if (img.includes('/images/products/dec13/') || id.startsWith('dec13-')) return 0;
            if (img.includes('/images/products/dec9/') || id.startsWith('dec9-')) return 1;
            return 2;
        };

        // Filter out any hidden products, then order newly added to oldest added
        return all
            .filter(p => p.is_visible !== false && !hiddenSlugs.has((p.slug || '').toLowerCase().trim()) && !hiddenIds.has(String(p.id || '').trim()))
            .map(p => {
                const override = priceOverrides[p.id] || priceOverrides[p.slug];
                const rawPrice = override && override.price > 0 ? override.price : p.price;
                const rawOrig = override && override.price > 0 ? (override.original_price || p.original_price) : p.original_price;

                if (typeof rawPrice === 'number' && rawPrice > 0) {
                    const pricing = resolveProductPricing(rawPrice, rawOrig, p.slug || p.id || p.name);
                    return {
                        ...p,
                        price: pricing.price,
                        original_price: pricing.originalPrice,
                    };
                }
                return p;
            })
            .sort((a, b) => {
                const rankDiff = rankRecency(a) - rankRecency(b);
                if (rankDiff !== 0) return rankDiff;
                const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
                const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
                if (timeA !== timeB) return timeB - timeA;
                return (b.sort_order ?? 0) - (a.sort_order ?? 0);
            });
    }, 30_000);
}

/** Fetch visible products by tag — reuses deduplicated products query with zero extra network overhead */
export async function fetchProductsByTag(tag: string): Promise<DBProduct[]> {
    const all = await fetchProducts();
    const filtered = all.filter(p => p.tag === tag);
    if (tag === 'New Arrival') {
        const rank = (p: DBProduct) => {
            const img = p.image_url || '';
            const id = String(p.id || '');
            if (img.includes('/images/products/dec13/') || id.startsWith('dec13-')) return 0;
            if (img.includes('/images/products/dec9/') || id.startsWith('dec9-')) return 1;
            return 2;
        };
        return [...filtered].sort((a, b) => rank(a) - rank(b));
    }
    return filtered;
}

/** Fetch visible products by collection slug with targeted Supabase filtering */
export async function fetchProductsByCollection(
    collectionSlug: string,
    limit?: number
): Promise<DBProduct[]> {
    const cSlug = (collectionSlug || '').toLowerCase().trim();
    if (!cSlug) return [];

    const cacheKey = `products:collection:${cSlug}:${limit ?? 'all'}`;

    return dedupedQuery(cacheKey, async () => {
        let dbProds: DBProduct[] = [];
        const dbSlugs = new Set<string>();
        const dbIds = new Set<string>();
        const hiddenSlugs = new Set<string>();
        const hiddenIds = new Set<string>();

        try {
            let query = supabase
                .from('products')
                .select('id, name, slug, description, collection_name, collection_slug, tag, image_url, images, image_scale, stock, is_visible, is_featured, sort_order, item_count, created_at');

            // Database-side collection filtering matching existing collection logic
            if (cSlug === 'balloon-bouquet') {
                query = query.or('collection_slug.eq.balloon-bouquet,collection_name.ilike.%balloon%,name.ilike.%balloon%');
            } else if (cSlug === 'decorations' || cSlug === 'decor') {
                query = query.or('collection_slug.in.(decorations,decor),collection_name.ilike.%decor%,name.ilike.%decor%');
            } else {
                query = query.or(`collection_slug.eq.${cSlug},collection_slug.ilike.%${cSlug}%,collection_name.ilike.${cSlug}`);
            }

            query = query.order('created_at', { ascending: false });
            if (limit && limit > 0) {
                query = query.limit(limit * 2);
            }

            const { data } = await query;

            if (data && Array.isArray(data)) {
                for (const p of data) {
                    const slugKey = (p.slug || '').toLowerCase().trim();
                    const idKey = String(p.id || '').trim();

                    if (slugKey) dbSlugs.add(slugKey);
                    if (idKey) dbIds.add(idKey);

                    if (p.is_visible === false || isCorruptedOrBorrowedImage(p.image_url)) {
                        if (slugKey) hiddenSlugs.add(slugKey);
                        if (idKey) hiddenIds.add(idKey);
                    } else {
                        dbProds.push({
                            ...p,
                            image_url: resolveImage(p.image_url),
                            images: resolveImages(p.images),
                        } as DBProduct);
                    }
                }
            }
        } catch (_) {}

        // Fetch price overrides with shared in-flight deduplication
        const priceOverrides = await fetchProductPriceOverrides();

        // Merge with matching static fallback products for this collection
        const staticForCol = PRODUCTS.filter(p => {
            const slugKey = (p.slug || '').toLowerCase().trim();
            const idKey = String(p.id || '').trim();
            if (hiddenSlugs.has(slugKey) || hiddenIds.has(idKey)) return false;
            if (dbSlugs.has(slugKey) || dbIds.has(idKey)) return false;
            if (isCorruptedOrBorrowedImage(p.image_url)) return false;

            const pSlug = (p.collectionSlug ?? '').toLowerCase();
            const pName = (p.collection ?? '').toLowerCase();
            const pTitle = (p.name ?? '').toLowerCase();

            if (cSlug === 'balloon-bouquet') {
                return pSlug === 'balloon-bouquet' || pName.includes('balloon') || pTitle.includes('balloon');
            }
            if (cSlug === 'decorations' || cSlug === 'decor') {
                return pSlug === 'decorations' || pSlug === 'decor' || pName.includes('decor') || (pTitle.includes('decor') && !pTitle.includes('balloon'));
            }
            return pSlug === cSlug || pName === cSlug;
        }).map(staticToDBProduct);

        const all = [...dbProds, ...staticForCol];

        const filtered = all
            .filter(p => p.is_visible !== false && !hiddenSlugs.has((p.slug || '').toLowerCase().trim()) && !hiddenIds.has(String(p.id || '').trim()))
            .map(p => {
                const override = priceOverrides[p.id] || priceOverrides[p.slug];
                const rawPrice = override && override.price > 0 ? override.price : p.price;
                const rawOrig = override && override.price > 0 ? (override.original_price || p.original_price) : p.original_price;

                if (typeof rawPrice === 'number' && rawPrice > 0) {
                    const pricing = resolveProductPricing(rawPrice, rawOrig, p.slug || p.id || p.name);
                    return {
                        ...p,
                        price: pricing.price,
                        original_price: pricing.originalPrice,
                    };
                }
                return p;
            })
            .sort((a, b) => {
                const rankA = (a.image_url || '').includes('/images/products/dec13/') ? 0 : (a.image_url || '').includes('/images/products/dec9/') ? 1 : 2;
                const rankB = (b.image_url || '').includes('/images/products/dec13/') ? 0 : (b.image_url || '').includes('/images/products/dec9/') ? 1 : 2;
                if (rankA !== rankB) return rankA - rankB;
                const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
                const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
                if (timeA !== timeB) return timeB - timeA;
                return (b.sort_order ?? 0) - (a.sort_order ?? 0);
            });

        return limit && limit > 0 ? filtered.slice(0, limit) : filtered;
    }, 15_000);
}

/** Fetch a single product by slug — fast: checks static catalog first, then Supabase */
export async function fetchProductBySlug(slug: string): Promise<DBProduct | null> {
    const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
    const staticMatch = PRODUCTS.find(p => p.slug === slug || p.slug.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedSlug);

    return dedupedQuery(`product:${slug}`, async () => {
        let priceOverrides: Record<string, { price: number; original_price?: number }> = {};
        let extraMetaMap: Record<string, { pre_order?: boolean; same_day_delivery?: boolean; prep_hours?: number; same_day_cutoff?: string; delivery_lead_days?: number; preorder_days?: number; delivery_note?: string; variants?: { label: string; price: number }[] }> = {};
        try {
            const [priceRes, metaRes] = await Promise.all([
                fetchProductPriceOverrides(),
                supabase.from('site_settings').select('value').eq('key', 'product_extra_metadata').single(),
            ]);
            priceOverrides = priceRes;
            if (metaRes.data?.value) {
                const parsed = JSON.parse(metaRes.data.value);
                if (typeof parsed === 'object' && parsed !== null) {
                    extraMetaMap = parsed;
                }
            }
        } catch (_) {}

        let prod: DBProduct | null = null;
        try {
            const { data } = await supabase
                .from('products')
                .select('*')
                .eq('slug', slug)
                .maybeSingle();
            if (data) {
                if (data.is_visible === false) {
                    return null; // Product explicitly hidden
                }
                prod = { ...data, image_url: resolveImage((data as any).image_url), images: resolveImages((data as any).images) } as DBProduct;
            }
        } catch (_) {}

        if (!prod && staticMatch) {
            // Also check if staticMatch was marked hidden in DB by slug or id
            try {
                const { data: dbCheck } = await supabase
                    .from('products')
                    .select('is_visible')
                    .or(`slug.eq.${slug},id.eq.${staticMatch.id}`)
                    .maybeSingle();
                if (dbCheck && dbCheck.is_visible === false) {
                    return null; // Product explicitly hidden
                }
            } catch (_) {}
            prod = staticToDBProduct(staticMatch);
        }

        if (prod) {
            if (prod.is_visible === false) return null;

            // Apply price overrides from site_settings
            const override = priceOverrides[prod.id] || priceOverrides[prod.slug];
            const rawPrice = override && override.price > 0 ? override.price : prod.price;
            const rawOrig = override && override.price > 0 ? (override.original_price || prod.original_price) : prod.original_price;

            if (typeof rawPrice === 'number' && rawPrice > 0) {
                const pricing = resolveProductPricing(rawPrice, rawOrig, prod.slug || prod.id || prod.name);
                prod.price = pricing.price;
                prod.original_price = pricing.originalPrice;
            }

            // Apply extra metadata (variants, pre_order, same_day_delivery) from site_settings
            const extraMeta = extraMetaMap[prod.id] || extraMetaMap[prod.slug];
            if (extraMeta) {
                if (extraMeta.variants !== undefined) (prod as any).variants = extraMeta.variants;
                if (extraMeta.pre_order !== undefined) (prod as any).pre_order = extraMeta.pre_order;
                if (extraMeta.same_day_delivery !== undefined) (prod as any).same_day_delivery = extraMeta.same_day_delivery;
                if (extraMeta.prep_hours !== undefined) (prod as any).prep_hours = extraMeta.prep_hours;
                if (extraMeta.same_day_cutoff !== undefined) (prod as any).same_day_cutoff = extraMeta.same_day_cutoff;
                if (extraMeta.delivery_lead_days !== undefined) (prod as any).delivery_lead_days = extraMeta.delivery_lead_days;
                if (extraMeta.preorder_days !== undefined) (prod as any).preorder_days = extraMeta.preorder_days;
                if (extraMeta.delivery_note !== undefined) (prod as any).delivery_note = extraMeta.delivery_note;
            }
        }
        return prod;
    }, 0);
}

/** Fetch all visible collections */
export function fetchCollections(): Promise<DBCollection[]> {
    return dedupedQuery('collections', async () => {
        let dbCols: DBCollection[] = [];
        try {
            const { data } = await supabase
                .from('collections')
                .select('*')
                .eq('is_visible', true)
                .order('sort_order');
            dbCols = (data ?? []).map((c: any) => ({ ...c, image_url: resolveImage(c.image_url) })) as DBCollection[];
        } catch (_) {}

        const dbSlugs = new Set(dbCols.map(c => c.slug));
        const staticCols: DBCollection[] = COLLECTIONS.map((c, i) => ({
            id: `static-col-${i}`,
            name: c.name,
            slug: c.slug,
            image_url: `/images/categories/${c.slug}.webp`,
            description: '',
            is_visible: true,
            sort_order: i,
            created_at: '',
        }));

        const missing = staticCols.filter(c => !dbSlugs.has(c.slug));
        return [...dbCols, ...missing];
    }, 60_000);
}

/** Fetch visible celebrations */
export function fetchCelebrations(): Promise<DBCelebration[]> {
    return dedupedQuery('celebrations', async () => {
        const { data } = await supabase
            .from('celebrations')
            .select('*')
            .eq('is_visible', true)
            .order('sort_order');
        return (data ?? []).map((c: any) => ({ ...c, image_url: resolveImage(c.image_url) })) as DBCelebration[];
    }, 60_000);
}

/** Fetch visible relationships */
export function fetchRelationships(): Promise<DBRelationship[]> {
    return dedupedQuery('relationships', async () => {
        const { data } = await supabase
            .from('relationships')
            .select('*')
            .eq('is_visible', true)
            .order('sort_order');
        return (data ?? []).map((r: any) => ({ ...r, image_url: resolveImage(r.image_url) })) as DBRelationship[];
    }, 60_000);
}

/** Fetch visible testimonials */
export function fetchTestimonials(): Promise<DBTestimonial[]> {
    return dedupedQuery('testimonials', async () => {
        const { data } = await supabase
            .from('testimonials')
            .select('*')
            .eq('is_visible', true)
            .order('sort_order');
        return (data ?? []) as DBTestimonial[];
    }, 60_000);
}

/** Fetch visible featured items by section */
export function fetchFeaturedItems(section = 'handpicked'): Promise<DBFeaturedItem[]> {
    return dedupedQuery(`featured_items:${section}`, async () => {
        const { data } = await supabase
            .from('featured_items')
            .select('*')
            .eq('is_visible', true)
            .eq('section', section)
            .order('sort_order');
        return (data ?? []).map((f: any) => ({ ...f, image_url: resolveImage(f.image_url) })) as DBFeaturedItem[];
    }, 60_000);
}

/** Fetch site setting value by key */
export function fetchSetting(key: string): Promise<string | null> {
    return dedupedQuery(`setting:${key}`, async () => {
        const { data } = await supabase
            .from('site_settings')
            .select('value')
            .eq('key', key)
            .single();
        return data?.value ?? null;
    }, 60_000);
}

/**
 * Settings the public website is allowed to read. Never add orders, staff data or secrets here:
 * the site_settings table is readable from the browser.
 */
const PUBLIC_SETTING_KEYS = [
    'show_new_arrivals', 'show_best_sellers', 'show_relationships', 'show_testimonials',
    'show_celebrations', 'show_featured_roses', 'show_our_story',
    'happy_customers_count', 'gifts_delivered_count', 'star_rating',
    'delivery_cutoff_time', 'delivery_radius_km', 'whatsapp_number',
];

/** Fetch the public site settings as a key-value map (only whitelisted keys, never the whole table) */
export function fetchAllSettings(): Promise<Record<string, string>> {
    return dedupedQuery('site_settings:public', async () => {
        const { data } = await supabase.from('site_settings').select('key, value').in('key', PUBLIC_SETTING_KEYS);
        const map: Record<string, string> = {};
        (data ?? []).forEach(s => { map[s.key] = s.value ?? ''; });
        return map;
    }, 60_000);
}

/** Fetch WhatsApp settings with in-flight deduplication and 60s cache */
export function fetchWhatsappSettings(): Promise<DBWhatsappSettings | null> {
    return dedupedQuery('whatsapp_settings', async () => {
        const { data } = await supabase
            .from('whatsapp_settings')
            .select('*')
            .limit(1)
            .single();
        return data as DBWhatsappSettings | null;
    }, 60_000);
}

/** Fetch visible announcements */
export function fetchAnnouncements(): Promise<DBAnnouncement[]> {
    return dedupedQuery('announcements', async () => {
        const { data } = await supabase
            .from('announcements')
            .select('*')
            .eq('is_visible', true)
            .order('sort_order');
        return (data ?? []) as DBAnnouncement[];
    }, 60_000);
}

/** Fetch visible review videos */
export function fetchReviewVideos(): Promise<DBReviewVideo[]> {
    return dedupedQuery('review_videos', async () => {
        const { data } = await supabase
            .from('review_videos')
            .select('*')
            .eq('is_visible', true)
            .order('sort_order');
        return (data ?? []) as DBReviewVideo[];
    }, 60_000);
}

/** Fetch active banned words */
export function fetchBannedWords(): Promise<string[]> {
    return dedupedQuery('banned_words', async () => {
        const { data } = await supabase
            .from('banned_words')
            .select('word')
            .eq('is_active', true);
        return (data ?? []).map(d => d.word);
    }, 60_000);
}

/** Build a WhatsApp URL from Supabase settings */
export function buildWhatsappUrl(
    phone: string,
    message: string,
    productName?: string,
    productUrl?: string
): string {
    let finalMsg = message;
    if (productName) {
        finalMsg = `Hi, I'm interested in ${productName}. Is it available for delivery today?${productUrl ? `\n\nProduct: ${productUrl}` : ''}`;
    }
    return `https://wa.me/${phone}?text=${encodeURIComponent(finalMsg)}`;
}
