'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase, DBProduct, DBCollection } from '@/lib/supabase';
import {
    Plus, Search, Edit2, Trash2, Eye, EyeOff, X, Save, ChevronDown, AlertCircle, UploadCloud, Loader2, ExternalLink
} from 'lucide-react';

const TAGS = ['Best Seller', 'New Arrival', 'Seasonal', 'Standard'];

const RELATIONSHIP_OPTIONS = ['Him', 'Her', 'Kids', 'Friend', 'Girlfriend', 'Boyfriend', 'Wife', 'Husband', 'Family', 'Corporate', 'Couple'];
const CELEBRATION_OPTIONS = ['Birthday', 'Anniversary', 'Eid Ul Fitr', 'Navratri', 'Husband Appreciation Day', 'Holi', "Women's Day", 'Corporate Events', 'Festive Events', 'Office Celebrations'];

interface ProductFormData {
    name: string;
    slug: string;
    description: string;
    collection_slugs: string[];
    relationships: string[];
    celebrations: string[];
    tag: string;
    image_url: string;
    images: string[];
    stock: number;
    is_visible: boolean;
    is_featured: boolean;
    sort_order: number;
    image_scale: number;
    item_count: number;
}

const DEFAULT_FORM: ProductFormData = {
    name: '', slug: '', description: '', collection_slugs: [],
    relationships: [], celebrations: [], tag: 'Standard', image_url: '', images: [],
    stock: 10, is_visible: true, is_featured: false, sort_order: 0, image_scale: 1.0,
    item_count: 0,
};

function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 rounded-2xl border border-gray-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6">{children}</div>
            </div>
            <div className="fixed inset-0 -z-10" onClick={onClose} />
        </div>
    );
}

