'use client';

import { useState, useEffect, memo } from 'react';
import Image from 'next/image';
import { safeImageSrc } from '@/lib/supabase';
import Link from 'next/link';
import { Plus, Check, Star, ShoppingCart, Heart } from 'lucide-react';
import { fetchWhatsappSettings } from '@/lib/supabase';
import { trackEnquiry } from '@/lib/analytics';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';

export interface Product {
    id: string;
    name: string;
    price?: number | null;
    original_price?: number | null;
    image_url: string;
    images?: string[];
    image_scale?: number;
    slug: string;
    stock: number;
    tag?: string;
    item_count?: number;
}

const FALLBACK_PHONE = '919936911611';
let sharedWhatsappPhone = FALLBACK_PHONE;
let whatsappFetchStarted = false;

// Tiny 1×1 blurred placeholder so images have a warm background while loading
const BLUR_PLACEHOLDER =
    'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABgUE/8QAIBAAAQMEAwEAAAAAAAAAAAAAAQIDBAUREiFRYf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwozNNiuqitq0rSiP2ghAA2+NQAAAAASUVORK5CYII=';

import { resolveProductPricing, computeOriginalPrice } from '@/lib/pricing-utils';

export { computeOriginalPrice };

export function getProductPriceInfo(product: {
    id?: string;
    slug?: string;
    name?: string;
    price?: number | null;
    original_price?: number | null;
    tag?: string;
}) {
    const key = product.slug || product.name || product.id || 'ner-product';
    const pricing = resolveProductPricing(product.price, product.original_price, key);

    const rating = 5;
    const reviewCount = 80 + (((product.name?.length || 5) * 7) % 65);
    const ordersPastMonth = 450 + (((product.name?.length || 5) * 23) % 350);

    return {
        hasPrice: pricing.hasPrice,
        price: pricing.price,
        originalPrice: pricing.originalPrice,
        discountPercent: pricing.discountPercent,
        rating,
        reviewCount,
        ordersPastMonth
    };
}

