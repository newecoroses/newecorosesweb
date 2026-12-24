'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
    prep_hours?: number;
    same_day_cutoff?: string;
    delivery_lead_days?: number;
    preorder_days?: number;
    delivery_note?: string;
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

// ─── Edit modal building blocks (module-level so inputs never lose focus) ───

const EDIT_INPUT =
    'w-full h-11 px-4 bg-[#faf7f2] border border-transparent rounded-2xl text-[13px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#1c1917] transition-colors';
const WHITE_TXT = { color: '#ffffff' } as const;

function EditSection({ icon, title, hint, children }: { icon: React.ReactNode; title: string; hint?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="bg-white rounded-3xl border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[#1c1917] flex items-center justify-center flex-shrink-0">
                        <span className="flex" style={WHITE_TXT}>{icon}</span>
                    </span>
                    <h3 className="text-[15px] font-semibold text-[#1c1917] tracking-tight">{title}</h3>
                </div>
                {hint}
            </div>
            {children}
        </section>
    );
}

function EditField({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="flex items-baseline justify-between mb-2 px-1">
                <label className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-500">{label}</label>
                {hint && <span className="text-[11px] text-zinc-400">{hint}</span>}
            </div>
            {children}
        </div>
    );
}

function ToggleRow({ on, onChange, icon, title, desc }: { on: boolean; onChange: (v: boolean) => void; icon: React.ReactNode; title: string; desc: string }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => onChange(!on)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${on ? 'border-[#1c1917] bg-white shadow-[0_10px_24px_-16px_rgba(28,25,23,0.5)]' : 'border-black/[0.08] bg-[#faf7f2]/60 hover:border-black/20'}`}
        >
            <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${on ? 'bg-[#1c1917]' : 'bg-white border border-black/[0.08] text-zinc-400'}`}>
                <span className="flex" style={on ? WHITE_TXT : undefined}>{icon}</span>
            </span>
            <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-semibold text-[#1c1917]">{title}</span>
                <span className="block text-[11.5px] text-zinc-500 mt-0.5">{desc}</span>
            </span>
            <span className={`relative w-11 h-6 rounded-full flex-shrink-0 transition-colors duration-300 ${on ? 'bg-emerald-500' : 'bg-zinc-300'}`}>
                <span className={`ner-thumb absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
            </span>
        </button>
    );
}

function ChipSelect<T extends string | number>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
    return (
        <div className="flex flex-wrap gap-2">
            {options.map(o => {
                const active = o.value === value;
                return (
                    <button
                        key={String(o.value)}
                        type="button"
                        onClick={() => onChange(o.value)}
                        className={`px-4 h-9 rounded-full text-[12px] font-semibold border transition-all duration-300 cursor-pointer ${active ? 'bg-[#1c1917] border-[#1c1917]' : 'bg-white border-black/10 text-zinc-600 hover:border-[#1c1917] hover:text-[#1c1917]'}`}
                        style={active ? WHITE_TXT : undefined}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}

const CUTOFF_OPTIONS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
const PREP_OPTIONS = [2, 3, 4, 6, 8, 12].map(h => ({ value: h, label: `${h} hrs` }));
const LEAD_OPTIONS = [
    { value: 1, label: 'Next day' },
    { value: 2, label: '2 days' },
    { value: 3, label: '3 days' },
    { value: 5, label: '5 days' },
    { value: 7, label: '1 week' },
];
const PREORDER_OPTIONS = [1, 2, 3, 5, 7, 14, 21].map(d => ({ value: d, label: d === 7 ? '1 week' : d === 14 ? '2 weeks' : d === 21 ? '3 weeks' : `${d} day${d > 1 ? 's' : ''}` }));

function fmt12(t: string): string {
    const [h, m] = t.split(':').map(Number);
    const ap = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 === 0 ? 12 : h % 12;
    return `${hh}:${String(m).padStart(2, '0')} ${ap}`;
}

function ProductEditModal({ product, collections, onSave, onClose, saving }: EditModalProps) {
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
    const [prepHours, setPrepHours] = useState<number>(product.prep_hours ?? 3);
    const [cutoff, setCutoff] = useState<string>(product.same_day_cutoff ?? '16:00');
    const [leadDays, setLeadDays] = useState<number>(product.delivery_lead_days ?? 1);
    const [preorderDays, setPreorderDays] = useState<number>(product.preorder_days ?? 2);
    const [deliveryNote, setDeliveryNote] = useState(product.delivery_note ?? '');
    const [variants, setVariants] = useState<ProductVariant[]>(product.variants || []);
    const [selectedRelationships, setSelectedRelationships] = useState<string[]>(product.relationships || []);
    const [selectedCelebrations, setSelectedCelebrations] = useState<string[]>(product.celebrations || []);

    const addVariant = () => setVariants(v => [...v, { label: '', price: 0 }]);
    const removeVariant = (i: number) => setVariants(v => v.filter((_, idx) => idx !== i));
    const updateVariant = (i: number, field: keyof ProductVariant, val: string) => {
        setVariants(v => v.map((item, idx) =>
            idx === i ? { ...item, [field]: field === 'price' ? Number(val) : val } : item
        ));
    };

    const handleCollectionChange = (n: string) => {
        setCollectionName(n);
        const col = collections.find(c => c.name === n);
        if (col) setCollectionSlug(col.slug);
    };

    const toggleRelationship = (r: string) =>
        setSelectedRelationships(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
    const toggleCelebration = (c: string) =>
        setSelectedCelebrations(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

    const countLabel = getItemCountLabel(name, collectionSlug);

    const buildUpdates = (): Partial<ProductItem> => {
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
        if (prepHours !== (product.prep_hours ?? 3)) updates.prep_hours = prepHours;
        if (cutoff !== (product.same_day_cutoff ?? '16:00')) updates.same_day_cutoff = cutoff;
        if (leadDays !== (product.delivery_lead_days ?? 1)) updates.delivery_lead_days = leadDays;
        if (preorderDays !== (product.preorder_days ?? 2)) updates.preorder_days = preorderDays;
        if (deliveryNote.trim() !== (product.delivery_note ?? '').trim()) updates.delivery_note = deliveryNote.trim();
        if (JSON.stringify(cleanVariants) !== JSON.stringify(product.variants || [])) updates.variants = cleanVariants;
        if (JSON.stringify(selectedRelationships) !== JSON.stringify(product.relationships || [])) updates.relationships = selectedRelationships;
        if (JSON.stringify(selectedCelebrations) !== JSON.stringify(product.celebrations || [])) updates.celebrations = selectedCelebrations;
        if (countLabel && itemCount && Number(itemCount) !== Number(product.item_count ?? 0)) updates.item_count = Number(itemCount);
        return updates;
    };

    const dirty = Object.keys(buildUpdates()).length > 0;
    const handleSubmit = () => onSave(buildUpdates());

    const calculatedDiscount = useMemo(() => {
        const p = Number(price);
        const op = Number(originalPrice);
        return p > 0 && op > p ? Math.round(((op - p) / op) * 100) : null;
    }, [price, originalPrice]);

    const stockNum = Number(stock) || 0;
    const stepStock = (d: number) => setStock(String(Math.max(0, stockNum + d)));

    const deliverySummary: string[] = sameDayDelivery
        ? [`Same-day delivery · order before ${fmt12(cutoff)} · ready in ${prepHours} hrs`]
        : preOrder
            ? [`Pre-order only · book ${preorderDays >= 7 && preorderDays % 7 === 0 ? `${preorderDays / 7} week${preorderDays > 7 ? 's' : ''}` : `${preorderDays} day${preorderDays > 1 ? 's' : ''}`}+ ahead`]
            : [`Delivered in ${LEAD_OPTIONS.find(o => o.value === leadDays)?.label.toLowerCase() ?? `${leadDays} days`} · no same-day`];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 bg-black/60 backdrop-blur-md"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-6xl bg-[#faf7f2] sm:rounded-[32px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] flex flex-col h-full sm:h-[92vh] overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 sm:py-5 bg-white border-b border-black/[0.06] flex-shrink-0">
                    <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Edit Product</p>
                        <h2 className="text-lg sm:text-xl font-semibold text-[#1c1917] tracking-tight truncate mt-0.5">{product.name}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="w-10 h-10 rounded-full border border-black/[0.08] bg-white hover:border-[#1c1917] flex items-center justify-center text-zinc-600 hover:text-[#1c1917] transition-colors cursor-pointer flex-shrink-0"
                    >
                        <X size={17} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 min-h-0 grid lg:grid-cols-[300px_1fr]">
                    {/* Preview panel */}
                    <aside className="hidden lg:flex flex-col gap-5 p-6 bg-white border-r border-black/[0.06] overflow-y-auto">
                        <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#faf7f2] border border-black/[0.06]">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-300"><Package size={30} /></div>
                            )}
                            <span className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${isVisible ? 'bg-emerald-500/90' : 'bg-zinc-700/80'}`} style={WHITE_TXT}>
                                <span className="ner-thumb w-1.5 h-1.5 rounded-full bg-white" />
                                {isVisible ? 'Live' : 'Hidden'}
                            </span>
                        </div>

                        <div>
                            <p className="text-[15px] font-semibold text-[#1c1917] leading-snug">{name || product.name}</p>
                            <p className="text-[12px] text-zinc-400 mt-1">{collectionName || 'General'}{tag && tag !== 'Standard' ? ` · ${tag}` : ''}</p>
                        </div>

                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-2xl font-semibold text-[#1c1917] tabular-nums tracking-tight">{Number(price) > 0 ? `₹${Number(price).toLocaleString('en-IN')}` : '—'}</p>
                                {Number(originalPrice) > Number(price) && Number(price) > 0 && (
                                    <p className="text-[12px] text-zinc-400 line-through tabular-nums">₹{Number(originalPrice).toLocaleString('en-IN')}</p>
                                )}
                            </div>
                            {calculatedDiscount !== null && (
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">{calculatedDiscount}% off</span>
                            )}
                        </div>

                        <div className="space-y-2 pt-4 border-t border-black/[0.06]">
                            <div className="flex items-center justify-between text-[12px]">
                                <span className="text-zinc-400">Stock</span>
                                <span className={`inline-flex items-center gap-1.5 font-semibold ${stockNum > 5 ? 'text-emerald-700' : stockNum > 0 ? 'text-orange-600' : 'text-rose-600'}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${stockNum > 5 ? 'bg-emerald-500' : stockNum > 0 ? 'bg-orange-500' : 'bg-rose-500'}`} />
                                    {stockNum}
                                </span>
                            </div>
                            {deliverySummary.map(line => (
                                <p key={line} className="flex items-start gap-2 text-[12px] text-zinc-600 leading-snug">
                                    <Truck size={13} className="mt-0.5 text-zinc-400 flex-shrink-0" />
                                    <span>{line}</span>
                                </p>
                            ))}
                        </div>

                        <a
                            href={`/product/${product.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-auto inline-flex items-center justify-center gap-2 h-10 rounded-full border border-black/10 hover:border-[#1c1917] text-[12px] font-semibold text-[#1c1917] transition-colors"
                        >
                            <ExternalLink size={13} />
                            <span>View on website</span>
                        </a>
                    </aside>

                    {/* Form */}
                    <div className="overflow-y-auto p-4 sm:p-7 space-y-5">
                        {/* Details */}
                        <EditSection icon={<Edit3 size={15} />} title="Details">
                            <EditField label="Title">
                                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Product name" className={EDIT_INPUT} />
                            </EditField>
                            <EditField label="Description" hint={`${description.length}`}>
                                <textarea
                                    rows={4}
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    placeholder="Describe this arrangement"
                                    className="w-full px-4 py-3 bg-[#faf7f2] border border-transparent rounded-2xl text-[13px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#1c1917] transition-colors resize-none leading-relaxed"
                                />
                            </EditField>
                        </EditSection>

                        {/* Pricing */}
                        <EditSection
                            icon={<Tag size={15} />}
                            title="Pricing"
                            hint={calculatedDiscount !== null ? <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">{calculatedDiscount}% off</span> : undefined}
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <EditField label="Selling price">
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
                                        <input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder="0" className={`${EDIT_INPUT} pl-8 tabular-nums`} />
                                    </div>
                                </EditField>
                                <EditField label="MRP" hint="optional">
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
                                        <input type="number" min="0" value={originalPrice} onChange={e => setOriginalPrice(e.target.value)} placeholder="Auto" className={`${EDIT_INPUT} pl-8 tabular-nums`} />
                                    </div>
                                </EditField>
                            </div>

                            <div className="pt-1">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <label className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-500">Size variants</label>
                                    <button
                                        type="button"
                                        onClick={addVariant}
                                        className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full bg-[#1c1917] text-[11px] font-semibold cursor-pointer"
                                        style={WHITE_TXT}
                                    >
                                        <Plus size={12} style={WHITE_TXT} />
                                        <span style={WHITE_TXT}>Add</span>
                                    </button>
                                </div>
                                {variants.length === 0 ? (
                                    <div className="py-5 rounded-2xl border border-dashed border-black/15 text-center text-[12px] text-zinc-400">
                                        Single price
                                    </div>
                                ) : (
                                    <div className="space-y-2.5">
                                        {variants.map((v, i) => (
                                            <div key={i} className="flex items-center gap-2.5">
                                                <input
                                                    type="text"
                                                    value={v.label}
                                                    onChange={e => updateVariant(i, 'label', e.target.value)}
                                                    placeholder="e.g. 12 Roses"
                                                    className={`${EDIT_INPUT} flex-1`}
                                                />
                                                <div className="relative w-36 flex-shrink-0">
                                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
                                                    <input
                                                        type="number"
                                                        value={v.price || ''}
                                                        onChange={e => updateVariant(i, 'price', e.target.value)}
                                                        placeholder="Price"
                                                        className={`${EDIT_INPUT} pl-8 tabular-nums`}
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeVariant(i)}
                                                    aria-label="Remove variant"
                                                    className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer flex-shrink-0"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </EditSection>

                        {/* Inventory */}
                        <EditSection icon={<Package size={15} />} title="Inventory">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <EditField label="Units in stock">
                                    <div className="flex items-center gap-2">
                                        <button type="button" onClick={() => stepStock(-1)} aria-label="Decrease" className="w-11 h-11 rounded-full border border-black/10 hover:border-[#1c1917] flex items-center justify-center text-lg text-zinc-600 cursor-pointer flex-shrink-0">−</button>
                                        <input type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} className={`${EDIT_INPUT} text-center tabular-nums font-semibold`} />
                                        <button type="button" onClick={() => stepStock(1)} aria-label="Increase" className="w-11 h-11 rounded-full border border-black/10 hover:border-[#1c1917] flex items-center justify-center text-lg text-zinc-600 cursor-pointer flex-shrink-0">+</button>
                                    </div>
                                </EditField>
                                {countLabel && (
                                    <EditField label={countLabel} hint="optional">
                                        <input type="number" min="1" value={itemCount} onChange={e => setItemCount(e.target.value)} placeholder="Count" className={`${EDIT_INPUT} tabular-nums`} />
                                    </EditField>
                                )}
                            </div>
                        </EditSection>

                        {/* Delivery & availability */}
                        <EditSection icon={<Truck size={15} />} title="Delivery & Availability">
                            <ToggleRow
                                on={sameDayDelivery}
                                onChange={v => { setSameDayDelivery(v); if (v) setPreOrder(false); }}
                                icon={<Clock size={16} />}
                                title="Same-day delivery"
                                desc={sameDayDelivery ? 'Can be delivered today' : preOrder ? 'Off while pre-order is on' : 'Cannot be delivered the same day'}
                            />

                            {sameDayDelivery ? (
                                <div className="rounded-2xl bg-[#faf7f2] p-4 sm:p-5 space-y-4">
                                    <EditField label="Ready in">
                                        <ChipSelect options={PREP_OPTIONS} value={prepHours} onChange={setPrepHours} />
                                    </EditField>
                                    <EditField label="Last order time for same-day">
                                        <div className="relative max-w-[220px]">
                                            <select
                                                value={cutoff}
                                                onChange={e => setCutoff(e.target.value)}
                                                className={`${EDIT_INPUT} appearance-none pr-10 cursor-pointer !bg-white !border-black/10`}
                                            >
                                                {CUTOFF_OPTIONS.map(t => <option key={t} value={t}>{fmt12(t)}</option>)}
                                            </select>
                                            <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                        </div>
                                    </EditField>
                                </div>
                            ) : !preOrder && (
                                <div className="rounded-2xl bg-[#faf7f2] p-4 sm:p-5">
                                    <EditField label="Delivery time">
                                        <ChipSelect options={LEAD_OPTIONS} value={leadDays} onChange={setLeadDays} />
                                    </EditField>
                                </div>
                            )}

                            <ToggleRow
                                on={preOrder}
                                onChange={v => { setPreOrder(v); if (v) setSameDayDelivery(false); }}
                                icon={<ShoppingBag size={16} />}
                                title="Pre-order"
                                desc={preOrder ? 'Customers book in advance' : sameDayDelivery ? 'Off while same-day is on' : 'Ordered and delivered as normal'}
                            />

                            {preOrder && (
                                <div className="rounded-2xl bg-[#faf7f2] p-4 sm:p-5">
                                    <EditField label="Book at least">
                                        <ChipSelect options={PREORDER_OPTIONS} value={preorderDays} onChange={setPreorderDays} />
                                    </EditField>
                                </div>
                            )}

                            <EditField label="Note for customers" hint="optional">
                                <input
                                    type="text"
                                    maxLength={160}
                                    value={deliveryNote}
                                    onChange={e => setDeliveryNote(e.target.value)}
                                    placeholder="e.g. Made fresh to order"
                                    className={EDIT_INPUT}
                                />
                            </EditField>

                            <div className="rounded-2xl bg-[#1c1917] px-5 py-4 space-y-1.5">
                                {deliverySummary.map(line => (
                                    <p key={line} className="flex items-start gap-2.5 text-[12.5px] leading-snug" style={WHITE_TXT}>
                                        <Check size={14} className="mt-0.5 flex-shrink-0" style={WHITE_TXT} />
                                        <span style={WHITE_TXT}>{line}</span>
                                    </p>
                                ))}
                                {deliveryNote.trim() && (
                                    <p className="flex items-start gap-2.5 text-[12.5px] leading-snug" style={{ color: 'rgba(255,255,255,0.65)' }}>
                                        <Info size={14} className="mt-0.5 flex-shrink-0" />
                                        <span>{deliveryNote.trim()}</span>
                                    </p>
                                )}
                            </div>
                        </EditSection>

                        {/* Storefront */}
                        <EditSection icon={<Layers size={15} />} title="Storefront">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <EditField label="Collection">
                                    <div className="relative">
                                        <select value={collectionName} onChange={e => handleCollectionChange(e.target.value)} className={`${EDIT_INPUT} appearance-none pr-10 cursor-pointer`}>
                                            {collections.map(col => <option key={col.slug} value={col.name}>{col.name}</option>)}
                                        </select>
                                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                    </div>
                                </EditField>
                                <EditField label="Tag">
                                    <div className="relative">
                                        <select value={tag} onChange={e => setTag(e.target.value)} className={`${EDIT_INPUT} appearance-none pr-10 cursor-pointer`}>
                                            {AVAILABLE_TAGS.map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                    </div>
                                </EditField>
                                <EditField label="Priority">
                                    <input type="number" value={sortOrder} onChange={e => setSortOrder(e.target.value)} className={`${EDIT_INPUT} tabular-nums`} />
                                </EditField>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <ToggleRow
                                    on={isVisible}
                                    onChange={setIsVisible}
                                    icon={isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                                    title="Live on website"
                                    desc={isVisible ? 'Visible to customers' : 'Hidden from the store'}
                                />
                                <ToggleRow
                                    on={isFeatured}
                                    onChange={setIsFeatured}
                                    icon={<BestPicksIcon size={16} />}
                                    title="Best Picks"
                                    desc={isFeatured ? 'Shown in the showcase' : 'Standard listing'}
                                />
                            </div>
                        </EditSection>

                        {/* Gifting */}
                        <EditSection icon={<Gift size={15} />} title="Gifting">
                            <EditField label="For">
                                <div className="flex flex-wrap gap-2">
                                    {RELATIONSHIP_OPTIONS.map(r => {
                                        const active = selectedRelationships.includes(r);
                                        return (
                                            <button key={r} type="button" onClick={() => toggleRelationship(r)}
                                                className={`px-4 h-9 rounded-full text-[12px] font-semibold border transition-all duration-300 cursor-pointer ${active ? 'bg-[#1c1917] border-[#1c1917]' : 'bg-white border-black/10 text-zinc-600 hover:border-[#1c1917] hover:text-[#1c1917]'}`}
                                                style={active ? WHITE_TXT : undefined}
                                            >{r}</button>
                                        );
                                    })}
                                </div>
                            </EditField>
                            <EditField label="Occasions">
                                <div className="flex flex-wrap gap-2">
                                    {CELEBRATION_OPTIONS.map(c => {
                                        const active = selectedCelebrations.includes(c);
                                        return (
                                            <button key={c} type="button" onClick={() => toggleCelebration(c)}
                                                className={`px-4 h-9 rounded-full text-[12px] font-semibold border transition-all duration-300 cursor-pointer ${active ? 'bg-[#1c1917] border-[#1c1917]' : 'bg-white border-black/10 text-zinc-600 hover:border-[#1c1917] hover:text-[#1c1917]'}`}
                                                style={active ? WHITE_TXT : undefined}
                                            >{c}</button>
                                        );
                                    })}
                                </div>
                            </EditField>
                        </EditSection>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 px-5 sm:px-8 py-4 bg-white border-t border-black/[0.06] flex-shrink-0">
                    <span className={`inline-flex items-center gap-2 text-[12px] font-medium transition-opacity ${dirty ? 'opacity-100 text-zinc-600' : 'opacity-0'}`}>
                        <span className="w-2 h-2 rounded-full bg-orange-500" />
                        Unsaved changes
                    </span>
                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={onClose}
                            disabled={saving}
                            className="px-6 h-11 rounded-full text-[13px] font-semibold text-zinc-600 border border-black/10 hover:border-[#1c1917] hover:text-[#1c1917] transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={saving || !name.trim() || !dirty}
                            className="inline-flex items-center gap-2 px-7 h-11 rounded-full text-[13px] font-semibold bg-[#1c1917] hover:bg-black transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-[0_10px_22px_-10px_rgba(28,25,23,0.7)]"
                            style={WHITE_TXT}
                        >
                            {saving ? <RefreshCw size={14} className="animate-spin" style={WHITE_TXT} /> : <Save size={14} style={WHITE_TXT} />}
                            <span style={WHITE_TXT}>{saving ? 'Saving' : 'Save changes'}</span>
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setProducts(prev => {
                    const reverted = prev.map(prod => prod.id === p.id ? { ...prod, price: prevPrice } : prod);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to save price for "${p.name}" — reverted. ${err?.message || ''}`);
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setProducts(prev => {
                    const reverted = prev.map(prod => prod.id === p.id ? { ...prod, stock: prevStock } : prod);
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to save stock for "${p.name}" — reverted. ${err?.message || ''}`);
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setProducts(prev => {
                    const reverted = prev
                        .map(prod => (prod.id === p.id ? { ...prod, ...prevItem } : prod))
                        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
                    updateCachedState({ products: reverted });
                    return reverted;
                });
                showNotice(`Failed to update Best Picks for "${p.name}" — reverted. ${err?.message || ''}`);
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, name: prevName } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { name: prevName });
                showNotice(`Failed to rename "${prevName}" — reverted. ${err?.message || ''}`);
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, price: prevPrice } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { price: prevPrice });
                showNotice(`Failed to save price for "${addon.name}" — reverted. ${err?.message || ''}`);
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
                if (!res.ok) { const errData = await res.json().catch(() => ({} as any)); throw new Error(errData.error || 'Server error'); }
            } catch (err: any) {
                setAddons(prev => {
                    const reverted = prev.map(a => a.id === addon.id ? { ...a, isActive: prevActive } : a);
                    updateCachedState({ addons: reverted });
                    return reverted;
                });
                writeCachedAddonOverride(addon.id, { isActive: prevActive });
                showNotice(`Failed to update visibility for "${addon.name}" — reverted. ${err?.message || ''}`);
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

    const WHITE = { color: '#ffffff' } as const;
    const pageTitle = activeTab === 'all' ? 'Catalog Products' : activeTab === 'best-picks' ? 'Our Best Picks' : 'Gift Add-Ons';
    const cardShell = 'bg-white rounded-3xl border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] overflow-hidden';
    const pillInput = 'h-10 bg-[#faf7f2] border border-transparent rounded-full text-[12px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#1c1917] transition-colors';
    const iconBtn = 'w-9 h-9 rounded-full flex items-center justify-center border border-black/[0.08] bg-white text-zinc-600 hover:text-[#1c1917] hover:border-[#1c1917] transition-colors cursor-pointer flex-shrink-0';
    const tabs = [
        { id: 'all' as const, label: 'All Products', icon: <Package size={14} />, count: String(products.length) },
        { id: 'best-picks' as const, label: 'Our Best Picks', icon: <BestPicksIcon size={14} />, count: `${bestPicksProducts.length}/12` },
        { id: 'add-ons' as const, label: 'Add-Ons', icon: <Gift size={14} />, count: `${activeAddonsCount}/${addons.length}` },
    ];

    const Switch = ({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) => (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={label}
            title={on ? 'Live — click to hide' : 'Hidden — click to show'}
            onClick={onClick}
            className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors duration-300 cursor-pointer flex-shrink-0 ${on ? 'bg-emerald-500' : 'bg-zinc-300'}`}
        >
            <span className={`ner-thumb absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
    );

    const saveBtn = 'w-7 h-7 rounded-full bg-[#1c1917] flex items-center justify-center cursor-pointer flex-shrink-0';
    const cancelBtn = 'w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-[#1c1917] hover:bg-zinc-100 cursor-pointer flex-shrink-0';

    return (
        <div className="space-y-6 max-w-[1400px]">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Catalog Operations</p>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1c1917] mt-1">{pageTitle}</h1>
                </div>
                <div className="flex items-center gap-2">
                    {syncingCount > 0 && (
                        <span className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-white border border-black/[0.08] text-[11px] font-semibold text-zinc-600">
                            <RefreshCw size={11} className="animate-spin" />
                            <span>Syncing</span>
                        </span>
                    )}
                    <button
                        onClick={() => loadProducts(false)}
                        disabled={loading}
                        aria-label="Refresh"
                        title="Refresh"
                        className={iconBtn}
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {notification && (
                <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-full text-xs font-semibold text-emerald-700 inline-flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-600" />
                    <span>{notification}</span>
                </div>
            )}

            {/* Tabs */}
            <div className="inline-flex max-w-full overflow-x-auto p-1 rounded-full bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
                {tabs.map(t => {
                    const active = activeTab === t.id;
                    return (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`flex items-center gap-2 px-4 h-9 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${active ? 'bg-[#1c1917]' : 'text-zinc-500 hover:text-[#1c1917]'}`}
                            style={active ? WHITE : undefined}
                        >
                            <span style={active ? WHITE : undefined} className="flex items-center">{t.icon}</span>
                            <span style={active ? WHITE : undefined}>{t.label}</span>
                            <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${active ? '' : 'bg-zinc-100 text-zinc-500'}`}
                                style={active ? { color: '#ffffff', backgroundColor: 'rgba(255,255,255,0.18)' } : undefined}
                            >{t.count}</span>
                        </button>
                    );
                })}
            </div>

            {/* ── TAB 1: ALL PRODUCTS ── */}
            {activeTab === 'all' && (
                <div className={cardShell}>
                    <div className="flex items-center gap-2.5 flex-wrap px-5 py-4 border-b border-black/[0.05]">
                        <div className="relative flex-1 min-w-[200px] max-w-sm">
                            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className={`${pillInput} w-full pl-10 pr-4`}
                            />
                        </div>
                        <select
                            value={filterCollection}
                            onChange={e => setFilterCollection(e.target.value)}
                            className={`${pillInput} px-4 cursor-pointer`}
                        >
                            <option value="All">All Collections</option>
                            {collectionNames.map(col => (
                                <option key={col} value={col}>{col}</option>
                            ))}
                        </select>
                        <select
                            value={filterPrice}
                            onChange={e => setFilterPrice(e.target.value as 'all' | 'unpriced' | 'priced')}
                            className={`${pillInput} px-4 cursor-pointer`}
                        >
                            <option value="all">All Prices</option>
                            <option value="unpriced">Needs Price ({unpricedCount})</option>
                            <option value="priced">Priced</option>
                        </select>
                        <span className="ml-auto text-[11px] text-zinc-400 tabular-nums">{filtered.length}</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-black/[0.05] text-zinc-400 uppercase text-[10px] tracking-[0.16em] font-semibold">
                                    <th className="py-3.5 pl-6 pr-3">Product</th>
                                    <th className="py-3.5 px-4 text-right">Price</th>
                                    <th className="py-3.5 px-4 text-center">Stock</th>
                                    <th className="py-3.5 px-4 text-center">Live</th>
                                    <th className="py-3.5 pl-4 pr-6 text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/[0.04]">
                                {loading ? (
                                    <tr><td colSpan={5} className="py-20 text-center text-zinc-400">
                                        <RefreshCw size={18} className="animate-spin mx-auto" />
                                    </td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={5} className="py-20 text-center text-zinc-400">
                                        <Search size={20} className="mx-auto mb-2" />
                                        {search ? <span>&ldquo;{search}&rdquo;</span> : null}
                                    </td></tr>
                                ) : (
                                    filtered.map(p => {
                                        const countLabel = getItemCountLabel(p.name, p.collection_slug);
                                        return (
                                            <tr key={p.id} className={`hover:bg-[#faf7f2]/70 transition-colors ${!p.is_visible ? 'opacity-60' : ''}`}>
                                                {/* Product */}
                                                <td className="py-3.5 pl-6 pr-3">
                                                    <div className="flex items-center gap-4">
                                                        <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-[#faf7f2] border border-black/[0.06] flex-shrink-0">
                                                            {p.image_url ? (
                                                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover"
                                                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }} />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-zinc-300"><Package size={18} /></div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0 max-w-[320px]">
                                                            <p className="font-medium text-[#1c1917] text-[13px] leading-snug truncate">{p.name}</p>
                                                            <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                                                                {p.collection_name || 'General'}
                                                                {countLabel && p.item_count ? ` · ${countLabel} ${p.item_count}` : ''}
                                                            </p>
                                                            {(p.same_day_delivery || p.pre_order || (p.variants && p.variants.length > 0)) && (
                                                                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                                                    {p.same_day_delivery && (
                                                                        <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full"><Clock size={8} />Same-day</span>
                                                                    )}
                                                                    {p.pre_order && (
                                                                        <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded-full"><ShoppingBag size={8} />Pre-order</span>
                                                                    )}
                                                                    {p.variants && p.variants.length > 0 && (
                                                                        <span className="text-[9.5px] font-semibold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-full">{p.variants.length} variants</span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Price */}
                                                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                    {editingPriceId === p.id ? (
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <div className="relative w-24">
                                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">₹</span>
                                                                <input
                                                                    autoFocus type="number" value={newPrice}
                                                                    onChange={e => setNewPrice(e.target.value)}
                                                                    onKeyDown={e => { if (e.key === 'Enter') handleSavePrice(p); if (e.key === 'Escape') setEditingPriceId(null); }}
                                                                    className="w-full h-8 pl-6 pr-2 bg-white border border-[#1c1917] rounded-full text-xs text-[#1c1917] tabular-nums focus:outline-none"
                                                                />
                                                            </div>
                                                            <button onClick={() => handleSavePrice(p)} className={saveBtn} aria-label="Save price"><Check size={13} style={WHITE} /></button>
                                                            <button onClick={() => setEditingPriceId(null)} className={cancelBtn} aria-label="Cancel"><X size={13} /></button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-end">
                                                            <button
                                                                onClick={() => { setEditingPriceId(p.id); setNewPrice(p.price && p.price > 0 ? String(p.price) : ''); }}
                                                                className="cursor-pointer inline-flex items-center gap-1.5 group"
                                                                title="Edit price"
                                                            >
                                                                {p.price && p.price > 0 ? (
                                                                    <>
                                                                        <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-zinc-400 transition-opacity" />
                                                                        <span className="text-[14px] font-semibold text-[#1c1917] tabular-nums">₹{p.price.toLocaleString('en-IN')}</span>
                                                                    </>
                                                                ) : (
                                                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-semibold">
                                                                        <Plus size={10} />Price
                                                                    </span>
                                                                )}
                                                            </button>
                                                            {p.price && p.price > 0 ? (() => {
                                                                const pr = resolveProductPricing(p.price, p.original_price, p.slug || p.id || p.name);
                                                                return <span className="text-[10px] text-zinc-400 tabular-nums mt-0.5">₹{pr.originalPrice} · {pr.discountPercent}% off</span>;
                                                            })() : null}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Stock */}
                                                <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                                    {editingStockId === p.id ? (
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <input
                                                                autoFocus type="number" min="0" value={newStock}
                                                                onChange={e => setNewStock(e.target.value)}
                                                                onKeyDown={e => { if (e.key === 'Enter') handleSaveStock(p); if (e.key === 'Escape') setEditingStockId(null); }}
                                                                className="w-16 h-8 px-2 bg-white border border-[#1c1917] rounded-full text-xs text-[#1c1917] text-center tabular-nums focus:outline-none"
                                                            />
                                                            <button onClick={() => handleSaveStock(p)} className={saveBtn} aria-label="Save stock"><Check size={13} style={WHITE} /></button>
                                                            <button onClick={() => setEditingStockId(null)} className={cancelBtn} aria-label="Cancel"><X size={13} /></button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => { setEditingStockId(p.id); setNewStock(String(p.stock ?? 0)); }}
                                                            className="cursor-pointer"
                                                            title="Edit stock"
                                                        >
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold tabular-nums hover:ring-1 hover:ring-black/20 transition-all ${
                                                                p.stock > 5 ? 'bg-emerald-50 text-emerald-700'
                                                                : p.stock > 0 ? 'bg-orange-50 text-orange-700'
                                                                : 'bg-rose-50 text-rose-700'
                                                            }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full ${p.stock > 5 ? 'bg-emerald-500' : p.stock > 0 ? 'bg-orange-500' : 'bg-rose-500'}`} />
                                                                {p.stock}
                                                            </span>
                                                        </button>
                                                    )}
                                                </td>

                                                {/* Live */}
                                                <td className="py-3.5 px-4 text-center">
                                                    <Switch on={p.is_visible} onClick={() => handleToggleVisibility(p)} label={p.is_visible ? 'Hide product' : 'Show product'} />
                                                </td>

                                                {/* Actions */}
                                                <td className="py-3.5 pl-4 pr-6">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <a href={`/product/${p.slug}`} target="_blank" rel="noopener noreferrer" title="View on website" aria-label="View on website" className={iconBtn}>
                                                            <ExternalLink size={14} />
                                                        </a>
                                                        <button
                                                            onClick={() => setEditingProduct(p)}
                                                            title="Edit"
                                                            aria-label="Edit"
                                                            className="w-9 h-9 rounded-full bg-[#1c1917] hover:bg-black flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
                                                        >
                                                            <Edit3 size={14} style={WHITE} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ── TAB 2: OUR BEST PICKS ── */}
            {activeTab === 'best-picks' && (
                <div className="space-y-5">
                    <div className="flex items-center gap-4">
                        <div className="flex-1 h-1.5 rounded-full bg-black/[0.06] overflow-hidden max-w-xs">
                            <div className="ner-fill h-full rounded-full bg-[#1c1917] transition-all duration-500" style={{ width: `${(bestPicksProducts.length / 12) * 100}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-[#1c1917] tabular-nums">{bestPicksProducts.length}<span className="text-zinc-400">/12</span></span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                        {bestPicksSlots.map((item, index) => {
                            const slotNumber = index + 1;
                            if (item) {
                                return (
                                    <div key={item.id} className="group relative rounded-3xl bg-white border border-black/[0.06] hover:shadow-[0_18px_40px_-20px_rgba(28,25,23,0.3)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
                                        <div className="relative aspect-[4/3] bg-[#faf7f2] overflow-hidden">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700"
                                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-zinc-300"><Package size={26} /></div>
                                            )}
                                            <span className="absolute top-3 left-3 w-7 h-7 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-bold text-[#1c1917] flex items-center justify-center shadow-sm tabular-nums">{slotNumber}</span>
                                            <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                                                <a href={`/product/${item.slug}`} target="_blank" rel="noopener noreferrer" title="View" aria-label="View"
                                                    className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-zinc-700 flex items-center justify-center shadow-sm"><ExternalLink size={13} /></a>
                                                <button onClick={() => { setPickingSlotIndex(slotNumber); setReplacingItem(item); setBestPicksSearch(''); }} title="Change" aria-label="Change"
                                                    className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-zinc-700 flex items-center justify-center shadow-sm cursor-pointer"><RefreshCcw size={13} /></button>
                                                <button onClick={() => setEditingProduct(item)} title="Edit" aria-label="Edit"
                                                    className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-zinc-700 flex items-center justify-center shadow-sm cursor-pointer"><Edit3 size={13} /></button>
                                                <button onClick={() => handleFeature(item, false)} title="Remove" aria-label="Remove"
                                                    className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md hover:bg-rose-50 text-zinc-700 hover:text-rose-600 flex items-center justify-center shadow-sm cursor-pointer"><X size={14} /></button>
                                            </div>
                                        </div>
                                        <div className="px-4 py-3.5 flex flex-col gap-2.5 flex-1">
                                            <div>
                                                <p className="font-medium text-[#1c1917] text-[13px] line-clamp-1">{item.name}</p>
                                                <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{item.collection_name || 'Bouquet'}</p>
                                            </div>
                                            <div className="flex items-center justify-between mt-auto">
                                                <span className="text-[15px] font-semibold text-[#1c1917] tabular-nums">₹{(item.price || 0).toLocaleString('en-IN')}</span>
                                                <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${item.stock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${item.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                                    {item.stock > 0 ? item.stock : 'Out'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }
                            return (
                                <button
                                    type="button"
                                    key={`empty-${slotNumber}`}
                                    onClick={() => { setPickingSlotIndex(slotNumber); setReplacingItem(null); setBestPicksSearch(''); }}
                                    className="rounded-3xl border border-dashed border-zinc-300 hover:border-[#1c1917] bg-white/60 hover:bg-white transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-3 min-h-[230px] p-6 group"
                                >
                                    <div className="w-12 h-12 rounded-full border border-black/10 bg-white flex items-center justify-center text-zinc-400 group-hover:text-[#1c1917] group-hover:border-[#1c1917] group-hover:scale-105 transition-all">
                                        <Plus size={20} />
                                    </div>
                                    <span className="text-[11px] font-semibold text-zinc-400 group-hover:text-[#1c1917] tabular-nums transition-colors">{slotNumber}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── TAB 3: ADD-ONS ── */}
            {activeTab === 'add-ons' && (
                <div className={cardShell}>
                    <div className="flex items-center gap-2.5 flex-wrap px-5 py-4 border-b border-black/[0.05]">
                        <div className="relative flex-1 min-w-[200px] max-w-sm">
                            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                value={addonSearch}
                                onChange={e => setAddonSearch(e.target.value)}
                                className={`${pillInput} w-full pl-10 pr-4`}
                            />
                        </div>
                        <select
                            value={addonCategoryFilter}
                            onChange={e => setAddonCategoryFilter(e.target.value)}
                            className={`${pillInput} px-4 cursor-pointer`}
                        >
                            <option value="all">All Categories</option>
                            {ADDON_CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                        <select
                            value={addonStatusFilter}
                            onChange={e => setAddonStatusFilter(e.target.value as 'all' | 'active' | 'hidden')}
                            className={`${pillInput} px-4 cursor-pointer`}
                        >
                            <option value="all">All ({addons.length})</option>
                            <option value="active">Live ({activeAddonsCount})</option>
                            <option value="hidden">Hidden ({addons.length - activeAddonsCount})</option>
                        </select>
                        <span className="ml-auto text-[11px] text-zinc-400 tabular-nums">{filteredAddons.length}</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-black/[0.05] text-zinc-400 uppercase text-[10px] tracking-[0.16em] font-semibold">
                                    <th className="py-3.5 pl-6 pr-3">Add-On</th>
                                    <th className="py-3.5 px-4">Category</th>
                                    <th className="py-3.5 px-4 text-right">Price</th>
                                    <th className="py-3.5 pl-4 pr-6 text-center">Live</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/[0.04]">
                                {filteredAddons.length === 0 ? (
                                    <tr><td colSpan={4} className="py-20 text-center text-zinc-400"><Search size={20} className="mx-auto" /></td></tr>
                                ) : (
                                    filteredAddons.map(addon => {
                                        const isLive = addon.isActive !== false;
                                        return (
                                            <tr key={addon.id} className={`hover:bg-[#faf7f2]/70 transition-colors ${!isLive ? 'opacity-60' : ''}`}>
                                                <td className="py-3 pl-6 pr-3">
                                                    <div className="flex items-center gap-4">
                                                        <div className="relative w-12 h-12 rounded-2xl overflow-hidden bg-[#faf7f2] border border-black/[0.06] flex-shrink-0">
                                                            <img
                                                                src={addon.image_url || '/images/placeholder.webp'}
                                                                alt={addon.name}
                                                                className="w-full h-full object-cover"
                                                                onError={e => { (e.currentTarget as HTMLImageElement).src = '/images/placeholder.webp'; }}
                                                            />
                                                        </div>
                                                        <div className="min-w-0 max-w-sm">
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
                                                                        className="w-full h-8 px-3 bg-white border border-[#1c1917] rounded-full text-xs text-[#1c1917] font-medium focus:outline-none"
                                                                    />
                                                                    <button onClick={() => handleSaveAddonName(addon)} className={saveBtn} aria-label="Save name"><Check size={13} style={WHITE} /></button>
                                                                    <button onClick={() => setEditingAddonNameId(null)} className={cancelBtn} aria-label="Cancel"><X size={13} /></button>
                                                                </div>
                                                            ) : (
                                                                <button
                                                                    onClick={() => { setEditingAddonNameId(addon.id); setNewAddonName(addon.name); }}
                                                                    className="font-medium text-[#1c1917] text-[13px] leading-snug text-left inline-flex items-center gap-1.5 group cursor-pointer"
                                                                    title="Edit name"
                                                                >
                                                                    <span>{addon.name}</span>
                                                                    <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-zinc-400 flex-shrink-0 transition-opacity" />
                                                                </button>
                                                            )}
                                                            {addon.description && (
                                                                <p className="text-[11px] text-zinc-400 truncate mt-0.5">{addon.description}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-[#faf7f2] text-zinc-600 border border-black/[0.05] whitespace-nowrap">
                                                        {addonCategoryLabelMap[addon.category] || addon.category}
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                                    {editingAddonPriceId === addon.id ? (
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <div className="relative w-24">
                                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">₹</span>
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
                                                                    className="w-full h-8 pl-6 pr-2 bg-white border border-[#1c1917] rounded-full text-xs text-[#1c1917] tabular-nums focus:outline-none"
                                                                />
                                                            </div>
                                                            <button onClick={() => handleSaveAddonPrice(addon)} className={saveBtn} aria-label="Save price"><Check size={13} style={WHITE} /></button>
                                                            <button onClick={() => setEditingAddonPriceId(null)} className={cancelBtn} aria-label="Cancel"><X size={13} /></button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-end">
                                                            <button
                                                                onClick={() => { setEditingAddonPriceId(addon.id); setNewAddonPrice(String(addon.price)); }}
                                                                className="inline-flex items-center gap-1.5 cursor-pointer group"
                                                                title="Edit price"
                                                            >
                                                                <Edit3 size={11} className="opacity-0 group-hover:opacity-100 text-zinc-400 transition-opacity" />
                                                                <span className="text-[14px] font-semibold text-[#1c1917] tabular-nums">₹{addon.price.toLocaleString('en-IN')}</span>
                                                            </button>
                                                            {addon.originalPrice && addon.originalPrice > addon.price && (
                                                                <span className="text-[10px] text-zinc-400 line-through tabular-nums">
                                                                    ₹{addon.originalPrice.toLocaleString('en-IN')}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="py-3 pl-4 pr-6 text-center">
                                                    <Switch on={isLive} onClick={() => handleToggleAddonVisibility(addon)} label={isLive ? 'Hide add-on' : 'Show add-on'} />
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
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
