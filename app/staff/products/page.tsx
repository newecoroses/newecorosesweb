'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import {
    Search,
    Package,
    RefreshCw,
    CheckCircle2,
    X,
    Eye,
    EyeOff,
    Plus,
    Check,
    Edit3,
    RefreshCcw,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    Truck,
    Clock,
    ShoppingBag,
    Tag,
    Layers,
    Trash2,
    Save,
    AlertCircle,
    Info,
    Flower2,
    Heart,
    Star,
    Gift,
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { resolveProductPricing } from '@/lib/pricing-utils';
import { ADDON_CATEGORIES, ADDON_ITEMS, addonHasImage, type AddonItem } from '@/lib/addons';
import { getStaffCache, setStaffCache, enqueueStaffMutation } from '@/lib/staff-cache';
import { writeCachedAddonOverride } from '@/lib/use-live-addons';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ProductVariant {
    label: string;   // e.g. "6 Roses", "8 Roses", "12 Roses"
    price: number;
}

interface ProductItem {
    id: string;
    name: string;
    slug: string;
    description: string;
    collection_name: string;
    collection_slug: string;
    tag: string;
    image_url: string;
    price?: number | null;
    original_price?: number | null;
    stock: number;
    is_visible: boolean;
    is_featured: boolean;
    sort_order: number;
    updated_at: string;
    created_at?: string;
    item_count?: number | null;
    pre_order?: boolean;
    same_day_delivery?: boolean;
    variants?: ProductVariant[];
    relationships?: string[];
    celebrations?: string[];
}

function getProductRecencyRank(p: { image_url?: string }): number {
    const img = p.image_url || '';
    if (img.includes('/images/products/dec13/')) return 0;
    if (img.includes('/images/products/dec9/')) return 1;
    return 2;
}

function sortNewestFirst<T extends { image_url?: string; created_at?: string; sort_order?: number }>(items: T[]): T[] {
    return [...items].sort((a, b) => {
        const rankDiff = getProductRecencyRank(a) - getProductRecencyRank(b);
        if (rankDiff !== 0) return rankDiff;
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
        if (timeA !== timeB) return timeB - timeA;
        return (b.sort_order ?? 0) - (a.sort_order ?? 0);
    });
}

const AVAILABLE_TAGS = [
    'Standard',
    'New Arrival',
    'Best Seller',
    'Trending',
    'Sale',
    'Limited Edition',
];

const RELATIONSHIP_OPTIONS = ['Her', 'Him', 'Friends', 'Family', 'Corporate', 'Kids', 'Couple'];
const CELEBRATION_OPTIONS = [
    'Birthday', 'Anniversary', 'Wedding', 'Valentine\'s Day', 'Mother\'s Day',
    'Father\'s Day', 'Congratulations', 'Get Well Soon', 'Thank You',
    'Graduation', 'Festival', 'Housewarming', 'Baby Shower',
];

// ─── Smart Item Count Label (Bouquets only) ───────────────────────────────────