// Checkbox grid component for multi-select
function CheckboxGrid({ label, options, selected, onChange }: {
    label: string;
    options: string[];
    selected: string[];
    onChange: (selected: string[]) => void;
}) {
    const toggle = (item: string) => {
        if (selected.includes(item)) {
            onChange(selected.filter(s => s !== item));
        } else {
            onChange([...selected, item]);
        }
    };

    return (
        <div>
            <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-2">{label}</label>
            <div className="flex flex-wrap gap-2">
                {options.map(option => {
                    const isChecked = selected.includes(option);
                    return (
                        <button
                            key={option}
                            type="button"
                            onClick={() => toggle(option)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${isChecked
                                ? 'bg-zinc-100 text-zinc-900 border-zinc-300'
                                : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500 hover:text-gray-300'
                                }`}
                        >
                            {isChecked && <span className="mr-1">&#10003;</span>}
                            {option}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default function AdminProductsPage() {
    const [products, setProducts] = useState<DBProduct[]>([]);
    const [collections, setCollections] = useState<DBCollection[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterTag, setFilterTag] = useState('All');
    const [filterVisible, setFilterVisible] = useState('All');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<DBProduct | null>(null);
    const [form, setForm] = useState<ProductFormData>(DEFAULT_FORM);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        const { data } = await supabase.from('products').select('*').order('sort_order');
        setProducts(data ?? []);
        setLoading(false);
    }, []);

    const fetchCollections = useCallback(async () => {
        const { data } = await supabase.from('collections').select('*').order('sort_order');
        setCollections(data ?? []);
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchCollections();
    }, [fetchProducts, fetchCollections]);

    const openAdd = () => {
        setEditingProduct(null);
        setForm(DEFAULT_FORM);
        setError('');
        setModalOpen(true);
    };

    const openEdit = (p: DBProduct) => {
        setEditingProduct(p);
        // Parse collection_name which may be comma-separated for multi-collection
        const existingSlugs = (p.collection_slug ?? '').split(',').map(s => s.trim()).filter(Boolean);
        setForm({
            name: p.name,
            slug: p.slug,
            description: p.description ?? '',
            collection_slugs: existingSlugs.length > 0 ? existingSlugs : [],
            relationships: p.relationships ?? [],
            celebrations: p.celebrations ?? [],
            tag: p.tag ?? 'Standard',
            image_url: p.image_url ?? '',
            images: p.images ?? (p.image_url ? [p.image_url] : []),
            stock: p.stock ?? 10,
            is_visible: p.is_visible ?? true,
            is_featured: p.is_featured ?? false,
            sort_order: p.sort_order ?? 0,
            image_scale: p.image_scale ?? 1.0,
            item_count: p.item_count ?? 0,
        });
        setError('');
        setModalOpen(true);
    };

    const handleSave = async () => {
        if (!form.name.trim()) { setError('Product name is required'); return; }
        setSaving(true);
        setError('');

        // Build comma-separated collection names and slugs from selected checkboxes
        const selectedCollections = collections.filter(c => form.collection_slugs.includes(c.slug));
        const collectionNames = selectedCollections.map(c => c.name).join(', ');
        const collectionSlugs = selectedCollections.map(c => c.slug).join(', ');

        // Generate a unique slug for new products by checking for conflicts
        let baseSlug = form.slug || slugify(form.name);
        let uniqueSlug = baseSlug;
        if (!editingProduct) {
            let counter = 1;
            while (true) {
                const { data: existing } = await supabase
                    .from('products')
                    .select('id')
                    .eq('slug', uniqueSlug)
                    .maybeSingle();
                if (!existing) break;
                counter++;
                uniqueSlug = `${baseSlug}-${counter}`;
            }
        }

        const payload = {
            name: form.name.trim(),
            slug: editingProduct ? (form.slug || slugify(form.name)) : uniqueSlug,
            description: form.description,
            collection_name: collectionNames || null,
            collection_slug: collectionSlugs || null,
            relationships: form.relationships,
            celebrations: form.celebrations,
            tag: form.tag,
            image_url: form.images.filter(i => !i.startsWith('HIDDEN::'))[0] || form.images[0] || '',
            images: form.images,
            stock: form.stock,
            is_visible: form.is_visible,
            is_featured: form.is_featured,
            sort_order: form.sort_order,
            image_scale: form.image_scale,
            item_count: form.item_count,
            updated_at: new Date().toISOString(),
        };

        const { error: err } = editingProduct
            ? await supabase.from('products').update(payload).eq('id', editingProduct.id)
            : await supabase.from('products').insert(payload);

        if (err) {
            setError(err.message);
        } else {
            setSuccess(editingProduct ? 'Product updated!' : 'Product added!');
            setModalOpen(false);
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        }
        setSaving(false);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('productSlug', form.slug || slugify(form.name) || 'unnamed');

            const res = await fetch('/api/admin/upload-image', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Upload failed');

            setForm(f => ({
                ...f,
                images: [...f.images, data.url],
            }));
            setSuccess('Image uploaded successfully');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.message || 'Image upload failed.');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (indexToRemove: number) => {
        setForm(f => ({
            ...f,
            images: f.images.filter((_, idx) => idx !== indexToRemove)
        }));
    };

    const toggleImageHidden = (index: number) => {
        setForm(f => ({
            ...f,
            images: f.images.map((img, idx) => {
                if (idx !== index) return img;
                return img.startsWith('HIDDEN::') ? img.replace('HIDDEN::', '') : `HIDDEN::${img}`;
            })
        }));
    };

    const handleDelete = async (id: string) => {
        const { error: err } = await supabase.from('products').delete().eq('id', id);
        if (!err) { fetchProducts(); setDeleteId(null); }
    };

    const toggleVisibility = async (p: DBProduct) => {
        const nextState = !p.is_visible;
        setProducts(prev => prev.map(prod => prod.id === p.id ? { ...prod, is_visible: nextState } : prod));
        await supabase.from('products').update({ is_visible: nextState }).eq('id', p.id);
    };

    // ── list state: sorting, selection, bulk actions ──────────────
    const [sortBy, setSortBy] = useState<'order' | 'name' | 'price' | 'stock' | 'new'>('order');
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [bulkBusy, setBulkBusy] = useState(false);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [limit, setLimit] = useState(25);

    const LOW_STOCK = 5;
    const inr = (n?: number | null) => (typeof n === 'number' ? `₹${Math.round(n).toLocaleString('en-IN')}` : '—');

    const filtered = products
        .filter(p => {
            const q = search.trim().toLowerCase();
            const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.collection_name || '').toLowerCase().includes(q) || (p.slug || '').toLowerCase().includes(q);
            const matchTag = filterTag === 'All' || p.tag === filterTag;
            const matchVisible =
                filterVisible === 'All' ||
                (filterVisible === 'Visible' && p.is_visible) ||
                (filterVisible === 'Hidden' && !p.is_visible) ||
                (filterVisible === 'Low stock' && typeof p.stock === 'number' && p.stock < LOW_STOCK);
            return matchSearch && matchTag && matchVisible;
        })
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'price') return (b.price ?? 0) - (a.price ?? 0);
            if (sortBy === 'stock') return (a.stock ?? 0) - (b.stock ?? 0);
            if (sortBy === 'new') return +new Date(b.created_at || 0) - +new Date(a.created_at || 0);
            return (a.sort_order ?? 0) - (b.sort_order ?? 0);
        });

    useEffect(() => { setLimit(25); }, [search, filterTag, filterVisible, sortBy]);

    const shown = filtered.slice(0, limit);
    const allShownSelected = shown.length > 0 && shown.every(p => selected.has(p.id));
    const liveCount = products.filter(p => p.is_visible).length;
    const lowCount = products.filter(p => typeof p.stock === 'number' && p.stock < LOW_STOCK).length;

    const flash = (msg: string) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

    const toggleSelect = (id: string) =>
        setSelected(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

    const bulkVisibility = async (visible: boolean) => {
        const ids = Array.from(selected);
        if (!ids.length) return;
        setBulkBusy(true);
        const { error: err } = await supabase.from('products').update({ is_visible: visible }).in('id', ids);
        setBulkBusy(false);
        if (err) { setError(err.message); return; }
        setProducts(prev => prev.map(pr => (selected.has(pr.id) ? { ...pr, is_visible: visible } : pr)));
        flash(`${ids.length} product${ids.length > 1 ? 's' : ''} ${visible ? 'shown on' : 'hidden from'} the website`);
        setSelected(new Set());
    };

    const bulkTag = async (tag: string) => {
        const ids = Array.from(selected);
        if (!ids.length || !tag) return;
        setBulkBusy(true);
        const { error: err } = await supabase.from('products').update({ tag }).in('id', ids);
        setBulkBusy(false);
        if (err) { setError(err.message); return; }
        setProducts(prev => prev.map(pr => (selected.has(pr.id) ? { ...pr, tag } : pr)));
        flash(`Tag set to "${tag}" for ${ids.length} product${ids.length > 1 ? 's' : ''}`);
        setSelected(new Set());
    };

    const bulkDelete = async () => {
        const ids = Array.from(selected);
        setBulkBusy(true);
        const { error: err } = await supabase.from('products').delete().in('id', ids);
        setBulkBusy(false);
        setBulkDeleteOpen(false);
        if (err) { setError(err.message); return; }
        setProducts(prev => prev.filter(pr => !selected.has(pr.id)));
        flash(`${ids.length} product${ids.length > 1 ? 's' : ''} deleted`);
        setSelected(new Set());
    };

    const exportProductsCsv = () => {
        const list = selected.size ? products.filter(pr => selected.has(pr.id)) : filtered;
        const cell = (v: unknown) => { const t = String(v ?? ''); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
        const head = ['Name', 'Slug', 'Collection', 'Tag', 'Price', 'Original price', 'Stock', 'Visible', 'Featured'];
        const rows = list.map(pr => [pr.name, pr.slug, pr.collection_name, pr.tag, pr.price ?? '', pr.original_price ?? '', pr.stock, pr.is_visible ? 'Yes' : 'No', pr.is_featured ? 'Yes' : 'No']);
        const csv = [head, ...rows].map(r => r.map(cell).join(',')).join('\n');
        const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
        const a = document.createElement('a');
        a.href = url; a.download = `products-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    };

    const CARD = 'rounded-3xl bg-white dark:bg-[#0d0f17] border border-black/[0.06] dark:border-white/[0.07]';
    const PILL = 'h-10 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-transparent focus:border-zinc-900/30 dark:focus:border-white/30 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors';
    const chipBtn = 'inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">Catalog</p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white mt-1">Products</h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <button onClick={exportProductsCsv} className={`${chipBtn} h-10 bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-700 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-white/40`}>
                        <UploadCloud size={14} className="rotate-180" /> Export CSV
                    </button>
                    <button onClick={openAdd} className={`${chipBtn} h-10 px-5 bg-zinc-900 dark:bg-white hover:opacity-90`}>
                        <Plus size={14} className="text-white dark:text-zinc-900" />
                        <span className="text-white dark:text-zinc-900">Add product</span>
                    </button>
                </div>
            </div>

            {success && (
                <div className="rounded-2xl px-4 py-3 text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-2"><AlertCircle size={14} /> {success}</div>
            )}
            {error && !modalOpen && (
                <div className="rounded-2xl px-4 py-3 text-xs bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20 flex items-center justify-between gap-3">
                    <span>{error}</span><button onClick={() => setError('')} className="cursor-pointer" aria-label="Dismiss"><X size={14} /></button>
                </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'All products', value: products.length, sub: 'In the catalog', grad: 'from-violet-500 to-purple-900', f: 'All' },
                    { label: 'Live on website', value: liveCount, sub: 'Visible to customers', grad: 'from-emerald-500 to-emerald-900', f: 'Visible' },
                    { label: 'Hidden', value: products.length - liveCount, sub: 'Not shown', grad: 'from-sky-500 to-sky-900', f: 'Hidden' },
                    { label: 'Low stock', value: lowCount, sub: `Fewer than ${LOW_STOCK} left`, grad: 'from-rose-500 to-rose-900', f: 'Low stock' },
                ].map(c => (
                    <button key={c.label} onClick={() => setFilterVisible(c.f)} className={`text-left rounded-3xl p-5 bg-gradient-to-br ${c.grad} transition-transform hover:-translate-y-0.5 cursor-pointer ${filterVisible === c.f ? 'ring-2 ring-offset-2 ring-offset-[#f6f5f2] dark:ring-offset-[#090a0f] ring-zinc-900/40 dark:ring-white/50' : ''}`} style={{ color: '#ffffff' }}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'rgba(255,255,255,0.75)' }}>{c.label}</p>
                        <p className="mt-3 text-[28px] leading-none font-semibold tabular-nums" style={{ color: '#ffffff' }}>{loading ? '—' : c.value}</p>
                        <p className="mt-2.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.8)' }}>{c.sub}</p>
                    </button>
                ))}
            </div>

            {/* Toolbar */}
            <div className={`${CARD} p-4 sm:p-5`}>
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, collection or link…" className={`${PILL} w-full pl-11 pr-10 placeholder:text-zinc-400`} />
                        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer" aria-label="Clear search"><X size={14} /></button>}
                    </div>
                    <div className="grid grid-cols-3 gap-3 lg:flex">
                        <select value={filterTag} onChange={e => setFilterTag(e.target.value)} className={`${PILL} px-4 cursor-pointer`}>
                            <option value="All">All tags</option>
                            {TAGS.map(t => <option key={t}>{t}</option>)}
                        </select>
                        <select value={filterVisible} onChange={e => setFilterVisible(e.target.value)} className={`${PILL} px-4 cursor-pointer`}>
                            <option value="All">Any status</option>
                            <option value="Visible">Visible</option>
                            <option value="Hidden">Hidden</option>
                            <option value="Low stock">Low stock</option>
                        </select>
                        <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)} className={`${PILL} px-4 cursor-pointer`}>
                            <option value="order">Site order</option>
                            <option value="new">Newest</option>
                            <option value="name">Name A–Z</option>
                            <option value="price">Price high–low</option>
                            <option value="stock">Stock low–high</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Bulk bar */}
            {selected.size > 0 && (
                <div className="sticky top-2 z-20 rounded-3xl px-4 sm:px-5 py-3 bg-zinc-900 dark:bg-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold mr-2 text-white dark:text-zinc-900">{selected.size} selected</span>
                    <button disabled={bulkBusy} onClick={() => bulkVisibility(true)} className={`${chipBtn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Eye size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Show</span></button>
                    <button disabled={bulkBusy} onClick={() => bulkVisibility(false)} className={`${chipBtn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><EyeOff size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Hide</span></button>
                    <select disabled={bulkBusy} value="" onChange={e => bulkTag(e.target.value)} className="h-9 px-4 rounded-full text-xs font-semibold bg-white/15 dark:bg-zinc-900/10 text-white dark:text-zinc-900 cursor-pointer focus:outline-none">
                        <option value="" style={{ color: '#111' }}>Set tag…</option>
                        {TAGS.map(t => <option key={t} value={t} style={{ color: '#111' }}>{t}</option>)}
                    </select>
                    <button onClick={exportProductsCsv} className={`${chipBtn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><span className="text-white dark:text-zinc-900">Export</span></button>
                    <button disabled={bulkBusy} onClick={() => setBulkDeleteOpen(true)} className={`${chipBtn} bg-rose-500/90 hover:bg-rose-500`}><Trash2 size={13} style={{ color: '#fff' }} /><span style={{ color: '#fff' }}>Delete</span></button>
                    <button onClick={() => setSelected(new Set())} className="ml-auto w-8 h-8 rounded-full flex items-center justify-center bg-white/15 dark:bg-zinc-900/10 cursor-pointer" aria-label="Clear selection"><X size={14} className="text-white dark:text-zinc-900" /></button>
                </div>
            )}

            {/* List */}
            <div className={`${CARD} overflow-hidden`}>
                <div className="hidden md:grid grid-cols-[44px_2.2fr_1.1fr_0.9fr_0.8fr_0.7fr_0.7fr_92px] gap-3 items-center px-5 h-12 border-b border-black/[0.06] dark:border-white/[0.07] text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                    <input type="checkbox" checked={allShownSelected} onChange={() => setSelected(allShownSelected ? new Set() : new Set(shown.map(p => p.id)))} className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer" aria-label="Select all" />
                    <span>Product</span><span>Collection</span><span>Tag</span><span>Price</span><span>Stock</span><span>Live</span><span className="text-right">Actions</span>
                </div>

                {loading ? (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="px-5 py-5"><div className="h-10 rounded-2xl bg-zinc-100 dark:bg-white/[0.05] animate-pulse" /></div>)}
                    </div>
                ) : shown.length === 0 ? (
                    <div className="py-20 text-center text-sm text-zinc-500">
                        No products found
                        {(search || filterTag !== 'All' || filterVisible !== 'All') && (
                            <div><button onClick={() => { setSearch(''); setFilterTag('All'); setFilterVisible('All'); }} className="mt-3 text-xs font-semibold text-zinc-900 dark:text-white underline underline-offset-4 cursor-pointer">Clear filters</button></div>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {shown.map(product => {
                            const low = typeof product.stock === 'number' && product.stock < LOW_STOCK;
                            return (
                                <div key={product.id} className={`grid grid-cols-[28px_1fr_auto] md:grid-cols-[44px_2.2fr_1.1fr_0.9fr_0.8fr_0.7fr_0.7fr_92px] gap-3 items-center px-4 sm:px-5 py-3.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03] ${selected.has(product.id) ? 'bg-zinc-50 dark:bg-white/[0.04]' : ''}`}>
                                    <input type="checkbox" checked={selected.has(product.id)} onChange={() => toggleSelect(product.id)} className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer" aria-label={`Select ${product.name}`} />
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-white/[0.06] flex-shrink-0 ring-1 ring-black/[0.06] dark:ring-white/10">
                                            {product.image_url && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={product.image_url} alt={product.name} loading="lazy" className="w-full h-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.visibility = 'hidden'; }} />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{product.name}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[11px] text-zinc-500 truncate max-w-40">{product.slug}</span>
                                                <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer" title="View live on website" className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"><ExternalLink size={10} />View</a>
                                            </div>
                                            <div className="md:hidden mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
                                                <span className="font-semibold text-zinc-900 dark:text-white">{inr(product.price)}</span>
                                                <span className={low ? 'text-rose-500 font-semibold' : ''}>{product.stock} in stock</span>
                                                <button onClick={() => toggleVisibility(product)} className={`h-5 px-2 rounded-full text-[10px] font-semibold cursor-pointer ${product.is_visible ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : 'bg-zinc-500/10 text-zinc-500'}`}>{product.is_visible ? 'Live' : 'Hidden'}</button>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="hidden md:block text-xs text-zinc-600 dark:text-zinc-300 truncate">{product.collection_name || '—'}</p>
                                    <div className="hidden md:block">
                                        <span className={`inline-flex items-center px-2.5 h-6 rounded-full text-[10.5px] font-semibold ${product.tag === 'Best Seller' ? 'bg-violet-500/10 text-violet-600 dark:text-violet-300' : product.tag === 'New Arrival' ? 'bg-sky-500/10 text-sky-600 dark:text-sky-300' : product.tag === 'Seasonal' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300' : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'}`}>{product.tag || 'Standard'}</span>
                                    </div>
                                    <div className="hidden md:block text-sm tabular-nums">
                                        <span className="font-semibold text-zinc-900 dark:text-white">{inr(product.price)}</span>
                                        {product.original_price && product.price && product.original_price > product.price && <span className="block text-[10.5px] text-zinc-400 line-through">{inr(product.original_price)}</span>}
                                    </div>
                                    <p className={`hidden md:block text-sm tabular-nums ${low ? 'text-rose-500 font-semibold' : 'text-zinc-600 dark:text-zinc-300'}`}>{product.stock}{low && <span className="ml-1.5 text-[10px] uppercase tracking-wide">low</span>}</p>
                                    <div className="hidden md:block">
                                        <button onClick={() => toggleVisibility(product)} role="switch" aria-checked={product.is_visible} aria-label={product.is_visible ? 'Hide product' : 'Show product'} title={product.is_visible ? 'Live — click to hide' : 'Hidden — click to show'} className={`relative w-11 h-6 rounded-full transition-colors duration-300 cursor-pointer ${product.is_visible ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-white/15'}`}>
                                            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${product.is_visible ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5">
                                        <button onClick={() => openEdit(product)} title="Edit" aria-label="Edit product" className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors cursor-pointer"><Edit2 size={14} /></button>
                                        <button onClick={() => setDeleteId(product.id)} title="Delete" aria-label="Delete product" className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-500 hover:text-rose-500 bg-zinc-100 dark:bg-white/[0.06] hover:bg-rose-500/10 transition-colors cursor-pointer"><Trash2 size={14} /></button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {filtered.length > 0 && (
                    <div className="flex items-center justify-between px-5 h-14 border-t border-black/[0.06] dark:border-white/[0.07] text-xs text-zinc-500">
                        <span>Showing {Math.min(limit, filtered.length)} of {filtered.length}</span>
                        {limit < filtered.length && <button onClick={() => setLimit(l => l + 25)} className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-white cursor-pointer">Show more <ChevronDown size={14} /></button>}
                    </div>
                )}
            </div>

            {/* Bulk delete confirm */}
            <Modal open={bulkDeleteOpen} onClose={() => setBulkDeleteOpen(false)}>
                <h3 className="text-white text-lg font-bold">Delete {selected.size} product{selected.size > 1 ? 's' : ''}?</h3>
                <p className="text-gray-400 text-sm mt-2">They will be removed from the database permanently. This cannot be undone.</p>
                <div className="flex gap-3 mt-6">
                    <button onClick={() => setBulkDeleteOpen(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-2.5 rounded-xl text-sm transition-colors">Keep</button>
                    <button disabled={bulkBusy} onClick={bulkDelete} className="flex-1 bg-red-500 hover:bg-red-400 text-white font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60">Delete</button>
                </div>
            </Modal>

            {/* Add/Edit Modal */}
            <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-white text-lg font-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                    <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-white p-1">
                        <X size={18} />
                    </button>
                </div>

                {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-4 py-3 mb-4">{error}</div>}

                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Product Name *</label>
                        <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>
                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Slug</label>
                        <input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>
                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Tag</label>
                        <select value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors">
                            {TAGS.map(t => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors resize-none" />
                    </div>

                    {/* Collections — Multi-select checkboxes */}
                    <div className="col-span-2">
                        <CheckboxGrid
                            label="Collections (select one or more)"
                            options={collections.map(c => c.name)}
                            selected={form.collection_slugs.map(slug => collections.find(c => c.slug === slug)?.name ?? slug)}
                            onChange={(selectedNames) => {
                                const slugs = selectedNames.map(name => collections.find(c => c.name === name)?.slug ?? '').filter(Boolean);
                                setForm(f => ({ ...f, collection_slugs: slugs }));
                            }}
                        />
                    </div>

                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Stock</label>
                        <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: parseInt(e.target.value) || 0 }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>
                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Item Count (e.g. 12 Roses)</label>
                        <input type="number" value={form.item_count} onChange={e => setForm(f => ({ ...f, item_count: parseInt(e.target.value) || 0 }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>

                    {/* Image Upload Section */}
                    <div className="col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-4">
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-3">Product Images (Hover Slider)</label>

                        {/* Image Gallery */}
                        <div className="flex flex-wrap gap-4 mb-4">
                            {form.images.map((img, idx) => (
                                <div key={idx} className={`relative w-24 h-24 rounded-xl overflow-hidden bg-gray-800 border-2 border-transparent hover:border-zinc-400 transition-all group ${img.startsWith('HIDDEN::') ? 'opacity-50 grayscale' : ''}`}>
                                    <img src={img.replace('HIDDEN::', '')} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                                    {idx === 0 && !img.startsWith('HIDDEN::') && (
                                        <div className="absolute top-1 left-1 bg-zinc-100 text-gray-900 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">MAIN</div>
                                    )}
                                    {img.startsWith('HIDDEN::') && (
                                        <div className="absolute top-1 left-1 bg-gray-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">HIDDEN</div>
                                    )}
                                    <button type="button" onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-md p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <X size={12} />
                                    </button>
                                    <button type="button" onClick={() => toggleImageHidden(idx)}
                                        className="absolute bottom-1 right-1 bg-gray-900 shadow-xl border border-gray-700 hover:bg-gray-800 text-white rounded-md p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                        title={img.startsWith('HIDDEN::') ? "Unhide Image" : "Hide Image"}>
                                        {img.startsWith('HIDDEN::') ? <Eye size={12} /> : <EyeOff size={12} />}
                                    </button>
                                </div>
                            ))}

                            <label className={`w-24 h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${uploading ? 'border-gray-600 bg-gray-800' : 'border-gray-600 hover:border-zinc-400 hover:bg-gray-800/50'}`}>
                                {uploading ? (
                                    <Loader2 size={24} className="text-gray-400 animate-spin" />
                                ) : (
                                    <>
                                        <UploadCloud size={24} className="text-gray-400 mb-2" />
                                        <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Upload</span>
                                    </>
                                )}
                                <input type="file" className="hidden" accept="image/*" disabled={uploading} onChange={handleFileUpload} />
                            </label>
                        </div>

                        <div className="text-xs text-gray-500 leading-tight">
                            The first image is the main display. Any additional images will appear in the premium hover-slider on the website.
                        </div>
                    </div>

                    {/* Relationships — Checkbox grid */}
                    <div className="col-span-2">
                        <CheckboxGrid
                            label="Show in Relationships"
                            options={RELATIONSHIP_OPTIONS}
                            selected={form.relationships}
                            onChange={(sel) => setForm(f => ({ ...f, relationships: sel }))}
                        />
                    </div>

                    {/* Celebrations — Checkbox grid */}
                    <div className="col-span-2">
                        <CheckboxGrid
                            label="Show in Celebrations"
                            options={CELEBRATION_OPTIONS}
                            selected={form.celebrations}
                            onChange={(sel) => setForm(f => ({ ...f, celebrations: sel }))}
                        />
                    </div>

                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Sort Order</label>
                        <input type="number" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>
                    <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Image Scale (1.0 = normal)</label>
                        <input type="number" step="0.05" value={form.image_scale} onChange={e => setForm(f => ({ ...f, image_scale: parseFloat(e.target.value) || 1.0 }))}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
                    </div>
                    <div className="col-span-2 flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.is_visible} onChange={e => setForm(f => ({ ...f, is_visible: e.target.checked }))} className="w-4 h-4 accent-zinc-400" />
                            <span className="text-gray-300 text-sm">Visible on website</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} className="w-4 h-4 accent-zinc-400" />
                            <span className="text-gray-300 text-sm">Featured product</span>
                        </label>
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={() => setModalOpen(false)} className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors">Cancel</button>
                    <button onClick={handleSave} disabled={saving} className="flex-1 bg-white hover:bg-zinc-200 text-black font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                        {saving ? <span className="w-4 h-4 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin" /> : <Save size={14} />}
                        {saving ? 'Saving...' : 'Save Product'}
                    </button>
                </div>
            </Modal>

            {/* Delete Confirm */}
            <Modal open={!!deleteId} onClose={() => setDeleteId(null)}>
                <div className="text-center">
                    <div className="w-14 h-14 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Trash2 size={24} className="text-red-400" />
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Delete Product?</h3>
                    <p className="text-gray-400 text-sm mb-6">This action cannot be undone. The product will be permanently removed.</p>
                    <div className="flex gap-3">
                        <button onClick={() => setDeleteId(null)} className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors">Cancel</button>
                        <button onClick={() => deleteId && handleDelete(deleteId)} className="flex-1 bg-red-500 hover:bg-red-400 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">Delete</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
