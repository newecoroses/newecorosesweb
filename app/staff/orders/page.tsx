'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Search, RefreshCw, X, Plus, Copy, Check, Trash2, BellRing, Eye, Tag, FileText, ChevronDown, Printer, Gift } from 'lucide-react';
import { SavedOrder } from '@/lib/order-cache';
import { AddOrderModal } from '@/components/admin/add-order-modal';
import {
    parseSpecialNote,
    generateCourierShippingLabel,
    generateLuxuryDeliverySlip,
    generateBatchManifest,
    generateProductManifest,
    generateGiftCard,
} from '@/lib/print-utils';
import { useProductImages, ProductThumb, LiveLink } from '@/lib/order-images';
import { getStaffCache, setStaffCache, enqueueStaffMutation } from '@/lib/staff-cache';

/* ── Types & constants ─────────────────────────────────────── */
type Status = SavedOrder['status'];
type Tab = 'all' | 'preparing' | 'transit' | 'delivered' | 'cancelled' | 'payment';

interface StaffInfo {
    id: string; name: string; role: string;
    storeId?: 'director' | 'tollygunge' | 'alipore';
    username?: string;
}

const STORE_NAMES: Record<string, string> = {
    tollygunge: 'Tollygunge Store',
    alipore: 'Alipore Store',
    director: 'Boutique Director',
};