function ProductCardInner({ product, index = 0 }: { product: Product; index?: number }) {
    const [isHovered, setIsHovered] = useState(false);
    const [currentImageIdx, setCurrentImageIdx] = useState(0);
    const [justAdded, setJustAdded] = useState(false);
    const [whatsappPhone, setWhatsappPhone] = useState(sharedWhatsappPhone);
    const { addItem, getItemQuantity, openAddonModal } = useCart();
    const { isWishlisted, toggleWishlist } = useWishlist();
    const cartQuantity = getItemQuantity(product.id);
    const wishlisted = isWishlisted(product.id);

    useEffect(() => {
        if (whatsappFetchStarted && sharedWhatsappPhone !== whatsappPhone) {
            setWhatsappPhone(sharedWhatsappPhone);
            return;
        }
        whatsappFetchStarted = true;
        fetchWhatsappSettings()
            .then((s) => {
                if (s?.phone_number) {
                    const clean = s.phone_number.replace(/\D/g, '');
                    sharedWhatsappPhone = clean;
                    if (clean !== whatsappPhone) setWhatsappPhone(clean);
                }
            })
            .catch(() => {});
    }, []);

    const whatsappMsg = `Hi, I'm interested in ${product.name}. Is it available for delivery today?\n\nProduct: https://www.newecoroses.com/product/${product.slug}`;
    const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(whatsappMsg)}`;

    // Extract images, deduplicated, main image first
    const allImages = [...new Set([product.image_url, ...(Array.isArray(product.images) ? product.images : [])])]
        .filter((img): img is string => typeof img === 'string' && img.length > 0 && !img.startsWith('HIDDEN::'));

    const primaryImage = safeImageSrc(allImages[0] || '/images/placeholder.webp');
    const [imgSrc, setImgSrc] = useState(primaryImage);
    const [retried, setRetried] = useState(false);

    useEffect(() => {
        setImgSrc(primaryImage);
        setRetried(false);
    }, [primaryImage]);
    const hoverImage = allImages[1] ? safeImageSrc(allImages[1]) : null;

    // Priority load the first 6 cards (above-the-fold)
    const isPriority = index < 6;

    const { hasPrice, price, originalPrice, discountPercent, rating, reviewCount } = getProductPriceInfo(product);

    // Dynamic tag styling
    const tagInfo = (() => {
        if (!product.tag || product.tag === 'Standard') return null;
        const lower = product.tag.toLowerCase();
        if (lower.includes('best') || lower.includes('bestseller')) {
            return { label: 'Bestseller', bg: 'bg-[#581c87] text-white' };
        }
        if (lower.includes('new')) {
            return { label: 'New Arrival', bg: 'bg-[#1d4ed8] text-white' };
        }
        if (lower.includes('trend')) {
            return { label: 'Trending', bg: 'bg-amber-600 text-white' };
        }
        if (lower.includes('feature')) {
            return null;
        }
        if (lower.includes('sale')) {
            return { label: 'Sale', bg: 'bg-rose-600 text-white' };
        }
        if (lower.includes('limit')) {
            return { label: 'Limited Edition', bg: 'bg-emerald-700 text-white' };
        }
        if (lower.includes('luxe') || lower.includes('luxury')) {
            return { label: 'LUXE', bg: 'bg-[#18181b] text-white' };
        }
        if (lower.includes('season')) {
            return { label: 'Seasonal', bg: 'bg-[#047857] text-white' };
        }
        return { label: product.tag, bg: 'bg-rose-100 text-rose-800' };
    })();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            image_url: product.image_url,
            price: hasPrice ? price : null,
        });
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1200);
    };

    const handleBuyNow = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!hasPrice) return; // no-price products cannot proceed to checkout
        openAddonModal({
            id: product.id,
            name: product.name,
            slug: product.slug,
            image_url: product.image_url,
            price: price,
        }, true);
    };

    return (
        <div
            className="group flex flex-col h-full bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden relative"
        >
            {/* ── Image Container with Dot Indicators ── */}
            <div
                className="relative aspect-square w-full overflow-hidden bg-[#faf7f2] select-none cursor-pointer"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => { setIsHovered(false); setCurrentImageIdx(0); }}
            >
                <Link
                    href={`/product/${product.slug}`}
                    className="block w-full h-full relative"
                    onMouseMove={(e) => {
                        if (allImages.length > 1) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = e.clientX - rect.left;
                            const percentage = x / rect.width;
                            const idx = Math.min(Math.floor(percentage * Math.min(allImages.length, 4)), allImages.length - 1);
                            setCurrentImageIdx(Math.max(0, idx));
                        }
                    }}
                >
                    {/* Primary Image */}
                    <Image
                        src={imgSrc}
                        alt={product.name}
                        fill
                        priority={isPriority}
                        loading={isPriority ? 'eager' : 'lazy'}
                        placeholder="blur"
                        blurDataURL={BLUR_PLACEHOLDER}
                        onError={() => {
                            if (!retried && primaryImage && !primaryImage.includes('/images/placeholder')) {
                                setRetried(true);
                                const sep = primaryImage.includes('?') ? '&' : '?';
                                setImgSrc(`${primaryImage}${sep}r=1`);
                            } else {
                                setImgSrc('/images/placeholder.webp');
                            }
                        }}
                        className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${currentImageIdx === 0 ? 'opacity-100' : 'opacity-0'}`}
                        style={product.image_scale && product.image_scale !== 1 ? { transform: `scale(${product.image_scale})` } : undefined}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />

                    {/* Hover Image */}
                    {hoverImage && isHovered && (
                        <Image
                            src={hoverImage}
                            alt={`${product.name} view`}
                            fill
                            loading="eager"
                            placeholder="blur"
                            blurDataURL={BLUR_PLACEHOLDER}
                            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 absolute inset-0 ${currentImageIdx > 0 ? 'opacity-100' : 'opacity-0'}`}
                            style={product.image_scale && product.image_scale !== 1 ? { transform: `scale(${product.image_scale})` } : undefined}
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                    )}

                    {/* Carousel Indicator Dots */}
                    {allImages.length > 1 && (
                        <div className="absolute bottom-2.5 left-0 right-0 flex justify-center items-center gap-1.5 z-10 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity">
                            {allImages.slice(0, 4).map((_, i) => (
                                <span
                                    key={i}
                                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                        currentImageIdx === i ? 'bg-black/80' : 'bg-white/70 shadow-xs'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </Link>

                {/* Wishlist Heart Toggle */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist({
                            id: product.id,
                            name: product.name,
                            slug: product.slug,
                            price: price || 0,
                            original_price: originalPrice,
                            image_url: primaryImage,
                            tag: product.tag,
                        });
                    }}
                    aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
                        wishlisted
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/95 hover:bg-white text-zinc-700 hover:text-rose-500'
                    }`}
                >
                    <Heart size={15} className={wishlisted ? 'fill-white text-white' : ''} />
                </button>
            </div>

            {/* ── Product Info & Pricing ── */}
            <div className="p-3 sm:p-3.5 flex flex-col flex-grow justify-between bg-white">
                <div>
                    {/* Title: Cormorant Garamond */}
                    <Link href={`/product/${product.slug}`} className="block">
                        <h3 
                            style={{ fontFamily: "'Cormorant Garamond', Garamond, Georgia, serif" }} 
                            className="font-cormorant text-[16px] sm:text-[17px] font-semibold text-[#1c1917] group-hover:text-primary transition-colors line-clamp-1 leading-snug"
                        >
                            {product.name}
                        </h3>
                    </Link>

                    {/* Tag Badge & Rating Row */}
                    <div className="font-dm-sans flex items-center justify-between gap-2 mt-1.5 mb-1.5 min-h-[20px]">
                        {tagInfo ? (
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-[3px] text-[9.5px] font-bold uppercase tracking-wider ${tagInfo.bg}`}>
                                {tagInfo.label}
                            </span>
                        ) : (
                            <span />
                        )}

                        {/* Rating Badge */}
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#1c1917] ml-auto">
                            <Star size={11} className="text-[#15803d] fill-[#15803d]" />
                            <span>{rating}</span>
                            <span className="text-gray-300 font-light">|</span>
                            <span className="text-gray-500 font-normal text-[10.5px]">{reviewCount}</span>
                        </div>
                    </div>

                    {/* Price Display: DM Sans */}
                    <div className="font-dm-sans flex items-baseline gap-1.5 mb-2 min-h-[22px]">
                        {hasPrice ? (
                            <>
                                <span className="font-dm-sans text-[14px] sm:text-[15px] font-semibold text-[#1c1917]">
                                    ₹{price}
                                </span>
                                {originalPrice > price && (
                                    <>
                                        <span className="font-dm-sans text-[11px] text-gray-400 line-through">
                                            ₹{originalPrice}
                                        </span>
                                        {discountPercent > 0 && (
                                            <span className="font-dm-sans text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1 rounded">
                                                {discountPercent}% OFF
                                            </span>
                                        )}
                                    </>
                                )}
                            </>
                        ) : (
                            <span className="font-dm-sans text-[11px] font-medium text-gray-500 italic">
                                Price on Request
                            </span>
                        )}
                    </div>
                </div>

                {/* ── Action Buttons: DM Sans Medium ── */}
                <div className="font-dm-sans font-medium pt-2 border-t border-gray-100 flex items-center gap-1.5">
                    {/* Add to Cart */}
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        className={`font-dm-sans font-medium flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl transition-all duration-200 text-[11px] flex-shrink-0 cursor-pointer border active:scale-95 ${
                            justAdded
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                : cartQuantity > 0
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-white text-[#1c1917] border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                        }`}
                        title={cartQuantity > 0 ? `${cartQuantity} in Cart` : 'Add to Cart'}
                    >
                        {justAdded ? (
                            <>
                                <Check size={12} className="stroke-[3]" />
                                <span>Added</span>
                            </>
                        ) : (
                            <>
                                <Plus size={12} className="stroke-[2.5]" />
                                <span>{cartQuantity > 0 ? `Cart (${cartQuantity})` : 'Cart'}</span>
                            </>
                        )}
                    </button>

                    {/* Secondary Action: Buy Now */}
                    {hasPrice ? (
                        <button
                            type="button"
                            onClick={handleBuyNow}
                            className="font-dm-sans font-medium flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-[#bfa81f] hover:bg-[#a89216] border border-[#a89216] text-white text-[11px] transition-all active:scale-95 shadow-2xs cursor-pointer"
                            title="Buy Now"
                        >
                            <ShoppingCart size={12} />
                            <span>Buy Now</span>
                        </button>
                    ) : (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                                e.stopPropagation();
                                trackEnquiry(product.name, 'card_whatsapp');
                            }}
                            className="font-dm-sans font-medium flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl bg-[#bfa81f] hover:bg-[#a89216] text-white text-[11px] transition-all duration-200 active:scale-95 shadow-2xs group/wa"
                            title="Enquire on WhatsApp"
                        >
                            <svg className="w-3.5 h-3.5 fill-white group-hover/wa:scale-110 transition-transform flex-shrink-0" viewBox="0 0 24 24">
                                <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.763.459 3.485 1.332 5.001L2 22l5.127-1.343c1.465.799 3.116 1.22 4.881 1.22.004 0 .007 0 .011 0 5.504 0 9.988-4.478 9.989-9.985 0-2.668-1.039-5.176-2.927-7.062A9.923 9.923 0 0 0 12.012 2zm5.66 14.195c-.237.667-1.376 1.272-1.9 1.346-.494.07-1.134.1-3.32-.806-2.797-1.159-4.597-4.004-4.737-4.191-.14-.187-1.136-1.514-1.136-2.887 0-1.373.719-2.05.976-2.332.257-.282.561-.353.748-.353.187 0 .374.002.537.01.173.008.406-.065.635.485.237.569.807 1.97.877 2.112.07.141.117.306.023.493-.094.187-.14.305-.281.47-.14.165-.295.369-.422.496-.14.141-.286.295-.123.575.163.28 0.725 1.196 1.558 1.938 1.07.953 1.973 1.25 2.253 1.39.28.14.444.117.608-.07.163-.187.699-.817.886-1.097.187-.28.374-.235.631-.14.257.094 1.636.77 1.916.91.28.14.468.211.538.328.07.117.07.678-.167 1.345z" />
                            </svg>
                            <span>Enquire</span>
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}

const ProductCard = memo(ProductCardInner);
export default ProductCard;
