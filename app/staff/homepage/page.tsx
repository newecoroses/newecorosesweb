'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
    Sparkles, ArrowUp, ArrowDown, Plus, Trash2, CheckCircle2,
    AlertCircle, Search, RefreshCw, Lock, ExternalLink, Flame, Star, Package, X
} from 'lucide-react';
import { StaffPermissions } from '@/lib/staff-auth';
import { getStaffCache, setStaffCache, enqueueStaffMutation } from '@/lib/staff-cache';

interface ProductSummary {
    id: string;
    name: string;
    slug: string;
    tag?: string;
    image_url: string;
    stock: number;
    is_visible: boolean;
    is_featured: boolean;
    sort_order: number;
}

interface StaffHomepageCache {
    featured: ProductSummary[];
    newArrivals: ProductSummary[];
    bestSellers: ProductSummary[];
    trending: ProductSummary[];
    allProducts: ProductSummary[];
}

export default function StaffHomepagePage() {
    const cachedHome = getStaffCache<StaffHomepageCache>('staff_homepage');
    const cachedStaff = getStaffCache<{ permissions?: StaffPermissions }>('staff_auth');

    const [permissions, setPermissions] = useState<StaffPermissions | null>(() => cachedStaff?.permissions || null);
    const [featured, setFeatured] = useState<ProductSummary[]>(() => cachedHome?.featured || []);
    const [newArrivals, setNewArrivals] = useState<ProductSummary[]>(() => cachedHome?.newArrivals || []);
    const [bestSellers, setBestSellers] = useState<ProductSummary[]>(() => cachedHome?.bestSellers || []);
    const [trending, setTrending] = useState<ProductSummary[]>(() => cachedHome?.trending || []);
    const [allProducts, setAllProducts] = useState<ProductSummary[]>(() => cachedHome?.allProducts || []);

    const [activeTab, setActiveTab] = useState<'featured' | 'new_arrivals' | 'best_sellers' | 'trending'>('featured');
    const [loading, setLoading] = useState(() => !cachedHome);
    const [searchAdd, setSearchAdd] = useState('');
    const [isAddPickerOpen, setIsAddPickerOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3500);
    };

    const syncCache = (patch: Partial<StaffHomepageCache>) => {
        const current = getStaffCache<StaffHomepageCache>('staff_homepage') || {
            featured,
            newArrivals,
            bestSellers,
            trending,
            allProducts,
        };
        setStaffCache<StaffHomepageCache>('staff_homepage', {
            featured: patch.featured ?? current.featured,
            newArrivals: patch.newArrivals ?? current.newArrivals,
            bestSellers: patch.bestSellers ?? current.bestSellers,
            trending: patch.trending ?? current.trending,
            allProducts: patch.allProducts ?? current.allProducts,
        });
    };

    const loadData = useCallback(async (silent = false) => {
        if (!silent && !getStaffCache<StaffHomepageCache>('staff_homepage')) {
            setLoading(true);
        }
        try {
            const [authRes, res] = await Promise.all([
                cachedStaff?.permissions ? Promise.resolve(null) : fetch('/api/staff/auth'),
                fetch('/api/staff/homepage', { cache: 'no-store' }),
            ]);
            if (authRes && authRes.ok) {
                const authData = await authRes.json();
                setPermissions(authData.staff?.permissions || null);
                if (authData.staff) setStaffCache('staff_auth', authData.staff);
            }

            if (res.ok) {
                const data = await res.json();
                const nextCache: StaffHomepageCache = {
                    featured: data.featured || [],
                    newArrivals: data.newArrivals || [],
                    bestSellers: data.bestSellers || [],
                    trending: data.trending || [],
                    allProducts: data.allProducts || [],
                };
                setFeatured(nextCache.featured);
                setNewArrivals(nextCache.newArrivals);
                setBestSellers(nextCache.bestSellers);
                setTrending(nextCache.trending);
                setAllProducts(nextCache.allProducts);
                setStaffCache('staff_homepage', nextCache);
            }
        } catch (err) {
            console.error('Failed to load homepage data:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData(Boolean(cachedHome));
    }, [loadData]);

    // Reorder featured products (0ms optimistic)
    const handleMoveFeatured = (index: number, direction: 'up' | 'down') => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= featured.length) return;

        const prevSnapshot = [...featured];
        const updated = [...featured];
        const temp = updated[index];
        updated[index] = updated[targetIndex];
        updated[targetIndex] = temp;

        const reordered = updated.map((item, idx) => ({
            ...item,
            sort_order: idx + 1,
        }));

        setFeatured(reordered);
        syncCache({ featured: reordered });
        showToast('Homepage display order updated!');

        enqueueStaffMutation('staff_homepage', async () => {
            try {
                const res = await fetch('/api/staff/homepage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'reorder',
                        items: reordered.map(item => ({ id: item.id, sort_order: item.sort_order })),
                    }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch (err) {
                console.error('Reorder error:', err);
                setFeatured(prevSnapshot);
                syncCache({ featured: prevSnapshot });
                showToast('Failed to save display order — reverted.');
            }
        });
    };

    // Toggle featured on/off (0ms optimistic)
    const handleRemoveFromFeatured = (product: ProductSummary) => {
        const prevFeatured = [...featured];
        const nextFeatured = featured.filter(p => p.id !== product.id);
        setFeatured(nextFeatured);
        syncCache({ featured: nextFeatured });
        showToast(`"${product.name}" removed from homepage featured.`);

        enqueueStaffMutation('staff_homepage', async () => {
            try {
                const res = await fetch('/api/staff/homepage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'toggle_featured',
                        productId: product.id,
                        productName: product.name,
                        is_featured: false,
                    }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setFeatured(prevFeatured);
                syncCache({ featured: prevFeatured });
                showToast(`Failed to remove "${product.name}" — reverted.`);
            }
        });
    };

    const handleAddToFeatured = (product: ProductSummary) => {
        const prevFeatured = [...featured];
        const already = featured.some(p => p.id === product.id);
        const nextFeatured = already
            ? featured
            : [...featured, { ...product, is_featured: true, sort_order: featured.length + 1 }];
        setFeatured(nextFeatured);
        syncCache({ featured: nextFeatured });
        setIsAddPickerOpen(false);
        setSearchAdd('');
        showToast(`"${product.name}" added to homepage featured!`);

        enqueueStaffMutation('staff_homepage', async () => {
            try {
                const res = await fetch('/api/staff/homepage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'toggle_featured',
                        productId: product.id,
                        productName: product.name,
                        is_featured: true,
                    }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setFeatured(prevFeatured);
                syncCache({ featured: prevFeatured });
                showToast(`Failed to add "${product.name}" — reverted.`);
            }
        });
    };

    // Set Section Tag (0ms optimistic)
    const handleSetSectionTag = (product: ProductSummary, newTag: string) => {
        const prevNew = [...newArrivals];
        const prevBest = [...bestSellers];
        const prevTrend = [...trending];

        const cleanProduct = { ...product, tag: newTag };
        const nextNew = newTag === 'New Arrival'
            ? (newArrivals.some(p => p.id === product.id) ? newArrivals : [cleanProduct, ...newArrivals])
            : newArrivals.filter(p => p.id !== product.id);
        const nextBest = newTag === 'Best Seller'
            ? (bestSellers.some(p => p.id === product.id) ? bestSellers : [cleanProduct, ...bestSellers])
            : bestSellers.filter(p => p.id !== product.id);
        const nextTrend = newTag === 'Trending'
            ? (trending.some(p => p.id === product.id) ? trending : [cleanProduct, ...trending])
            : trending.filter(p => p.id !== product.id);

        setNewArrivals(nextNew);
        setBestSellers(nextBest);
        setTrending(nextTrend);
        syncCache({ newArrivals: nextNew, bestSellers: nextBest, trending: nextTrend });
        setIsAddPickerOpen(false);
        setSearchAdd('');
        showToast(
            newTag === 'Standard'
                ? `"${product.name}" removed from section.`
                : `"${product.name}" added to ${newTag}!`
        );

        enqueueStaffMutation('staff_homepage', async () => {
            try {
                const res = await fetch('/api/staff/homepage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'set_tag',
                        productId: product.id,
                        productName: product.name,
                        tag: newTag,
                    }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setNewArrivals(prevNew);
                setBestSellers(prevBest);
                setTrending(prevTrend);
                syncCache({ newArrivals: prevNew, bestSellers: prevBest, trending: prevTrend });
                showToast(`Failed to update "${product.name}" — reverted.`);
            }
        });
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-zinc-500 space-y-3">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#bfa81f]" />
                <p className="text-sm">Loading homepage sections...</p>
            </div>
        );
    }

    if (permissions && !permissions.canManageHomepage) {
        return (
            <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-[#fefce8] border border-[#bfa81f]/30 flex items-center justify-center mx-auto text-[#8a7510]">
                    <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-[#1c1917]">Homepage Management Locked</h2>
                <p className="text-sm text-zinc-600">
                    Your staff account does not currently have permission to edit homepage sections or featured products. Please contact your administrator.
                </p>
                <Link
                    href="/staff/products"
                    className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white font-semibold px-4 py-2 rounded-xl text-xs transition-colors"
                >
                    <Package className="w-4 h-4" /> Go to Product Catalog
                </Link>
            </div>
        );
    }

    // Filter candidate products to add
    const candidateProducts = allProducts.filter(p => {
        if (!searchAdd) return true;
        const q = searchAdd.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
    });

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-[#1c1917] flex items-center gap-2.5">
                        <Sparkles className="w-6 h-6 text-[#bfa81f]" />
                        Homepage Product Management
                    </h1>
                    <p className="text-sm text-zinc-500 mt-1">
                        Curate the products displayed on the live homepage across Featured, New Arrivals, Best Sellers, and Trending sections.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href="/"
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold transition-colors border border-zinc-200 hover:border-[#bfa81f]/50 shadow-xs"
                    >
                        <span>Preview Homepage</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#8a7510]" />
                    </Link>
                </div>
            </div>

            {/* Toast feedback */}
            {toastMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm shadow-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
                <button
                    onClick={() => { setActiveTab('featured'); setIsAddPickerOpen(false); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        activeTab === 'featured'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white text-zinc-600 hover:text-[#1c1917] border border-zinc-200 hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Star className="w-4 h-4" />
                    Featured Best Picks ({featured.length})
                </button>

                <button
                    onClick={() => { setActiveTab('new_arrivals'); setIsAddPickerOpen(false); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        activeTab === 'new_arrivals'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white text-zinc-600 hover:text-[#1c1917] border border-zinc-200 hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Sparkles className="w-4 h-4" />
                    New Arrivals ({newArrivals.length})
                </button>

                <button
                    onClick={() => { setActiveTab('best_sellers'); setIsAddPickerOpen(false); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        activeTab === 'best_sellers'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white text-zinc-600 hover:text-[#1c1917] border border-zinc-200 hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Star className="w-4 h-4" />
                    Best Sellers ({bestSellers.length})
                </button>

                <button
                    onClick={() => { setActiveTab('trending'); setIsAddPickerOpen(false); }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        activeTab === 'trending'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white text-zinc-600 hover:text-[#1c1917] border border-zinc-200 hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Flame className="w-4 h-4" />
                    Trending Now ({trending.length})
                </button>
            </div>

            {/* TAB 1: FEATURED BEST PICKS */}
            {activeTab === 'featured' && (
                <div className="space-y-4">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                        <div>
                            <h2 className="text-base font-bold text-[#1c1917] flex items-center gap-2">
                                <Star className="w-4 h-4 text-[#bfa81f]" />
                                Homepage Curated Best Picks ({featured.length} items)
                            </h2>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                These products appear in the main &ldquo;Our Best Picks&rdquo; showcase on the homepage. Use the arrows to reorder.
                            </p>
                        </div>
                        <button
                            onClick={() => setIsAddPickerOpen(true)}
                            className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Add Product to Featured
                        </button>
                    </div>

                    {featured.length === 0 ? (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center text-zinc-500 space-y-2 shadow-xs">
                            <Star className="w-10 h-10 mx-auto text-[#bfa81f]/50 mb-2" />
                            <p className="text-base font-bold text-[#1c1917]">No featured products selected</p>
                            <p className="text-xs text-zinc-500">Click &ldquo;Add Product to Featured&rdquo; to choose products for the homepage.</p>
                        </div>
                    ) : (
                        <div className="bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-xs">
                            <div className="divide-y divide-zinc-100">
                                {featured.map((p, idx) => (
                                    <div key={p.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#fefce8]/70 transition-colors">
                                        <div className="flex items-center gap-4 min-w-0">
                                            {/* Numeric position */}
                                            <div className="w-7 h-7 rounded-lg bg-[#fefce8] border border-[#bfa81f]/30 flex items-center justify-center text-xs font-bold text-[#8a7510] flex-shrink-0">
                                                #{idx + 1}
                                            </div>

                                            {/* Thumbnail */}
                                            <div className="relative w-12 h-12 rounded-xl bg-[#faf7f2] border border-zinc-200 overflow-hidden flex-shrink-0">
                                                {p.image_url ? (
                                                    <img
                                                        src={p.image_url}
                                                        alt={p.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-400">No img</div>
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <div className="font-semibold text-[#1c1917] truncate max-w-xs sm:max-w-md">
                                                    {p.name}
                                                </div>
                                                <div className="text-xs text-zinc-500 flex items-center gap-2 mt-0.5">
                                                    <span className={p.stock > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                                        {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                                                    </span>
                                                    <span>&bull;</span>
                                                    <span className={p.is_visible ? 'text-emerald-600' : 'text-[#8a7510]'}>
                                                        {p.is_visible ? 'Live' : 'Hidden'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions: Move Up / Down & Remove */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                disabled={idx === 0}
                                                onClick={() => handleMoveFeatured(idx, 'up')}
                                                className="p-1.5 rounded-lg bg-[#faf7f2] hover:bg-[#fefce8] text-zinc-600 border border-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                                title="Move Up"
                                            >
                                                <ArrowUp className="w-4 h-4" />
                                            </button>
                                            <button
                                                disabled={idx === featured.length - 1}
                                                onClick={() => handleMoveFeatured(idx, 'down')}
                                                className="p-1.5 rounded-lg bg-[#faf7f2] hover:bg-[#fefce8] text-zinc-600 border border-zinc-200 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                                                title="Move Down"
                                            >
                                                <ArrowDown className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleRemoveFromFeatured(p)}
                                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                                                title="Remove from Homepage"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: NEW ARRIVALS */}
            {activeTab === 'new_arrivals' && (
                <div className="space-y-4">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                        <div>
                            <h2 className="text-base font-bold text-[#1c1917] flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-[#bfa81f]" />
                                New Arrivals Section ({newArrivals.length} items)
                            </h2>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Products displayed in the &ldquo;Just In: New Arrivals&rdquo; section on the homepage.
                            </p>
                        </div>
                        <button
                            onClick={() => setIsAddPickerOpen(true)}
                            className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Add Product to New Arrivals
                        </button>
                    </div>

                    {newArrivals.length === 0 ? (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center text-zinc-500 shadow-xs">
                            <p className="text-sm font-semibold text-[#1c1917]">No products currently tagged New Arrival.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {newArrivals.map(p => (
                                <div key={p.id} className="bg-white border border-zinc-200 hover:border-[#bfa81f]/50 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xs transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="relative w-12 h-12 rounded-xl bg-[#faf7f2] border border-zinc-200 overflow-hidden flex-shrink-0">
                                            {p.image_url && (
                                                <img
                                                    src={p.image_url}
                                                    alt={p.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp';
                                                    }}
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-[#1c1917] truncate max-w-[180px]">{p.name}</div>
                                            <div className="text-xs text-zinc-500">/{p.slug}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleSetSectionTag(p, 'Standard')}
                                        className="text-xs text-rose-600 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                                        title="Remove from New Arrivals"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: BEST SELLERS */}
            {activeTab === 'best_sellers' && (
                <div className="space-y-4">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                        <div>
                            <h2 className="text-base font-bold text-[#1c1917] flex items-center gap-2">
                                <Star className="w-4 h-4 text-[#bfa81f]" />
                                Best Sellers Section ({bestSellers.length} items)
                            </h2>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Products displayed in the &ldquo;Most Loved: Best Sellers&rdquo; section on the homepage.
                            </p>
                        </div>
                        <button
                            onClick={() => setIsAddPickerOpen(true)}
                            className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Add Product to Best Sellers
                        </button>
                    </div>

                    {bestSellers.length === 0 ? (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center text-zinc-500 shadow-xs">
                            <p className="text-sm font-semibold text-[#1c1917]">No products currently tagged Best Seller.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {bestSellers.map(p => (
                                <div key={p.id} className="bg-white border border-zinc-200 hover:border-[#bfa81f]/50 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xs transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="relative w-12 h-12 rounded-xl bg-[#faf7f2] border border-zinc-200 overflow-hidden flex-shrink-0">
                                            {p.image_url && (
                                                <img
                                                    src={p.image_url}
                                                    alt={p.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp';
                                                    }}
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-[#1c1917] truncate max-w-[180px]">{p.name}</div>
                                            <div className="text-xs text-zinc-500">/{p.slug}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleSetSectionTag(p, 'Standard')}
                                        className="text-xs text-rose-600 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                                        title="Remove from Best Sellers"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 4: TRENDING NOW */}
            {activeTab === 'trending' && (
                <div className="space-y-4">
                    <div className="bg-white border border-zinc-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                        <div>
                            <h2 className="text-base font-bold text-[#1c1917] flex items-center gap-2">
                                <Flame className="w-4 h-4 text-[#bfa81f]" />
                                Trending Now Section ({trending.length} items)
                            </h2>
                            <p className="text-xs text-zinc-500 mt-0.5">
                                Products displayed in the &ldquo;What&apos;s Hot: Trending Now&rdquo; section on the homepage.
                            </p>
                        </div>
                        <button
                            onClick={() => setIsAddPickerOpen(true)}
                            className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                        >
                            <Plus className="w-4 h-4" /> Add Product to Trending
                        </button>
                    </div>

                    {trending.length === 0 ? (
                        <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center text-zinc-500 shadow-xs">
                            <p className="text-sm font-semibold text-[#1c1917]">No products currently tagged Trending.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {trending.map(p => (
                                <div key={p.id} className="bg-white border border-zinc-200 hover:border-[#bfa81f]/50 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xs transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="relative w-12 h-12 rounded-xl bg-[#faf7f2] border border-zinc-200 overflow-hidden flex-shrink-0">
                                            {p.image_url && (
                                                <img
                                                    src={p.image_url}
                                                    alt={p.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp';
                                                    }}
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-[#1c1917] truncate max-w-[180px]">{p.name}</div>
                                            <div className="text-xs text-zinc-500">/{p.slug}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleSetSectionTag(p, 'Standard')}
                                        className="text-xs text-rose-600 hover:text-rose-700 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer"
                                        title="Remove from Trending"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* MODAL: ADD PRODUCT PICKER */}
            {isAddPickerOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
                    <div className="bg-white border border-[#bfa81f]/30 rounded-3xl max-w-xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-5 border-b border-zinc-200 bg-[#faf7f2] flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-[#1c1917]">
                                    Select Product to Add
                                </h3>
                                <p className="text-xs text-zinc-500 mt-0.5">
                                    Target section: <span className="font-semibold text-[#8a7510] uppercase">{activeTab.replace('_', ' ')}</span>
                                </p>
                            </div>
                            <button onClick={() => setIsAddPickerOpen(false)} className="text-zinc-400 hover:text-[#1c1917] cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Search in modal */}
                        <div className="p-4 border-b border-zinc-200 bg-white">
                            <div className="relative">
                                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    autoFocus
                                    placeholder="Search by product name..."
                                    value={searchAdd}
                                    onChange={e => setSearchAdd(e.target.value)}
                                    className="w-full bg-[#faf7f2] border border-zinc-200 rounded-xl pl-10 pr-4 py-2 text-sm text-[#1c1917] placeholder-zinc-400 focus:outline-none focus:border-[#bfa81f]"
                                />
                            </div>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 p-2">
                            {candidateProducts.slice(0, 30).map(p => (
                                <div key={p.id} className="p-3 flex items-center justify-between gap-3 hover:bg-[#fefce8] rounded-xl transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="relative w-10 h-10 rounded-lg bg-[#faf7f2] border border-zinc-200 overflow-hidden flex-shrink-0">
                                            {p.image_url && (
                                                <img
                                                    src={p.image_url}
                                                    alt={p.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp';
                                                    }}
                                                />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-[#1c1917] truncate max-w-xs">{p.name}</div>
                                            <div className="text-xs text-zinc-500 font-mono">/{p.slug}</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            if (activeTab === 'featured') {
                                                handleAddToFeatured(p);
                                            } else if (activeTab === 'new_arrivals') {
                                                handleSetSectionTag(p, 'New Arrival');
                                            } else if (activeTab === 'best_sellers') {
                                                handleSetSectionTag(p, 'Best Seller');
                                            } else if (activeTab === 'trending') {
                                                handleSetSectionTag(p, 'Trending');
                                            }
                                        }}
                                        className="bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                                    >
                                        Select & Add
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
