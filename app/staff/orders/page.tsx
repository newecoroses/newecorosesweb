'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
    ShoppingBag,
    Search,
    RefreshCw,
    CheckCircle2,
    Clock,
    Truck,
    X,
    Phone,
    MapPin,
    Plus,
    ChevronRight,
    MessageSquare,
    Store,
    Bell,
    BellRing,
    Download,
    Printer,
    Tag,
    FileText,
    CheckSquare,
    Square,
    Gift,
    Sparkles,
    ChevronDown,
    ShieldCheck,
    AlertCircle,
    Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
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

interface StaffInfo {
    id: string; name: string; role: string;
    storeId?: 'director' | 'tollygunge' | 'alipore';
    username?: string;
    permissions?: { canAssignOrders?: boolean; canViewAllStores?: boolean; canDownloadLabels?: boolean };
}

const STORE_NAMES: Record<string, string> = {
    tollygunge: 'Tollygunge Store',
    alipore: 'Alipore Store',
    director: 'Boutique Director',
};

const ASSEMBLY_CHECKLIST = [
    { id: 'bouquet', label: 'Bouquet / Arrangement' },
    { id: 'msg_card', label: 'Message Card' },
    { id: 'flower_food', label: 'Flower Food Sachet' },
    { id: 'ribbon', label: 'Ribbon & Wrapping' },
    { id: 'luxury_bag', label: 'Luxury Carry Bag' },
];

function beepAudio() {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
    } catch {}
}

// ─── Premium Atelier SVGs ─────────────────────────────────────────────────────

function ShieldVerifiedSvg({ className = "w-4 h-4 text-emerald-400" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L3 6V11.5C3 17.5 7 21.5 12 22C17 21.5 21 17.5 21 11.5V6L12 2Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.12" />
            <path d="M8.5 11.8L10.8 14.1L15.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function FlowerCrownSvg({ className = "w-4 h-4 text-zinc-300" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 3" />
            <path d="M12 7C13 9 14.5 10 16.5 10C14.5 11.5 13.5 13 13.5 15C13.5 17 14.5 18 16.5 19C14.5 19 13 17.5 12 15.5C11 17.5 9.5 19 7.5 19C9.5 18 10.5 17 10.5 15C10.5 13 9.5 11.5 7.5 10C9.5 10 11 9 12 7Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="1.5" fill="currentColor" />
        </svg>
    );
}

function LuxuryVanSvg({ className = "w-4 h-4 text-zinc-400" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 4H15V17H1V4Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15 8H19L23 12V17H15V8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="5.5" cy="18.5" r="2.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.2" />
            <circle cx="18.5" cy="18.5" r="2.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.2" />
        </svg>
    );
}

