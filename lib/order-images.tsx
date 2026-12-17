'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { fetchProducts, safeImageSrc } from '@/lib/supabase';

interface ItemLike {
    id?: string;
    name?: string;
    slug?: string;
    image_url?: string;
}

interface ProductLite {
    id?: string;
    name?: string;
    slug?: string;
    image_url?: string;
    images?: string[];
}

const isUsable = (u?: string | null): u is string =>
    typeof u === 'string' &&
    u.trim().length > 0 &&
    !u.startsWith('HIDDEN::') &&
    !u.includes('/images/placeholder');

const norm = (v?: string | null) => (v || '').trim().toLowerCase();

let productCache: ProductLite[] | null = null;
let productPromise: Promise<ProductLite[]> | null = null;

function loadProducts(): Promise<ProductLite[]> {
    if (productCache) return Promise.resolve(productCache);
    if (!productPromise) {
        productPromise = fetchProducts()
            .then(list => {
                productCache = list as unknown as ProductLite[];
                return productCache;
            })
            .catch(() => {
                productPromise = null;
                return [] as ProductLite[];
            });
    }
    return productPromise;
}

/**
 * Builds a lookup of real product photos (live catalog + static catalog) so an order item
 * always resolves to its real picture, even when the image stored on the order is missing,
 * stale, or points at a removed file.
 */
export function useProductImages() {
    const [products, setProducts] = useState<ProductLite[]>(() => productCache || []);

    useEffect(() => {
        let alive = true;
        loadProducts().then(list => { if (alive) setProducts(list); });
        return () => { alive = false; };
    }, []);

    const index = useMemo(() => {
        const byId = new Map<string, ProductLite>();
        const bySlug = new Map<string, ProductLite>();
        const byName = new Map<string, ProductLite>();
        for (const p of products) {
            if (p.id) byId.set(norm(p.id), p);
            if (p.slug) bySlug.set(norm(p.slug), p);
            if (p.name) byName.set(norm(p.name), p);
        }
        return { byId, bySlug, byName };
    }, [products]);

    /** Ordered list of real image candidates for an order item. */
    const candidates = React.useCallback((item: ItemLike): string[] => {
        const product =
            (item.id && index.byId.get(norm(item.id))) ||
            (item.slug && index.bySlug.get(norm(item.slug))) ||
            (item.name && index.byName.get(norm(item.name))) ||
            undefined;
        const list = [item.image_url, product?.image_url, ...(product?.images || [])].filter(isUsable);
        return Array.from(new Set(list.map(u => safeImageSrc(u))));
    }, [index]);

    /** Live storefront URL for an order item (slug from the order, or resolved from the catalog). */
    const liveUrl = React.useCallback((item: ItemLike): string | null => {
        const product =
            (item.id && index.byId.get(norm(item.id))) ||
            (item.slug && index.bySlug.get(norm(item.slug))) ||
            (item.name && index.byName.get(norm(item.name))) ||
            undefined;
        const slug = item.slug || product?.slug;
        return slug ? `/product/${encodeURIComponent(slug)}` : null;
    }, [index]);

    return { candidates, liveUrl };
}

/** Opens the product's live page on the website in a new tab. */
export function LiveLink({ url, className = '' }: { url: string | null; className?: string }) {
    if (!url) return null;
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title="View live on website"
            aria-label="View live on website"
            onClick={e => e.stopPropagation()}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${className}`}
        >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 4h6v6" />
                <path d="M20 4 11.5 12.5" />
                <path d="M18 14v3.5A2.5 2.5 0 0 1 15.5 20h-9A2.5 2.5 0 0 1 4 17.5v-9A2.5 2.5 0 0 1 6.5 6H10" />
            </svg>
        </a>
    );
}

/** Sharp product photo. Walks through every real candidate; never shows the brand placeholder. */
export function ProductThumb({
    item,
    candidates,
    size = 56,
    className = '',
    rounded = 'rounded-2xl',
}: {
    item: ItemLike;
    candidates: string[];
    size?: number;
    className?: string;
    rounded?: string;
}) {
    const [idx, setIdx] = useState(0);
    const key = candidates.join('|');
    useEffect(() => { setIdx(0); }, [key]);

    const src = candidates[idx];
    const letter = (item.name || '?').trim().charAt(0).toUpperCase();

    return (
        <div
            className={`relative overflow-hidden bg-[#f3f0ea] flex-shrink-0 ring-1 ring-black/[0.06] ${rounded} ${className}`}
            style={{ width: size, height: size }}
        >
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    key={src}
                    src={src}
                    alt={item.name || ''}
                    width={size}
                    height={size}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover"
                    onError={() => setIdx(i => i + 1)}
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400 font-semibold" style={{ fontSize: size * 0.4 }}>
                    {letter}
                </div>
            )}
        </div>
    );
}
