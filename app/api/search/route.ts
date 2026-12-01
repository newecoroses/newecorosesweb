import { NextRequest, NextResponse } from 'next/server';
import { fetchProducts } from '@/lib/supabase';
import { resolveProductPricing } from '@/lib/pricing-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const q = req.nextUrl.searchParams.get('q')?.trim().toLowerCase() ?? '';
    if (!q) {
        return NextResponse.json({ results: [] });
    }

    const words = q.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return NextResponse.json({ results: [] });
    }

    try {
        const allProducts = await fetchProducts();
        const matched = allProducts
            .filter((p) => {
                const haystack = [
                    p.name,
                    p.collection_name,
                    p.collection_slug,
                    p.tag,
                    p.description,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                return words.every((word) => haystack.includes(word));
            })
            .slice(0, 8)
            .map((p) => {
                const pricing = resolveProductPricing(p.price, p.original_price, p.slug || p.id || p.name);
                return {
                    id: p.id,
                    name: p.name,
                    slug: p.slug,
                    image_url: p.image_url,
                    hasPrice: pricing.hasPrice,
                    price: pricing.hasPrice ? pricing.price : null,
                    originalPrice: pricing.hasPrice ? pricing.originalPrice : null,
                    tag: p.tag,
                };
            });

        return NextResponse.json({ results: matched });
    } catch {
        return NextResponse.json({ results: [] });
    }
}