function getItemCountLabel(name: string, collectionSlug: string): string | null {
    const n = name.toLowerCase();
    const c = (collectionSlug || '').toLowerCase();

    // Strict non-bouquet exclusions: Crowns, Garlands, Boxes, Vases, Baskets, Hampers, etc. NEVER get flower counts
    if (
        n.includes('crown') ||
        n.includes('tiara') ||
        n.includes('garland') ||
        n.includes('box') ||
        n.includes('vase') ||
        n.includes('basket') ||
        n.includes('hamper') ||
        n.includes('mug') ||
        n.includes('bottle') ||
        n.includes('frame') ||
        n.includes('candle') ||
        n.includes('plant') ||
        n.includes('pot') ||
        c === 'plants' ||
        c === 'hamper' ||
        c === 'personalized' ||
        c === 'decorations' ||
        c === 'cake' ||
        n.includes('cake')
    ) {
        return null;
    }

    const isBouquet =
        n.includes('bouquet') ||
        c === 'chocolate-bouquet' ||
        c === 'teddy-and-bouquet';

    if (!isBouquet) return null;

    if (n.includes('kinder') || n.includes('kinderjoy')) return 'No. of Kinder Joys';
    if (n.includes('teddy') || c === 'teddy-and-bouquet') return 'Teddy Count';
    if (n.includes('chocolate') || c === 'chocolate-bouquet' || n.includes('ferrero') || n.includes('kitkat')) return 'No. of Chocolates';

    // Flower count
    const knownFlowers = ['rose', 'lily', 'lilies', 'orchid', 'carnation', 'gerbera', 'sunflower', 'tulip', 'gypsophila', 'baby\'s breath', 'daisy', 'hydrangea', 'anthurium'];
    const matches = knownFlowers.filter(f => n.includes(f));
    if (matches.length >= 2 || n.includes('mixed') || n.includes('assorted')) {
        return 'No. of Flowers';
    }
    if (n.includes('rose')) return 'Rose Count';
    if (n.includes('orchid')) return 'Orchid Count';
    if (n.includes('lily') || n.includes('lilies')) return 'Lily Count';
    return 'No. of Flowers';
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function BestPicksIcon({ size = 16 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M12 2L14.09 8.26L20.5 8.72L15.9 12.65L17.45 19L12 15.75L6.55 19L8.1 12.65L3.5 8.72L9.91 8.26L12 2Z"
                fill="currentColor"
                opacity="0.9"
            />
        </svg>
    );
}

// ─── Product Edit Modal ───────────────────────────────────────────────────────

interface EditModalProps {
    product: ProductItem;
    collections: { name: string; slug: string }[];
    onSave: (updated: Partial<ProductItem>) => void;
    onClose: () => void;
    saving: boolean;
}

function ProductEditModal({ product, collections, onSave, onClose, saving }: EditModalProps) {
    // Local form state — all fields
    const [name, setName] = useState(product.name);
    const [description, setDescription] = useState(product.description || '');
    const [price, setPrice] = useState(String(product.price || ''));
    const [originalPrice, setOriginalPrice] = useState(String(product.original_price || ''));
    const [stock, setStock] = useState(String(product.stock ?? 0));
    const [tag, setTag] = useState(product.tag || 'Standard');
    const [collectionName, setCollectionName] = useState(product.collection_name || '');
    const [collectionSlug, setCollectionSlug] = useState(product.collection_slug || '');
    const [isVisible, setIsVisible] = useState(product.is_visible);
    const [isFeatured, setIsFeatured] = useState(product.is_featured);
    const [sortOrder, setSortOrder] = useState(String(product.sort_order ?? 0));
    const [itemCount, setItemCount] = useState(String(product.item_count ?? ''));
    const [preOrder, setPreOrder] = useState(product.pre_order ?? false);
    const [sameDayDelivery, setSameDayDelivery] = useState(product.same_day_delivery ?? true);
    const [variants, setVariants] = useState<ProductVariant[]>(product.variants || []);
    const [selectedRelationships, setSelectedRelationships] = useState<string[]>(product.relationships || []);
    const [selectedCelebrations, setSelectedCelebrations] = useState<string[]>(product.celebrations || []);

    // Variant helpers
    const addVariant = () => setVariants(v => [...v, { label: '', price: 0 }]);
    const removeVariant = (i: number) => setVariants(v => v.filter((_, idx) => idx !== i));
    const updateVariant = (i: number, field: keyof ProductVariant, val: string) => {
        setVariants(v => v.map((item, idx) =>
            idx === i ? { ...item, [field]: field === 'price' ? Number(val) : val } : item
        ));
    };

    // Auto-populate collection slug when name is chosen from dropdown
    const handleCollectionChange = (name: string) => {
        setCollectionName(name);
        const col = collections.find(c => c.name === name);
        if (col) setCollectionSlug(col.slug);
    };

    const toggleRelationship = (r: string) => {
        setSelectedRelationships(prev =>
            prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]
        );
    };

    const toggleCelebration = (c: string) => {
        setSelectedCelebrations(prev =>
            prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
        );
    };

    const countLabel = getItemCountLabel(name, collectionSlug);

    const handleSubmit = () => {
        const updates: Partial<ProductItem> = {};
        const trimmedName = name.trim();
        const trimmedDesc = description.trim();
        const parsedPrice = price ? Number(price) : null;
        const parsedOrigPrice = originalPrice ? Number(originalPrice) : null;
        const parsedStock = Number(stock);
        const parsedSort = Number(sortOrder);
        const cleanVariants = variants.filter(v => v.label.trim());

        if (trimmedName !== (product.name || '').trim()) updates.name = trimmedName;
        if (trimmedDesc !== (product.description || '').trim()) updates.description = trimmedDesc;
        if ((parsedPrice || null) !== (product.price || null)) updates.price = parsedPrice;
        if ((parsedOrigPrice || null) !== (product.original_price || null)) updates.original_price = parsedOrigPrice;
        if (parsedStock !== Number(product.stock ?? 0)) updates.stock = parsedStock;
        if (tag !== (product.tag || 'Standard')) updates.tag = tag;
        if (collectionName !== (product.collection_name || '')) updates.collection_name = collectionName;
        if (collectionSlug !== (product.collection_slug || '')) updates.collection_slug = collectionSlug;
        if (isVisible !== product.is_visible) updates.is_visible = isVisible;
        if (isFeatured !== product.is_featured) updates.is_featured = isFeatured;
        if (parsedSort !== Number(product.sort_order ?? 0)) updates.sort_order = parsedSort;
        if (preOrder !== (product.pre_order ?? false)) updates.pre_order = preOrder;
        if (sameDayDelivery !== (product.same_day_delivery ?? true)) updates.same_day_delivery = sameDayDelivery;
        if (JSON.stringify(cleanVariants) !== JSON.stringify(product.variants || [])) {
            updates.variants = cleanVariants;
        }
        if (JSON.stringify(selectedRelationships) !== JSON.stringify(product.relationships || [])) {
            updates.relationships = selectedRelationships;
        }
        if (JSON.stringify(selectedCelebrations) !== JSON.stringify(product.celebrations || [])) {
            updates.celebrations = selectedCelebrations;
        }
        if (countLabel && itemCount && Number(itemCount) !== Number(product.item_count ?? 0)) {
            updates.item_count = Number(itemCount);
        }

        onSave(updates);
    };

    // Discount calculation preview
    const calculatedDiscount = useMemo(() => {
        const p = Number(price);
        const op = Number(originalPrice);
        if (p > 0 && op > p) {
            return Math.round(((op - p) / op) * 100);
        }
        return null;
    }, [price, originalPrice]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm overflow-y-auto"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-3xl bg-white dark:bg-[#11131a] text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl my-auto flex flex-col max-h-[90vh] overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* ── Modal Header ── */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/50 flex-shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center flex-shrink-0">
                            <Edit3 size={14} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm font-bold text-zinc-950 dark:text-white tracking-tight">Product Details &amp; Settings</h2>
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                    isVisible 
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                        : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                                }`}>
                                    {isVisible ? 'Live on Store' : 'Hidden'}
                                </span>
                            </div>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">{product.name}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer flex-shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* ── Modal Body ── */}
                <div className="p-6 space-y-6 overflow-y-auto flex-1">

                    {/* ── Product Summary Banner ── */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 flex-shrink-0">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-500"><Package size={20} /></div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">{product.name}</span>
                                {collectionName && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                                        {collectionName}
                                    </span>
                                )}
                                {tag && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
                                        {tag}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                                <span className="font-mono text-[11px] truncate">{product.slug}</span>
                                <span>•</span>
                                <span className="text-zinc-900 dark:text-zinc-200 font-semibold">Stock: {stock} units</span>
                                <span>•</span>
                                <a
                                    href={`/product/${product.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white font-medium hover:underline"
                                >
                                    <span>Storefront Preview</span>
                                    <ExternalLink size={10} />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* ── SECTION: Basic Info ── */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider">
                                Product Details
                            </h3>
                            <span className="text-[11px] text-zinc-400">Title &amp; Floral Story</span>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Product Title</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Enter bouquet or arrangement name"
                                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Product Story &amp; Details</label>
                                    <span className="text-[11px] text-zinc-400 font-mono">{description.length} chars</span>
                                </div>
                                <textarea
                                    rows={4}
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder="Write a clear, luxury floral arrangement description..."
                                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors resize-none leading-relaxed"
                                />
                            </div>
                        </div>
                    </section>

                    {/* ── SECTION: Pricing ── */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider">
                                Pricing &amp; Sizing Variants
                            </h3>
                            {calculatedDiscount !== null && (
                                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                    {calculatedDiscount}% Discount Live
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Selling Price (₹)</label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">₹</span>
                                    <input
                                        type="number"
                                        min="0"
                                        value={price}
                                        onChange={e => setPrice(e.target.value)}
                                        placeholder="0"
                                        className="w-full pl-8 pr-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                                    MRP / Original Price (₹) <span className="font-normal text-zinc-400">(optional)</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">₹</span>
                                    <input
                                        type="number"
                                        min="0"
                                        value={originalPrice}
                                        onChange={e => setOriginalPrice(e.target.value)}
                                        placeholder="Auto-calculated if blank"
                                        className="w-full pl-8 pr-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Quantity / Stem Variants */}
                        <div className="pt-2">
                            <div className="flex items-center justify-between mb-2.5">
                                <div>
                                    <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Quantity / Stem Variants</label>
                                    <p className="text-[11px] text-zinc-400">Offer multiple bouquet sizes (e.g. 6 Roses ₹899, 12 Roses ₹1,499)</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={addVariant}
                                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                                    >
                                        <Plus size={11} />
                                        <span>Add Variant</span>
                                    </button>
                                </div>
                            </div>

                            {variants.length === 0 ? (
                                <div className="p-3.5 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-400">
                                    No variants configured — standard single selling price applies.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {variants.map((v, i) => (
                                        <div key={i} className="flex items-center gap-2.5">
                                            <input
                                                type="text"
                                                value={v.label}
                                                onChange={e => updateVariant(i, 'label', e.target.value)}
                                                placeholder="Variant size (e.g. 6 Roses)"
                                                className="flex-1 px-3 py-2 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                            />
                                            <div className="relative w-36">
                                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">₹</span>
                                                <input
                                                    type="number"
                                                    value={v.price || ''}
                                                    onChange={e => updateVariant(i, 'price', e.target.value)}
                                                    placeholder="Price"
                                                    className="w-full pl-6 pr-2.5 py-2 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeVariant(i)}
                                                className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                title="Delete Variant"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ── SECTION: Inventory & Delivery ── */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider">
                                Inventory &amp; Delivery Fulfilment
                            </h3>
                            <span className="text-[11px] text-zinc-400">Stock &amp; Dispatch Rules</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Stock Level (Units)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={stock}
                                    onChange={e => setStock(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                />
                            </div>
                            {countLabel && (
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">{countLabel}</label>
                                    </div>
                                    <input
                                        type="number"
                                        min="1"
                                        value={itemCount}
                                        onChange={e => setItemCount(e.target.value)}
                                        placeholder="Enter count (optional)"
                                        className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Delivery Option Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            {/* Same-Day Delivery */}
                            <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                sameDayDelivery
                                    ? 'border-zinc-950 dark:border-white bg-zinc-50 dark:bg-white/[0.04]'
                                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent opacity-75'
                            }`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    sameDayDelivery ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                                }`}>
                                    <Clock size={15} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">Same-Day Delivery</p>
                                    <p className="text-[10px] text-zinc-500">Available for immediate booking today</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={sameDayDelivery}
                                    onChange={e => setSameDayDelivery(e.target.checked)}
                                    className="sr-only"
                                />
                                <div className={`w-8 h-4 rounded-full flex items-center transition-colors flex-shrink-0 ${
                                    sameDayDelivery ? 'bg-emerald-500 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                                } px-0.5`}>
                                    <div className="w-3 h-3 rounded-full bg-white shadow-xs" />
                                </div>
                            </label>

                            {/* Pre-Order */}
                            <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                preOrder
                                    ? 'border-zinc-950 dark:border-white bg-zinc-50 dark:bg-white/[0.04]'
                                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent opacity-75'
                            }`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    preOrder ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                                }`}>
                                    <ShoppingBag size={15} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">Pre-Order Booking</p>
                                    <p className="text-[10px] text-zinc-500">Allow advance dates selection</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={preOrder}
                                    onChange={e => setPreOrder(e.target.checked)}
                                    className="sr-only"
                                />
                                <div className={`w-8 h-4 rounded-full flex items-center transition-colors flex-shrink-0 ${
                                    preOrder ? 'bg-emerald-500 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                                } px-0.5`}>
                                    <div className="w-3 h-3 rounded-full bg-white shadow-xs" />
                                </div>
                            </label>
                        </div>
                    </section>

                    {/* ── SECTION: Catalog Settings & Storefront Display ── */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider">
                                Catalog Categorization &amp; Storefront Controls
                            </h3>
                            <span className="text-[11px] text-zinc-400">Visibility &amp; Merchandising</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Collection Category</label>
                                <select
                                    value={collectionName}
                                    onChange={e => handleCollectionChange(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 cursor-pointer"
                                >
                                    {collections.map(col => (
                                        <option key={col.slug} value={col.name}>{col.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Merchandise Tag</label>
                                <select
                                    value={tag}
                                    onChange={e => setTag(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 cursor-pointer"
                                >
                                    {AVAILABLE_TAGS.map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Display Priority (Sort)</label>
                                <input
                                    type="number"
                                    value={sortOrder}
                                    onChange={e => setSortOrder(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-white tabular-nums focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                                />
                            </div>
                        </div>

                        {/* Storefront Toggles */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                isVisible
                                    ? 'border-zinc-950 dark:border-white bg-zinc-50 dark:bg-white/[0.04]'
                                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent opacity-75'
                            }`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    isVisible ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                                }`}>
                                    {isVisible ? <Eye size={15} /> : <EyeOff size={15} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">Live on Website</p>
                                    <p className="text-[10px] text-zinc-500">{isVisible ? 'Visible to online customers' : 'Hidden from public storefront'}</p>
                                </div>
                                <input type="checkbox" checked={isVisible} onChange={e => setIsVisible(e.target.checked)} className="sr-only" />
                                <div className={`w-8 h-4 rounded-full flex items-center transition-colors flex-shrink-0 ${
                                    isVisible ? 'bg-emerald-500 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                                } px-0.5`}>
                                    <div className="w-3 h-3 rounded-full bg-white shadow-xs" />
                                </div>
                            </label>

                            <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                                isFeatured
                                    ? 'border-zinc-950 dark:border-white bg-zinc-50 dark:bg-white/[0.04]'
                                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent opacity-75'
                            }`}>
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    isFeatured ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                                }`}>
                                    <BestPicksIcon size={15} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">Feature in Best Picks</p>
                                    <p className="text-[10px] text-zinc-500">{isFeatured ? 'Occupies a Best Picks showcase slot' : 'Standard catalog listing'}</p>
                                </div>
                                <input type="checkbox" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} className="sr-only" />
                                <div className={`w-8 h-4 rounded-full flex items-center transition-colors flex-shrink-0 ${
                                    isFeatured ? 'bg-emerald-500 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                                } px-0.5`}>
                                    <div className="w-3 h-3 rounded-full bg-white shadow-xs" />
                                </div>
                            </label>
                        </div>
                    </section>

                    {/* ── SECTION: Gifting Context ── */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                            <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-200 uppercase tracking-wider">
                                Gifting Context &amp; Intent
                            </h3>
                            <span className="text-[11px] text-zinc-400">Target Audience &amp; Occasions</span>
                        </div>
                        {/* Relationships */}
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">Target Audience / Recipient</label>
                            <div className="flex flex-wrap gap-1.5">
                                {RELATIONSHIP_OPTIONS.map(r => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => toggleRelationship(r)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                            selectedRelationships.includes(r)
                                                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-xs'
                                                : 'bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                                        }`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {/* Celebrations */}
                        <div>
                            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">Occasions &amp; Celebrations</label>
                            <div className="flex flex-wrap gap-1.5">
                                {CELEBRATION_OPTIONS.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => toggleCelebration(c)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                            selectedCelebrations.includes(c)
                                                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-xs'
                                                : 'bg-zinc-50 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                                        }`}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                </div>

                {/* ── Modal Footer ── */}
                <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/50 flex-shrink-0">
                    <span className="text-[11px] text-zinc-400 hidden sm:inline">
                        Updates save directly to the live atelier catalog.
                    </span>
                    <div className="flex items-center gap-2.5 ml-auto">
                        <button
                            onClick={onClose}
                            disabled={saving}
                            className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={saving || !name.trim()}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
                        >
                            {saving ? (
                                <RefreshCw size={13} className="animate-spin" />
                            ) : (
                                <Save size={13} />
                            )}
                            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Main Page Component ──────────────────────────────────────────────────────

interface StaffProductsCache {
    products: ProductItem[];
    collections: { name: string; slug: string }[];
    addons: AddonItem[];
}

const DEFAULT_IMAGE_ADDONS: AddonItem[] = ADDON_ITEMS.filter(addonHasImage).map(a => ({
    ...a,
    isActive: a.isActive !== false,
}));

export default function StaffProductsPage() {
    const cached = getStaffCache<StaffProductsCache>('staff_products');

    const [products, setProducts] = useState<ProductItem[]>(() => cached?.products || []);
    const [collections, setCollections] = useState<{ name: string; slug: string }[]>(() => cached?.collections || []);
    const [addons, setAddons] = useState<AddonItem[]>(() => cached?.addons || DEFAULT_IMAGE_ADDONS);
    const [loading, setLoading] = useState(() => !cached?.products?.length);
    const [syncingCount, setSyncingCount] = useState(0);
    const [search, setSearch] = useState('');
    const [filterCollection, setFilterCollection] = useState('All');
    const [filterPrice, setFilterPrice] = useState<'all' | 'unpriced' | 'priced'>('all');
    const [activeTab, setActiveTab] = useState<'all' | 'best-picks' | 'add-ons'>('all');

    // Add-ons filters & inline editors
    const [addonSearch, setAddonSearch] = useState('');
    const [addonCategoryFilter, setAddonCategoryFilter] = useState('all');
    const [addonStatusFilter, setAddonStatusFilter] = useState<'all' | 'active' | 'hidden'>('all');
    const [editingAddonNameId, setEditingAddonNameId] = useState<string | null>(null);
    const [newAddonName, setNewAddonName] = useState('');
    const [editingAddonPriceId, setEditingAddonPriceId] = useState<string | null>(null);
    const [newAddonPrice, setNewAddonPrice] = useState('');

    // Inline price editor
    const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
    const [newPrice, setNewPrice] = useState<string>('');

    // Inline stock editor
    const [editingStockId, setEditingStockId] = useState<string | null>(null);
    const [newStock, setNewStock] = useState<string>('');

    // Best picks slot picker modal
    const [pickingSlotIndex, setPickingSlotIndex] = useState<number | null>(null);
    const [replacingItem, setReplacingItem] = useState<ProductItem | null>(null);
    const [selectedSlotProduct, setSelectedSlotProduct] = useState<ProductItem | null>(null);
    const [bestPicksSearch, setBestPicksSearch] = useState('');

    // Product Edit Modal
    const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

    const [notification, setNotification] = useState<string | null>(null);

    const showNotice = (msg: string) => {
        setNotification(msg);
        setTimeout(() => setNotification(cur => (cur === msg ? null : cur)), 3500);
    };

    const updateCachedState = (next: Partial<StaffProductsCache>) => {
        const current = getStaffCache<StaffProductsCache>('staff_products') || {
            products,
            collections,
            addons,
        };
        setStaffCache<StaffProductsCache>('staff_products', {
            products: next.products ?? current.products,
            collections: next.collections ?? current.collections,
            addons: next.addons ?? current.addons,
        });
    };

    const loadProducts = async (silent = false) => {
        if (!silent && !getStaffCache<StaffProductsCache>('staff_products')?.products?.length) {
            setLoading(true);
        }
        try {
            const res = await fetch('/api/staff/products', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                const nextProducts: ProductItem[] = data.products || [];
                const nextCols: { name: string; slug: string }[] = data.collections?.length
                    ? data.collections.map((c: any) => ({ name: c.name, slug: c.slug }))
                    : collections;
                const nextAddons: AddonItem[] = data.addons?.length ? data.addons : DEFAULT_IMAGE_ADDONS;

                setProducts(nextProducts);
                if (data.collections?.length) setCollections(nextCols);
                setAddons(nextAddons);
                setStaffCache<StaffProductsCache>('staff_products', {
                    products: nextProducts,
                    collections: nextCols,
                    addons: nextAddons,
                });
            }
        } catch (err) {
            console.error('Error loading products for staff:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const tab = params.get('tab');
            if (tab === 'add-ons' || tab === 'best-picks' || tab === 'all') {
                setActiveTab(tab);
            }
        }
        loadProducts(Boolean(cached?.products?.length));
    }, []);

    // Derive unique collections for filter
    const collectionNames = useMemo(() => {
        const set = new Set<string>();
        products.forEach(p => { if (p.collection_name) set.add(p.collection_name); });
        return Array.from(set);
    }, [products]);

    // Best picks: featured items ordered by sort_order first, then Best Seller fallbacks
    const bestPicksProducts = useMemo(() => {
        const featured = products
            .filter(p => p.is_featured)
            .sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999));
        if (featured.length >= 12) return featured.slice(0, 12);
        const featuredIds = new Set(featured.map(p => p.id));
        const fallback = sortNewestFirst(
            products.filter(p => !featuredIds.has(p.id) && p.tag === 'Best Seller')
        );
        return [...featured, ...fallback].slice(0, 12);
    }, [products]);

    const bestPicksSlots = useMemo(() => {
        const slots: (ProductItem | null)[] = [];
        for (let i = 0; i < 12; i++) slots.push(bestPicksProducts[i] || null);
        return slots;
    }, [bestPicksProducts]);

    // ── Handlers (all 0ms optimistic + serialized background sync) ──

    const runProductSync = (fn: () => Promise<void>) => {
        setSyncingCount(c => c + 1);
        enqueueStaffMutation('staff_products', fn).finally(() => {
            setSyncingCount(c => Math.max(0, c - 1));
        });
    };

    const handleSavePrice = (p: ProductItem) => {
        const parsed = Number(newPrice);
        if (!newPrice || isNaN(parsed) || parsed <= 0) return;
        const prevPrice = p.price;
        setProducts(prev => {
            const next = prev.map(prod => prod.id === p.id ? { ...prod, price: parsed } : prod);
            updateCachedState({ products: next });
            return next;
        });
        setEditingPriceId(null);
        showNotice(`Price for "${p.name}" updated to ₹${parsed.toLocaleString('en-IN')}`);
        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/products', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: p.id, slug: p.slug, name: p.name, price: parsed }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setProducts(prev => {
                    const reverted = prev.map(prod => prod.id === p.id ? { ...prod, price: prevPrice } : prod);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to save price for "${p.name}" — reverted.`);
            }
        });
    };

    const handleSaveStock = (p: ProductItem) => {
        const parsed = Number(newStock);
        if (newStock === '' || isNaN(parsed) || parsed < 0) return;
        const prevStock = p.stock;
        setProducts(prev => {
            const next = prev.map(prod => prod.id === p.id ? { ...prod, stock: parsed } : prod);
            updateCachedState({ products: next });
            return next;
        });
        setEditingStockId(null);
        showNotice(`Stock for "${p.name}" updated to ${parsed} units`);
        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/products', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: p.id, slug: p.slug, name: p.name, stock: parsed }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setProducts(prev => {
                    const reverted = prev.map(prod => prod.id === p.id ? { ...prod, stock: prevStock } : prod);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to save stock for "${p.name}" — reverted.`);
            }
        });
    };

    const handleToggleVisibility = (p: ProductItem) => {
        const nextState = !p.is_visible;
        const prevState = p.is_visible;
        setProducts(prev => {
            const next = prev.map(prod => prod.id === p.id ? { ...prod, is_visible: nextState } : prod);
            updateCachedState({ products: next });
            return next;
        });
        showNotice(`"${p.name}" is now ${nextState ? 'visible online' : 'hidden from website'}`);
        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/products', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: p.id, slug: p.slug, name: p.name, is_visible: nextState }),
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.error || 'Server error');
                }
            } catch (err: any) {
                setProducts(prev => {
                    const reverted = prev.map(prod => prod.id === p.id ? { ...prod, is_visible: prevState } : prod);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to update visibility for "${p.name}" — reverted. ${err?.message || ''}`);
            }
        });
    };

    const handleFeature = (p: ProductItem, featureState: boolean) => {
        const prevItem = { is_featured: p.is_featured, sort_order: p.sort_order };
        const slotIdx = pickingSlotIndex ? Math.max(0, pickingSlotIndex - 1) : bestPicksProducts.length;
        const targetSortOrder = featureState ? slotIdx : p.sort_order;
        setProducts(prev => {
            const next = prev
                .map(prod =>
                    prod.id === p.id
                        ? { ...prod, is_featured: featureState, sort_order: targetSortOrder }
                        : prod
                )
                .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
            updateCachedState({ products: next });
            return next;
        });
        showNotice(`"${p.name}" ${featureState ? 'added to Our Best Picks' : 'removed from Our Best Picks'}`);
        setPickingSlotIndex(null);
        setReplacingItem(null);
        setSelectedSlotProduct(null);
        setBestPicksSearch('');
        runProductSync(async () => {
            try {
                const payload: Record<string, any> = {
                    productId: p.id,
                    slug: p.slug,
                    name: p.name,
                    is_featured: featureState,
                };
                if (featureState) payload.sort_order = targetSortOrder;
                const res = await fetch('/api/staff/products', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setProducts(prev => {
                    const reverted = prev
                        .map(prod => (prod.id === p.id ? { ...prod, ...prevItem } : prod))
                        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to update Best Picks for "${p.name}" — reverted.`);
            }
        });
    };

    const handleChangeSlot = (newProduct: ProductItem) => {
        const currentReplacing = replacingItem;
        const slotIdx = pickingSlotIndex ? Math.max(0, pickingSlotIndex - 1) : 0;
        // Snapshot the current 12 slots and build exact 0..N sort_order mapping for every featured slot
        const updatedSlots = bestPicksProducts.map((slotProd, idx) =>
            idx === slotIdx ? newProduct : slotProd
        );
        if (!updatedSlots.some(s => s.id === newProduct.id)) {
            updatedSlots[slotIdx] = newProduct;
        }

        const prevStates = new Map<string, { is_featured: boolean; sort_order: number }>();
        products.forEach(prod => {
            prevStates.set(prod.id, { is_featured: prod.is_featured, sort_order: prod.sort_order });
        });

        const slotSortMap = new Map<string, number>();
        updatedSlots.forEach((slotProd, idx) => {
            // Keep existing featured items + newly assigned slot (and preceding slots up to slotIdx) pinned
            if (slotProd.id === newProduct.id || slotProd.is_featured || idx < slotIdx) {
                slotSortMap.set(slotProd.id, idx);
            }
        });

        setProducts(prev => {
            const next = prev
                .map(prod => {
                    if (currentReplacing && prod.id === currentReplacing.id && prod.id !== newProduct.id) {
                        return { ...prod, is_featured: false };
                    }
                    if (slotSortMap.has(prod.id)) {
                        return { ...prod, is_featured: true, sort_order: slotSortMap.get(prod.id)! };
                    }
                    return prod;
                })
                .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
            updateCachedState({ products: next });
            return next;
        });
        showNotice(currentReplacing ? `Slot #${slotIdx + 1} updated to "${newProduct.name}"` : `"${newProduct.name}" added to Our Best Picks`);
        setPickingSlotIndex(null);
        setReplacingItem(null);
        setSelectedSlotProduct(null);
        setBestPicksSearch('');

        runProductSync(async () => {
            try {
                if (currentReplacing && currentReplacing.id !== newProduct.id && currentReplacing.is_featured) {
                    const r1 = await fetch('/api/staff/products', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ productId: currentReplacing.id, slug: currentReplacing.slug, name: currentReplacing.name, is_featured: false }),
                    });
                    if (!r1.ok) throw new Error('Server error');
                }
                for (const [prodId, order] of slotSortMap.entries()) {
                    const target = products.find(p => p.id === prodId) || newProduct;
                    const prevState = prevStates.get(prodId);
                    if (prodId === newProduct.id || !prevState?.is_featured || prevState.sort_order !== order) {
                        const r = await fetch('/api/staff/products', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ productId: target.id, slug: target.slug, name: target.name, is_featured: true, sort_order: order }),
                        });
                        if (!r.ok) throw new Error('Server error');
                    }
                }
            } catch {
                setProducts(prev => {
                    const reverted = prev
                        .map(prod => {
                            const prevState = prevStates.get(prod.id);
                            return prevState ? { ...prod, ...prevState } : prod;
                        })
                        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice('Failed to update slot on server — reverted.');
            }
        });
    };

    // ── Full Edit Modal Save (0ms instant close + background save) ──
    const handleSaveEdit = (updates: Partial<ProductItem>) => {
        if (!editingProduct) return;
        if (Object.keys(updates).length === 0) {
            setEditingProduct(null);
            return;
        }
        const target = editingProduct;
        const prevProduct = { ...target };

        // Update UI & cache and close modal instantly
        setProducts(prev => {
            const next = prev.map(p => p.id === target.id ? { ...p, ...updates } : p);
            updateCachedState({ products: next });
            return next;
        });
        setEditingProduct(null);
        showNotice(`"${updates.name || target.name}" updated`);

        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/products', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        productId: target.id,
                        slug: target.slug,
                        ...updates,
                    }),
                });
                if (!res.ok) {
                    const errData = await res.json().catch(() => ({}));
                    throw new Error(errData.error || 'Server error');
                }
            } catch (err: any) {
                setProducts(prev => {
                    const reverted = prev.map(p => p.id === target.id ? prevProduct : p);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to save "${target.name}": ${err?.message || 'reverted.'}`);
            }
        });
    };

    // ── Add-On Handlers (0ms optimistic + queued server sync) ──

    const handleSaveAddonName = (addon: AddonItem) => {
        const trimmed = newAddonName.trim();
        if (!trimmed) return;
        const prevName = addon.name;
        setAddons(prev => {
            const next = prev.map(a => a.id === addon.id ? { ...a, name: trimmed } : a);
            updateCachedState({ addons: next });
            return next;
        });
        writeCachedAddonOverride(addon.id, { name: trimmed });
        setEditingAddonNameId(null);
        showNotice(`Add-on renamed to "${trimmed}"`);

        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/addons', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ addonId: addon.id, name: trimmed }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, name: prevName } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { name: prevName });
                showNotice(`Failed to rename "${prevName}" — reverted.`);
            }
        });
    };

    const handleSaveAddonPrice = (addon: AddonItem) => {
        const parsed = Number(newAddonPrice);
        if (!newAddonPrice || isNaN(parsed) || parsed <= 0) return;
        const prevPrice = addon.price;
        setAddons(prev => {
            const next = prev.map(a => a.id === addon.id ? { ...a, price: parsed } : a);
            updateCachedState({ addons: next });
            return next;
        });
        writeCachedAddonOverride(addon.id, { price: parsed });
        setEditingAddonPriceId(null);
        showNotice(`Add-on "${addon.name}" price updated to ₹${parsed.toLocaleString('en-IN')}`);

        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/addons', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ addonId: addon.id, price: parsed }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, price: prevPrice } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { price: prevPrice });
                showNotice(`Failed to save price for "${addon.name}" — reverted.`);
            }
        });
    };

    const handleToggleAddonVisibility = (addon: AddonItem) => {
        const prevActive = addon.isActive !== false;
        const nextActive = !prevActive;
        setAddons(prev => {
            const next = prev.map(a => a.id === addon.id ? { ...a, isActive: nextActive } : a);
            updateCachedState({ addons: next });
            return next;
        });
        writeCachedAddonOverride(addon.id, { isActive: nextActive });
        showNotice(`Add-on "${addon.name}" is now ${nextActive ? 'visible on website' : 'turned off / hidden'}`);

        runProductSync(async () => {
            try {
                const res = await fetch('/api/staff/addons', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ addonId: addon.id, isActive: nextActive }),
                });
                if (!res.ok) throw new Error('Server error');
            } catch {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, isActive: prevActive } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { isActive: prevActive });
                showNotice(`Failed to update visibility for "${addon.name}" — reverted.`);
            }
        });
    };

    // Filtered Add-Ons
    const activeAddonsCount = useMemo(() => addons.filter(a => a.isActive !== false).length, [addons]);
    const filteredAddons = useMemo(() => {
        const q = addonSearch.trim().toLowerCase();
        return addons.filter(a => {
            const matchesSearch =
                !q ||
                a.name.toLowerCase().includes(q) ||
                a.category.toLowerCase().includes(q) ||
                (a.description && a.description.toLowerCase().includes(q));
            const matchesCat = addonCategoryFilter === 'all' || a.category === addonCategoryFilter;
            const isLive = a.isActive !== false;
            const matchesStatus =
                addonStatusFilter === 'all' ||
                (addonStatusFilter === 'active' && isLive) ||
                (addonStatusFilter === 'hidden' && !isLive);
            return matchesSearch && matchesCat && matchesStatus;
        });
    }, [addons, addonSearch, addonCategoryFilter, addonStatusFilter]);

    const addonCategoryLabelMap = useMemo(() => {
        const map: Record<string, string> = {};
        ADDON_CATEGORIES.forEach(c => { map[c.id] = c.label; });
        return map;
    }, []);

    const unpricedCount = useMemo(
        () => products.filter(p => !p.price || p.price <= 0).length,
        [products]
    );

    // Filtered Products (ordered newly added to oldest added)
    const filtered = useMemo(() => {
        return sortNewestFirst(products.filter(p => {
            const matchesSearch =
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                (p.collection_name && p.collection_name.toLowerCase().includes(search.toLowerCase())) ||
                (p.tag && p.tag.toLowerCase().includes(search.toLowerCase()));
            const matchesCollection = filterCollection === 'All' || p.collection_name === filterCollection;
            const hasPrice = Boolean(p.price && p.price > 0);
            const matchesPrice =
                filterPrice === 'all' ||
                (filterPrice === 'unpriced' && !hasPrice) ||
                (filterPrice === 'priced' && hasPrice);
            return matchesSearch && matchesCollection && matchesPrice;
        }));
    }, [products, search, filterCollection, filterPrice]);

    // Available for slot picker (ordered newly added to oldest added)
    const availableForSlot = useMemo(() => {
        const query = bestPicksSearch.trim().toLowerCase();
        return sortNewestFirst(products.filter(p => {
            if (replacingItem && p.id === replacingItem.id) return false;
            if (!replacingItem && p.is_featured) return false;
            if (!query) return true;
            return (
                p.name.toLowerCase().includes(query) ||
                (p.collection_name && p.collection_name.toLowerCase().includes(query)) ||
                (p.tag && p.tag.toLowerCase().includes(query))
            );
        }));
    }, [products, bestPicksSearch, replacingItem]);

    return (
        <div className="space-y-6">
            <PageHeader
                title={
                    activeTab === 'all'
                        ? 'Catalog Products'
                        : activeTab === 'best-picks'
                            ? 'Our Best Picks'
                            : 'Gift Add-Ons'
                }
                description={
                    activeTab === 'all'
                        ? 'Manage bouquet pricing, toggle online visibility and curate the storefront'
                        : activeTab === 'best-picks'
                            ? 'Feature your top 12 bouquet arrangements in the curated Best Picks showcase'
                            : 'Edit add-on product names, pricing, or turn items off / hide them from the website'
                }
                tag="Catalog Operations"
            >
                {syncingCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#fefce8] border border-[#bfa81f]/30 text-[11px] font-semibold text-[#8a7510]">
                        <RefreshCw size={11} className="animate-spin" />
                        <span>Syncing</span>
                    </span>
                )}
                <button
                    onClick={() => loadProducts(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-zinc-200 hover:border-[#bfa81f]/50 transition-colors cursor-pointer shadow-xs"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin text-[#8a7510]' : 'text-[#8a7510]'} />
                    <span>Refresh</span>
                </button>
            </PageHeader>

            {notification && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-semibold text-emerald-700 flex items-center gap-2 animate-in fade-in duration-200">
                    <CheckCircle2 size={15} className="text-emerald-600" />
                    <span>{notification}</span>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 pb-4">
                <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        activeTab === 'all'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white border border-zinc-200 text-zinc-600 hover:text-[#1c1917] hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Package size={14} />
                    <span>All Products</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                        activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-[#fefce8] text-[#8a7510]'
                    }`}>{products.length}</span>
                </button>
                <button
                    onClick={() => setActiveTab('best-picks')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        activeTab === 'best-picks'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white border border-zinc-200 text-zinc-600 hover:text-[#1c1917] hover:border-[#bfa81f]/40'
                    }`}
                >
                    <BestPicksIcon size={14} />
                    <span>Our Best Picks</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                        activeTab === 'best-picks' ? 'bg-white/20 text-white' : 'bg-[#fefce8] text-[#8a7510]'
                    }`}>{bestPicksProducts.length}/12</span>
                </button>
                <button
                    onClick={() => setActiveTab('add-ons')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        activeTab === 'add-ons'
                            ? 'bg-[#bfa81f] text-white shadow-sm shadow-[#bfa81f]/20'
                            : 'bg-white border border-zinc-200 text-zinc-600 hover:text-[#1c1917] hover:border-[#bfa81f]/40'
                    }`}
                >
                    <Gift size={14} />
                    <span>Add-Ons</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                        activeTab === 'add-ons' ? 'bg-white/20 text-white' : 'bg-[#fefce8] text-[#8a7510]'
                    }`}>{activeAddonsCount}/{addons.length}</span>
                </button>
            </div>

            {/* ── TAB 1: ALL PRODUCTS ── */}
            {activeTab === 'all' && (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4 pb-4">
                        <div>
                            <CardTitle>Catalog Inventory &amp; Live Controls</CardTitle>
                            <CardDescription>
                                Click <strong>Edit</strong> for the full detail editor, or click price/stock to edit inline
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="relative">
                                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                                <input
                                    type="text"
                                    placeholder="Search products, collections..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="pl-9 pr-4 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#bfa81f] w-64"
                                />
                            </div>
                            <select
                                value={filterCollection}
                                onChange={e => setFilterCollection(e.target.value)}
                                className="px-3.5 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] focus:outline-none focus:border-[#bfa81f]"
                            >
                                <option value="All">All Collections</option>
                                {collectionNames.map(col => (
                                    <option key={col} value={col}>{col}</option>
                                ))}
                            </select>
                            <select
                                value={filterPrice}
                                onChange={e => setFilterPrice(e.target.value as 'all' | 'unpriced' | 'priced')}
                                className="px-3.5 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] focus:outline-none focus:border-[#bfa81f]"
                            >
                                <option value="all">All Prices</option>
                                <option value="unpriced">Needs Price ({unpricedCount})</option>
                                <option value="priced">Priced</option>
                            </select>
                        </div>
                    </CardHeader>

                    <CardContent className="px-0 py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
                                        <th className="py-4 px-5 text-center w-14">#</th>
                                        <th className="py-4 px-6">Product</th>
                                        <th className="py-4 px-5">Collection</th>
                                        <th className="py-4 px-5 text-right">Price</th>
                                        <th className="py-4 px-5 text-center">Stock</th>
                                        <th className="py-4 px-5 text-center">Visible</th>
                                        <th className="py-4 px-5 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={7} className="py-16 text-center text-zinc-500">Loading arrangements...</td>
                                        </tr>
                                    ) : filtered.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="py-16 text-center text-zinc-500">No products found matching &ldquo;{search}&rdquo;.</td>
                                        </tr>
                                    ) : (
                                        filtered.map((p, idx) => {
                                            const countLabel = getItemCountLabel(p.name, p.collection_slug);
                                            return (
                                                <tr key={p.id} className="hover:bg-[#fefce8]/70 transition-colors">
                                                    {/* # */}
                                                    <td className="py-4 px-5 text-center font-mono font-bold text-zinc-400 text-xs">#{idx + 1}</td>

                                                    {/* Product Info */}
                                                    <td className="py-4 px-6">
                                                        <div className="flex items-center gap-3.5">
                                                            <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-[#faf7f2] border border-zinc-200 flex-shrink-0">
                                                                {p.image_url ? (
                                                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover"
                                                                        onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }} />
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center text-zinc-400"><Package size={18} /></div>
                                                                )}
                                                            </div>
                                                            <div className="min-w-0 max-w-xs">
                                                                <p className="font-semibold text-[#1c1917] text-xs leading-snug">{p.name}</p>
                                                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                                    <span className="text-[10px] text-zinc-500 font-mono truncate">{p.slug}</span>
                                                                    <a href={`/product/${p.slug}`} target="_blank" rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8a7510] hover:text-[#1c1917] bg-[#fefce8] hover:bg-[#fef9c3] px-1.5 py-0.5 rounded border border-[#bfa81f]/30 flex-shrink-0">
                                                                        <ExternalLink size={10} /><span>View</span>
                                                                    </a>
                                                                </div>
                                                                {/* Smart item count badge */}
                                                                {countLabel && p.item_count && (
                                                                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-zinc-600 bg-[#faf7f2] border border-zinc-200 px-2 py-0.5 rounded-full">
                                                                        <Flower2 size={9} className="text-[#8a7510]" />
                                                                        {countLabel}: {p.item_count}
                                                                    </span>
                                                                )}
                                                                {/* Delivery badges */}
                                                                <div className="flex items-center gap-1 mt-1">
                                                                    {p.same_day_delivery && (
                                                                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                                                                            <Clock size={8} />Same-Day
                                                                        </span>
                                                                    )}
                                                                    {p.pre_order && (
                                                                        <span className="text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                                                                            <ShoppingBag size={8} />Pre-Order
                                                                        </span>
                                                                    )}
                                                                    {p.variants && p.variants.length > 0 && (
                                                                        <span className="text-[9px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-full">
                                                                            {p.variants.length} Variants
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Collection */}
                                                    <td className="py-4 px-5 text-zinc-600">{p.collection_name || 'General'}</td>

                                                    {/* Editable Price */}
                                                    <td className="py-4 px-5 text-right">
                                                        {editingPriceId === p.id ? (
                                                            <div className="flex items-center justify-end gap-1.5">
                                                                <div className="relative w-24">
                                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">₹</span>
                                                                    <input
                                                                        autoFocus type="number" value={newPrice}
                                                                        onChange={e => setNewPrice(e.target.value)}
                                                                        onKeyDown={e => { if (e.key === 'Enter') handleSavePrice(p); if (e.key === 'Escape') setEditingPriceId(null); }}
                                                                        className="w-full pl-5 pr-2 py-1 bg-white border border-[#bfa81f] rounded-lg text-xs text-[#1c1917] tabular-nums focus:outline-none"
                                                                    />
                                                                </div>
                                                                <button onClick={() => handleSavePrice(p)} className="p-1 rounded bg-[#bfa81f] text-white font-bold hover:bg-[#a89216] cursor-pointer"><Check size={12} /></button>
                                                                <button onClick={() => setEditingPriceId(null)} className="p-1 text-zinc-500 hover:text-[#1c1917] cursor-pointer"><X size={12} /></button>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-end">
                                                                <button
                                                                    onClick={() => { setEditingPriceId(p.id); setNewPrice(p.price && p.price > 0 ? String(p.price) : ''); }}
                                                                    className="font-bold text-[#1c1917] tabular-nums hover:underline hover:text-[#8a7510] cursor-pointer inline-flex items-center gap-1 group"
                                                                >
                                                                    {p.price && p.price > 0 ? (
                                                                        <>
                                                                            <span>₹{p.price.toLocaleString('en-IN')}</span>
                                                                            <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-[#8a7510]" />
                                                                        </>
                                                                    ) : (
                                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 text-[11px] font-bold">
                                                                            <Edit3 size={10} />
                                                                            <span>Set Price</span>
                                                                        </span>
                                                                    )}
                                                                </button>
                                                                {p.price && p.price > 0 ? (() => {
                                                                    const pr = resolveProductPricing(p.price, p.original_price, p.slug || p.id || p.name);
                                                                    return <span className="text-[10px] text-zinc-500 tabular-nums">MRP ₹{pr.originalPrice} ({pr.discountPercent}% OFF)</span>;
                                                                })() : null}
                                                            </div>
                                                        )}
                                                    </td>

                                                    {/* Editable Stock */}
                                                    <td className="py-4 px-5 text-center">
                                                        {editingStockId === p.id ? (
                                                            <div className="flex items-center justify-center gap-1.5">
                                                                <input
                                                                    autoFocus type="number" min="0" value={newStock}
                                                                    onChange={e => setNewStock(e.target.value)}
                                                                    onKeyDown={e => { if (e.key === 'Enter') handleSaveStock(p); if (e.key === 'Escape') setEditingStockId(null); }}
                                                                    className="w-16 px-2 py-1 bg-white border border-[#bfa81f] rounded-lg text-xs text-[#1c1917] text-center tabular-nums focus:outline-none"
                                                                />
                                                                <button onClick={() => handleSaveStock(p)} className="p-1 rounded bg-[#bfa81f] text-white font-bold hover:bg-[#a89216] cursor-pointer"><Check size={12} /></button>
                                                                <button onClick={() => setEditingStockId(null)} className="p-1 text-zinc-500 hover:text-[#1c1917] cursor-pointer"><X size={12} /></button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => { setEditingStockId(p.id); setNewStock(String(p.stock ?? 0)); }}
                                                                className="inline-flex items-center gap-1.5 cursor-pointer group"
                                                            >
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums transition-all group-hover:ring-1 group-hover:ring-[#bfa81f]/40 ${
                                                                    p.stock > 5 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                    : p.stock > 0 ? 'bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/30'
                                                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                                }`}>{p.stock} units</span>
                                                                <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-[#8a7510] transition-opacity" />
                                                            </button>
                                                        )}
                                                    </td>

                                                    {/* Visibility Toggle */}
                                                    <td className="py-4 px-5 text-center">
                                                        <button
                                                            onClick={() => handleToggleVisibility(p)}
                                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                                                p.is_visible
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                                                                    : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                                                            }`}
                                                        >
                                                            {p.is_visible ? <><Eye size={13} /><span>Live</span></> : <><EyeOff size={13} /><span>Hidden</span></>}
                                                        </button>
                                                    </td>

                                                    {/* Edit Button */}
                                                    <td className="py-4 px-5 text-center">
                                                        <button
                                                            onClick={() => setEditingProduct(p)}
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white transition-colors cursor-pointer shadow-xs"
                                                        >
                                                            <Edit3 size={12} />
                                                            <span>Edit</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ── TAB 2: OUR BEST PICKS ── */}
            {activeTab === 'best-picks' && (
                <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-950 dark:text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                                <BestPicksIcon size={18} />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-zinc-950 dark:text-white">Our Best Picks Showcase</h2>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                    {bestPicksProducts.length} of 12 slots filled — Click <strong className="text-zinc-800 dark:text-zinc-200">Change</strong> to swap any arrangement, or click an empty slot to fill it
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs font-bold flex-shrink-0">
                            <BestPicksIcon size={12} />
                            {bestPicksProducts.length}/12 Slots
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {bestPicksSlots.map((item, index) => {
                            const slotNumber = index + 1;
                            if (item) {
                                return (
                                    <div key={item.id} className="relative rounded-3xl bg-white dark:bg-[#12141c]/90 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-zinc-700 transition-all group flex flex-col overflow-hidden shadow-xs">
                                        <div className="flex items-center justify-between px-4 pt-4 pb-2 gap-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-2.5 py-0.5 rounded-full flex-shrink-0">Slot #{slotNumber}</span>
                                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                                <a href={`/product/${item.slug}`} target="_blank" rel="noopener noreferrer"
                                                    className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors">
                                                    <ExternalLink size={11} /><span>View</span>
                                                </a>
                                                <button
                                                    onClick={() => { setPickingSlotIndex(slotNumber); setReplacingItem(item); setBestPicksSearch(''); }}
                                                    className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer">
                                                    <RefreshCcw size={11} /><span>Change</span>
                                                </button>
                                                <button
                                                    onClick={() => setEditingProduct(item)}
                                                    className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer">
                                                    <Edit3 size={11} /><span>Edit</span>
                                                </button>
                                                <button
                                                    onClick={() => handleFeature(item, false)}
                                                    className="text-zinc-500 hover:text-rose-500 text-xs flex items-center gap-1 p-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-white/5 hover:bg-rose-500/10 transition-colors cursor-pointer">
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="relative mx-4 h-44 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600"><Package size={24} /></div>
                                            )}
                                        </div>
                                        <div className="px-4 pb-4 pt-3 flex flex-col gap-2 flex-1">
                                            <div>
                                                <p className="font-bold text-zinc-950 dark:text-white text-sm line-clamp-1">{item.name}</p>
                                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{item.collection_name || 'Bouquet'}</p>
                                            </div>
                                            <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
                                                <span className="text-base font-extrabold text-zinc-950 dark:text-white tabular-nums">₹{(item.price || 0).toLocaleString('en-IN')}</span>
                                                <Badge variant={item.stock > 0 ? 'success' : 'destructive'}>
                                                    {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }
                            // Empty slot
                            return (
                                <div
                                    key={`empty-${slotNumber}`}
                                    onClick={() => { setPickingSlotIndex(slotNumber); setReplacingItem(null); setBestPicksSearch(''); }}
                                    className="rounded-3xl border border-dashed border-zinc-300 hover:border-[#bfa81f] bg-[#faf7f2] hover:bg-[#fefce8] transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-3 min-h-[260px] p-6 group"
                                >
                                    <span className="text-[10px] font-bold text-[#8a7510] uppercase tracking-wider">Slot #{slotNumber}</span>
                                    <div className="w-12 h-12 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:text-[#8a7510] group-hover:scale-110 group-hover:border-[#bfa81f] transition-all">
                                        <Plus size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-zinc-700 group-hover:text-[#1c1917] transition-colors">Empty Slot</p>
                                        <p className="text-[11px] text-zinc-500 mt-0.5 group-hover:text-[#8a7510] transition-colors">Click to feature an arrangement</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── TAB 3: ADD-ONS MANAGEMENT ── */}
            {activeTab === 'add-ons' && (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4 pb-4">
                        <div>
                            <CardTitle>Add-On Catalog &amp; Controls</CardTitle>
                            <CardDescription>
                                Click any add-on <strong>Name</strong> or <strong>Price</strong> to update instantly, or toggle <strong>Live / Hidden</strong> to turn it off from the website
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <div className="relative">
                                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                                <input
                                    type="text"
                                    placeholder="Search add-ons..."
                                    value={addonSearch}
                                    onChange={e => setAddonSearch(e.target.value)}
                                    className="pl-9 pr-4 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#bfa81f] w-56"
                                />
                            </div>
                            <select
                                value={addonCategoryFilter}
                                onChange={e => setAddonCategoryFilter(e.target.value)}
                                className="px-3.5 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] focus:outline-none focus:border-[#bfa81f]"
                            >
                                <option value="all">All Categories</option>
                                {ADDON_CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                                ))}
                            </select>
                            <select
                                value={addonStatusFilter}
                                onChange={e => setAddonStatusFilter(e.target.value as 'all' | 'active' | 'hidden')}
                                className="px-3.5 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] focus:outline-none focus:border-[#bfa81f]"
                            >
                                <option value="all">All ({addons.length})</option>
                                <option value="active">Live ({activeAddonsCount})</option>
                                <option value="hidden">Hidden ({addons.length - activeAddonsCount})</option>
                            </select>
                        </div>
                    </CardHeader>

                    <CardContent className="px-0 py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
                                        <th className="py-4 px-5 text-center w-14">#</th>
                                        <th className="py-4 px-6">Add-On Product &amp; Name</th>
                                        <th className="py-4 px-5">Category</th>
                                        <th className="py-4 px-5 text-right">Price</th>
                                        <th className="py-4 px-5 text-center">Status (Website)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {filteredAddons.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-16 text-center text-zinc-500">
                                                No add-on products match the current filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAddons.map((addon, idx) => {
                                            const isLive = addon.isActive !== false;
                                            return (
                                                <tr
                                                    key={addon.id}
                                                    className={`hover:bg-[#fefce8]/70 transition-colors ${!isLive ? 'opacity-70 bg-zinc-50/60' : ''}`}
                                                >
                                                    <td className="py-3.5 px-5 text-center font-mono font-bold text-zinc-400 text-xs">
                                                        #{idx + 1}
                                                    </td>

                                                    {/* Add-On Picture + Editable Name */}
                                                    <td className="py-3.5 px-6">
                                                        <div className="flex items-center gap-3.5">
                                                            <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-[#faf7f2] border border-zinc-200 flex-shrink-0">
                                                                <img
                                                                    src={addon.image_url || '/images/placeholder.webp'}
                                                                    alt={addon.name}
                                                                    className="w-full h-full object-cover"
                                                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }}
                                                                />
                                                            </div>
                                                            <div className="min-w-0 flex-1 max-w-sm">
                                                                {editingAddonNameId === addon.id ? (
                                                                    <div className="flex items-center gap-1.5">
                                                                        <input
                                                                            autoFocus
                                                                            type="text"
                                                                            value={newAddonName}
                                                                            onChange={e => setNewAddonName(e.target.value)}
                                                                            onKeyDown={e => {
                                                                                if (e.key === 'Enter') handleSaveAddonName(addon);
                                                                                if (e.key === 'Escape') setEditingAddonNameId(null);
                                                                            }}
                                                                            className="w-full px-2.5 py-1 bg-white border border-[#bfa81f] rounded-lg text-xs text-[#1c1917] font-semibold focus:outline-none"
                                                                        />
                                                                        <button
                                                                            onClick={() => handleSaveAddonName(addon)}
                                                                            className="p-1.5 rounded bg-[#bfa81f] text-white hover:bg-[#a89216] cursor-pointer flex-shrink-0"
                                                                            title="Save Name"
                                                                        >
                                                                            <Check size={12} />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setEditingAddonNameId(null)}
                                                                            className="p-1 text-zinc-500 hover:text-[#1c1917] cursor-pointer flex-shrink-0"
                                                                            title="Cancel"
                                                                        >
                                                                            <X size={12} />
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingAddonNameId(addon.id);
                                                                            setNewAddonName(addon.name);
                                                                        }}
                                                                        className="font-semibold text-[#1c1917] hover:text-[#8a7510] text-xs leading-snug text-left inline-flex items-center gap-1.5 group cursor-pointer"
                                                                        title="Click to edit add-on name"
                                                                    >
                                                                        <span>{addon.name}</span>
                                                                        <Edit3 size={11} className="opacity-40 group-hover:opacity-100 text-[#8a7510] flex-shrink-0 transition-opacity" />
                                                                    </button>
                                                                )}
                                                                {addon.description && (
                                                                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">{addon.description}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Category */}
                                                    <td className="py-3.5 px-5">
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/30">
                                                            {addonCategoryLabelMap[addon.category] || addon.category}
                                                        </span>
                                                    </td>

                                                    {/* Inline Price */}
                                                    <td className="py-3.5 px-5 text-right">
                                                        {editingAddonPriceId === addon.id ? (
                                                            <div className="flex items-center justify-end gap-1.5">
                                                                <div className="relative w-24">
                                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-mono">₹</span>
                                                                    <input
                                                                        autoFocus
                                                                        type="number"
                                                                        min="1"
                                                                        value={newAddonPrice}
                                                                        onChange={e => setNewAddonPrice(e.target.value)}
                                                                        onKeyDown={e => {
                                                                            if (e.key === 'Enter') handleSaveAddonPrice(addon);
                                                                            if (e.key === 'Escape') setEditingAddonPriceId(null);
                                                                        }}
                                                                        className="w-full pl-5 pr-2 py-1 bg-white border border-[#bfa81f] rounded-lg text-xs text-[#1c1917] tabular-nums focus:outline-none"
                                                                    />
                                                                </div>
                                                                <button
                                                                    onClick={() => handleSaveAddonPrice(addon)}
                                                                    className="p-1.5 rounded bg-[#bfa81f] text-white font-bold hover:bg-[#a89216] cursor-pointer"
                                                                    title="Save Price"
                                                                >
                                                                    <Check size={12} />
                                                                </button>
                                                                <button
                                                                    onClick={() => setEditingAddonPriceId(null)}
                                                                    className="p-1 text-zinc-500 hover:text-[#1c1917] cursor-pointer"
                                                                    title="Cancel"
                                                                >
                                                                    <X size={12} />
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-end">
                                                                <button
                                                                    onClick={() => {
                                                                        setEditingAddonPriceId(addon.id);
                                                                        setNewAddonPrice(String(addon.price));
                                                                    }}
                                                                    className="font-bold text-[#1c1917] tabular-nums hover:underline hover:text-[#8a7510] cursor-pointer inline-flex items-center gap-1 group"
                                                                    title="Click to edit price"
                                                                >
                                                                    <span>₹{addon.price.toLocaleString('en-IN')}</span>
                                                                    <Edit3 size={11} className="opacity-40 group-hover:opacity-100 text-[#8a7510] transition-opacity" />
                                                                </button>
                                                                {addon.originalPrice && addon.originalPrice > addon.price && (
                                                                    <span className="text-[10px] text-zinc-400 line-through tabular-nums">
                                                                        ₹{addon.originalPrice.toLocaleString('en-IN')}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>

                                                    {/* Turn Off / Hide Toggle */}
                                                    <td className="py-3.5 px-5 text-center">
                                                        <button
                                                            onClick={() => handleToggleAddonVisibility(addon)}
                                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                                                isLive
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                                                                    : 'bg-zinc-100 text-zinc-600 border-zinc-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                                                            }`}
                                                        >
                                                            {isLive ? <><Eye size={13} /><span>Live</span></> : <><EyeOff size={13} /><span>Hidden</span></>}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ── Slot Picker Modal (Big 1:1 Grid + Instant Apply) ── */}
            {pickingSlotIndex !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
                    onClick={() => { setPickingSlotIndex(null); setReplacingItem(null); setSelectedSlotProduct(null); setBestPicksSearch(''); }}
                >
                    <div
                        className="relative w-full max-w-6xl bg-white dark:bg-[#12141c] text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-white/[0.12] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-950 dark:text-white">
                                    <BestPicksIcon size={18} />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-zinc-950 dark:text-white">
                                        {replacingItem ? `Change Slot #${pickingSlotIndex}` : `Fill Slot #${pickingSlotIndex}`}
                                    </h3>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                        {replacingItem ? `Replacing "${replacingItem.name}" · Ordered newest to oldest` : 'Choose a bouquet to add to Best Picks · Ordered newest to oldest'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => { setPickingSlotIndex(null); setReplacingItem(null); setSelectedSlotProduct(null); setBestPicksSearch(''); }}
                                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="px-6 py-3.5 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center gap-3">
                            <div className="relative flex-1">
                                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                                <input
                                    autoFocus type="text" placeholder="Search bouquets by name, category, or tag..."
                                    value={bestPicksSearch} onChange={e => setBestPicksSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-500 transition-colors"
                                />
                            </div>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
                                {availableForSlot.length} {availableForSlot.length === 1 ? 'product' : 'products'} (newest first)
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {availableForSlot.length === 0 ? (
                                <div className="py-16 text-center text-zinc-400 dark:text-zinc-500 text-sm">
                                    {bestPicksSearch ? `No bouquets matching "${bestPicksSearch}"` : 'No bouquets available'}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {availableForSlot.map(p => {
                                        const isSelected = selectedSlotProduct?.id === p.id;
                                        return (
                                            <div
                                                key={p.id}
                                                onClick={() => setSelectedSlotProduct(p)}
                                                className={`group flex flex-col rounded-2xl overflow-hidden border transition-all cursor-pointer bg-zinc-50 dark:bg-zinc-900/60 ${
                                                    isSelected
                                                        ? 'border-zinc-950 dark:border-white ring-2 ring-zinc-950 dark:ring-white shadow-lg'
                                                        : 'border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-600'
                                                }`}
                                            >
                                                <div className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                                                    {p.image_url ? (
                                                        <img
                                                            src={p.image_url}
                                                            alt={p.name}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                            onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600"><Package size={24} /></div>
                                                    )}
                                                    {p.tag && p.tag !== 'Standard' && p.tag !== 'Featured' && (
                                                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/75 text-white backdrop-blur-xs">
                                                            {p.tag}
                                                        </span>
                                                    )}
                                                    {isSelected && (
                                                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white shadow">
                                                            Selected
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                                                    <div>
                                                        <p className="font-semibold text-zinc-950 dark:text-white text-xs line-clamp-2 leading-snug">{p.name}</p>
                                                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">{p.collection_name || 'Bouquet'}</p>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 pt-1">
                                                        <p className="font-bold text-zinc-950 dark:text-white text-xs tabular-nums">
                                                            {p.price && p.price > 0 ? `₹${p.price.toLocaleString('en-IN')}` : 'No Price'}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                if (replacingItem) handleChangeSlot(p);
                                                                else handleFeature(p, true);
                                                            }}
                                                            className="px-2.5 py-1 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-[11px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                                                        >
                                                            Apply
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between gap-4 px-6 py-3.5 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-zinc-900/60">
                            <div className="flex items-center gap-3 min-w-0">
                                {selectedSlotProduct ? (
                                    <>
                                        <img
                                            src={selectedSlotProduct.image_url || '/images/placeholder.webp'}
                                            alt={selectedSlotProduct.name}
                                            className="w-10 h-10 rounded-lg object-cover border border-zinc-200 dark:border-zinc-700 flex-shrink-0"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-zinc-950 dark:text-white truncate">{selectedSlotProduct.name}</p>
                                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                                {selectedSlotProduct.price && selectedSlotProduct.price > 0 ? `₹${selectedSlotProduct.price.toLocaleString('en-IN')}` : 'Unpriced'} · Ready for Slot #{pickingSlotIndex}
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Click any product card to select, or press Apply on a card directly.
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={() => { setPickingSlotIndex(null); setReplacingItem(null); setSelectedSlotProduct(null); setBestPicksSearch(''); }}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={!selectedSlotProduct}
                                    onClick={() => {
                                        if (!selectedSlotProduct) return;
                                        if (replacingItem) handleChangeSlot(selectedSlotProduct);
                                        else handleFeature(selectedSlotProduct, true);
                                    }}
                                    className="px-5 py-2 rounded-xl text-xs font-bold bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity cursor-pointer"
                                >
                                    {replacingItem ? `Apply to Slot #${pickingSlotIndex}` : `Add to Slot #${pickingSlotIndex}`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Product Edit Modal ── */}
            {editingProduct && (
                <ProductEditModal
                    product={editingProduct}
                    collections={collections.length ? collections : collectionNames.map(n => ({ name: n, slug: n.toLowerCase().replace(/\s+/g, '-') }))}
                    onSave={handleSaveEdit}
                    onClose={() => setEditingProduct(null)}
                    saving={false}
                />
            )}
        </div>
    );
}
