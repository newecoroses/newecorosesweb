'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
    RefreshCw, Plus, Download, Search, X, Phone, Mail, MapPin, Copy, Check, Trash2, Printer, Tag as TagIcon,
    FileText, MessageCircle, Truck, CheckCircle2, Clock, Ban, Store, ChevronDown, Gift, CreditCard, ArrowUpRight,
} from 'lucide-react';
import type { SavedOrder } from '@/lib/order-cache';
import { AddOrderModal } from '@/components/admin/add-order-modal';
import { useProductImages, ProductThumb, LiveLink } from '@/lib/order-images';
import {
    parseSpecialNote,
    generateCourierShippingLabel,
    generateLuxuryDeliverySlip,
    generateProductManifest,
    generateBatchManifest,
} from '@/lib/print-utils';

/* ── constants & helpers ───────────────────────────────────── */
type Status = SavedOrder['status'];
type StatusFilter = 'all' | 'action' | 'processing' | 'delivered' | 'cancelled' | 'unpaid';
type StoreFilter = 'all' | 'tollygunge' | 'alipore' | 'unassigned';
type DateFilter = 'all' | 'today' | '7d' | '30d';
type Sort = 'new' | 'old' | 'high';

const STORE_NAMES: Record<string, string> = { tollygunge: 'Tollygunge Store', alipore: 'Alipore Store' };
const inr = (n: number) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
const dayKey = (d: Date | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const fmtDate = (d: string) =>
    new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const NOT_SALE = new Set<Status>(['cancelled', 'payment_pending', 'payment_failed']);
const isAction = (o: SavedOrder) => o.status === 'confirmed' || o.status === 'paid';
const isUnpaid = (o: SavedOrder) => o.status === 'payment_pending' || o.status === 'payment_failed';

const STATUS: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
    confirmed: { label: 'Confirmed', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-300', icon: <Clock size={11} /> },
    paid: { label: 'Paid', cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300', icon: <CheckCircle2 size={11} /> },
    processing: { label: 'Out for delivery', cls: 'bg-violet-500/10 text-violet-600 dark:text-violet-300', icon: <Truck size={11} /> },
    delivered: { label: 'Delivered', cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300', icon: <CheckCircle2 size={11} /> },
    cancelled: { label: 'Cancelled', cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-300', icon: <Ban size={11} /> },
    payment_pending: { label: 'Awaiting payment', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-300', icon: <Clock size={11} /> },
    payment_failed: { label: 'Payment failed', cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-300', icon: <Ban size={11} /> },
};

const CARD = 'rounded-3xl bg-white dark:bg-[#0d0f17] border border-black/[0.06] dark:border-white/[0.07]';
const PILL = 'h-10 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-transparent focus:border-zinc-900/30 dark:focus:border-white/30 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors';

function StatusBadge({ status }: { status: string }) {
    const s = STATUS[status] || { label: status, cls: 'bg-zinc-500/10 text-zinc-500', icon: null };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 h-6 rounded-full text-[10.5px] font-semibold whitespace-nowrap ${s.cls}`}>
            {s.icon}
            {s.label}
        </span>
    );
}

function csvCell(v: unknown) {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv(list: SavedOrder[]) {
    const head = ['Order', 'Date', 'Status', 'Customer', 'Phone', 'Email', 'City', 'Postal code', 'Address', 'Items', 'Subtotal', 'Discount', 'Total', 'Payment', 'Payment ID', 'Store'];
    const rows = list.map(o => [
        o.orderNumber,
        new Date(o.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        STATUS[o.status]?.label || o.status,
        o.customer?.name,
        o.customer?.phone,
        o.customer?.email,
        o.shippingAddress?.city,
        o.shippingAddress?.postalCode,
        [o.shippingAddress?.line1, o.shippingAddress?.line2].filter(Boolean).join(', '),
        o.items.map(i => `${i.quantity}x ${i.name}`).join('; '),
        o.subtotal,
        o.discountAmount,
        o.total,
        o.paymentMethod,
        o.paymentId || '',
        o.assignedStore ? STORE_NAMES[o.assignedStore] : '',
    ]);
    const csv = [head, ...rows].map(r => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${dayKey(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

/* ── page ──────────────────────────────────────────────────── */
export default function AdminOrdersPage() {
    const { candidates, liveUrl } = useProductImages();
    const [orders, setOrders] = useState<SavedOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [storeFilter, setStoreFilter] = useState<StoreFilter>('all');
    const [dateFilter, setDateFilter] = useState<DateFilter>('all');
    const [sort, setSort] = useState<Sort>('new');
    const [limit, setLimit] = useState(20);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [openId, setOpenId] = useState<string | null>(null);
    const [addOpen, setAddOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(null);
    const [confirm, setConfirm] = useState<null | { title: string; text: string; action: () => Promise<void> }>(null);
    const [copied, setCopied] = useState('');
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const say = (msg: string, tone: 'ok' | 'err' = 'ok') => {
        setToast({ msg, tone });
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 3200);
    };

    const fetchOrders = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetch('/api/orders', { cache: 'no-store' });
            if (res.status === 401) {
                setError('Your session has expired. Please sign in again.');
                return;
            }
            const data = await res.json();
            if (data.success && Array.isArray(data.orders)) {
                setOrders(data.orders);
                setError('');
            } else {
                setError(data.error || 'Could not load orders.');
            }
        } catch {
            if (!silent) setError('Network error while loading orders.');
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
        // quietly refresh every minute while the tab is visible
        const t = setInterval(() => {
            if (document.visibilityState === 'visible') fetchOrders(true);
        }, 60000);
        return () => clearInterval(t);
    }, [fetchOrders]);

    useEffect(() => {
        setLimit(20);
    }, [search, statusFilter, storeFilter, dateFilter, sort]);

    /* actions */
    const patch = async (body: Record<string, unknown>) => {
        const res = await fetch('/api/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.error || 'Update failed');
        return data.order as SavedOrder;
    };

    const replaceOrder = (o: SavedOrder) => setOrders(prev => prev.map(x => (x.id === o.id ? o : x)));

    const setStatus = async (ids: string[], status: Status) => {
        setBusy(true);
        let ok = 0;
        for (const id of ids) {
            try {
                replaceOrder(await patch({ orderId: id, status }));
                ok++;
            } catch {
                /* counted below */
            }
        }
        setBusy(false);
        if (ok === ids.length) say(`${ok} order${ok > 1 ? 's' : ''} marked ${STATUS[status]?.label.toLowerCase() || status}`);
        else say(`${ok} of ${ids.length} updated — some failed`, 'err');
    };

    const assign = async (ids: string[], store: 'tollygunge' | 'alipore' | null) => {
        setBusy(true);
        let ok = 0;
        for (const id of ids) {
            try {
                replaceOrder(await patch({ orderIdentifier: id, assignedStore: store }));
                ok++;
            } catch {
                /* counted below */
            }
        }
        setBusy(false);
        if (ok === ids.length) say(store ? `Assigned to ${STORE_NAMES[store]}` : 'Store removed');
        else say(`${ok} of ${ids.length} updated — some failed`, 'err');
    };

    const removeOrders = async (list: SavedOrder[]) => {
        setBusy(true);
        let ok = 0;
        for (const o of list) {
            try {
                const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(o.orderNumber)}`, { method: 'DELETE' });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.success) ok++;
            } catch {
                /* counted below */
            }
        }
        const gone = new Set(list.map(o => o.id));
        setOrders(prev => prev.filter(o => !gone.has(o.id) || false));
        await fetchOrders(true);
        setSelected(new Set());
        setOpenId(null);
        setBusy(false);
        say(ok === list.length ? `${ok} order${ok > 1 ? 's' : ''} deleted` : `${ok} of ${list.length} deleted`, ok === list.length ? 'ok' : 'err');
    };

    const copy = async (text: string, key: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(key);
            setTimeout(() => setCopied(''), 1400);
        } catch {
            /* ignore */
        }
    };

    /* derived */
    const counts = useMemo(
        () => ({
            all: orders.length,
            action: orders.filter(isAction).length,
            processing: orders.filter(o => o.status === 'processing').length,
            delivered: orders.filter(o => o.status === 'delivered').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length,
            unpaid: orders.filter(isUnpaid).length,
        }),
        [orders]
    );

    const revenue = useMemo(() => orders.filter(o => !NOT_SALE.has(o.status)).reduce((a, o) => a + (o.total || 0), 0), [orders]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const now = Date.now();
        const list = orders.filter(o => {
            if (q) {
                const hay = [
                    o.orderNumber, o.customer?.name, o.customer?.phone, o.customer?.email, o.shippingAddress?.postalCode, o.shippingAddress?.city,
                    o.shippingAddress?.line1, o.paymentId, ...(o.items || []).map(i => i.name),
                ].join(' ').toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (statusFilter === 'action' && !isAction(o)) return false;
            if (statusFilter === 'unpaid' && !isUnpaid(o)) return false;
            if (['processing', 'delivered', 'cancelled'].includes(statusFilter) && o.status !== statusFilter) return false;
            if (storeFilter === 'unassigned' && o.assignedStore) return false;
            if ((storeFilter === 'tollygunge' || storeFilter === 'alipore') && o.assignedStore !== storeFilter) return false;
            if (dateFilter === 'today' && dayKey(o.createdAt) !== dayKey(new Date())) return false;
            if (dateFilter === '7d' && now - +new Date(o.createdAt) > 7 * 86400000) return false;
            if (dateFilter === '30d' && now - +new Date(o.createdAt) > 30 * 86400000) return false;
            return true;
        });
        list.sort((a, b) => (sort === 'high' ? b.total - a.total : sort === 'old' ? +new Date(a.createdAt) - +new Date(b.createdAt) : +new Date(b.createdAt) - +new Date(a.createdAt)));
        return list;
    }, [orders, search, statusFilter, storeFilter, dateFilter, sort]);

    const visible = filtered.slice(0, limit);
    const selectedOrders = orders.filter(o => selected.has(o.id));
    const allVisibleSelected = visible.length > 0 && visible.every(o => selected.has(o.id));
    const open = orders.find(o => o.id === openId) || null;
    const printName = (o: SavedOrder) => (o.assignedStore ? STORE_NAMES[o.assignedStore] : 'New Eco Roses');

    const toggle = (id: string) =>
        setSelected(prev => {
            const n = new Set(prev);
            if (n.has(id)) n.delete(id);
            else n.add(id);
            return n;
        });

    const chips: { key: StatusFilter; label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'action', label: 'Needs action' },
        { key: 'processing', label: 'Out for delivery' },
        { key: 'delivered', label: 'Delivered' },
        { key: 'unpaid', label: 'Unpaid' },
        { key: 'cancelled', label: 'Cancelled' },
    ];

    const btn = 'inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50';
    const btnLight = `${btn} bg-zinc-100 dark:bg-white/[0.07] text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-white/[0.12]`;
    const btnDark = `${btn} bg-zinc-900 dark:bg-white hover:opacity-90`;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">Sales</p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white mt-1">Orders</h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <button onClick={() => fetchOrders()} disabled={loading} title="Refresh" aria-label="Refresh" className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer disabled:opacity-60">
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={() => (filtered.length ? exportCsv(filtered) : say('Nothing to export', 'err'))} className={`${btn} h-10 bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-700 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-white/40`}>
                        <Download size={14} /> Export CSV
                    </button>
                    <button onClick={() => setAddOpen(true)} className={`${btnDark} h-10 px-5`}>
                        <Plus size={14} className="text-white dark:text-zinc-900" />
                        <span className="text-white dark:text-zinc-900">Create order</span>
                    </button>
                </div>
            </div>

            {error && <div className="rounded-2xl px-4 py-3 text-xs bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">{error}</div>}

            {/* Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Orders', value: String(counts.all), sub: `${inr(revenue)} in sales`, grad: 'from-violet-500 to-purple-900', f: 'all' as StatusFilter },
                    { label: 'Needs action', value: String(counts.action), sub: 'Confirmed or paid', grad: 'from-sky-500 to-sky-900', f: 'action' as StatusFilter },
                    { label: 'Out for delivery', value: String(counts.processing), sub: 'On the road now', grad: 'from-emerald-500 to-emerald-900', f: 'processing' as StatusFilter },
                    { label: 'Delivered', value: String(counts.delivered), sub: `${counts.cancelled} cancelled`, grad: 'from-rose-500 to-rose-900', f: 'delivered' as StatusFilter },
                ].map(c => (
                    <button key={c.label} onClick={() => setStatusFilter(c.f)} className={`text-left rounded-3xl p-5 bg-gradient-to-br ${c.grad} transition-transform hover:-translate-y-0.5 cursor-pointer ${statusFilter === c.f ? 'ring-2 ring-offset-2 ring-offset-[#f6f5f2] dark:ring-offset-[#090a0f] ring-zinc-900/40 dark:ring-white/50' : ''}`} style={{ color: '#ffffff' }}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'rgba(255,255,255,0.75)' }}>{c.label}</p>
                        <p className="mt-3 text-[28px] leading-none font-semibold tabular-nums" style={{ color: '#ffffff' }}>{loading ? '—' : c.value}</p>
                        <p className="mt-2.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.8)' }}>{c.sub}</p>
                    </button>
                ))}
            </div>

            {/* Toolbar */}
            <div className={`${CARD} p-4 sm:p-5 space-y-4`}>
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order no., name, phone, pincode, product…" className={`${PILL} w-full pl-11 pr-10 placeholder:text-zinc-400`} />
                        {search && (
                            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer" aria-label="Clear search"><X size={14} /></button>
                        )}
                    </div>
                    <div className="grid grid-cols-3 gap-3 lg:flex">
                        {[
                            { v: storeFilter, set: (v: string) => setStoreFilter(v as StoreFilter), opts: [['all', 'All stores'], ['tollygunge', 'Tollygunge'], ['alipore', 'Alipore'], ['unassigned', 'Unassigned']] },
                            { v: dateFilter, set: (v: string) => setDateFilter(v as DateFilter), opts: [['all', 'Any date'], ['today', 'Today'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days']] },
                            { v: sort, set: (v: string) => setSort(v as Sort), opts: [['new', 'Newest first'], ['old', 'Oldest first'], ['high', 'Highest value']] },
                        ].map((s, i) => (
                            <select key={i} value={s.v} onChange={e => s.set(e.target.value)} className={`${PILL} px-4 cursor-pointer`}>
                                {s.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                            </select>
                        ))}
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
                    {chips.map(c => (
                        <button key={c.key} onClick={() => setStatusFilter(c.key)} className={`h-9 px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${statusFilter === c.key ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10'}`}>
                            {c.label} <span className="opacity-60 ml-1 tabular-nums">{counts[c.key]}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Bulk bar */}
            {selected.size > 0 && (
                <div className="sticky top-2 z-20 rounded-3xl px-4 sm:px-5 py-3 bg-zinc-900 dark:bg-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold mr-2 text-white dark:text-zinc-900">{selected.size} selected</span>
                    <button disabled={busy} onClick={() => setStatus(Array.from(selected), 'processing')} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Truck size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Out for delivery</span></button>
                    <button disabled={busy} onClick={() => setStatus(Array.from(selected), 'delivered')} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><CheckCircle2 size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Delivered</span></button>
                    <button disabled={busy} onClick={() => assign(Array.from(selected), 'tollygunge')} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Store size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Tollygunge</span></button>
                    <button disabled={busy} onClick={() => assign(Array.from(selected), 'alipore')} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Store size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Alipore</span></button>
                    <button onClick={() => exportCsv(selectedOrders)} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Download size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Export</span></button>
                    <button onClick={() => generateBatchManifest(selectedOrders, 'New Eco Roses')} className={`${btn} bg-white/15 dark:bg-zinc-900/10 hover:bg-white/25`}><Printer size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Batch manifest</span></button>
                    <button disabled={busy} onClick={() => setConfirm({ title: `Cancel ${selected.size} order${selected.size > 1 ? 's' : ''}?`, text: 'Customers with an email address will be notified.', action: async () => setStatus(Array.from(selected), 'cancelled') })} className={`${btn} bg-rose-500/90 hover:bg-rose-500`}><Ban size={13} style={{ color: '#fff' }} /><span style={{ color: '#fff' }}>Cancel</span></button>
                    <button onClick={() => setSelected(new Set())} className="ml-auto w-8 h-8 rounded-full flex items-center justify-center bg-white/15 dark:bg-zinc-900/10 cursor-pointer" aria-label="Clear selection"><X size={14} className="text-white dark:text-zinc-900" /></button>
                </div>
            )}

            {/* List */}
            <div className={`${CARD} overflow-hidden`}>
                <div className="hidden md:grid grid-cols-[44px_1.1fr_1.4fr_0.8fr_0.9fr_0.9fr_44px] gap-3 items-center px-5 h-12 border-b border-black/[0.06] dark:border-white/[0.07] text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                    <input type="checkbox" checked={allVisibleSelected} onChange={() => setSelected(allVisibleSelected ? new Set() : new Set(visible.map(o => o.id)))} className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer" aria-label="Select all" />
                    <span>Order</span><span>Items</span><span>Total</span><span>Status</span><span>Store</span><span />
                </div>

                {loading && orders.length === 0 ? (
                    <div className="py-20 flex justify-center"><div className="w-7 h-7 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" /></div>
                ) : visible.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="text-sm text-zinc-500">No orders match these filters</p>
                        {(search || statusFilter !== 'all' || storeFilter !== 'all' || dateFilter !== 'all') && (
                            <button onClick={() => { setSearch(''); setStatusFilter('all'); setStoreFilter('all'); setDateFilter('all'); }} className="mt-3 text-xs font-semibold text-zinc-900 dark:text-white underline underline-offset-4 cursor-pointer">Clear filters</button>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {visible.map(o => (
                            <div key={o.id} onClick={() => setOpenId(o.id)} className={`group grid grid-cols-[28px_1fr_auto] md:grid-cols-[44px_1.1fr_1.4fr_0.8fr_0.9fr_0.9fr_44px] gap-3 items-center px-4 sm:px-5 py-4 cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03] ${selected.has(o.id) ? 'bg-zinc-50 dark:bg-white/[0.04]' : ''}`}>
                                <input type="checkbox" checked={selected.has(o.id)} onClick={e => e.stopPropagation()} onChange={() => toggle(o.id)} className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer" aria-label={`Select ${o.orderNumber}`} />
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{o.customer?.name || 'Customer'}</p>
                                    <p className="text-[11px] text-zinc-500 truncate">{o.orderNumber} · {fmtDate(o.createdAt)}</p>
                                    <div className="md:hidden mt-1.5 flex items-center gap-2 flex-wrap">
                                        <StatusBadge status={o.status} />
                                        {o.assignedStore && <span className="text-[10.5px] text-zinc-500">{STORE_NAMES[o.assignedStore]}</span>}
                                    </div>
                                </div>
                                <div className="hidden md:flex items-center gap-2 min-w-0">
                                    <div className="flex -space-x-2 flex-shrink-0">
                                        {o.items.slice(0, 3).map((it, i) => <ProductThumb key={i} item={it} candidates={candidates(it)} size={34} rounded="rounded-full" className="ring-2 !ring-white dark:!ring-[#0d0f17]" />)}
                                    </div>
                                    <p className="text-xs text-zinc-600 dark:text-zinc-300 truncate">{o.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}</p>
                                </div>
                                <p className="hidden md:block text-sm font-semibold text-zinc-900 dark:text-white tabular-nums">{inr(o.total)}</p>
                                <div className="hidden md:block"><StatusBadge status={o.status} /></div>
                                <p className="hidden md:block text-xs text-zinc-500 truncate">{o.assignedStore ? STORE_NAMES[o.assignedStore] : <span className="text-rose-500">Unassigned</span>}</p>
                                <div className="text-right md:text-center">
                                    <p className="md:hidden text-sm font-semibold text-zinc-900 dark:text-white tabular-nums">{inr(o.total)}</p>
                                    <ArrowUpRight size={15} className="hidden md:block mx-auto text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filtered.length > 0 && (
                    <div className="flex items-center justify-between px-5 h-14 border-t border-black/[0.06] dark:border-white/[0.07] text-xs text-zinc-500">
                        <span>Showing {Math.min(limit, filtered.length)} of {filtered.length}</span>
                        {limit < filtered.length && <button onClick={() => setLimit(l => l + 20)} className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-white cursor-pointer">Show more <ChevronDown size={14} /></button>}
                    </div>
                )}
            </div>

            {/* Detail drawer */}
            {open && (
                <div className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setOpenId(null)}>
                    <aside className="w-full max-w-[480px] h-full overflow-y-auto bg-white dark:bg-[#0d0f17] border-l border-black/[0.06] dark:border-white/[0.08] shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 h-[72px] bg-white/90 dark:bg-[#0d0f17]/90 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07]">
                            <div className="min-w-0">
                                <button onClick={() => copy(open.orderNumber, 'no')} className="inline-flex items-center gap-1.5 text-base font-semibold text-zinc-900 dark:text-white cursor-pointer" title="Copy order number">
                                    {open.orderNumber} {copied === 'no' ? <Check size={14} className="text-emerald-500" /> : <Copy size={13} className="text-zinc-400" />}
                                </button>
                                <p className="text-[11px] text-zinc-500">{fmtDate(open.createdAt)}</p>
                            </div>
                            <div className="flex items-center gap-2"><StatusBadge status={open.status} />
                                <button onClick={() => setOpenId(null)} className="w-9 h-9 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-white/[0.07] text-zinc-600 dark:text-zinc-300 cursor-pointer" aria-label="Close"><X size={16} /></button></div>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* status actions */}
                            <div className="flex flex-wrap gap-2">
                                {open.status !== 'processing' && open.status !== 'delivered' && open.status !== 'cancelled' && !isUnpaid(open) && (
                                    <button disabled={busy} onClick={() => setStatus([open.id], 'processing')} className={btnDark}><Truck size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Out for delivery</span></button>
                                )}
                                {open.status !== 'delivered' && open.status !== 'cancelled' && !isUnpaid(open) && (
                                    <button disabled={busy} onClick={() => setStatus([open.id], 'delivered')} className={btnLight}><CheckCircle2 size={13} /> Mark delivered</button>
                                )}
                                {isUnpaid(open) && <button disabled={busy} onClick={() => setStatus([open.id], 'paid')} className={btnLight}><CreditCard size={13} /> Mark as paid</button>}
                                {open.status !== 'cancelled' && (
                                    <button disabled={busy} onClick={() => setConfirm({ title: `Cancel ${open.orderNumber}?`, text: 'The customer will be emailed if they gave an address.', action: async () => setStatus([open.id], 'cancelled') })} className={`${btn} bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20`}><Ban size={13} /> Cancel order</button>
                                )}
                                {(open.status === 'cancelled' || open.status === 'delivered') && <button disabled={busy} onClick={() => setStatus([open.id], 'confirmed')} className={btnLight}>Reopen</button>}
                            </div>

                            {/* store */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Fulfilment store</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    {([['tollygunge', 'Tollygunge'], ['alipore', 'Alipore'], [null, 'None']] as const).map(([v, l]) => (
                                        <button key={l} disabled={busy} onClick={() => assign([open.id], v)} className={`h-10 rounded-full text-xs font-semibold transition-all cursor-pointer ${((open.assignedStore || null) === v) ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10'}`}>{l}</button>
                                    ))}
                                </div>
                                {open.assignedStore && <p className="mt-2 text-[11px] text-zinc-500">{open.storeAcknowledged ? 'Store has acknowledged this order.' : 'Waiting for the store to acknowledge.'}</p>}
                            </section>

                            {/* customer */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Customer</h4>
                                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{open.customer?.name}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {open.customer?.phone && <a href={`tel:${open.customer.phone}`} className={btnLight}><Phone size={13} /> {open.customer.phone}</a>}
                                        {open.customer?.phone && <a href={`https://wa.me/${open.customer.phone.replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}?text=${encodeURIComponent(`Hi ${open.customer.name}, this is New Eco Roses regarding your order ${open.orderNumber}.`)}`} target="_blank" rel="noopener noreferrer" className={`${btn} bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20`}><MessageCircle size={13} /> WhatsApp</a>}
                                        {open.customer?.email && <a href={`mailto:${open.customer.email}`} className={btnLight}><Mail size={13} /> Email</a>}
                                    </div>
                                    {open.customer?.email && <p className="text-[11px] text-zinc-500 break-all">{open.customer.email}</p>}
                                </div>
                            </section>

                            {/* delivery */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Delivery</h4>
                                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                                    <div className="flex gap-3">
                                        <MapPin size={16} className="text-zinc-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                                            {[open.shippingAddress?.line1, open.shippingAddress?.line2].filter(Boolean).join(', ')}<br />
                                            {open.shippingAddress?.city}, {open.shippingAddress?.state} {open.shippingAddress?.postalCode}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([open.shippingAddress?.line1, open.shippingAddress?.city, open.shippingAddress?.postalCode].filter(Boolean).join(', '))}`} target="_blank" rel="noopener noreferrer" className={btnLight}>Open in Maps</a>
                                        <button onClick={() => copy([open.shippingAddress?.line1, open.shippingAddress?.line2, open.shippingAddress?.city, open.shippingAddress?.postalCode].filter(Boolean).join(', '), 'addr')} className={btnLight}>{copied === 'addr' ? <Check size={13} /> : <Copy size={13} />} Copy address</button>
                                    </div>
                                    {(() => {
                                        const p = parseSpecialNote(open.specialNote);
                                        const rows: [string, string | undefined][] = [
                                            ['Occasion', p.occasion], ['Recipient', p.recipient_name], ['Recipient phone', p.recipient_phone],
                                            ['Alternate phone', p.alt_phone], ['From', p.sender_name || p.sender], ['Card message', p.message],
                                        ];
                                        const shown = rows.filter(r => r[1]);
                                        if (!shown.length && !open.specialNote) return null;
                                        return (
                                            <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] space-y-1.5">
                                                {shown.length ? shown.map(([k, v]) => (
                                                    <div key={k} className="flex gap-3 text-xs"><span className="w-28 flex-shrink-0 text-zinc-400 flex items-center gap-1">{k === 'Occasion' && <Gift size={11} />}{k}</span><span className="text-zinc-800 dark:text-zinc-100 break-words">{v}</span></div>
                                                )) : <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap">{open.specialNote}</p>}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </section>

                            {/* items */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Items</h4>
                                <div className="space-y-3">
                                    {open.items.map((it, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <ProductThumb item={it} candidates={candidates(it)} size={56} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{it.name}</p>
                                                <p className="text-[11px] text-zinc-500">{inr(it.price)} × {it.quantity}</p>
                                            </div>
                                            <p className="text-sm font-semibold text-zinc-900 dark:text-white tabular-nums">{inr(it.price * it.quantity)}</p>
                                            <LiveLink url={liveUrl(it)} className="bg-zinc-100 dark:bg-white/[0.07] text-zinc-500 hover:text-zinc-900 dark:hover:text-white" />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.07] space-y-1.5 text-sm">
                                    <div className="flex justify-between text-zinc-500"><span>Subtotal</span><span className="tabular-nums">{inr(open.subtotal)}</span></div>
                                    {open.discountAmount > 0 && <div className="flex justify-between text-emerald-600 dark:text-emerald-300"><span>Discount{open.discountCode ? ` (${open.discountCode})` : ''}</span><span className="tabular-nums">−{inr(open.discountAmount)}</span></div>}
                                    <div className="flex justify-between text-zinc-500"><span>Delivery</span><span className="tabular-nums">{open.shippingCost ? inr(open.shippingCost) : 'Free'}</span></div>
                                    <div className="flex justify-between text-base font-semibold text-zinc-900 dark:text-white pt-1.5"><span>Total</span><span className="tabular-nums">{inr(open.total)}</span></div>
                                </div>
                            </section>

                            {/* payment */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Payment</h4>
                                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-1.5 text-xs">
                                    <div className="flex justify-between"><span className="text-zinc-400">Method</span><span className="text-zinc-800 dark:text-zinc-100">{open.paymentMethod || '—'}</span></div>
                                    <div className="flex justify-between"><span className="text-zinc-400">Status</span><span className="text-zinc-800 dark:text-zinc-100 capitalize">{open.paymentStatus || '—'}</span></div>
                                    {open.paymentId && <div className="flex justify-between gap-3"><span className="text-zinc-400">Payment ID</span><button onClick={() => copy(open.paymentId!, 'pay')} className="text-zinc-800 dark:text-zinc-100 font-mono break-all text-right cursor-pointer">{copied === 'pay' ? 'Copied' : open.paymentId}</button></div>}
                                    {open.paymentVerifiedAt && <div className="flex justify-between"><span className="text-zinc-400">Verified</span><span className="text-zinc-800 dark:text-zinc-100">{fmtDate(open.paymentVerifiedAt)}</span></div>}
                                </div>
                            </section>

                            {/* print + delete */}
                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Print</h4>
                                <div className="flex flex-wrap gap-2">
                                    <button onClick={() => generateCourierShippingLabel(open, printName(open))} className={btnLight}><TagIcon size={13} /> Label</button>
                                    <button onClick={() => generateProductManifest(open, printName(open))} className={btnLight}><FileText size={13} /> Manifest</button>
                                    <button onClick={() => generateLuxuryDeliverySlip(open, printName(open))} className={btnLight}><Printer size={13} /> Delivery slip</button>
                                </div>
                            </section>

                            <button onClick={() => setConfirm({ title: `Delete ${open.orderNumber}?`, text: 'This permanently removes the order from the database. This cannot be undone.', action: async () => removeOrders([open]) })} className="w-full h-11 rounded-full text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"><Trash2 size={14} /> Delete order permanently</button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Confirm dialog */}
            {confirm && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setConfirm(null)}>
                    <div className="w-full max-w-sm rounded-3xl p-6 bg-white dark:bg-[#12141c] border border-black/[0.06] dark:border-white/[0.1] shadow-2xl" onClick={e => e.stopPropagation()}>
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">{confirm.title}</h3>
                        <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">{confirm.text}</p>
                        <div className="flex gap-2 mt-6">
                            <button onClick={() => setConfirm(null)} className={`${btnLight} flex-1 h-11`}>Keep</button>
                            <button disabled={busy} onClick={async () => { const a = confirm.action; setConfirm(null); await a(); }} className={`${btn} h-11 flex-1 bg-rose-500 hover:bg-rose-600`}><span style={{ color: '#fff' }}>Confirm</span></button>
                        </div>
                    </div>
                </div>
            )}

            <AddOrderModal open={addOpen} onClose={() => setAddOpen(false)} onOrderCreated={() => { setAddOpen(false); fetchOrders(); }} />

            {/* Toast */}
            {toast && (
                <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] px-5 h-11 rounded-full inline-flex items-center gap-2 text-xs font-semibold shadow-2xl ${toast.tone === 'ok' ? 'bg-zinc-900 dark:bg-white' : 'bg-rose-500'}`}>
                    {toast.tone === 'ok' ? <Check size={14} className="text-emerald-400 dark:text-emerald-600" /> : <X size={14} style={{ color: '#fff' }} />}
                    <span className={toast.tone === 'ok' ? 'text-white dark:text-zinc-900' : ''} style={toast.tone === 'err' ? { color: '#fff' } : undefined}>{toast.msg}</span>
                </div>
            )}
        </div>
    );
}
