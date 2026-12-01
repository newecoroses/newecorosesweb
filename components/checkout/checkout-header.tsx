'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, User, ShoppingCart, Check } from 'lucide-react';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { Search } from '@/components/ui/search';
import WhatsappIcon from '@/components/ui/whatsapp-icon';
import { fetchProducts, fetchWhatsappSettings, DBProduct } from '@/lib/supabase';
import { resolveProductPricing } from '@/lib/pricing-utils';

const FALLBACK_PHONE = '919936911611';

export interface CheckoutSearchAddItem {
    id: string;
    name: string;
    slug: string;
    image_url: string;
    price: number;
}

interface CheckoutHeaderProps {
    wishlistCount: number;
    openWishlistDrawer: () => void;
    router: AppRouterInstance;
    onAddItem: (item: CheckoutSearchAddItem) => void;
}

export default function CheckoutHeader({
    wishlistCount,
    openWishlistDrawer,
    router,
    onAddItem,
}: CheckoutHeaderProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [allProducts, setAllProducts] = useState<DBProduct[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [whatsappPhone, setWhatsappPhone] = useState(FALLBACK_PHONE);
    const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
    const [isNarrow, setIsNarrow] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const mq = window.matchMedia('(max-width: 640px)');
        const update = () => setIsNarrow(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    // Preload products & WhatsApp number once for instant search results
    useEffect(() => {
        let active = true;
        setLoadingProducts(true);
        fetchProducts()
            .then((prods) => {
                if (active) setAllProducts(prods);
            })
            .catch(() => {})
            .finally(() => {
                if (active) setLoadingProducts(false);
            });

        fetchWhatsappSettings()
            .then((s) => {
                if (active && s?.phone_number) setWhatsappPhone(s.phone_number);
            })
            .catch(() => {});

        return () => {
            active = false;
        };
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return [];
        const words = q.split(/\s+/).filter(Boolean);
        if (words.length === 0) return [];

        return allProducts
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
                return words.every((w) => haystack.includes(w));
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
                };
            });
    }, [searchQuery, allProducts]);

    const handleAddToCheckout = (item: { id: string; name: string; slug: string; image_url: string; price: number | null }) => {
        // Strictly block products with no price set from entering checkout
        if (!item.price || item.price <= 0) return;
        onAddItem({
            id: item.id,
            name: item.name,
            slug: item.slug,
            image_url: item.image_url,
            price: item.price,
        });
        setAddedIds((prev) => new Set(prev).add(item.id));
        setTimeout(() => {
            setAddedIds((prev) => {
                const next = new Set(prev);
                next.delete(item.id);
                return next;
            });
        }, 1500);
    };

    const showDropdown = dropdownOpen && searchQuery.trim().length >= 1;

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-black/[0.08] h-[64px] flex items-center px-4 sm:px-6 shadow-2xs gap-3">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2 group flex-shrink-0 select-none">
                <Image
                    src="/favicon_io/android-chrome-512x512.png"
                    alt="New Eco Roses Logo"
                    width={32}
                    height={32}
                    priority
                    className="rounded-full transition-transform group-hover:scale-105"
                />
                <div className="hidden sm:flex items-center gap-2">
                    <span className="font-sans text-[19px] font-black text-black tracking-tight">ner</span>
                    <div className="h-4 w-[1.5px] bg-black/25" />
                    <div className="flex flex-col text-[7.5px] font-extrabold tracking-[0.14em] uppercase text-black leading-none">
                        <span>NEW</span>
                        <span className="my-[1px]">ECO</span>
                        <span>ROSES</span>
                    </div>
                </div>
            </Link>

            {/* Centre nav links — hidden on mobile */}
            <nav className="hidden md:flex items-center gap-1 flex-1 ml-3">
                <Link
                    href="/"
                    className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-black/65 hover:text-black hover:bg-black/[0.05] transition-all"
                >
                    Home
                </Link>
                <Link
                    href="/shop"
                    className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-black/65 hover:text-black hover:bg-black/[0.05] transition-all"
                >
                    Categories
                </Link>
                <Link
                    href="/track-order"
                    className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-black/65 hover:text-black hover:bg-black/[0.05] transition-all"
                >
                    Track Order
                </Link>
            </nav>

            {/* Right: Bencho White Search Pill + Wishlist + Account */}
            <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
                <div
                    ref={searchRef}
                    className="relative flex items-center"
                    onClick={() => setDropdownOpen(true)}
                >
                    <Search
                        compact
                        width={isNarrow ? 190 : 270}
                        placeholder="Search bouquets…"
                        className="sek-light"
                        onValueChange={(val) => {
                            setSearchQuery(val);
                            setDropdownOpen(true);
                        }}
                        onSearch={(q) => {
                            if (q.trim()) {
                                setDropdownOpen(false);
                                router.push(`/shop?search=${encodeURIComponent(q.trim())}`);
                            }
                        }}
                    />

                    {/* Live Product Search Dropdown */}
                    {showDropdown && (
                        <div
                            onMouseDown={(e) => e.preventDefault()}
                            className="absolute right-0 top-[48px] w-[min(340px,calc(100vw-24px))] bg-white rounded-2xl shadow-xl border border-black/[0.1] overflow-hidden z-[200]"
                        >
                            {loadingProducts && allProducts.length === 0 ? (
                                <div className="py-6 text-center text-[13px] text-black/50">
                                    Loading bouquets…
                                </div>
                            ) : searchResults.length === 0 ? (
                                <div className="py-6 px-4 text-center text-[13px] text-black/50">
                                    No products found for{' '}
                                    <span className="font-semibold text-black">&ldquo;{searchQuery.trim()}&rdquo;</span>
                                </div>
                            ) : (
                                <>
                                    <ul className="max-h-[360px] overflow-y-auto divide-y divide-black/[0.06]">
                                        {searchResults.map((r) => {
                                            const isAdded = addedIds.has(r.id);
                                            const waUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                                                `Hi, I'm interested in ${r.name}. Please share price & availability.\n\nProduct: https://www.newecoroses.com/product/${r.slug}`
                                            )}`;
                                            return (
                                                <li
                                                    key={r.id}
                                                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-black/[0.03] transition-colors"
                                                >
                                                    <Link
                                                        href={`/product/${r.slug}`}
                                                        onClick={() => setDropdownOpen(false)}
                                                        className="flex-shrink-0"
                                                    >
                                                        <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#faf7f2] border border-black/[0.06]">
                                                            <Image
                                                                src={r.image_url || '/images/placeholder.webp'}
                                                                alt={r.name}
                                                                width={44}
                                                                height={44}
                                                                className="object-cover w-full h-full"
                                                            />
                                                        </div>
                                                    </Link>

                                                    <Link
                                                        href={`/product/${r.slug}`}
                                                        onClick={() => setDropdownOpen(false)}
                                                        className="flex-1 min-w-0"
                                                    >
                                                        <p className="text-[13px] font-semibold text-black truncate leading-tight">
                                                            {r.name}
                                                        </p>
                                                        {r.hasPrice && r.price ? (
                                                            <p className="text-[12px] text-black/60 mt-0.5">
                                                                <span className="font-bold text-black">
                                                                    ₹{r.price.toLocaleString('en-IN')}
                                                                </span>
                                                                {r.originalPrice && r.originalPrice > r.price && (
                                                                    <span className="line-through ml-1.5 text-black/40">
                                                                        ₹{r.originalPrice.toLocaleString('en-IN')}
                                                                    </span>
                                                                )}
                                                            </p>
                                                        ) : (
                                                            <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                                                                Price on Request
                                                            </p>
                                                        )}
                                                    </Link>

                                                    {r.hasPrice && r.price ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAddToCheckout(r)}
                                                            className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                                                                isAdded
                                                                    ? 'bg-emerald-600 text-white'
                                                                    : 'bg-[#bfa81f] hover:bg-[#a89216] text-white'
                                                            }`}
                                                        >
                                                            {isAdded ? (
                                                                <>
                                                                    <Check className="w-3 h-3 stroke-[3]" />
                                                                    <span>Added</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <ShoppingCart className="w-3 h-3" />
                                                                    <span>Add</span>
                                                                </>
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <a
                                                            href={waUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-[#25D366]/15 text-[#15803d] hover:bg-[#25D366]/25 transition-colors"
                                                            title="Enquire on WhatsApp"
                                                        >
                                                            <WhatsappIcon size={12} />
                                                            <span>WP</span>
                                                        </a>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDropdownOpen(false);
                                            router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
                                        }}
                                        className="w-full py-2.5 text-[12px] font-semibold text-[#bfa81f] hover:bg-[#bfa81f]/5 transition-colors border-t border-black/[0.06] cursor-pointer"
                                    >
                                        See all results for &ldquo;{searchQuery.trim()}&rdquo; →
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Wishlist heart */}
                <button
                    type="button"
                    onClick={openWishlistDrawer}
                    aria-label="Open wishlist"
                    className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-black/[0.06] transition-colors cursor-pointer"
                >
                    <Heart className="w-[21px] h-[21px] text-black/75" strokeWidth={1.8} />
                    {wishlistCount > 0 && (
                        <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-[3px] bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                            {wishlistCount > 9 ? '9+' : wishlistCount}
                        </span>
                    )}
                </button>

                {/* Account icon */}
                <Link
                    href="/contact"
                    aria-label="Account"
                    className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-black/[0.06] transition-colors"
                >
                    <User className="w-[21px] h-[21px] text-black/75" strokeWidth={1.8} />
                </Link>
            </div>
        </header>
    );
}