function ManifestSvg({ className = "w-4 h-4 text-emerald-400" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.08" />
            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 13H15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M9 17H13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

export default function StaffOrdersPage() {
    const [orders, setOrders] = useState<SavedOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'processing' | 'delivered' | 'cancelled' | 'paid' | 'payment_failed' | 'payment_pending'>('all');
    const [selectedOrder, setSelectedOrder] = useState<SavedOrder | null>(null);
    const [addOrderOpen, setAddOrderOpen] = useState(false);
    const [staff, setStaff] = useState<StaffInfo | null>(null);
    const [checklist, setChecklist] = useState<Record<string, boolean>>({});
    const [alertOrder, setAlertOrder] = useState<SavedOrder | null>(null);
    const beepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // ── Fetch staff session ───────────────────────────────────────
    useEffect(() => {
        fetch('/api/staff/auth').then(r => r.json()).then(d => {
            if (d.authenticated && d.staff) setStaff(d.staff);
        }).catch(() => {});
    }, []);

    const isDirector = staff?.role === 'director' || staff?.role === 'supervisor' || staff?.storeId === 'director' || staff?.username === 'atanu';
    const storeId = staff?.storeId;
    const storeName = storeId ? STORE_NAMES[storeId] || 'Store Counter' : 'Boutique Director';

    // ── Fetch orders ──────────────────────────────────────────────
    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/orders');
            const data = await res.json();
            if (data.success && data.orders) setOrders(data.orders);
        } catch {}
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    // ── Live alert polling (store staff only) ─────────────────────
    useEffect(() => {
        if (isDirector || !storeId || storeId === 'director') return;

        const poll = async () => {
            try {
                const res = await fetch('/api/staff/notify');
                const data = await res.json();
                if (data.unacknowledged && data.unacknowledged.length > 0 && !alertOrder) {
                    setAlertOrder(data.unacknowledged[0]);
                    setOrders(prev => {
                        const exists = prev.find(o => o.id === data.unacknowledged[0].id);
                        if (!exists) return [data.unacknowledged[0], ...prev];
                        return prev.map(o => o.id === data.unacknowledged[0].id ? data.unacknowledged[0] : o);
                    });
                }
            } catch {}
        };

        const interval = setInterval(poll, 8000);
        poll();
        return () => clearInterval(interval);
    }, [isDirector, storeId, alertOrder]);

    // ── Continuous Beep while alert is visible ────────────────────
    useEffect(() => {
        if (alertOrder) {
            beepAudio();
            beepIntervalRef.current = setInterval(() => beepAudio(), 1500);
        } else {
            if (beepIntervalRef.current) clearInterval(beepIntervalRef.current);
        }
        return () => { if (beepIntervalRef.current) clearInterval(beepIntervalRef.current); };
    }, [alertOrder]);

    // ── Acknowledge order ─────────────────────────────────────────
    const handleAcknowledge = async (order: SavedOrder) => {
        setAlertOrder(null);
        setOrders(prev => prev.map(o => o.id === order.id ? { ...o, storeAcknowledged: true, status: 'processing' } : o));
        await fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: order.id, storeAcknowledged: true }),
        });
        await fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: order.id, status: 'processing' }),
        });
    };

    // ── Assign order to store (director only) ────────────────────
    const handleAssign = async (orderId: string, store: 'tollygunge' | 'alipore' | null) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, assignedStore: store ?? undefined } : o));
        if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, assignedStore: store ?? undefined } : null);
        await fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, assignedStore: store }),
        });
    };

    // ── Update Order Delivery Status ──────────────────────────────
    const handleUpdateStatus = (orderId: string, newStatus: SavedOrder['status']) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
        fetch('/api/orders', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, status: newStatus }),
        }).then(r => r.json()).then(data => {
            if (data.success && data.order) {
                setOrders(prev => prev.map(o => o.id === orderId ? data.order : o));
                if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
            }
        }).catch(() => {});
    };

    // ── Delete Order Handler ──────────────────────────────────────
    const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
        if (!confirm(`Are you sure you want to permanently remove Order #${orderNumber} from database?`)) return;
        try {
            const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (data.success) {
                setOrders(prev => prev.filter(o => o.id !== orderId && o.orderNumber !== orderNumber));
                setSelectedOrder(null);
            }
        } catch (err) {
            console.error('Failed to delete order:', err);
        }
    };

    // ── Filtered orders ───────────────────────────────────────────
    const filtered = useMemo(() => {
        return orders.filter(o => {
            // Exclude pending and failed payments from florist preparation view unless explicitly filtered
            if (statusFilter === 'all') {
                if (o.status === 'payment_failed' || o.status === 'payment_pending') return false;
            } else if (o.status !== statusFilter) {
                return false;
            }
            if (!isDirector && storeId && storeId !== 'director') {
                if (o.assignedStore !== storeId) return false;
            }
            const matchSearch =
                o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
                o.customer.name.toLowerCase().includes(search.toLowerCase()) ||
                o.customer.phone.includes(search) ||
                o.shippingAddress.city.toLowerCase().includes(search.toLowerCase());
            return matchSearch;
        });
    }, [orders, search, statusFilter, isDirector, storeId]);

    const confirmedCount = filtered.filter(o => o.status === 'confirmed' || o.status === 'paid').length;
    const processingCount = filtered.filter(o => o.status === 'processing').length;
    const deliveredCount = filtered.filter(o => o.status === 'delivered').length;

    const getStatusBadge = (status: SavedOrder['status']) => {
        switch (status) {
            case 'paid': return <Badge variant="default" className="bg-emerald-600 text-white"><CheckCircle2 size={10} /> Paid</Badge>;
            case 'confirmed': return <Badge variant="default"><Clock size={10} /> Confirmed</Badge>;
            case 'processing': return <Badge variant="info"><Truck size={10} /> In Transit</Badge>;
            case 'delivered': return <Badge variant="success"><CheckCircle2 size={10} /> Delivered</Badge>;
            case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
            case 'payment_pending': return <Badge variant="warning" className="bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse"><Clock size={10} /> Awaiting Payment</Badge>;
            case 'payment_failed': return <Badge variant="destructive" className="bg-rose-500/20 text-rose-300 border-rose-500/40"><AlertCircle size={10} /> Payment Failed</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getAssignedBadge = (order: SavedOrder) => {
        if (!order.assignedStore) {
            return (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping inline-block flex-shrink-0" />
                    Unassigned
                </span>
            );
        }
        const color = order.assignedStore === 'tollygunge'
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            : 'bg-sky-500/10 text-sky-400 border-sky-500/30';
        return (
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${color}`}>
                {STORE_NAMES[order.assignedStore]}
            </span>
        );
    };

    const todayOrders = useMemo(() => {
        return filtered.filter(o => {
            const d = new Date(o.createdAt);
            const today = new Date();
            return d.toDateString() === today.toDateString();
        });
    }, [filtered]);

    return (
        <div className="space-y-6">
            {/* ── Live Alert Overlay ─────────────────────────── */}
            {alertOrder && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm">
                    <div className="animate-pulse-slow max-w-md w-full mx-4 bg-[#12141c] border-2 border-rose-500 rounded-3xl p-8 text-center shadow-2xl space-y-5">
                        <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto animate-bounce">
                            <BellRing size={28} className="text-rose-400" />
                        </div>
                        <div>
                            <p className="text-rose-400 text-xs font-bold uppercase tracking-widest mb-1">🚨 New Order Assigned to Your Store</p>
                            <h2 className="text-white text-2xl font-extrabold">Order #{alertOrder.orderNumber}</h2>
                            <p className="text-zinc-300 text-sm mt-1">{alertOrder.customer.name} &middot; ₹{alertOrder.total.toLocaleString('en-IN')}</p>
                            <p className="text-zinc-400 text-xs mt-1">{alertOrder.shippingAddress.line1}, {alertOrder.shippingAddress.city}</p>
                        </div>
                        <button
                            onClick={() => handleAcknowledge(alertOrder)}
                            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                        >
                            ✓ Acknowledge &amp; Start Preparing
                        </button>
                        <p className="text-zinc-500 text-[11px]">Continuous audio alarm stops upon acknowledging</p>
                    </div>
                </div>
            )}

            {/* ── Page Header ───────────────────────────────── */}
            <PageHeader
                title="Orders & Fulfilment"
                description={isDirector ? 'All store bookings, assignment & dispatch control' : `${storeName} &mdash; Assigned orders & delivery management`}
                tag={isDirector ? 'Director View' : storeName}
            >
                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition-colors cursor-pointer"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>

                {/* Batch Manifest */}
                <button
                    onClick={() => generateBatchManifest(todayOrders.length > 0 ? todayOrders : filtered, storeName)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-zinc-200 text-xs font-semibold border border-zinc-600 transition-colors cursor-pointer"
                    title="Print Master Daily Courier Manifest (A4 Landscape Handover)"
                >
                    <FileText size={13} className="text-emerald-400" />
                    <span>Daily Batch Manifest</span>
                </button>

                <button
                    onClick={() => setAddOrderOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                    <Plus size={14} className="stroke-[2.5]" />
                    <span>Add Manual Order</span>
                </button>
            </PageHeader>

            {/* ── Stats Cards ───────────────────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { key: 'all' as const, label: 'Total Orders', count: filtered.length, icon: ShoppingBag, desc: 'All bookings' },
                    { key: 'confirmed' as const, label: 'Awaiting Prep', count: confirmedCount, icon: Clock, desc: 'Ready to prepare' },
                    { key: 'processing' as const, label: 'In Transit', count: processingCount, icon: Truck, desc: 'Out on road' },
                    { key: 'delivered' as const, label: 'Delivered', count: deliveredCount, icon: CheckCircle2, desc: 'Completed' },
                ].map(card => {
                    const isSelected = statusFilter === card.key;
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.key}
                            onClick={() => setStatusFilter(card.key)}
                            className={`p-5 rounded-2xl border transition-all cursor-pointer group shadow-xs ${
                                isSelected
                                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-md'
                                    : 'bg-white dark:bg-[#12141c]/90 border-zinc-200 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-zinc-700/80 text-zinc-900 dark:text-zinc-100'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 mb-3">
                                <span className={`text-xs font-semibold uppercase tracking-wider ${isSelected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'}`}>{card.label}</span>
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0 ${isSelected ? 'bg-white text-zinc-950 dark:bg-zinc-950 dark:text-white border-transparent' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700/60'}`}>
                                    <Icon size={16} />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${isSelected ? 'text-white dark:text-zinc-950' : 'text-zinc-950 dark:text-white'}`}>
                                    {loading ? '—' : card.count}
                                </span>
                                <span className={`text-[11px] font-medium ${isSelected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'}`}>{card.desc}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ── Orders Table ──────────────────────────────── */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
                    <div>
                        <CardTitle>{statusFilter === 'all' ? 'All Orders' : statusFilter === 'confirmed' ? 'Awaiting Preparation' : statusFilter === 'processing' ? 'In Transit' : statusFilter === 'delivered' ? 'Delivered' : 'Cancelled'}</CardTitle>
                        <CardDescription>Showing {filtered.length} order{filtered.length !== 1 ? 's' : ''}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Search by order #, phone, name..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500 w-64"
                            />
                        </div>
                        {statusFilter !== 'all' && (
                            <button onClick={() => setStatusFilter('all')} className="text-xs text-zinc-400 hover:text-white underline px-2 cursor-pointer">Clear</button>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="px-0 py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-white/[0.06] bg-white/[0.01] text-zinc-400 uppercase text-[10px] tracking-wider font-semibold">
                                    <th className="py-4 px-4 text-center">#</th>
                                    <th className="py-4 px-5">Order #</th>
                                    <th className="py-4 px-5">Customer &amp; Phone</th>
                                    <th className="py-4 px-5">Delivery Location</th>
                                    <th className="py-4 px-5">Items</th>
                                    <th className="py-4 px-4 text-right">Amount</th>
                                    {isDirector && <th className="py-4 px-5">Assign Store</th>}
                                    <th className="py-4 px-5">Status</th>
                                    <th className="py-4 px-5 text-center">Print Suite</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.04]">
                                {loading ? (
                                    <tr><td colSpan={isDirector ? 9 : 8} className="py-12 text-center text-zinc-500">Loading orders...</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={isDirector ? 9 : 8} className="py-12 text-center text-zinc-500">
                                        {!isDirector && storeId !== 'director' ? 'No orders assigned to this store yet. The director will assign orders shortly.' : 'No orders found. Click "Add Manual Order" to create one.'}
                                    </td></tr>
                                ) : (
                                    filtered.map((o, idx) => (
                                        <tr key={o.id} className={`hover:bg-white/[0.02] transition-colors ${
                                            !o.assignedStore
                                                ? 'bg-amber-500/[0.04] animate-pulse'
                                                : o.storeAcknowledged === false && o.assignedStore
                                                    ? 'bg-rose-500/5'
                                                    : ''
                                        }`}>
                                            <td className="py-4 px-4 text-center font-mono font-bold text-zinc-400">#{idx + 1}</td>
                                            <td className="py-4 px-5 font-mono font-bold text-white">
                                                <button onClick={() => setSelectedOrder(o)} className="hover:underline cursor-pointer">{o.orderNumber}</button>
                                                <div className="mt-0.5">{getAssignedBadge(o)}</div>
                                            </td>
                                            <td className="py-4 px-5">
                                                <p className="font-semibold text-zinc-200">{o.customer.name}</p>
                                                <span className="flex items-center gap-1 text-[11px] text-zinc-400 font-mono"><Phone size={10} />{o.customer.phone}</span>
                                            </td>
                                            <td className="py-4 px-5 text-zinc-300">
                                                <span className="flex items-center gap-1.5"><MapPin size={12} className="text-zinc-500 flex-shrink-0" /><span className="truncate max-w-[180px]">{o.shippingAddress.line1}, {o.shippingAddress.city}</span></span>
                                            </td>
                                            <td className="py-4 px-5 text-zinc-300">
                                                <div className="flex flex-col gap-0.5">
                                                    {o.items.slice(0, 2).map((item, i) => <span key={i} className="truncate max-w-[200px]">{item.quantity}× {item.name}</span>)}
                                                    {o.items.length > 2 && <span className="text-[10px] text-zinc-500">+{o.items.length - 2} more</span>}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-right font-bold text-white tabular-nums">₹{o.total.toLocaleString('en-IN')}</td>
                                            {isDirector && (
                                                <td className="py-4 px-5">
                                                    <select
                                                        value={o.assignedStore || ''}
                                                        onChange={e => handleAssign(o.id, (e.target.value || null) as any)}
                                                        className={`px-2.5 py-1.5 rounded-xl text-xs focus:outline-none cursor-pointer transition-all border ${
                                                            !o.assignedStore
                                                                ? 'bg-amber-500/15 border-amber-500/60 text-amber-300 font-semibold animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                                                                : 'bg-zinc-900 border-zinc-700 text-white focus:border-zinc-500'
                                                        }`}
                                                    >
                                                        <option value="">Assign Store...</option>
                                                        <option value="tollygunge">Tollygunge</option>
                                                        <option value="alipore">Alipore</option>
                                                    </select>
                                                </td>
                                            )}
                                            <td className="py-4 px-5">
                                                <select
                                                    value={o.status}
                                                    onChange={e => handleUpdateStatus(o.id, e.target.value as any)}
                                                    className={`px-2.5 py-1.5 rounded-xl text-xs focus:outline-none cursor-pointer border ${
                                                        o.status === 'payment_failed'
                                                            ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                                                            : o.status === 'paid'
                                                            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 font-semibold'
                                                            : 'bg-zinc-900 border-zinc-700 text-white focus:border-zinc-500'
                                                    }`}
                                                >
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="paid">Paid (Verified)</option>
                                                    <option value="processing">In Transit</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                    <option value="payment_pending">Awaiting Payment</option>
                                                    <option value="payment_failed">Payment Failed</option>
                                                </select>
                                            </td>
                                            <td className="py-4 px-5 text-center">
                                                <div className="flex items-center gap-1.5 justify-center">
                                                    <button
                                                        onClick={() => setSelectedOrder(o)}
                                                        className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition-colors cursor-pointer"
                                                    >
                                                        Details
                                                    </button>
                                                    <button
                                                        onClick={() => generateCourierShippingLabel(o, storeName)}
                                                        title="Print Product Shipping Label (with QR Code)"
                                                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 cursor-pointer transition-colors"
                                                    >
                                                        <Tag size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => generateProductManifest(o, storeName)}
                                                        title="Print Product Manifest (Per-Bouquet Docket)"
                                                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-pointer transition-colors"
                                                    >
                                                        <FileText size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* ── Order Detail Modal ────────────────────────── */}
            {selectedOrder && (() => {
                const note = selectedOrder.specialNote || '';
                const parsedNote = parseSpecialNote(note);
                const isPaid = selectedOrder.status === 'paid' || selectedOrder.paymentStatus === 'captured';
                const isFailed = selectedOrder.status === 'payment_failed';
                const isPending = selectedOrder.status === 'payment_pending';

                return (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-8 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
                        onClick={() => setSelectedOrder(null)}
                    >
                        <div
                            className="relative w-full max-w-4xl lg:max-w-5xl bg-[#0f1118] text-zinc-100 border border-white/[0.12] rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Modal Header Bar */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#141722]/90 flex-shrink-0">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center flex-shrink-0 p-1.5 overflow-hidden">
                                        <img src="/favicon_io/android-chrome-192x192.png" alt="Atelier Logo" className="w-full h-full object-contain" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-base font-extrabold text-white tracking-tight">
                                                Order #{selectedOrder.orderNumber}
                                            </h3>
                                            {getStatusBadge(selectedOrder.status)}
                                            {getAssignedBadge(selectedOrder)}
                                        </div>
                                        <p className="text-xs text-zinc-400 mt-0.5">
                                            Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="hidden sm:flex flex-col items-end px-3.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                                        <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider">Total Value</span>
                                        <span className="text-sm font-extrabold text-white tabular-nums">₹{selectedOrder.total.toLocaleString('en-IN')}</span>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteOrder(selectedOrder.id, selectedOrder.orderNumber)}
                                        title="Delete Order Permanently"
                                        className="text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 p-2 rounded-xl border border-white/[0.06] hover:border-rose-500/30 transition-all cursor-pointer"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        className="text-zinc-400 hover:text-white hover:bg-white/10 p-2 rounded-xl border border-white/[0.06] transition-all cursor-pointer"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Two-Column Grid Body */}
                            <div className="p-6 overflow-y-auto flex-1">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                    {/* ── Left Column: Logistics & Payment Security (col-span-6) ── */}
                                    <div className="lg:col-span-6 space-y-4">
                                        {/* Recipient & Delivery Logistics */}
                                        <div className="p-4 rounded-2xl bg-[#141722]/60 border border-white/[0.08] space-y-3.5">
                                            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                                                <span className="font-bold text-xs text-zinc-200 flex items-center gap-2">
                                                    <LuxuryVanSvg className="w-4 h-4 text-amber-400" />
                                                    <span>Recipient &amp; Delivery Destination</span>
                                                </span>
                                                {parsedNote['occasion'] && (
                                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 text-[10px] font-semibold uppercase tracking-wider border border-amber-500/20">
                                                        {parsedNote['occasion']}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="space-y-2.5 text-xs">
                                                <div className="flex items-start gap-2.5">
                                                    <Phone size={14} className="text-zinc-400 mt-0.5 flex-shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-white text-sm">
                                                            {selectedOrder.customer.name}
                                                        </p>
                                                        <p className="font-mono text-zinc-300 text-xs mt-0.5">
                                                            Primary: +91 {selectedOrder.customer.phone}
                                                            {parsedNote['alternate_mobile'] && (
                                                                <span className="text-zinc-400 ml-2">| Alt: {parsedNote['alternate_mobile']}</span>
                                                            )}
                                                        </p>
                                                        {parsedNote['recipient'] && (
                                                            <p className="text-zinc-300 text-xs mt-1">
                                                                <span className="text-zinc-500">Recipient:</span> {parsedNote['recipient']}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-start gap-2.5 pt-2 border-t border-white/[0.04]">
                                                    <MapPin size={14} className="text-zinc-400 mt-0.5 flex-shrink-0" />
                                                    <div className="leading-relaxed text-zinc-300">
                                                        <p className="font-medium">
                                                            {selectedOrder.shippingAddress.line1}
                                                            {selectedOrder.shippingAddress.line2 ? `, ${selectedOrder.shippingAddress.line2}` : ''}
                                                        </p>
                                                        <p className="text-zinc-400 text-[11px] mt-0.5">
                                                            {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} – <span className="font-mono text-zinc-200 font-semibold">{selectedOrder.shippingAddress.postalCode}</span>
                                                        </p>
                                                    </div>
                                                </div>

                                                {parsedNote['delivery_window'] && (
                                                    <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04] text-[11px]">
                                                        <Clock size={13} className="text-emerald-400 flex-shrink-0" />
                                                        <span className="text-zinc-400">Delivery Window:</span>
                                                        <span className="font-semibold text-emerald-300">{parsedNote['delivery_window']}</span>
                                                    </div>
                                                )}

                                                {/* Gift Message / Special Note */}
                                                {(parsedNote['message'] || selectedOrder.specialNote) && (
                                                    <div className="mt-2 p-3 rounded-xl bg-amber-500/[0.07] border border-amber-500/20 text-xs">
                                                        <p className="text-[10px] uppercase font-bold tracking-wider text-amber-400 mb-1 flex items-center gap-1.5">
                                                            <Gift size={12} />
                                                            <span>Calligraphy Message Card Note</span>
                                                        </p>
                                                        <p className="text-amber-200/90 italic leading-relaxed text-[11px]">
                                                            &ldquo;{parsedNote['message'] || selectedOrder.specialNote}&rdquo;
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Payment Security & Gateway Proof */}
                                        <div className={`p-4 rounded-2xl border text-xs space-y-3 ${
                                            isPaid
                                                ? 'bg-emerald-500/[0.06] border-emerald-500/30'
                                                : isFailed
                                                ? 'bg-rose-500/[0.08] border-rose-500/30'
                                                : isPending
                                                ? 'bg-amber-500/[0.08] border-amber-500/30'
                                                : selectedOrder.paymentMethod?.toLowerCase() === 'online' && !selectedOrder.paymentId
                                                ? 'bg-orange-500/[0.06] border-orange-500/20'
                                                : 'bg-[#141722]/60 border-white/[0.08]'
                                        }`}>
                                            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06] gap-2 flex-wrap">
                                                <span className="font-bold flex items-center gap-2 text-zinc-200">
                                                    <ShieldVerifiedSvg className={`w-4 h-4 ${isPaid ? 'text-emerald-400' : isFailed ? 'text-rose-400' : isPending ? 'text-amber-400' : 'text-zinc-400'}`} />
                                                    <span>Payment Security &amp; Transaction Details</span>
                                                </span>
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                                    isPaid
                                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                        : isFailed
                                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                                        : isPending
                                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                                                        : selectedOrder.paymentMethod?.toLowerCase() === 'online'
                                                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                                        : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                                                }`}>
                                                    {isPaid
                                                        ? '✓ Payment Captured'
                                                        : isFailed
                                                        ? '✕ Payment Failed'
                                                        : isPending
                                                        ? '⏳ Awaiting Payment'
                                                        : selectedOrder.paymentMethod?.toLowerCase() === 'online'
                                                        ? 'ONLINE'
                                                        : selectedOrder.paymentMethod || 'Manual'}
                                                </span>
                                            </div>

                                            {/* Paid success banner */}
                                            {isPaid && selectedOrder.paymentId && (
                                                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                                                    <ShieldCheck size={15} className="text-emerald-400 flex-shrink-0" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-bold text-[11px] text-emerald-200">Payment Completed &amp; Verified</p>
                                                        <p className="text-[10px] text-emerald-400/70 mt-0.5">Razorpay HMAC-SHA256 signature verified. Funds captured.</p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-2 gap-3 pt-1 text-[11px]">
                                                <div>
                                                    <span className="text-zinc-500 block text-[10px] mb-0.5">Payment Method</span>
                                                    <span className="font-semibold text-zinc-200 capitalize">{selectedOrder.paymentMethod || 'Online Razorpay'}</span>
                                                </div>
                                                <div>
                                                    <span className="text-zinc-500 block text-[10px] mb-0.5">Transaction ID (Razorpay)</span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`font-mono font-bold truncate block ${selectedOrder.paymentId ? 'text-emerald-300' : 'text-zinc-500 italic'}`}>
                                                            {selectedOrder.paymentId || (isPaid ? 'Verified' : 'Not captured')}
                                                        </span>
                                                        {selectedOrder.paymentId && (
                                                            <button
                                                                onClick={() => navigator.clipboard.writeText(selectedOrder.paymentId!)}
                                                                title="Copy Transaction ID"
                                                                className="p-1 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer flex-shrink-0"
                                                            >
                                                                <Download size={10} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                {selectedOrder.razorpayOrderId && (
                                                    <div>
                                                        <span className="text-zinc-500 block text-[10px] mb-0.5">Gateway Order ID</span>
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="font-mono text-zinc-300 text-[10px] block truncate">{selectedOrder.razorpayOrderId}</span>
                                                            <button
                                                                onClick={() => navigator.clipboard.writeText(selectedOrder.razorpayOrderId!)}
                                                                title="Copy Gateway Order ID"
                                                                className="p-1 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer flex-shrink-0"
                                                            >
                                                                <Download size={10} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                                {selectedOrder.paymentVerifiedAt && (
                                                    <div>
                                                        <span className="text-zinc-500 block text-[10px] mb-0.5">Verified At</span>
                                                        <span className="text-emerald-300/80 text-[10px] block font-mono">{new Date(selectedOrder.paymentVerifiedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Unresolved online payment warning */}
                                            {!isPaid && !isFailed && !isPending && selectedOrder.paymentMethod?.toLowerCase() === 'online' && !selectedOrder.paymentId && (
                                                <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/25 text-[11px] text-orange-200 space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-orange-300">
                                                        <AlertCircle size={13} />
                                                        Transaction ID not on record
                                                    </p>
                                                    <p className="text-orange-300/70 leading-snug">
                                                        Order was placed via Razorpay but payment confirmation was not received. Verify on the Razorpay dashboard before dispatching.
                                                    </p>
                                                </div>
                                            )}

                                            {isFailed && (
                                                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-200 space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-rose-300">
                                                        <AlertCircle size={14} />
                                                        DO NOT DISPATCH — Payment Not Captured
                                                    </p>
                                                    <p className="text-rose-300/80 leading-snug">
                                                        Customer dropped or Razorpay rejected. Zero funds captured.
                                                    </p>
                                                </div>
                                            )}

                                            {isPending && (
                                                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-200 space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-amber-300">
                                                        <Clock size={14} />
                                                        Awaiting Payment Confirmation
                                                    </p>
                                                    <p className="text-amber-300/80 leading-snug">
                                                        Waiting for Razorpay webhook or customer payment callback before fulfillment.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* ── Right Column: Items, Assembly & Print Hub (col-span-6) ── */}
                                    <div className="lg:col-span-6 space-y-4">
                                        {/* Items to Prepare & Pack */}
                                        <div className="p-4 rounded-2xl bg-[#141722]/60 border border-white/[0.08] space-y-3">
                                            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                                                <span className="font-bold text-xs text-zinc-200 flex items-center gap-2">
                                                    <FlowerCrownSvg className="w-4 h-4 text-emerald-400" />
                                                    <span>Arrangements to Prepare &amp; Pack ({selectedOrder.items.length})</span>
                                                </span>
                                                <span className="text-xs font-extrabold text-white tabular-nums">
                                                    ₹{selectedOrder.total.toLocaleString('en-IN')}
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                {selectedOrder.items.map((item, i) => (
                                                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900/80 border border-white/[0.06] text-xs">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                                                                {item.quantity}×
                                                            </div>
                                                            <div className="min-w-0">
                                                                <span className="font-semibold text-zinc-200 block truncate">{item.name}</span>
                                                                <button
                                                                    onClick={() => generateProductManifest(selectedOrder, storeName, i)}
                                                                    className="text-[10px] text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 mt-0.5 cursor-pointer font-medium"
                                                                >
                                                                    <ManifestSvg className="w-3 h-3 text-emerald-400" />
                                                                    <span>Print Product #{i + 1} Docket</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <span className="font-bold text-white tabular-nums flex-shrink-0 ml-3">
                                                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Subtotal & Discount Breakdown */}
                                            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                                                <span>Subtotal: ₹{selectedOrder.subtotal.toLocaleString('en-IN')}</span>
                                                {selectedOrder.discountAmount > 0 && (
                                                    <span className="text-emerald-400 font-semibold">
                                                        Discount: −₹{selectedOrder.discountAmount.toLocaleString('en-IN')} ({selectedOrder.discountCode || 'Promo'})
                                                    </span>
                                                )}
                                                <span className="font-bold text-white text-sm">
                                                    Total: ₹{selectedOrder.total.toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Florist Assembly Quality Pass */}
                                        <div className="p-4 rounded-2xl bg-[#141722]/60 border border-white/[0.08] space-y-2.5">
                                            <p className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                                                <Sparkles size={13} className="text-amber-400" />
                                                <span>Florist Handcrafted Assembly Quality Pass</span>
                                            </p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {ASSEMBLY_CHECKLIST.map(item => {
                                                    const key = `${selectedOrder.id}_${item.id}`;
                                                    const checked = checklist[key] || false;
                                                    return (
                                                        <button
                                                            key={item.id}
                                                            onClick={() => setChecklist(prev => ({ ...prev, [key]: !checked }))}
                                                            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-left ${
                                                                checked
                                                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                                            }`}
                                                        >
                                                            {checked ? <CheckSquare size={13} className="text-emerald-400 flex-shrink-0" /> : <Square size={13} className="flex-shrink-0" />}
                                                            <span className="truncate">{item.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Store Assignment (Director only) */}
                                        {isDirector && (
                                            <div className="p-4 rounded-2xl bg-[#141722]/60 border border-white/[0.08] space-y-2">
                                                <p className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                                                    <Store size={13} className="text-zinc-400" />
                                                    <span>Assign Outlet Store Branch:</span>
                                                </p>
                                                <div className="flex gap-2">
                                                    {[
                                                        { val: null, label: 'Unassigned', color: 'bg-zinc-900 border-zinc-700 text-zinc-300' },
                                                        { val: 'tollygunge', label: 'Tollygunge Store', color: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' },
                                                        { val: 'alipore', label: 'Alipore Store', color: 'bg-sky-500/15 border-sky-500/40 text-sky-300' },
                                                    ].map(opt => (
                                                        <button
                                                            key={String(opt.val)}
                                                            onClick={() => handleAssign(selectedOrder.id, opt.val as any)}
                                                            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                                                                (selectedOrder.assignedStore ?? null) === opt.val
                                                                    ? opt.color + ' ring-1 ring-offset-0'
                                                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                                                            }`}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Status Update & Print Stations */}
                                        <div className="p-4 rounded-2xl bg-[#141722]/60 border border-white/[0.08] space-y-3">
                                            <div className="space-y-1.5">
                                                <p className="text-xs font-bold text-zinc-200">Delivery Status Switcher:</p>
                                                <div className="grid grid-cols-3 gap-2">
                                                    {(['confirmed', 'processing', 'delivered'] as const).map(s => (
                                                        <button
                                                            key={s}
                                                            onClick={() => handleUpdateStatus(selectedOrder.id, s)}
                                                            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                                selectedOrder.status === s
                                                                    ? 'bg-white text-zinc-950 border-white shadow-xs'
                                                                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                                                            }`}
                                                        >
                                                            {s === 'confirmed' ? 'Confirmed' : s === 'processing' ? 'In Transit' : 'Delivered'}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Atelier Print Hub */}
                                            <div className="pt-2 border-t border-white/[0.06] space-y-2">
                                                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                                                    Atelier Printing Station
                                                </p>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                        onClick={() => generateCourierShippingLabel(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold border border-zinc-700 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <Printer size={13} />
                                                        <span>Shipping Label (QR)</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateLuxuryDeliverySlip(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <Sparkles size={13} />
                                                        <span>Delivery Slip</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateProductManifest(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <ManifestSvg className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span>Product Manifest</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateBatchManifest(todayOrders.length > 0 ? todayOrders : filtered, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold border border-zinc-700 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <FileText size={13} />
                                                        <span>Daily Batch Sheet</span>
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => {
                                                        const note = selectedOrder.specialNote || '';
                                                        const p = parseSpecialNote(note);
                                                        generateGiftCard({
                                                            recipientName: p['recipient_name'] || selectedOrder.customer.name,
                                                            senderName: p['sender_name'] || '',
                                                            message: p['message'] || note,
                                                            occasion: p['occasion'] || '',
                                                            orderNumber: selectedOrder.orderNumber,
                                                        });
                                                    }}
                                                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#bfa81f]/15 hover:bg-[#bfa81f]/25 text-[#bfa81f] text-xs font-bold border border-[#bfa81f]/40 transition-all cursor-pointer shadow-xs mt-1"
                                                >
                                                    <Gift size={13} />
                                                    <span>Print Calligraphy Gift Message Card (5×7″)</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Add Order Modal */}
            <AddOrderModal
                open={addOrderOpen}
                onClose={() => setAddOrderOpen(false)}
                onOrderCreated={() => fetchOrders()}
            />
        </div>
    );
}