const STATUS_META: Record<Status, { label: string; pill: string; dot: string }> = {
    confirmed: { label: 'Confirmed', pill: 'bg-violet-50 text-violet-700', dot: 'bg-violet-500' },
    paid: { label: 'Paid', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    processing: { label: 'In Transit', pill: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
    delivered: { label: 'Delivered', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { label: 'Cancelled', pill: 'bg-zinc-100 text-zinc-600', dot: 'bg-zinc-400' },
    payment_pending: { label: 'Pending', pill: 'bg-orange-50 text-orange-700', dot: 'bg-orange-500' },
    payment_failed: { label: 'Failed', pill: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' },
};

const ASSEMBLY_CHECKLIST = [
    { id: 'bouquet', label: 'Bouquet' },
    { id: 'msg_card', label: 'Message card' },
    { id: 'flower_food', label: 'Flower food' },
    { id: 'ribbon', label: 'Ribbon & wrap' },
    { id: 'luxury_bag', label: 'Carry bag' },
];

const PAGE_SIZE = 25;
const inr = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

/* ── Audio (single shared context — new contexts per beep exhaust the browser limit) ── */
let sharedCtx: AudioContext | null = null;
function beepAudio() {
    try {
        if (!sharedCtx) sharedCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const ctx = sharedCtx;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
    } catch {}
}

/* ── Small UI pieces ───────────────────────────────────────── */
function StatusPill({ status }: { status: Status }) {
    const m = STATUS_META[status] ?? { label: status, pill: 'bg-zinc-100 text-zinc-600', dot: 'bg-zinc-400' };
    return (
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${m.pill}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
            {m.label}
        </span>
    );
}

function OutletPill({ store }: { store?: string | null }) {
    if (!store) return <span className="text-xs text-zinc-400">—</span>;
    const sky = store === 'alipore';
    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#1c1917]">
            <span className={`w-2 h-2 rounded-full ${sky ? 'bg-sky-500' : 'bg-emerald-500'}`} />
            {sky ? 'Alipore' : 'Tollygunge'}
        </span>
    );
}

interface Opt { value: string; label: string; dot: string }
function PopSelect({ value, options, onChange, placeholder, align = 'left' }: {
    value: string; options: Opt[]; onChange: (v: string) => void; placeholder?: string; align?: 'left' | 'right';
}) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
    const btnRef = useRef<HTMLButtonElement>(null);
    const current = options.find(o => o.value === value);

    useEffect(() => {
        if (!open) return;
        const close = () => setOpen(false);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
    }, [open]);

    const toggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!open && btnRef.current) {
            const r = btnRef.current.getBoundingClientRect();
            const menuW = 208, menuH = options.length * 44 + 12;
            const top = r.bottom + 8 + menuH > window.innerHeight ? Math.max(8, r.top - menuH - 8) : r.bottom + 8;
            const left = align === 'right' ? Math.max(8, r.right - menuW) : Math.min(r.left, window.innerWidth - menuW - 8);
            setPos({ top, left });
        }
        setOpen(o => !o);
    };

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                onClick={toggle}
                className={`h-9 pl-3 pr-2.5 rounded-full border bg-white text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-all cursor-pointer ${
                    open ? 'border-zinc-400 ring-4 ring-black/5' : 'border-zinc-200 hover:border-zinc-400'
                }`}
            >
                <span className={`w-2 h-2 rounded-full ${current?.dot || 'bg-zinc-300'}`} />
                <span className="whitespace-nowrap">{current?.label || placeholder || 'Select'}</span>
                <ChevronDown size={14} className={`text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && pos && (
                <>
                    <div className="fixed inset-0 z-[290]" onClick={e => { e.stopPropagation(); setOpen(false); }} />
                    <div
                        className="fixed z-[291] w-52 p-1.5 rounded-2xl bg-white border border-black/[0.06] shadow-[0_24px_50px_-12px_rgba(28,25,23,0.28)]"
                        style={{ top: pos.top, left: pos.left }}
                        onClick={e => e.stopPropagation()}
                    >
                        {options.map(o => (
                            <button
                                key={o.value || 'none'}
                                type="button"
                                onClick={() => { onChange(o.value); setOpen(false); }}
                                className={`w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm text-left transition-colors cursor-pointer ${
                                    o.value === value ? 'bg-[#faf7f2]' : 'hover:bg-[#faf7f2]'
                                }`}
                            >
                                <span className={`w-2.5 h-2.5 rounded-full ${o.dot}`} />
                                <span className="flex-1 text-[#1c1917]">{o.label}</span>
                                {o.value === value && <Check size={15} className="text-[#1c1917]" />}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </>
    );
}

const OUTLET_OPTS: Opt[] = [
    { value: '', label: 'Unassigned', dot: 'bg-zinc-300' },
    { value: 'tollygunge', label: 'Tollygunge', dot: 'bg-emerald-500' },
    { value: 'alipore', label: 'Alipore', dot: 'bg-sky-500' },
];
const STATUS_OPTS_STORE: Opt[] = (['confirmed', 'processing', 'delivered', 'cancelled'] as Status[]).map(s => ({
    value: s, label: STATUS_META[s].label, dot: STATUS_META[s].dot,
}));
const STATUS_OPTS_DIRECTOR: Opt[] = (['confirmed', 'paid', 'processing', 'delivered', 'cancelled', 'payment_pending', 'payment_failed'] as Status[]).map(s => ({
    value: s, label: STATUS_META[s].label, dot: STATUS_META[s].dot,
}));

const iconBtn =
    'w-8 h-8 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer';
const darkBtn =
    'h-10 px-5 rounded-full bg-[#1c1917] hover:bg-[#3a3532] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer';
const lightBtn =
    'h-10 px-4 rounded-full bg-white border border-black/[0.08] hover:border-zinc-400 text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-colors cursor-pointer';

/* ── Page ──────────────────────────────────────────────────── */
export default function StaffOrdersPage() {
    const { candidates, liveUrl } = useProductImages();
    const cachedOrders = getStaffCache<SavedOrder[]>('staff_orders');
    const cachedStaff = getStaffCache<StaffInfo>('staff_auth');

    const [orders, setOrders] = useState<SavedOrder[]>(() => cachedOrders || []);
    const [loading, setLoading] = useState(() => !cachedOrders?.length);
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<Tab>('all');
    const [limit, setLimit] = useState(PAGE_SIZE);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [addOrderOpen, setAddOrderOpen] = useState(false);
    const [staff, setStaff] = useState<StaffInfo | null>(() => cachedStaff);
    const [checklist, setChecklist] = useState<Record<string, boolean>>({});
    const [alertOrder, setAlertOrder] = useState<SavedOrder | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const beepRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const alertRef = useRef<SavedOrder | null>(null);
    alertRef.current = alertOrder;

    /* checklist persistence */
    useEffect(() => {
        try {
            const raw = localStorage.getItem('ner_staff_checklist');
            if (raw) setChecklist(JSON.parse(raw));
        } catch {}
    }, []);
    const toggleCheck = (key: string) =>
        setChecklist(prev => {
            const next = { ...prev, [key]: !prev[key] };
            try { localStorage.setItem('ner_staff_checklist', JSON.stringify(next)); } catch {}
            return next;
        });

    /* staff session */
    useEffect(() => {
        if (cachedStaff) return;
        fetch('/api/staff/auth').then(r => r.json()).then(d => {
            if (d.authenticated && d.staff) { setStaff(d.staff); setStaffCache('staff_auth', d.staff); }
        }).catch(() => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const isDirector = staff?.role === 'director' || staff?.role === 'supervisor' || staff?.storeId === 'director' || staff?.username === 'atanu';
    const storeId = staff?.storeId;
    const isStoreStaff = Boolean(!isDirector && storeId && storeId !== 'director');
    const storeName = storeId ? STORE_NAMES[storeId] || 'Store Counter' : 'Boutique Director';

    /* fetch orders */
    const fetchOrders = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetch('/api/orders', { cache: 'no-store' });
            const data = await res.json();
            if (data.success && Array.isArray(data.orders)) {
                setOrders(data.orders);
                setStaffCache('staff_orders', data.orders);
            }
        } catch {}
        finally { setLoading(false); }
    }, []);
    useEffect(() => { fetchOrders(Boolean(cachedOrders?.length)); /* eslint-disable-next-line */ }, [fetchOrders]);

    /* live alerts (store staff) */
    useEffect(() => {
        if (!isStoreStaff) return;
        const poll = async () => {
            if (alertRef.current) return;
            try {
                const res = await fetch('/api/staff/notify');
                const data = await res.json();
                const first = data?.unacknowledged?.[0];
                if (first) {
                    setAlertOrder(first);
                    setOrders(prev => (prev.some(o => o.id === first.id) ? prev.map(o => (o.id === first.id ? first : o)) : [first, ...prev]));
                }
            } catch {}
        };
        const t = setInterval(poll, 8000);
        poll();
        return () => clearInterval(t);
    }, [isStoreStaff]);

    useEffect(() => {
        if (beepRef.current) { clearInterval(beepRef.current); beepRef.current = null; }
        if (alertOrder) {
            beepAudio();
            beepRef.current = setInterval(beepAudio, 1500);
        }
        return () => { if (beepRef.current) clearInterval(beepRef.current); };
    }, [alertOrder]);

    /* mutations — optimistic with rollback */
    const patchOrder = (orderId: string, patch: Partial<SavedOrder>) =>
        setOrders(prev => {
            const next = prev.map(o => (o.id === orderId ? { ...o, ...patch } : o));
            setStaffCache('staff_orders', next);
            return next;
        });

    const sendPatch = async (body: Record<string, unknown>) => {
        const res = await fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error('Update failed');
        return data;
    };

    const handleAcknowledge = (order: SavedOrder) => {
        setAlertOrder(null);
        const prev = { storeAcknowledged: order.storeAcknowledged, status: order.status };
        patchOrder(order.id, { storeAcknowledged: true, status: 'processing' });
        enqueueStaffMutation('staff_orders', async () => {
            try {
                await sendPatch({ orderId: order.id, storeAcknowledged: true });
                await sendPatch({ orderId: order.id, status: 'processing' });
            } catch {
                patchOrder(order.id, prev);
            }
        });
    };

    const handleAssign = (orderId: string, store: string) => {
        const prev = orders.find(o => o.id === orderId)?.assignedStore;
        const next = (store || null) as 'tollygunge' | 'alipore' | null;
        patchOrder(orderId, { assignedStore: next ?? undefined });
        enqueueStaffMutation('staff_orders', async () => {
            try { await sendPatch({ orderId, assignedStore: next }); }
            catch { patchOrder(orderId, { assignedStore: prev }); }
        });
    };

    const handleUpdateStatus = (orderId: string, newStatus: Status) => {
        const prev = orders.find(o => o.id === orderId)?.status;
        if (!prev || prev === newStatus) return;
        patchOrder(orderId, { status: newStatus });
        enqueueStaffMutation('staff_orders', async () => {
            try {
                const data = await sendPatch({ orderId, status: newStatus });
                if (data.order) {
                    setOrders(p => {
                        const next = p.map(o => (o.id === orderId ? data.order : o));
                        setStaffCache('staff_orders', next);
                        return next;
                    });
                }
            } catch {
                patchOrder(orderId, { status: prev });
            }
        });
    };

    const handleDeleteOrder = (orderId: string, orderNumber: string) => {
        if (!isDirector) return;
        if (!confirm(`Permanently delete order ${orderNumber}? This cannot be undone.`)) return;
        const snapshot = orders;
        setOrders(prev => {
            const next = prev.filter(o => o.id !== orderId);
            setStaffCache('staff_orders', next);
            return next;
        });
        setSelectedId(null);
        enqueueStaffMutation('staff_orders', async () => {
            try {
                const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`, { method: 'DELETE' });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.success) throw new Error('Delete failed');
            } catch {
                setOrders(snapshot);
                setStaffCache('staff_orders', snapshot);
            }
        });
    };

    const copy = (text: string, key: string) => {
        navigator.clipboard?.writeText(text).then(() => {
            setCopied(key);
            setTimeout(() => setCopied(c => (c === key ? null : c)), 1400);
        }).catch(() => {});
    };

    /* derived lists */
    const scoped = useMemo(
        () => (isStoreStaff ? orders.filter(o => o.assignedStore === storeId) : orders),
        [orders, isStoreStaff, storeId]
    );

    const inTab = useCallback((o: SavedOrder, t: Tab) => {
        switch (t) {
            case 'all': return o.status !== 'payment_failed' && o.status !== 'payment_pending';
            case 'preparing': return o.status === 'confirmed' || o.status === 'paid';
            case 'transit': return o.status === 'processing';
            case 'delivered': return o.status === 'delivered';
            case 'cancelled': return o.status === 'cancelled';
            case 'payment': return o.status === 'payment_failed' || o.status === 'payment_pending';
        }
    }, []);

    const counts = useMemo(() => {
        const c: Record<Tab, number> = { all: 0, preparing: 0, transit: 0, delivered: 0, cancelled: 0, payment: 0 };
        (Object.keys(c) as Tab[]).forEach(t => { c[t] = scoped.filter(o => inTab(o, t)).length; });
        return c;
    }, [scoped, inTab]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return scoped
            .filter(o => inTab(o, tab))
            .filter(o => {
                if (!q) return true;
                return (
                    (o.orderNumber || '').toLowerCase().includes(q) ||
                    (o.customer?.name || '').toLowerCase().includes(q) ||
                    (o.customer?.phone || '').includes(q) ||
                    (o.shippingAddress?.city || '').toLowerCase().includes(q) ||
                    (o.shippingAddress?.line1 || '').toLowerCase().includes(q)
                );
            })
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [scoped, tab, search, inTab]);

    useEffect(() => { setLimit(PAGE_SIZE); }, [tab, search]);

    const selectedOrder = useMemo(() => orders.find(o => o.id === selectedId) || null, [orders, selectedId]);

    const tabs: { key: Tab; label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'preparing', label: 'Preparing' },
        { key: 'transit', label: 'In Transit' },
        { key: 'delivered', label: 'Delivered' },
        { key: 'cancelled', label: 'Cancelled' },
        ...(isDirector ? [{ key: 'payment' as Tab, label: 'Payments' }] : []),
    ];

    const printName = (o: SavedOrder) => (isDirector ? (o.assignedStore ? STORE_NAMES[o.assignedStore] : 'New Eco Roses') : storeName);
    const nextStatus = (s: Status): { to: Status; label: string } | null =>
        s === 'confirmed' || s === 'paid' ? { to: 'processing', label: 'Dispatch' } : s === 'processing' ? { to: 'delivered', label: 'Delivered' } : null;
    const statusOpts = isDirector ? STATUS_OPTS_DIRECTOR : STATUS_OPTS_STORE;

    const giftCard = (o: SavedOrder) => {
        const note = o.specialNote || '';
        const p = parseSpecialNote(note);
        generateGiftCard({
            recipientName: p['recipient_name'] || o.customer.name,
            senderName: p['sender_name'] || '',
            message: p['message'] || note,
            occasion: p['occasion'] || '',
            orderNumber: o.orderNumber,
        });
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Live alert */}
            {alertOrder && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-sm bg-white rounded-3xl p-8 text-center shadow-2xl">
                        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto animate-bounce">
                            <BellRing size={26} />
                        </div>
                        <h2 className="mt-5 text-xl font-semibold text-[#1c1917]">{alertOrder.orderNumber}</h2>
                        <p className="mt-1 text-sm text-[#1c1917]">{alertOrder.customer.name} · {inr(alertOrder.total)}</p>
                        <p className="mt-1 text-xs text-zinc-500">{alertOrder.shippingAddress.line1}, {alertOrder.shippingAddress.city}</p>
                        <button
                            onClick={() => handleAcknowledge(alertOrder)}
                            className="mt-7 w-full h-12 rounded-full bg-[#1c1917] hover:bg-[#3a3532] text-sm font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                            style={{ color: '#ffffff' }}
                        >
                            <Check size={16} />
                            <span>Accept</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <h1 className="text-2xl font-semibold tracking-tight text-[#1c1917]">Orders</h1>
                <div className="flex items-center gap-2">
                    <button onClick={() => fetchOrders(false)} disabled={loading} aria-label="Refresh" className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-zinc-400 text-zinc-600 flex items-center justify-center transition-colors cursor-pointer">
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => filtered.length && generateBatchManifest(filtered, storeName)}
                        disabled={filtered.length === 0}
                        title="Print the orders currently listed"
                        className={`${lightBtn} disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                        <FileText size={14} />
                        <span>Batch</span>
                    </button>
                    <button onClick={() => setAddOrderOpen(true)} className={darkBtn} style={{ color: '#ffffff' }}>
                        <Plus size={15} />
                        <span>Order</span>
                    </button>
                </div>
            </div>

            {/* Stat cards (also act as filters) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {([
                    { key: 'all' as Tab, label: 'All', grad: 'from-violet-500 to-purple-900', sh: 'rgba(88,28,135,0.7)' },
                    { key: 'preparing' as Tab, label: 'Preparing', grad: 'from-emerald-500 to-emerald-800', sh: 'rgba(6,95,70,0.7)' },
                    { key: 'transit' as Tab, label: 'In Transit', grad: 'from-sky-500 to-sky-800', sh: 'rgba(3,105,161,0.7)' },
                    { key: 'delivered' as Tab, label: 'Delivered', grad: 'from-rose-500 to-rose-800', sh: 'rgba(159,18,57,0.7)' },
                ]).map(c => (
                    <button
                        key={c.key}
                        onClick={() => setTab(c.key)}
                        className={`text-left rounded-3xl p-6 bg-gradient-to-br ${c.grad} transition-all cursor-pointer hover:-translate-y-0.5 ${
                            tab === c.key ? 'ring-4 ring-offset-2 ring-black/10' : 'opacity-90 hover:opacity-100'
                        }`}
                        style={{ boxShadow: `0 14px 30px -14px ${c.sh}` }}
                    >
                        <p className="text-xs font-medium tracking-wide" style={{ color: 'rgba(255,255,255,0.8)' }}>{c.label}</p>
                        <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums" style={{ color: '#ffffff' }}>
                            {loading && orders.length === 0 ? '–' : counts[c.key]}
                        </p>
                    </button>
                ))}
            </div>

            {/* Secondary filters + search */}
            <div className="flex items-center gap-3 flex-wrap">
                {([
                    { key: 'cancelled' as Tab, label: 'Cancelled' },
                    ...(isDirector ? [{ key: 'payment' as Tab, label: 'Payments' }] : []),
                ]).map(t => (
                    <button
                        key={t.key}
                        onClick={() => setTab(tab === t.key ? 'all' : t.key)}
                        className={`h-10 px-4 rounded-full border text-[13px] inline-flex items-center gap-2 transition-colors cursor-pointer ${
                            tab === t.key ? 'bg-[#1c1917] border-[#1c1917]' : 'bg-white border-black/[0.08] hover:border-[#1c1917] text-[#1c1917]'
                        }`}
                        style={tab === t.key ? { color: '#ffffff' } : undefined}
                    >
                        {t.label}
                        <span className={`text-[11px] tabular-nums ${tab === t.key ? 'opacity-70' : 'text-zinc-400'}`}>{counts[t.key]}</span>
                    </button>
                ))}
                <div className="relative ml-auto w-full sm:w-72">
                    <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search"
                        className="w-full h-10 pl-11 pr-10 rounded-full bg-white border border-black/[0.08] focus:border-zinc-400 focus:ring-4 focus:ring-black/5 text-sm text-[#1c1917] placeholder:text-zinc-400 focus:outline-none transition-all"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} aria-label="Clear" className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-zinc-100 text-zinc-400 flex items-center justify-center cursor-pointer">
                            <X size={13} />
                        </button>
                    )}
                </div>
            </div>

            {/* Orders list */}
            <div className="space-y-4">
                <div className="flex items-baseline justify-between px-1">
                    <h2 className="text-lg font-semibold tracking-tight text-[#1c1917]">
                        {tab === 'all' ? 'Orders' : tabs.find(t => t.key === tab)?.label}
                    </h2>
                    <span className="text-sm text-zinc-400 tabular-nums">{filtered.length}</span>
                </div>

                {loading && orders.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-black/[0.06] py-16 text-center text-zinc-400">…</div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-black/[0.06] py-16 text-center text-sm text-zinc-400">No orders</div>
                ) : (
                    filtered.slice(0, limit).map(o => {
                        const p = parseSpecialNote(o.specialNote);
                        const nx = nextStatus(o.status);
                        const attention = isDirector ? !o.assignedStore : o.storeAcknowledged === false;
                        const meta = STATUS_META[o.status];
                        return (
                            <div
                                key={o.id}
                                onClick={() => setSelectedId(o.id)}
                                className="group relative bg-white rounded-3xl border border-black/[0.06] hover:border-black/[0.14] hover:shadow-[0_18px_40px_-20px_rgba(28,25,23,0.22)] transition-all cursor-pointer overflow-hidden"
                            >
                                <span className={`absolute left-0 top-6 bottom-6 w-[3px] rounded-r-full ${meta?.dot || 'bg-zinc-300'}`} />
                                <div className="flex flex-wrap items-center gap-x-8 gap-y-5 p-6 pl-7">
                                    {/* Product thumb */}
                                    <div className="relative flex-shrink-0">
                                        <ProductThumb item={o.items[0] || {}} candidates={o.items[0] ? candidates(o.items[0]) : []} size={76} />
                                        {o.items.length > 1 && (
                                            <span
                                                className="absolute bottom-1 right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#1c1917] text-[10px] font-medium flex items-center justify-center"
                                                style={{ color: '#ffffff' }}
                                            >
                                                +{o.items.length - 1}
                                            </span>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 basis-[240px] min-w-0">
                                        <div className="flex items-center gap-2.5">
                                            {attention && <span className="relative flex w-2 h-2 flex-shrink-0"><span className="absolute inline-flex w-full h-full rounded-full bg-rose-400 opacity-60 animate-ping" /><span className="relative inline-flex w-2 h-2 rounded-full bg-rose-500" /></span>}
                                            <span className="font-mono text-sm font-semibold text-[#1c1917] tracking-tight">{o.orderNumber}</span>
                                            <span className="text-xs text-zinc-400">
                                                {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-[15px] font-medium text-[#1c1917] truncate">{o.customer.name}</p>
                                        <p className="mt-1 text-[13px] text-zinc-500 truncate flex items-center gap-1.5">
                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 text-zinc-400"><path d="M12 21s-6.5-5.6-6.5-10.8a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" /><circle cx="12" cy="10.2" r="2.2" /></svg>
                                            <span className="truncate">{[o.shippingAddress?.line1, o.shippingAddress?.city].filter(Boolean).join(', ')}</span>
                                        </p>
                                        <p className="mt-1 text-[13px] text-zinc-400 truncate">
                                            {o.items[0] ? `${o.items[0].quantity}× ${o.items[0].name}` : '—'}
                                            {p['delivery_window'] ? ` · ${p['delivery_window']}` : ''}
                                        </p>
                                    </div>

                                    {/* Controls */}
                                    <div className="flex items-center gap-2 flex-wrap" onClick={e => e.stopPropagation()}>
                                        {isDirector && (
                                            <PopSelect value={o.assignedStore || ''} options={OUTLET_OPTS} placeholder="Assign" onChange={v => handleAssign(o.id, v)} />
                                        )}
                                        <PopSelect value={o.status} options={statusOpts} onChange={v => handleUpdateStatus(o.id, v as Status)} align="right" />
                                    </div>

                                    {/* Amount + actions */}
                                    <div className="flex flex-col items-end gap-2.5 ml-auto" onClick={e => e.stopPropagation()}>
                                        <p className="text-2xl font-semibold tracking-tight text-[#1c1917] tabular-nums">{inr(o.total)}</p>
                                        <div className="flex items-center gap-1">
                                            {nx && (
                                                <button
                                                    onClick={() => handleUpdateStatus(o.id, nx.to)}
                                                    className="h-9 px-4 rounded-full bg-[#1c1917] hover:bg-[#3a3532] text-xs font-medium transition-colors cursor-pointer mr-1"
                                                    style={{ color: '#ffffff' }}
                                                >
                                                    {nx.label}
                                                </button>
                                            )}
                                            <button onClick={() => setSelectedId(o.id)} title="Details" className={iconBtn}><Eye size={15} /></button>
                                            <button onClick={() => generateCourierShippingLabel(o, printName(o))} title="Shipping label" className={iconBtn}><Tag size={15} /></button>
                                            <button onClick={() => generateProductManifest(o, printName(o))} title="Product manifest" className={iconBtn}><FileText size={15} /></button>
                                            <button onClick={() => giftCard(o)} title="Gift card" className={iconBtn}><Gift size={15} /></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}

                {filtered.length > limit && (
                    <div className="pt-2 text-center">
                        <button onClick={() => setLimit(l => l + PAGE_SIZE)} className={lightBtn}>
                            <span>More</span>
                            <span className="text-zinc-400 text-xs tabular-nums">{filtered.length - limit}</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Detail modal */}
            {selectedOrder && (() => {
                const o = selectedOrder;
                const p = parseSpecialNote(o.specialNote);
                const isPaid = o.status === 'paid' || o.paymentStatus === 'captured';
                const isFailed = o.status === 'payment_failed';
                const isPending = o.status === 'payment_pending';
                const unverified = !isPaid && !isFailed && !isPending && o.paymentMethod?.toLowerCase() === 'online' && !o.paymentId;
                const msg = p['message'] || o.specialNote || '';
                const CopyBtn = ({ text, k }: { text: string; k: string }) => (
                    <button onClick={() => copy(text, k)} title="Copy" className="w-6 h-6 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-[#1c1917] flex items-center justify-center cursor-pointer">
                        {copied === k ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    </button>
                );

                return (
                    <div className="fixed inset-0 z-[250] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedId(null)}>
                        <div className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                            {/* Header */}
                            <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-zinc-100">
                                <div className="flex items-center gap-3 min-w-0 flex-wrap">
                                    <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-9 h-9 rounded-full ring-1 ring-black/[0.08] p-0.5 bg-white" />
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <h3 className="font-mono text-base font-semibold text-[#1c1917]">{o.orderNumber}</h3>
                                            <StatusPill status={o.status} />
                                            {o.assignedStore && <OutletPill store={o.assignedStore} />}
                                        </div>
                                        <p className="text-xs text-zinc-400 mt-0.5">
                                            {new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    {isDirector && (
                                        <button onClick={() => handleDeleteOrder(o.id, o.orderNumber)} title="Delete" className="w-9 h-9 rounded-full hover:bg-rose-50 text-zinc-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer">
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                    <button onClick={() => setSelectedId(null)} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-zinc-100 text-zinc-500 flex items-center justify-center cursor-pointer">
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-y-auto px-6 py-6 space-y-7">
                                {/* Warnings */}
                                {(isFailed || unverified || isPending) && (
                                    <div className={`rounded-2xl p-4 text-sm ${isFailed ? 'bg-rose-50 text-rose-700' : 'bg-orange-50 text-orange-700'}`}>
                                        {isFailed ? 'Payment failed — do not dispatch.' : isPending ? 'Waiting for payment confirmation.' : 'No transaction ID on record — verify payment before dispatch.'}
                                    </div>
                                )}

                                {/* Products */}
                                <div className="space-y-3">
                                    {o.items.map((it, i) => (
                                        <div key={`${it.id}-${i}`} className="flex items-center gap-4">
                                            <ProductThumb item={it} candidates={candidates(it)} size={64} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-[#1c1917] truncate">{it.name}</p>
                                                <p className="text-xs text-zinc-500 tabular-nums">{inr(it.price)} × {it.quantity}</p>
                                            </div>
                                            <LiveLink url={liveUrl(it)} className="text-zinc-500 hover:text-[#1c1917] hover:bg-zinc-100" />
                                            <button onClick={() => generateProductManifest(o, printName(o), i)} title="Print docket" className={iconBtn}><FileText size={14} /></button>
                                            <p className="w-20 text-right text-sm font-medium text-[#1c1917] tabular-nums">{inr(it.price * it.quantity)}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Customer / address */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div className="rounded-2xl bg-[#faf7f2] p-4 space-y-1">
                                        <p className="font-medium text-[#1c1917]">{o.customer.name}</p>
                                        <p className="text-xs text-zinc-500 font-mono">+91 {o.customer.phone}</p>
                                        {p['alt_phone'] && <p className="text-xs text-zinc-500 font-mono">+91 {p['alt_phone']}</p>}
                                        {o.customer.email && <p className="text-xs text-zinc-500 break-all">{o.customer.email}</p>}
                                        {p['recipient_name'] && p['recipient_name'] !== o.customer.name && (
                                            <p className="text-xs text-zinc-600 pt-1">→ {p['recipient_name']}{p['recipient_phone'] ? ` · ${p['recipient_phone']}` : ''}</p>
                                        )}
                                    </div>
                                    <div className="rounded-2xl bg-[#faf7f2] p-4 text-xs text-zinc-600 leading-relaxed">
                                        <p className="text-[#1c1917] text-sm">{o.shippingAddress?.line1}{o.shippingAddress?.line2 ? `, ${o.shippingAddress.line2}` : ''}</p>
                                        <p>{o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.postalCode}</p>
                                        {(p['delivery_window'] || p['occasion']) && (
                                            <p className="pt-1.5 text-zinc-500">{[p['occasion'], p['delivery_window']].filter(Boolean).join(' · ')}</p>
                                        )}
                                    </div>
                                </div>

                                {msg && (
                                    <p className="rounded-2xl bg-[#faf7f2] p-4 text-sm italic text-zinc-700 leading-relaxed">“{msg}”</p>
                                )}

                                {/* Payment */}
                                <div className="rounded-2xl border border-zinc-100 p-4 space-y-2.5 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-zinc-500">Payment</span>
                                        <span className="text-[#1c1917] capitalize">{o.paymentMethod || '—'}{isPaid ? ' · captured' : ''}</span>
                                    </div>
                                    {o.paymentId && (
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-zinc-500">Transaction</span>
                                            <span className="flex items-center gap-1 min-w-0"><span className="font-mono text-xs text-[#1c1917] truncate">{o.paymentId}</span><CopyBtn text={o.paymentId} k="pid" /></span>
                                        </div>
                                    )}
                                    {o.razorpayOrderId && (
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-zinc-500">Gateway order</span>
                                            <span className="flex items-center gap-1 min-w-0"><span className="font-mono text-xs text-[#1c1917] truncate">{o.razorpayOrderId}</span><CopyBtn text={o.razorpayOrderId} k="rid" /></span>
                                        </div>
                                    )}
                                    <div className="pt-2.5 mt-1 border-t border-zinc-100 space-y-1.5 tabular-nums">
                                        <div className="flex justify-between text-zinc-500"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
                                        {o.discountAmount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount{o.discountCode ? ` · ${o.discountCode}` : ''}</span><span>−{inr(o.discountAmount)}</span></div>}
                                        <div className="flex justify-between text-zinc-500"><span>Delivery</span><span>{inr(o.shippingCost)}</span></div>
                                        <div className="flex justify-between pt-1.5 text-base font-semibold text-[#1c1917]"><span>Total</span><span>{inr(o.total)}</span></div>
                                    </div>
                                </div>

                                {/* Checklist */}
                                <div className="flex flex-wrap gap-2">
                                    {ASSEMBLY_CHECKLIST.map(c => {
                                        const key = `${o.id}_${c.id}`;
                                        const on = !!checklist[key];
                                        return (
                                            <button
                                                key={c.id}
                                                onClick={() => toggleCheck(key)}
                                                className={`h-9 px-4 rounded-full border text-[13px] inline-flex items-center gap-2 transition-colors cursor-pointer ${
                                                    on ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400'
                                                }`}
                                            >
                                                <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${on ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-300'}`}>
                                                    {on && <Check size={10} style={{ color: '#ffffff' }} />}
                                                </span>
                                                {c.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Controls */}
                                <div className="flex items-center gap-3 flex-wrap">
                                    <PopSelect value={o.status} options={statusOpts} onChange={v => handleUpdateStatus(o.id, v as Status)} />
                                    {isDirector && <PopSelect value={o.assignedStore || ''} options={OUTLET_OPTS} placeholder="Assign" onChange={v => handleAssign(o.id, v)} />}
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center gap-2 px-6 py-4 border-t border-zinc-100 flex-wrap">
                                <button onClick={() => generateCourierShippingLabel(o, printName(o))} className={lightBtn}><Tag size={14} /><span>Label</span></button>
                                <button onClick={() => generateProductManifest(o, printName(o))} className={lightBtn}><FileText size={14} /><span>Manifest</span></button>
                                <button onClick={() => generateLuxuryDeliverySlip(o, printName(o))} className={lightBtn}><Printer size={14} /><span>Slip</span></button>
                                <button onClick={() => giftCard(o)} className={lightBtn}><Gift size={14} /><span>Card</span></button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            <AddOrderModal open={addOrderOpen} onClose={() => setAddOrderOpen(false)} onOrderCreated={() => fetchOrders(true)} />
        </div>
    );
}
