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
import { LuxuryStartButton } from '@/components/ui/luxury-start-button';
import {
    parseSpecialNote,
    generateCourierShippingLabel,
    generateLuxuryDeliverySlip,
    generateBatchManifest,
    generateProductManifest,
    generateGiftCard,
} from '@/lib/print-utils';
import { getStaffCache, setStaffCache, enqueueStaffMutation } from '@/lib/staff-cache';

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
    const cachedOrders = getStaffCache<SavedOrder[]>('staff_orders');
    const cachedStaff = getStaffCache<StaffInfo>('staff_auth');

    const [orders, setOrders] = useState<SavedOrder[]>(() => cachedOrders || []);
    const [loading, setLoading] = useState(() => !cachedOrders?.length);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'processing' | 'delivered' | 'cancelled' | 'paid' | 'payment_failed' | 'payment_pending'>('all');
    const [selectedOrder, setSelectedOrder] = useState<SavedOrder | null>(null);
    const [addOrderOpen, setAddOrderOpen] = useState(false);
    const [staff, setStaff] = useState<StaffInfo | null>(() => cachedStaff);
    const [checklist, setChecklist] = useState<Record<string, boolean>>({});
    const [alertOrder, setAlertOrder] = useState<SavedOrder | null>(null);
    const beepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // ── Fetch staff session ───────────────────────────────────────
    useEffect(() => {
        if (cachedStaff) return;
        fetch('/api/staff/auth').then(r => r.json()).then(d => {
            if (d.authenticated && d.staff) {
                setStaff(d.staff);
                setStaffCache('staff_auth', d.staff);
            }
        }).catch(() => {});
    }, []);

    const isDirector = staff?.role === 'director' || staff?.role === 'supervisor' || staff?.storeId === 'director' || staff?.username === 'atanu';
    const storeId = staff?.storeId;
    const storeName = storeId ? STORE_NAMES[storeId] || 'Store Counter' : 'Boutique Director';

    // ── Fetch orders ──────────────────────────────────────────────
    const fetchOrders = useCallback(async (silent = false) => {
        if (!silent && !getStaffCache<SavedOrder[]>('staff_orders')?.length) {
            setLoading(true);
        }
        try {
            const res = await fetch('/api/orders', { cache: 'no-store' });
            const data = await res.json();
            if (data.success && data.orders) {
                setOrders(data.orders);
                setStaffCache('staff_orders', data.orders);
            }
        } catch {}
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchOrders(Boolean(cachedOrders?.length)); }, [fetchOrders]);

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

    // ── Acknowledge order (0ms optimistic + background sync) ──────
    const handleAcknowledge = (order: SavedOrder) => {
        setAlertOrder(null);
        setOrders(prev => {
            const next = prev.map(o => o.id === order.id ? { ...o, storeAcknowledged: true, status: 'processing' as const } : o);
            setStaffCache('staff_orders', next);
            return next;
        });
        enqueueStaffMutation('staff_orders', async () => {
            await Promise.all([
                fetch('/api/orders', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderId: order.id, storeAcknowledged: true }),
                }),
                fetch('/api/orders', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderId: order.id, status: 'processing' }),
                }),
            ]).catch(() => {});
        });
    };

    // ── Assign order to store (director only, 0ms optimistic) ────
    const handleAssign = (orderId: string, store: 'tollygunge' | 'alipore' | null) => {
        setOrders(prev => {
            const next = prev.map(o => o.id === orderId ? { ...o, assignedStore: store ?? undefined } : o);
            setStaffCache('staff_orders', next);
            return next;
        });
        if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, assignedStore: store ?? undefined } : null);
        enqueueStaffMutation('staff_orders', async () => {
            await fetch('/api/orders', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, assignedStore: store }),
            }).catch(() => {});
        });
    };

    // ── Update Order Delivery Status (0ms optimistic) ─────────────
    const handleUpdateStatus = (orderId: string, newStatus: SavedOrder['status']) => {
        setOrders(prev => {
            const next = prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
            setStaffCache('staff_orders', next);
            return next;
        });
        if (selectedOrder?.id === orderId) setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
        enqueueStaffMutation('staff_orders', async () => {
            try {
                const res = await fetch('/api/orders', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orderId, status: newStatus }),
                });
                const data = await res.json();
                if (data.success && data.order) {
                    setOrders(prev => {
                        const next = prev.map(o => o.id === orderId ? data.order : o);
                        setStaffCache('staff_orders', next);
                        return next;
                    });
                    if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
                }
            } catch {}
        });
    };

    // ── Delete Order Handler (0ms optimistic + rollback on fail) ──
    const handleDeleteOrder = (orderId: string, orderNumber: string) => {
        if (!confirm(`Are you sure you want to permanently remove Order #${orderNumber} from database?`)) return;
        const prevSnapshot = orders;
        setOrders(prev => {
            const next = prev.filter(o => o.id !== orderId && o.orderNumber !== orderNumber);
            setStaffCache('staff_orders', next);
            return next;
        });
        setSelectedOrder(null);
        enqueueStaffMutation('staff_orders', async () => {
            try {
                const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}`, {
                    method: 'DELETE',
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                    throw new Error('Delete failed');
                }
            } catch (err) {
                console.error('Failed to delete order:', err);
                setOrders(prevSnapshot);
                setStaffCache('staff_orders', prevSnapshot);
            }
        });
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
            case 'payment_pending': return <Badge variant="warning" className="bg-amber-50 text-amber-800 border-amber-200 animate-pulse"><Clock size={10} /> Awaiting Payment</Badge>;
            case 'payment_failed': return <Badge variant="destructive" className="bg-rose-50 text-rose-700 border-rose-200"><AlertCircle size={10} /> Payment Failed</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getAssignedBadge = (order: SavedOrder) => {
        if (!order.assignedStore) {
            return (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/40 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#bfa81f] animate-ping inline-block flex-shrink-0" />
                    Unassigned
                </span>
            );
        }
        const color = order.assignedStore === 'tollygunge'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-sky-50 text-sky-700 border-sky-200';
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
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="animate-pulse-slow max-w-md w-full mx-4 bg-white border-2 border-[#bfa81f] rounded-3xl p-8 text-center shadow-2xl space-y-5">
                        <div className="w-16 h-16 rounded-full bg-[#fefce8] border-2 border-[#bfa81f] flex items-center justify-center mx-auto animate-bounce">
                            <BellRing size={28} className="text-[#8a7510]" />
                        </div>
                        <div>
                            <p className="text-[#8a7510] text-xs font-bold uppercase tracking-widest mb-1">New Order Assigned to Your Store</p>
                            <h2 className="text-[#1c1917] text-2xl font-extrabold">Order #{alertOrder.orderNumber}</h2>
                            <p className="text-zinc-700 text-sm mt-1">{alertOrder.customer.name} &middot; ₹{alertOrder.total.toLocaleString('en-IN')}</p>
                            <p className="text-zinc-500 text-xs mt-1">{alertOrder.shippingAddress.line1}, {alertOrder.shippingAddress.city}</p>
                        </div>
                        <LuxuryStartButton
                            onClick={() => handleAcknowledge(alertOrder)}
                            variant="amber"
                            size="lg"
                            className="w-full justify-center shadow-lg shadow-[#bfa81f]/20"
                            text="✓ Acknowledge & Start Preparing"
                        />
                        <p className="text-zinc-500 text-[11px]">Continuous audio alarm stops upon acknowledging</p>
                    </div>
                </div>
            )}

            {/* ── Page Header ───────────────────────────────── */}
            <PageHeader
                title="Orders & Fulfilment"
                description={isDirector ? 'All store bookings, assignment & dispatch control' : `${storeName} — Assigned orders & delivery management`}
                tag={isDirector ? 'Director View' : storeName}
            >
                <button
                    onClick={() => fetchOrders(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-zinc-200 hover:border-[#bfa81f]/50 transition-colors cursor-pointer shadow-xs"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin text-[#8a7510]' : 'text-[#8a7510]'} />
                    <span>Refresh</span>
                </button>

                {/* Batch Manifest */}
                <LuxuryStartButton
                    onClick={() => generateBatchManifest(todayOrders.length > 0 ? todayOrders : filtered, storeName)}
                    variant="emerald"
                    size="sm"
                    text="Daily Batch Manifest"
                    icon={<FileText size={13} className="text-emerald-600" />}
                />

                <LuxuryStartButton
                    onClick={() => setAddOrderOpen(true)}
                    variant="amber"
                    size="sm"
                    text="Add Manual Order"
                    icon={<Plus size={14} className="stroke-[2.5]" />}
                />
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
                                    ? 'bg-[#bfa81f] text-white border-[#a89216] shadow-md shadow-[#bfa81f]/20'
                                    : 'bg-white border-zinc-200 hover:border-[#bfa81f]/50 text-[#1c1917]'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2 mb-3">
                                <span className={`text-xs font-semibold uppercase tracking-wider ${isSelected ? 'text-white/90' : 'text-zinc-500'}`}>{card.label}</span>
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border flex-shrink-0 ${isSelected ? 'bg-white text-[#8a7510] border-transparent' : 'bg-[#fefce8] text-[#8a7510] border-[#bfa81f]/25'}`}>
                                    <Icon size={16} />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                                <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${isSelected ? 'text-white' : 'text-[#1c1917]'}`}>
                                    {loading ? '—' : card.count}
                                </span>
                                <span className={`text-[11px] font-medium ${isSelected ? 'text-white/85' : 'text-zinc-500'}`}>{card.desc}</span>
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
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search by order #, phone, name..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#bfa81f] w-64"
                            />
                        </div>
                        {statusFilter !== 'all' && (
                            <button onClick={() => setStatusFilter('all')} className="text-xs text-[#8a7510] hover:text-[#1c1917] underline px-2 cursor-pointer font-medium">Clear</button>
                        )}
                    </div>
                </CardHeader>

                <CardContent className="px-0 py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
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
                            <tbody className="divide-y divide-zinc-100">
                                {loading ? (
                                    <tr><td colSpan={isDirector ? 9 : 8} className="py-12 text-center text-zinc-500">Loading orders...</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={isDirector ? 9 : 8} className="py-12 text-center text-zinc-500">
                                        {!isDirector && storeId !== 'director' ? 'No orders assigned to this store yet. The director will assign orders shortly.' : 'No orders found. Click "Add Manual Order" to create one.'}
                                    </td></tr>
                                ) : (
                                    filtered.map((o, idx) => (
                                        <tr key={o.id} className={`hover:bg-[#fefce8]/70 transition-colors ${
                                            !o.assignedStore
                                                ? 'bg-[#fefce8]'
                                                : o.storeAcknowledged === false && o.assignedStore
                                                    ? 'bg-rose-50/70'
                                                    : ''
                                        }`}>
                                            <td className="py-4 px-4 text-center font-mono font-bold text-zinc-400">#{idx + 1}</td>
                                            <td className="py-4 px-5 font-mono font-bold text-[#1c1917]">
                                                <button onClick={() => setSelectedOrder(o)} className="hover:text-[#8a7510] hover:underline cursor-pointer">{o.orderNumber}</button>
                                                <div className="mt-0.5">{getAssignedBadge(o)}</div>
                                            </td>
                                            <td className="py-4 px-5">
                                                <p className="font-semibold text-[#1c1917]">{o.customer.name}</p>
                                                <span className="flex items-center gap-1 text-[11px] text-zinc-500 font-mono"><Phone size={10} />{o.customer.phone}</span>
                                            </td>
                                            <td className="py-4 px-5 text-zinc-600">
                                                <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[#8a7510] flex-shrink-0" /><span className="truncate max-w-[180px]">{o.shippingAddress.line1}, {o.shippingAddress.city}</span></span>
                                            </td>
                                            <td className="py-4 px-5 text-zinc-600">
                                                <div className="flex flex-col gap-0.5">
                                                    {o.items.slice(0, 2).map((item, i) => <span key={i} className="truncate max-w-[200px]">{item.quantity}× {item.name}</span>)}
                                                    {o.items.length > 2 && <span className="text-[10px] text-zinc-500">+{o.items.length - 2} more</span>}
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-right font-bold text-[#1c1917] tabular-nums">₹{o.total.toLocaleString('en-IN')}</td>
                                            {isDirector && (
                                                <td className="py-4 px-5">
                                                    <select
                                                        value={o.assignedStore || ''}
                                                        onChange={e => handleAssign(o.id, (e.target.value || null) as any)}
                                                        className={`px-2.5 py-1.5 rounded-xl text-xs focus:outline-none cursor-pointer transition-all border ${
                                                            !o.assignedStore
                                                                ? 'bg-[#fefce8] border-[#bfa81f] text-[#8a7510] font-semibold shadow-xs'
                                                                : 'bg-white border-zinc-200 text-[#1c1917] focus:border-[#bfa81f]'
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
                                                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                                                            : o.status === 'paid'
                                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold'
                                                            : 'bg-white border-zinc-200 text-[#1c1917] focus:border-[#bfa81f]'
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
                                                        className="px-2.5 py-1.5 rounded-xl bg-[#faf7f2] hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-zinc-200 hover:border-[#bfa81f]/50 transition-colors cursor-pointer"
                                                    >
                                                        Details
                                                    </button>
                                                    <button
                                                        onClick={() => generateCourierShippingLabel(o, storeName)}
                                                        title="Print Product Shipping Label (with QR Code)"
                                                        className="p-1.5 rounded-lg bg-[#faf7f2] hover:bg-[#fefce8] text-[#8a7510] border border-zinc-200 hover:border-[#bfa81f]/50 cursor-pointer transition-colors"
                                                    >
                                                        <Tag size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => generateProductManifest(o, storeName)}
                                                        title="Print Product Manifest (Per-Bouquet Docket)"
                                                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer transition-colors"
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
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-8 bg-black/50 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
                        onClick={() => setSelectedOrder(null)}
                    >
                        <div
                            className="relative w-full max-w-4xl lg:max-w-5xl bg-white text-[#1c1917] border border-[#bfa81f]/30 rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Modal Header Bar */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-[#faf7f2] flex-shrink-0">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-10 h-10 rounded-2xl bg-white border border-[#bfa81f]/30 flex items-center justify-center flex-shrink-0 p-1.5 overflow-hidden shadow-xs">
                                        <img src="/favicon_io/android-chrome-192x192.png" alt="Atelier Logo" className="w-full h-full object-contain" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-base font-extrabold text-[#1c1917] tracking-tight">
                                                Order #{selectedOrder.orderNumber}
                                            </h3>
                                            {getStatusBadge(selectedOrder.status)}
                                            {getAssignedBadge(selectedOrder)}
                                        </div>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="hidden sm:flex flex-col items-end px-3.5 py-1.5 rounded-xl bg-white border border-[#bfa81f]/30">
                                        <span className="text-[10px] text-[#8a7510] uppercase font-semibold tracking-wider">Total Value</span>
                                        <span className="text-sm font-extrabold text-[#1c1917] tabular-nums">₹{selectedOrder.total.toLocaleString('en-IN')}</span>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteOrder(selectedOrder.id, selectedOrder.orderNumber)}
                                        title="Delete Order Permanently"
                                        className="text-zinc-500 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-xl border border-zinc-200 hover:border-rose-200 transition-all cursor-pointer"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        className="text-zinc-500 hover:text-[#1c1917] hover:bg-zinc-100 p-2 rounded-xl border border-zinc-200 transition-all cursor-pointer"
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
                                        <div className="p-4 rounded-2xl bg-[#faf7f2] border border-zinc-200 space-y-3.5">
                                            <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                                                <span className="font-bold text-xs text-[#1c1917] flex items-center gap-2">
                                                    <LuxuryVanSvg className="w-4 h-4 text-[#8a7510]" />
                                                    <span>Recipient &amp; Delivery Destination</span>
                                                </span>
                                                {parsedNote['occasion'] && (
                                                    <span className="px-2 py-0.5 rounded-md bg-[#fefce8] text-[#8a7510] text-[10px] font-semibold uppercase tracking-wider border border-[#bfa81f]/30">
                                                        {parsedNote['occasion']}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="space-y-2.5 text-xs">
                                                <div className="flex items-start gap-2.5">
                                                    <Phone size={14} className="text-[#8a7510] mt-0.5 flex-shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-[#1c1917] text-sm">
                                                            {selectedOrder.customer.name}
                                                        </p>
                                                        <p className="font-mono text-zinc-600 text-xs mt-0.5">
                                                            Primary: +91 {selectedOrder.customer.phone}
                                                            {parsedNote['alternate_mobile'] && (
                                                                <span className="text-zinc-500 ml-2">| Alt: {parsedNote['alternate_mobile']}</span>
                                                            )}
                                                        </p>
                                                        {parsedNote['recipient'] && (
                                                            <p className="text-zinc-700 text-xs mt-1">
                                                                <span className="text-zinc-500">Recipient:</span> {parsedNote['recipient']}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-start gap-2.5 pt-2 border-t border-zinc-200/80">
                                                    <MapPin size={14} className="text-[#8a7510] mt-0.5 flex-shrink-0" />
                                                    <div className="leading-relaxed text-zinc-700">
                                                        <p className="font-medium text-[#1c1917]">
                                                            {selectedOrder.shippingAddress.line1}
                                                            {selectedOrder.shippingAddress.line2 ? `, ${selectedOrder.shippingAddress.line2}` : ''}
                                                        </p>
                                                        <p className="text-zinc-500 text-[11px] mt-0.5">
                                                            {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} – <span className="font-mono text-[#1c1917] font-semibold">{selectedOrder.shippingAddress.postalCode}</span>
                                                        </p>
                                                    </div>
                                                </div>

                                                {parsedNote['delivery_window'] && (
                                                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/80 text-[11px]">
                                                        <Clock size={13} className="text-emerald-600 flex-shrink-0" />
                                                        <span className="text-zinc-500">Delivery Window:</span>
                                                        <span className="font-semibold text-emerald-700">{parsedNote['delivery_window']}</span>
                                                    </div>
                                                )}

                                                {/* Gift Message / Special Note */}
                                                {(parsedNote['message'] || selectedOrder.specialNote) && (
                                                    <div className="mt-2 p-3 rounded-xl bg-[#fefce8] border border-[#bfa81f]/30 text-xs">
                                                        <p className="text-[10px] uppercase font-bold tracking-wider text-[#8a7510] mb-1 flex items-center gap-1.5">
                                                            <Gift size={12} />
                                                            <span>Calligraphy Message Card Note</span>
                                                        </p>
                                                        <p className="text-[#1c1917] italic leading-relaxed text-[11px]">
                                                            &ldquo;{parsedNote['message'] || selectedOrder.specialNote}&rdquo;
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Payment Security & Gateway Proof */}
                                        <div className={`p-4 rounded-2xl border text-xs space-y-3 ${
                                            isPaid
                                                ? 'bg-emerald-50/70 border-emerald-200'
                                                : isFailed
                                                ? 'bg-rose-50/70 border-rose-200'
                                                : isPending
                                                ? 'bg-[#fefce8] border-[#bfa81f]/40'
                                                : selectedOrder.paymentMethod?.toLowerCase() === 'online' && !selectedOrder.paymentId
                                                ? 'bg-orange-50/70 border-orange-200'
                                                : 'bg-[#faf7f2] border-zinc-200'
                                        }`}>
                                            <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80 gap-2 flex-wrap">
                                                <span className="font-bold flex items-center gap-2 text-[#1c1917]">
                                                    <ShieldVerifiedSvg className={`w-4 h-4 ${isPaid ? 'text-emerald-600' : isFailed ? 'text-rose-600' : isPending ? 'text-[#8a7510]' : 'text-zinc-500'}`} />
                                                    <span>Payment Security &amp; Transaction Details</span>
                                                </span>
                                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                                    isPaid
                                                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                                        : isFailed
                                                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                                        : isPending
                                                        ? 'bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/40 animate-pulse'
                                                        : selectedOrder.paymentMethod?.toLowerCase() === 'online'
                                                        ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                                        : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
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
                                                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-700">
                                                    <ShieldCheck size={15} className="text-emerald-600 flex-shrink-0" />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-bold text-[11px] text-emerald-800">Payment Completed &amp; Verified</p>
                                                        <p className="text-[10px] text-emerald-600 mt-0.5">Razorpay HMAC-SHA256 signature verified. Funds captured.</p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-2 gap-3 pt-1 text-[11px]">
                                                <div>
                                                    <span className="text-zinc-500 block text-[10px] mb-0.5">Payment Method</span>
                                                    <span className="font-semibold text-[#1c1917] capitalize">{selectedOrder.paymentMethod || 'Online Razorpay'}</span>
                                                </div>
                                                <div>
                                                    <span className="text-zinc-500 block text-[10px] mb-0.5">Transaction ID (Razorpay)</span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`font-mono font-bold truncate block ${selectedOrder.paymentId ? 'text-emerald-700' : 'text-zinc-500 italic'}`}>
                                                            {selectedOrder.paymentId || (isPaid ? 'Verified' : 'Not captured')}
                                                        </span>
                                                        {selectedOrder.paymentId && (
                                                            <button
                                                                onClick={() => navigator.clipboard.writeText(selectedOrder.paymentId!)}
                                                                title="Copy Transaction ID"
                                                                className="p-1 rounded-md bg-white hover:bg-[#fefce8] border border-zinc-200 text-zinc-500 hover:text-[#1c1917] transition-all cursor-pointer flex-shrink-0"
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
                                                            <span className="font-mono text-zinc-700 text-[10px] block truncate">{selectedOrder.razorpayOrderId}</span>
                                                            <button
                                                                onClick={() => navigator.clipboard.writeText(selectedOrder.razorpayOrderId!)}
                                                                title="Copy Gateway Order ID"
                                                                className="p-1 rounded-md bg-white hover:bg-[#fefce8] border border-zinc-200 text-zinc-500 hover:text-[#1c1917] transition-all cursor-pointer flex-shrink-0"
                                                            >
                                                                <Download size={10} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                                {selectedOrder.paymentVerifiedAt && (
                                                    <div>
                                                        <span className="text-zinc-500 block text-[10px] mb-0.5">Verified At</span>
                                                        <span className="text-emerald-700 text-[10px] block font-mono">{new Date(selectedOrder.paymentVerifiedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Unresolved online payment warning */}
                                            {!isPaid && !isFailed && !isPending && selectedOrder.paymentMethod?.toLowerCase() === 'online' && !selectedOrder.paymentId && (
                                                <div className="p-3 rounded-xl bg-white border border-orange-200 text-[11px] text-orange-800 space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-orange-700">
                                                        <AlertCircle size={13} />
                                                        Transaction ID not on record
                                                    </p>
                                                    <p className="text-orange-700/80 leading-snug">
                                                        Order was placed via Razorpay but payment confirmation was not received. Verify on the Razorpay dashboard before dispatching.
                                                    </p>
                                                </div>
                                            )}

                                            {isFailed && (
                                                <div className="p-3 rounded-xl bg-white border border-rose-200 text-[11px] text-rose-800 space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-rose-700">
                                                        <AlertCircle size={14} />
                                                        DO NOT DISPATCH — Payment Not Captured
                                                    </p>
                                                    <p className="text-rose-700/80 leading-snug">
                                                        Customer dropped or Razorpay rejected. Zero funds captured.
                                                    </p>
                                                </div>
                                            )}

                                            {isPending && (
                                                <div className="p-3 rounded-xl bg-white border border-[#bfa81f]/40 text-[11px] text-[#8a7510] space-y-1">
                                                    <p className="font-bold flex items-center gap-1.5 text-[#8a7510]">
                                                        <Clock size={14} />
                                                        Awaiting Payment Confirmation
                                                    </p>
                                                    <p className="text-zinc-600 leading-snug">
                                                        Waiting for Razorpay webhook or customer payment callback before fulfillment.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* ── Right Column: Items, Assembly & Print Hub (col-span-6) ── */}
                                    <div className="lg:col-span-6 space-y-4">
                                        {/* Items to Prepare & Pack */}
                                        <div className="p-4 rounded-2xl bg-[#faf7f2] border border-zinc-200 space-y-3">
                                            <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                                                <span className="font-bold text-xs text-[#1c1917] flex items-center gap-2">
                                                    <FlowerCrownSvg className="w-4 h-4 text-[#8a7510]" />
                                                    <span>Arrangements to Prepare &amp; Pack ({selectedOrder.items.length})</span>
                                                </span>
                                                <span className="text-xs font-extrabold text-[#1c1917] tabular-nums">
                                                    ₹{selectedOrder.total.toLocaleString('en-IN')}
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                {selectedOrder.items.map((item, i) => (
                                                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-zinc-200 text-xs">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-9 h-9 rounded-xl bg-[#fefce8] border border-[#bfa81f]/30 flex items-center justify-center font-bold text-[#8a7510] text-xs flex-shrink-0">
                                                                {item.quantity}×
                                                            </div>
                                                            <div className="min-w-0">
                                                                <span className="font-semibold text-[#1c1917] block truncate">{item.name}</span>
                                                                <button
                                                                    onClick={() => generateProductManifest(selectedOrder, storeName, i)}
                                                                    className="text-[10px] text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 mt-0.5 cursor-pointer font-medium"
                                                                >
                                                                    <ManifestSvg className="w-3 h-3 text-emerald-600" />
                                                                    <span>Print Product #{i + 1} Docket</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <span className="font-bold text-[#1c1917] tabular-nums flex-shrink-0 ml-3">
                                                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Subtotal & Discount Breakdown */}
                                            <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
                                                <span>Subtotal: ₹{selectedOrder.subtotal.toLocaleString('en-IN')}</span>
                                                {selectedOrder.discountAmount > 0 && (
                                                    <span className="text-emerald-700 font-semibold">
                                                        Discount: −₹{selectedOrder.discountAmount.toLocaleString('en-IN')} ({selectedOrder.discountCode || 'Promo'})
                                                    </span>
                                                )}
                                                <span className="font-bold text-[#1c1917] text-sm">
                                                    Total: ₹{selectedOrder.total.toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Florist Assembly Quality Pass */}
                                        <div className="p-4 rounded-2xl bg-[#faf7f2] border border-zinc-200 space-y-2.5">
                                            <p className="text-xs font-bold text-[#1c1917] flex items-center gap-1.5">
                                                <Sparkles size={13} className="text-[#8a7510]" />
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
                                                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                                                    : 'bg-white border-zinc-200 text-zinc-600 hover:border-[#bfa81f]/50'
                                                            }`}
                                                        >
                                                            {checked ? <CheckSquare size={13} className="text-emerald-600 flex-shrink-0" /> : <Square size={13} className="flex-shrink-0" />}
                                                            <span className="truncate">{item.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Store Assignment (Director only) */}
                                        {isDirector && (
                                            <div className="p-4 rounded-2xl bg-[#faf7f2] border border-zinc-200 space-y-2">
                                                <p className="text-xs font-bold text-[#1c1917] flex items-center gap-1.5">
                                                    <Store size={13} className="text-[#8a7510]" />
                                                    <span>Assign Outlet Store Branch:</span>
                                                </p>
                                                <div className="flex gap-2">
                                                    {[
                                                        { val: null, label: 'Unassigned', color: 'bg-zinc-100 border-zinc-300 text-[#1c1917]' },
                                                        { val: 'tollygunge', label: 'Tollygunge Store', color: 'bg-emerald-50 border-emerald-300 text-emerald-700' },
                                                        { val: 'alipore', label: 'Alipore Store', color: 'bg-sky-50 border-sky-300 text-sky-700' },
                                                    ].map(opt => (
                                                        <button
                                                            key={String(opt.val)}
                                                            onClick={() => handleAssign(selectedOrder.id, opt.val as any)}
                                                            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                                                                (selectedOrder.assignedStore ?? null) === opt.val
                                                                    ? opt.color + ' ring-1 ring-offset-0'
                                                                    : 'bg-white border-zinc-200 text-zinc-600 hover:border-[#bfa81f]/50'
                                                            }`}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Status Update & Print Stations */}
                                        <div className="p-4 rounded-2xl bg-[#faf7f2] border border-zinc-200 space-y-3">
                                            <div className="space-y-1.5">
                                                <p className="text-xs font-bold text-[#1c1917]">Delivery Status Switcher:</p>
                                                <div className="grid grid-cols-3 gap-2">
                                                    {(['confirmed', 'processing', 'delivered'] as const).map(s => (
                                                        <button
                                                            key={s}
                                                            onClick={() => handleUpdateStatus(selectedOrder.id, s)}
                                                            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                                selectedOrder.status === s
                                                                    ? 'bg-[#bfa81f] text-white border-[#a89216] shadow-xs'
                                                                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-[#fefce8] hover:border-[#bfa81f]/50'
                                                            }`}
                                                        >
                                                            {s === 'confirmed' ? 'Confirmed' : s === 'processing' ? 'In Transit' : 'Delivered'}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Atelier Print Hub */}
                                            <div className="pt-2 border-t border-zinc-200 space-y-2">
                                                <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                                                    Atelier Printing Station
                                                </p>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <button
                                                        onClick={() => generateCourierShippingLabel(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-zinc-200 hover:border-[#bfa81f]/50 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <Printer size={13} className="text-[#8a7510]" />
                                                        <span>Shipping Label (QR)</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateLuxuryDeliverySlip(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#fefce8] hover:bg-[#fef9c3] text-[#8a7510] text-xs font-semibold border border-[#bfa81f]/40 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <Sparkles size={13} />
                                                        <span>Delivery Slip</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateProductManifest(selectedOrder, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold border border-emerald-200 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <ManifestSvg className="w-3.5 h-3.5 text-emerald-600" />
                                                        <span>Product Manifest</span>
                                                    </button>
                                                    <button
                                                        onClick={() => generateBatchManifest(todayOrders.length > 0 ? todayOrders : filtered, storeName)}
                                                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-zinc-200 hover:border-[#bfa81f]/50 transition-all cursor-pointer shadow-xs"
                                                    >
                                                        <FileText size={13} className="text-[#8a7510]" />
                                                        <span>Daily Batch Sheet</span>
                                                    </button>
                                                </div>

                                                <LuxuryStartButton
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
                                                    variant="amber"
                                                    size="sm"
                                                    className="w-full justify-center mt-1"
                                                    text="Print Calligraphy Gift Message Card (5×7″)"
                                                    icon={<Gift size={13} />}
                                                />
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
