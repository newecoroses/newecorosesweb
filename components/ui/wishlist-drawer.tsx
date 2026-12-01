'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingCart, Trash2, UserCheck, LogIn } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist-context';
import { useCart } from '@/lib/cart-context';
import AuthDrawer from '@/components/cart/auth-drawer';

export default function WishlistDrawer() {
    const {
        items,
        user,
        isDrawerOpen,
        closeDrawer,
        removeFromWishlist,
        refreshUser,
    } = useWishlist();
    const { addItem, openDrawer: openCartDrawer } = useCart();
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const handleMoveToCart = (item: typeof items[0]) => {
        addItem({
            id: item.id,
            name: item.name,
            slug: item.slug,
            price: item.price,
            image_url: item.image_url,
        });
        closeDrawer();
        openCartDrawer();
    };

    return (
        <>
            <AnimatePresence>
                {isDrawerOpen && (
                    <div className="fixed inset-0 z-[990] flex justify-end">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={closeDrawer}
                            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                        />

                        {/* Drawer Panel */}
                        <motion.aside
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                            className="relative z-[991] w-full max-w-[420px] h-full bg-white shadow-2xl flex flex-col"
                        >
                            {/* Header */}
                            <div className="px-6 py-4 border-b border-black/[0.08] flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                                        <Heart size={18} className="fill-rose-500 text-rose-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-extrabold text-[#111] tracking-tight leading-none">
                                            Your Wishlist
                                        </h2>
                                        <p className="text-[11px] text-[#666] font-medium mt-1">
                                            {items.length} {items.length === 1 ? 'saved item' : 'saved items'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeDrawer}
                                    className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-[#333] flex items-center justify-center transition-colors cursor-pointer"
                                    aria-label="Close wishlist"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Account Status Banner */}
                            <div className="px-6 py-2.5 bg-zinc-50 border-b border-black/[0.06] flex items-center justify-between gap-2">
                                {user ? (
                                    <div className="flex items-center gap-2 min-w-0">
                                        <UserCheck size={14} className="text-emerald-600 flex-shrink-0" />
                                        <span className="text-[11.5px] text-zinc-700 truncate">
                                            Saved to <strong className="text-[#111]">{user.name}</strong> ({user.email})
                                        </span>
                                    </div>
                                ) : (
                                    <>
                                        <span className="text-[11.5px] text-zinc-600">
                                            Sign in to save wishlist to your account
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setIsAuthOpen(true)}
                                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#bfa81f] hover:underline flex-shrink-0 cursor-pointer"
                                        >
                                            <LogIn size={12} />
                                            Sign In
                                        </button>
                                    </>
                                )}
                            </div>

                            {/* Items List */}
                            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                                {items.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                        <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mb-4">
                                            <Heart size={24} />
                                        </div>
                                        <h3 className="text-base font-bold text-[#111] mb-1">
                                            Your wishlist is empty
                                        </h3>
                                        <p className="text-xs text-[#666] max-w-[240px] leading-relaxed mb-5">
                                            Tap the heart on any bouquet or luxury hamper to save it for later.
                                        </p>
                                        <Link
                                            href="/shop"
                                            onClick={closeDrawer}
                                            className="px-5 py-2.5 rounded-xl bg-[#111] hover:bg-black text-white text-xs font-bold transition-colors"
                                        >
                                            Explore Bouquets
                                        </Link>
                                    </div>
                                ) : (
                                    items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex gap-3.5 p-3 rounded-2xl border border-black/[0.08] bg-white hover:border-black/[0.16] transition-all"
                                        >
                                            <Link
                                                href={`/product/${item.slug}`}
                                                onClick={closeDrawer}
                                                className="relative w-20 h-24 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0"
                                            >
                                                <Image
                                                    src={item.image_url || '/images/placeholder.webp'}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover"
                                                    sizes="80px"
                                                />
                                            </Link>

                                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                                <div>
                                                    <div className="flex items-start justify-between gap-2">
                                                        <Link
                                                            href={`/product/${item.slug}`}
                                                            onClick={closeDrawer}
                                                            className="text-sm font-bold text-[#111] hover:text-[#bfa81f] transition-colors line-clamp-2 leading-snug"
                                                        >
                                                            {item.name}
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFromWishlist(item.id)}
                                                            className="text-zinc-400 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-50 transition-colors flex-shrink-0 cursor-pointer"
                                                            aria-label="Remove from wishlist"
                                                            title="Remove"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>

                                                    <div className="flex items-center gap-2 mt-1">
                                                        {item.price && item.price > 0 ? (
                                                            <>
                                                                <span className="text-sm font-extrabold text-[#111]">
                                                                    ₹{item.price.toLocaleString('en-IN')}
                                                                </span>
                                                                {item.original_price && item.original_price > item.price && (
                                                                    <span className="text-xs text-zinc-400 line-through">
                                                                        ₹{item.original_price.toLocaleString('en-IN')}
                                                                    </span>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <span className="text-xs font-semibold text-amber-700">
                                                                Price on Request
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {item.price && item.price > 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMoveToCart(item)}
                                                        className="mt-2 w-full h-8 rounded-lg bg-[#111] hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                                    >
                                                        <ShoppingCart size={13} />
                                                        <span>Add to Cart</span>
                                                    </button>
                                                ) : (
                                                    <Link
                                                        href={`/product/${item.slug}`}
                                                        onClick={closeDrawer}
                                                        className="mt-2 w-full h-8 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                                                    >
                                                        <span>View &amp; Enquire</span>
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            {isAuthOpen && (
                <AuthDrawer
                    isOpen={isAuthOpen}
                    onClose={() => setIsAuthOpen(false)}
                    onSuccess={() => {
                        setIsAuthOpen(false);
                        window.dispatchEvent(new Event('ner:auth-changed'));
                        refreshUser();
                    }}
                />
            )}
        </>
    );
}
