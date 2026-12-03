'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X, Plus, Minus, Loader2, Check } from 'lucide-react';
import {
    ADDON_CATEGORIES,
    AddonItem,
    addonHasImage,
    OCCASIONS,
    OCCASION_RECOMMENDATION_MAP
} from '@/lib/addons';
import { useLiveAddons } from '@/lib/use-live-addons';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';

interface AddonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onContinue?: () => void;
}

export default function AddonModal({ isOpen, onClose, onContinue }: AddonModalProps) {
    const router = useRouter();
    const { items: cartItems, addItem, isBuyNowMode, addonModalTargetItem } = useCart();
    const liveAddons = useLiveAddons(isOpen);
    const [activeTab, setActiveTab] = useState<string>('all');
    const [selectedOccasion, setSelectedOccasion] = useState<string>('');
    // Map of addon id -> selected quantity in modal
    const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
    const [isNavigating, setIsNavigating] = useState(false);

    // Reset navigating state and sync stored occasion when modal opens
    useEffect(() => {
        if (isOpen) {
            setIsNavigating(false);
            try {
                const saved = localStorage.getItem('ner_cart_occasion') || '';
                if (saved) {
                    setSelectedOccasion(saved);
                    setActiveTab('occasion');
                } else {
                    setSelectedOccasion('');
                    setActiveTab('all');
                }
            } catch {
                setSelectedOccasion('');
                setActiveTab('all');
            }
        }
    }, [isOpen]);

    const handleSelectOccasion = (occId: string) => {
        if (selectedOccasion === occId) {
            setSelectedOccasion('');
            try {
                localStorage.removeItem('ner_cart_occasion');
            } catch {}
            if (activeTab === 'occasion') {
                setActiveTab('all');
            }
        } else {
            setSelectedOccasion(occId);
            try {
                localStorage.setItem('ner_cart_occasion', occId);
            } catch {}
            setActiveTab('occasion');
        }
    };

    const availableCategories = useMemo(() => {
        const cats: { id: string; label: string; image: string }[] = [];
        if (selectedOccasion) {
            cats.push({
                id: 'occasion',
                label: 'For Occasion',
                image: '/images/cart/recommended-addons-icon.jpg',
            });
        }
        ADDON_CATEGORIES.forEach(cat => {
            if (cat.id === 'all') {
                cats.push(cat);
            } else if (liveAddons.some(item => item.isActive !== false && item.category === cat.id && addonHasImage(item))) {
                cats.push(cat);
            }
        });
        return cats;
    }, [selectedOccasion, liveAddons]);

    const filteredItems = useMemo(() => {
        if (activeTab === 'occasion') {
            const recIds = OCCASION_RECOMMENDATION_MAP[selectedOccasion] || [];
            return recIds
                .map(id => liveAddons.find(a => a.id === id))
                .filter((item): item is AddonItem => Boolean(item && item.isActive !== false && addonHasImage(item)));
        }
        if (activeTab === 'all') {
            return liveAddons.filter(item => item.isActive !== false && addonHasImage(item));
        }
        return liveAddons.filter(item => item.isActive !== false && item.category === activeTab && addonHasImage(item));
    }, [activeTab, selectedOccasion, liveAddons]);

    if (!isOpen) return null;

    const handleAdd = (item: AddonItem) => {
        setSelectedAddons(prev => ({
            ...prev,
            [item.id]: (prev[item.id] || 0) + 1,
        }));
    };

    const handleUpdateQty = (itemId: string, delta: number) => {
        setSelectedAddons(prev => {
            const current = prev[itemId] || 0;
            const updated = current + delta;
            if (updated <= 0) {
                const next = { ...prev };
                delete next[itemId];
                return next;
            }
            return { ...prev, [itemId]: updated };
        });
    };

    const totalSelectedCount = Object.values(selectedAddons).reduce((sum, q) => sum + q, 0);

    const handleProceed = () => {
        if (isNavigating) return;

        // Block checkout for products with no price set
        if (isBuyNowMode && addonModalTargetItem && (addonModalTargetItem.price === null || addonModalTargetItem.price === undefined || Number(addonModalTargetItem.price) <= 0)) {
            onClose();
            const waText = `Hi! I would like to enquire about ${addonModalTargetItem.name}.\n\nProduct: https://www.newecoroses.com/product/${addonModalTargetItem.slug}`;
            window.open(`https://wa.me/919936911611?text=${encodeURIComponent(waText)}`, '_blank', 'noopener,noreferrer');
            return;
        }

        if (!isBuyNowMode && cartItems.some((i) => !i.price || Number(i.price) <= 0)) {
            onClose();
            router.push('/cart');
            return;
        }

        setIsNavigating(true);

        const safetyTimer = setTimeout(() => {
            setIsNavigating(false);
        }, 8000);

        if (selectedOccasion) {
            try {
                localStorage.setItem('ner_cart_occasion', selectedOccasion);
            } catch {}
        }

        if (isBuyNowMode && addonModalTargetItem) {
            // BUY NOW MODE:
            // Do NOT add to global cart.
            // Build the checkout list containing only the clicked product + any chosen addons
            const chosenAddons = Object.entries(selectedAddons).flatMap(([itemId, qty]) => {
                const item = liveAddons.find(a => a.id === itemId && a.isActive !== false);
                if (item && qty > 0) {
                    return [{
                        id: item.id,
                        name: item.name,
                        slug: item.id,
                        image_url: item.image_url,
                        price: item.price,
                        quantity: qty,
                    }];
                }
                return [];
            });

            const buyNowCheckoutList = [
                { ...addonModalTargetItem, quantity: 1 },
                ...chosenAddons
            ];

            try {
                sessionStorage.setItem('ner_buy_now', JSON.stringify(buyNowCheckoutList));
            } catch {}

            setSelectedAddons({});

            const urlParams = new URLSearchParams({
                buyNow: 'true',
                productId: addonModalTargetItem.id,
                name: addonModalTargetItem.name,
                price: String(addonModalTargetItem.price || 0),
                image: addonModalTargetItem.image_url || '',
                slug: addonModalTargetItem.slug || '',
            });

            setTimeout(() => {
                onClose();
                clearTimeout(safetyTimer);
            }, 300);

            router.push(`/checkout?${urlParams.toString()}`);
            return;
        }

        // Add all selected items into global cart
        Object.entries(selectedAddons).forEach(([itemId, qty]) => {
            const item = liveAddons.find(a => a.id === itemId && a.isActive !== false);
            if (item && qty > 0) {
                for (let i = 0; i < qty; i++) {
                    addItem({
                        id: item.id,
                        name: item.name,
                        slug: item.id,
                        image_url: item.image_url,
                        price: item.price,
                    });
                }
            }
        });

        setSelectedAddons({});

        setTimeout(() => {
            onClose();
            clearTimeout(safetyTimer);
        }, 300);

        if (onContinue) {
            onContinue();
        } else {
            router.push('/checkout');
        }
    };

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div
                className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* ── Modal Header ── */}
                <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-gray-100 shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="relative w-7 h-7 rounded-lg overflow-hidden flex-shrink-0 shadow-2xs border border-black/10">
                            <Image
                                src="/images/cart/make-it-extra-special.jpg"
                                alt="Make It Extra Special"
                                fill
                                className="object-cover"
                                sizes="28px"
                            />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-[#1c1917] tracking-tight leading-tight">
                                Make It Extra Special!
                            </h2>
                            <p className="text-[11px] text-[#666] leading-none hidden sm:block">
                                Add matching celebrations, cakes, and keepsakes to your order
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full border border-gray-300 hover:border-black text-gray-500 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* ── Occasion Selector Strip ── */}
                <div className="bg-[#faf9f6] border-b border-gray-100 px-4 sm:px-6 py-2 shrink-0">
                    <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                            <div className="relative w-4 h-4 rounded-md overflow-hidden flex-shrink-0 border border-black/10 shadow-2xs">
                                <Image
                                    src="/images/cart/occasion-icon.jpg"
                                    alt="Occasion"
                                    fill
                                    className="object-cover"
                                    sizes="16px"
                                />
                            </div>
                            <span className="text-[11.5px] font-bold text-[#1c1917]">
                                Select Occasion for Curated Recommendations:
                            </span>
                        </div>
                        {selectedOccasion && (
                            <button
                                type="button"
                                onClick={() => handleSelectOccasion('')}
                                className="text-[11px] text-gray-500 hover:text-black font-semibold underline cursor-pointer"
                            >
                                Show All
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                        {OCCASIONS.map(occ => {
                            const isSelected = selectedOccasion === occ.id;
                            return (
                                <button
                                    key={occ.id}
                                    type="button"
                                    onClick={() => handleSelectOccasion(occ.id)}
                                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border flex-shrink-0 text-xs font-semibold transition-all cursor-pointer ${
                                        isSelected
                                            ? 'bg-black text-white border-black shadow-xs'
                                            : 'bg-white text-gray-700 border-gray-200 hover:border-black/30 shadow-2xs'
                                    }`}
                                >
                                    <div className="w-4 h-4 rounded-md overflow-hidden flex-shrink-0 relative">
                                        <Image
                                            src={occ.image}
                                            alt={occ.label}
                                            fill
                                            className="object-cover"
                                            sizes="16px"
                                        />
                                    </div>
                                    <span className="whitespace-nowrap">{occ.label}</span>
                                    {isSelected && <Check size={11} className="stroke-[3.5]" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Category Tabs Horizontal Scrollbar ── */}
                <div className="border-b border-gray-100 bg-white px-4 pt-3 pb-3 overflow-x-auto no-scrollbar flex items-start gap-3 sm:gap-5 flex-nowrap shrink-0 min-h-[86px]">
                    {availableCategories.map(cat => {
                        const isActive = activeTab === cat.id;
                        return (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setActiveTab(cat.id)}
                                className={`flex flex-col items-center gap-1.5 flex-shrink-0 min-w-[68px] sm:min-w-[76px] cursor-pointer transition-all group ${
                                    isActive ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                                }`}
                            >
                                <div
                                    className={`w-11 h-11 rounded-full flex items-center justify-center overflow-hidden border transition-all relative ${
                                        isActive
                                            ? 'ring-2 ring-black ring-offset-2 scale-105 shadow-xs border-black bg-white'
                                            : 'border-gray-200 group-hover:border-gray-400 bg-gray-50'
                                    }`}
                                >
                                    {cat.image ? (
                                        <Image
                                            src={cat.image}
                                            alt={cat.label}
                                            fill
                                            className="object-cover"
                                            sizes="44px"
                                        />
                                    ) : (
                                        <span className="text-xs font-bold text-gray-700">{cat.label.slice(0, 2)}</span>
                                    )}
                                </div>
                                <span
                                    className={`text-[11px] leading-tight text-center whitespace-nowrap block max-w-[85px] truncate transition-colors ${
                                        isActive ? 'text-black font-bold' : 'text-gray-600 font-medium'
                                    }`}
                                    title={cat.label}
                                >
                                    {cat.label}
                                </span>
                                {isActive && (
                                    <span className="w-5 h-0.5 rounded-full bg-black -mt-0.5" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* ── Products Grid ── */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white">
                    {filteredItems.length === 0 ? (
                        <div className="py-12 text-center text-gray-500 text-sm">
                            No add-on items available in this category.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
                            {filteredItems.map(item => {
                                const qty = selectedAddons[item.id] || 0;
                                return (
                                    <div
                                        key={item.id}
                                        className="border border-gray-200 rounded-xl p-2.5 flex flex-col justify-between hover:shadow-xs transition-shadow bg-white"
                                    >
                                        {/* Image */}
                                        <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-gray-50 mb-2">
                                            <Image
                                                src={item.image_url || '/images/placeholder.webp'}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                                sizes="160px"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/images/placeholder.webp';
                                                }}
                                            />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 flex flex-col justify-between">
                                            <h3 className="text-xs font-medium text-[#1c1917] line-clamp-2 leading-snug min-h-[32px] mb-2">
                                                {item.name}
                                            </h3>

                                            <div className="flex items-center justify-between gap-1 mt-auto">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-xs font-bold text-[#1c1917]">
                                                        ₹{item.price}
                                                    </span>
                                                    {item.originalPrice && (
                                                        <span className="text-[10px] text-gray-400 line-through">
                                                            ₹{item.originalPrice}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* ADD button or Quantity Stepper */}
                                                {qty === 0 ? (
                                                    <button
                                                        onClick={() => handleAdd(item)}
                                                        className="px-3 py-1 rounded-md border border-black text-black hover:bg-black hover:text-white text-[11px] font-bold uppercase transition-colors cursor-pointer"
                                                    >
                                                        ADD
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center border border-black rounded-md overflow-hidden bg-white">
                                                        <button
                                                            onClick={() => handleUpdateQty(item.id, -1)}
                                                            className="px-1.5 py-1 text-black hover:bg-gray-100 transition-colors cursor-pointer"
                                                        >
                                                            <Minus size={11} />
                                                        </button>
                                                        <span className="px-1.5 text-xs font-bold text-black">
                                                            {qty}
                                                        </span>
                                                        <button
                                                            onClick={() => handleUpdateQty(item.id, 1)}
                                                            className="px-1.5 py-1 text-black hover:bg-gray-100 transition-colors cursor-pointer"
                                                        >
                                                            <Plus size={11} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ── Sticky Bottom Action Bar ── */}
                <div className="p-3.5 sm:p-4 border-t border-gray-100 bg-white flex justify-end items-center gap-3 shrink-0">
                    {totalSelectedCount === 0 ? (
                        <button
                            onClick={handleProceed}
                            disabled={isNavigating}
                            className="px-6 py-2.5 rounded-lg border border-black text-black hover:bg-black hover:text-white text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isNavigating ? (
                                <>
                                    <Loader2 size={14} className="animate-spin text-black" />
                                    <span>Proceeding to Checkout...</span>
                                </>
                            ) : (
                                'Skip & Continue'
                            )}
                        </button>
                    ) : (
                        <button
                            onClick={handleProceed}
                            disabled={isNavigating}
                            className="px-7 py-2.5 rounded-lg bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isNavigating ? (
                                <>
                                    <Loader2 size={14} className="animate-spin text-white" />
                                    <span>Proceeding to Checkout...</span>
                                </>
                            ) : (
                                `Continue • ${totalSelectedCount} ${totalSelectedCount === 1 ? 'Add-on' : 'Add-ons'}`
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
