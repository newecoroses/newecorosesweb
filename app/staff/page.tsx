'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
    ShoppingBag,
    DollarSign,
    Package,
    Users,
    RefreshCw,
    Plus,
    Clock,
    Truck,
    CheckCircle2,
    ArrowUpRight,
    Search,
    MapPin,
    Phone,
    Store,
    Crown,
    FileText,
    Tag,
    Gift,
    Printer,
    AlertTriangle,
    Bell,
    Check,
    CheckSquare,
    ChevronRight,
    Sparkles
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { StatCard } from '@/components/admin/ui/stat-card';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardAction } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { SavedOrder } from '@/lib/order-cache';
import { AddCustomerModal } from '@/components/admin/add-customer-modal';
import {
    generateCourierShippingLabel,
    generateLuxuryDeliverySlip,
    generateBatchManifest,
    generateProductManifest,
    generateGiftCard,
    parseSpecialNote,
} from '@/lib/print-utils';
import { getStaffCache, setStaffCache, enqueueStaffMutation } from '@/lib/staff-cache';

interface StaffInfo {
    id: string;
    username: string;
    name: string;
    role: 'staff' | 'supervisor' | 'director';
    storeId?: 'director' | 'tollygunge' | 'alipore';
}

const STORE_LABELS: Record<string, string> = {
    director: 'Boutique Director (All Stores)',
    tollygunge: 'Tollygunge Store',
    alipore: 'Alipore Store',
};

interface StaffDashboardCache {
    orders: SavedOrder[];
    productCount: number;
    inStockCount: number;
}

export default function StaffDashboardPage() {
    const cachedDash = getStaffCache<StaffDashboardCache>('staff_dashboard');
    const cachedStaff = getStaffCache<StaffInfo>('staff_auth');

    const [orders, setOrders] = useState<SavedOrder[]>(() => cachedDash?.orders || []);
    const [staff, setStaff] = useState<StaffInfo | null>(() => cachedStaff);
    const [productCount, setProductCount] = useState<number>(() => cachedDash?.productCount || 0);
    const [inStockCount, setInStockCount] = useState<number>(() => cachedDash?.inStockCount || 0);
    const [loading, setLoading] = useState(() => !cachedDash);
    const [modalOpen, setModalOpen] = useState(false);
    const [manifestStoreFilter, setManifestStoreFilter] = useState<'all' | 'tollygunge' | 'alipore'>('all');

    const loadData = useCallback(async (silent = false) => {
        if (!silent && !getStaffCache<StaffDashboardCache>('staff_dashboard')) {
            setLoading(true);
        }
        try {
            const [ordersRes, prodsRes, staffRes] = await Promise.all([
                fetch('/api/orders', { cache: 'no-store' }),
                fetch('/api/staff/products', { cache: 'no-store' }),
                cachedStaff ? Promise.resolve(null) : fetch('/api/staff/auth'),
            ]);

            if (staffRes && staffRes.ok) {
                const sData = await staffRes.json();
                if (sData.authenticated && sData.staff) {
                    setStaff(sData.staff);
                    setStaffCache('staff_auth', sData.staff);
                }
            }

            let nextOrders = orders;
            let nextProdCount = productCount;
            let nextInStock = inStockCount;

            if (ordersRes.ok) {
                const oData = await ordersRes.json();
                if (oData.success && oData.orders) {
                    nextOrders = oData.orders;
                    setOrders(oData.orders);
                    setStaffCache('staff_orders', oData.orders);
                }
            }

            if (prodsRes.ok) {
                const pData = await prodsRes.json();
                if (pData.products) {
                    nextProdCount = pData.products.length;
                    nextInStock = pData.products.filter((p: any) => p.stock > 0).length;
                    setProductCount(nextProdCount);
                    setInStockCount(nextInStock);
                }
            }

            setStaffCache<StaffDashboardCache>('staff_dashboard', {
                orders: nextOrders,
                productCount: nextProdCount,
                inStockCount: nextInStock,
            });
        } catch (err) {
            console.error('Error loading staff dashboard:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData(Boolean(cachedDash));
    }, [loadData]);

    const isDirector = staff?.role === 'director' || staff?.role === 'supervisor' || staff?.storeId === 'director' || staff?.username === 'atanu';
    const activeStoreId = staff?.storeId || 'director';
    const storeDisplayName = isDirector ? 'Boutique Director' : STORE_LABELS[activeStoreId] || 'Store Counter';

    // ── Metrics Calculation ──────────────────────────────────────
    const allValidOrders = useMemo(() => orders.filter(o => o.status !== 'cancelled' && o.status !== 'payment_failed' && o.status !== 'payment_pending'), [orders]);

    // Outlet-specific order partitions
    const tollygungeOrders = useMemo(() => allValidOrders.filter(o => o.assignedStore === 'tollygunge'), [allValidOrders]);
    const aliporeOrders = useMemo(() => allValidOrders.filter(o => o.assignedStore === 'alipore'), [allValidOrders]);
    const unassignedOrders = useMemo(() => allValidOrders.filter(o => !o.assignedStore), [allValidOrders]);

    // Outlet revenue
    const tollygungeRevenue = useMemo(() => tollygungeOrders.reduce((sum, o) => sum + o.total, 0), [tollygungeOrders]);
    const aliporeRevenue = useMemo(() => aliporeOrders.reduce((sum, o) => sum + o.total, 0), [aliporeOrders]);
    const combinedRevenue = useMemo(() => allValidOrders.reduce((sum, o) => sum + o.total, 0), [allValidOrders]);

    // Filtered orders for table display:
    // Director sees all verified orders; store staff only sees their assigned orders
    const visibleOrders = useMemo(() => {
        if (isDirector) return allValidOrders;
        return allValidOrders.filter(o => o.assignedStore === activeStoreId);
    }, [allValidOrders, isDirector, activeStoreId]);

    const storeSpecificRevenue = useMemo(() => {
        if (isDirector) return combinedRevenue;
        return visibleOrders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
    }, [visibleOrders, isDirector, combinedRevenue]);

    const storeActiveOrders = useMemo(() => {
        return visibleOrders.filter(o => o.status === 'confirmed' || o.status === 'processing');
    }, [visibleOrders]);

    const storeDeliveredOrders = useMemo(() => {
        return visibleOrders.filter(o => o.status === 'delivered');
    }, [visibleOrders]);

    // Quick Store Assignment handler (0ms optimistic)
    const handleQuickAssign = (orderId: string, store: 'tollygunge' | 'alipore' | null) => {
        setOrders(prev => {
            const next = prev.map(o => o.id === orderId ? { ...o, assignedStore: store ?? undefined } : o);
            setStaffCache('staff_orders', next);
            setStaffCache<StaffDashboardCache>('staff_dashboard', {
                orders: next,
                productCount,
                inStockCount,
            });
            return next;
        });
        enqueueStaffMutation('staff_orders', async () => {
            await fetch('/api/orders', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, assignedStore: store }),
            }).catch(() => {});
        });
    };

    const getStatusBadge = (status: SavedOrder['status']) => {
        switch (status) {
            case 'paid':
                return <Badge variant="default" className="bg-emerald-600 text-white"><CheckCircle2 size={10} /> Paid</Badge>;
            case 'confirmed':
                return <Badge variant="default"><Clock size={10} /> Confirmed</Badge>;
            case 'processing':
                return <Badge variant="info"><Truck size={10} /> In Transit</Badge>;
            case 'delivered':
                return <Badge variant="success"><CheckCircle2 size={10} /> Delivered</Badge>;
            case 'cancelled':
                return <Badge variant="destructive">Cancelled</Badge>;
            case 'payment_pending':
                return <Badge variant="warning" className="bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse"><Clock size={10} /> Awaiting Payment</Badge>;
            case 'payment_failed':
                return <Badge variant="destructive" className="bg-rose-500/20 text-rose-300 border-rose-500/40"><AlertTriangle size={10} /> Payment Failed</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getStoreBadge = (assignedStore?: string | null) => {
        if (!assignedStore) {
            return (
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    Unassigned
                </span>
            );
        }
        if (assignedStore === 'tollygunge') {
            return (
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Tollygunge
                </span>
            );
        }
        return (
            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30">
                Alipore
            </span>
        );
    };

    return (
        <div className="space-y-7">
            {/* Page Header */}
            <PageHeader
                title={isDirector ? "Staff Dashboard" : `${storeDisplayName} Dashboard`}
                description={
                    isDirector
                        ? "Multi-outlet overview, revenue split and manifest downloads"
                        : "Order prep, delivery dispatch and reception desk"
                }
                tag={isDirector ? "Director View" : storeDisplayName}
            >
                <button
                    onClick={() => loadData(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-black/[0.12] transition-colors cursor-pointer shadow-2xs"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh Data</span>
                </button>

                <button
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bfa81f] text-white hover:bg-[#a89216] text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                    <Plus size={14} className="stroke-[2.5]" />
                    <span>Add Reception Customer</span>
                </button>
            </PageHeader>

            {/* Unassigned Orders Alert Banner (for Director) */}
            {isDirector && unassignedOrders.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#fefce8] border border-[#bfa81f]/40 flex items-center justify-between gap-4 flex-wrap animate-in fade-in shadow-2xs">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#bfa81f]/15 text-[#8a7510] border border-[#bfa81f]/30 flex items-center justify-center flex-shrink-0">
                            <AlertTriangle size={18} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-[#8a7510]">
                                {unassignedOrders.length} Order{unassignedOrders.length === 1 ? '' : 's'} Awaiting Store Assignment
                            </p>
                            <p className="text-[11px] text-zinc-600">
                                Assign orders to Tollygunge or Alipore store so branch staff receive the live alert and start preparation.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/staff/orders"
                        className="px-4 py-2 rounded-xl bg-[#bfa81f] text-white hover:bg-[#a89216] font-bold text-xs transition-colors shadow-xs"
                    >
                        Assign Orders Now &rarr;
                    </Link>
                </div>
            )}

            {/* ── Key Stat Cards ─────────────────────────────────── */}
            {isDirector ? (
                /* Director View: Combined 2-Store Financials & Split */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        label="Combined Total Revenue"
                        value={`₹${combinedRevenue.toLocaleString('en-IN')}`}
                        hint={`Both stores combined (${allValidOrders.length} orders)`}
                        icon={DollarSign}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Tollygunge Store Revenue"
                        value={`₹${tollygungeRevenue.toLocaleString('en-IN')}`}
                        hint={`${tollygungeOrders.length} assigned orders`}
                        icon={Store}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Alipore Store Revenue"
                        value={`₹${aliporeRevenue.toLocaleString('en-IN')}`}
                        hint={`${aliporeOrders.length} assigned orders`}
                        icon={Store}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Unassigned Bookings"
                        value={unassignedOrders.length}
                        hint={unassignedOrders.length > 0 ? "Requires allocation" : "All orders assigned ✓"}
                        icon={Clock}
                        loading={loading}
                        href="/staff/orders"
                    />
                </div>
            ) : (
                /* Store Staff View: Store-Specific Stats */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        label={`${storeDisplayName} Sales`}
                        value={`₹${storeSpecificRevenue.toLocaleString('en-IN')}`}
                        hint={`${visibleOrders.length} total orders assigned`}
                        icon={DollarSign}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Orders to Prepare"
                        value={storeActiveOrders.length}
                        hint="Awaiting floral packing & dispatch"
                        icon={ShoppingBag}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Delivered Successfully"
                        value={storeDeliveredOrders.length}
                        hint="Completed store deliveries"
                        icon={CheckCircle2}
                        loading={loading}
                        href="/staff/orders"
                    />

                    <StatCard
                        label="Reception Desk"
                        value="Ready"
                        hint="Check-in guests & issue 15% discount"
                        icon={Users}
                        loading={loading}
                        href="/staff/customers"
                    />
                </div>
            )}

            {/* ── Quick Print & Manifest Download Hub (Two Label & Two Manifest Options) ── */}
            <Card className="bg-white border-black/[0.08]">
                <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <CardTitle className="text-base flex items-center gap-2 text-[#1c1917]">
                                <Printer size={16} className="text-[#bfa81f]" />
                                <span>Print & Labels</span>
                            </CardTitle>
                            <CardDescription>
                                Batch manifest · Product docket · Courier label · Delivery slip
                            </CardDescription>
                        </div>

                        {/* Store filter for Director */}
                        {isDirector && (
                            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#faf7f2] border border-black/[0.08] text-xs">
                                <span className="text-[10px] text-zinc-500 font-bold px-2 uppercase">Outlet:</span>
                                <button
                                    onClick={() => setManifestStoreFilter('all')}
                                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                                        manifestStoreFilter === 'all' ? 'bg-[#bfa81f] text-white shadow-xs' : 'text-zinc-600 hover:text-[#1c1917]'
                                    }`}
                                >
                                    All Outlets
                                </button>
                                <button
                                    onClick={() => setManifestStoreFilter('tollygunge')}
                                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                                        manifestStoreFilter === 'tollygunge' ? 'bg-emerald-600 text-white shadow-xs' : 'text-zinc-600 hover:text-[#1c1917]'
                                    }`}
                                >
                                    Tollygunge
                                </button>
                                <button
                                    onClick={() => setManifestStoreFilter('alipore')}
                                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                                        manifestStoreFilter === 'alipore' ? 'bg-sky-600 text-white shadow-xs' : 'text-zinc-600 hover:text-[#1c1917]'
                                    }`}
                                >
                                    Alipore
                                </button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {/* Manifest Option 1: Daily Batch Manifest */}
                        <button
                            onClick={() => {
                                const targetOrders = manifestStoreFilter === 'all'
                                    ? visibleOrders
                                    : visibleOrders.filter(o => o.assignedStore === manifestStoreFilter);
                                const targetName = manifestStoreFilter === 'all'
                                    ? 'All Outlets Combined'
                                    : STORE_LABELS[manifestStoreFilter];
                                generateBatchManifest(targetOrders, targetName);
                            }}
                            className="p-3.5 rounded-2xl bg-[#faf7f2] hover:bg-[#fefce8] border border-black/[0.08] hover:border-[#bfa81f]/50 transition-all text-left flex items-center gap-3 group cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <FileText size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1c1917] truncate">Batch Manifest</p>
                                <p className="text-[10px] text-zinc-500 truncate">A4 rider handover sheet with QR</p>
                            </div>
                        </button>

                        {/* Manifest Option 2: Individual Product Manifest */}
                        <button
                            onClick={() => {
                                const latestOrder = visibleOrders[0];
                                if (latestOrder) {
                                    generateProductManifest(latestOrder, storeDisplayName);
                                }
                            }}
                            className="p-3.5 rounded-2xl bg-[#faf7f2] hover:bg-[#fefce8] border border-black/[0.08] hover:border-[#bfa81f]/50 transition-all text-left flex items-center gap-3 group cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <CheckSquare size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1c1917] truncate">Product Manifest</p>
                                <p className="text-[10px] text-zinc-500 truncate">Per-bouquet preparation docket</p>
                            </div>
                        </button>

                        {/* Label Option 1: Courier Shipping Label */}
                        <button
                            onClick={() => {
                                const latestOrder = visibleOrders[0];
                                if (latestOrder) {
                                    generateCourierShippingLabel(latestOrder, storeDisplayName);
                                }
                            }}
                            className="p-3.5 rounded-2xl bg-[#faf7f2] hover:bg-[#fefce8] border border-black/[0.08] hover:border-[#bfa81f]/50 transition-all text-left flex items-center gap-3 group cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-xl bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/35 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <Tag size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1c1917] truncate">Shipping Label</p>
                                <p className="text-[10px] text-zinc-500 truncate">A4 / 4×6″ with QR &amp; botanical art</p>
                            </div>
                        </button>

                        {/* Label Option 2: Luxury Delivery Slip */}
                        <button
                            onClick={() => {
                                const latestOrder = visibleOrders[0];
                                if (latestOrder) {
                                    generateLuxuryDeliverySlip(latestOrder, storeDisplayName);
                                }
                            }}
                            className="p-3.5 rounded-2xl bg-[#faf7f2] hover:bg-[#fefce8] border border-black/[0.08] hover:border-[#bfa81f]/50 transition-all text-left flex items-center gap-3 group cursor-pointer"
                        >
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#8a7510] border border-amber-200 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                <Sparkles size={18} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1c1917] truncate">Delivery Slip</p>
                                <p className="text-[10px] text-zinc-500 truncate">Gift slip with flower care instructions</p>
                            </div>
                        </button>
                    </div>
                </CardContent>
            </Card>

            {/* ── Main View: Orders Table & Side Widget ──────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Orders Table (2 Cols) */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>
                                {isDirector ? "All Customer Bookings" : `${storeDisplayName} Assigned Bookings`}
                            </CardTitle>
                            <CardDescription>
                                {isDirector ? "All orders with outlet assignment controls" : "Orders assigned to your outlet"}
                            </CardDescription>
                        </div>
                        <CardAction>
                            <Link
                                href="/staff/orders"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#8a7510] hover:text-[#bfa81f] hover:underline"
                            >
                                <span>Manage All ({visibleOrders.length})</span>
                                <ArrowUpRight size={13} />
                            </Link>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="px-0 py-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
                                        <th className="py-3 px-5">Order #</th>
                                        <th className="py-3 px-4">Recipient</th>
                                        {isDirector && <th className="py-3 px-4">Outlet Store</th>}
                                        <th className="py-3 px-4">Status</th>
                                        <th className="py-3 px-4 text-right">Amount</th>
                                        <th className="py-3 px-4 text-center">Print</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {visibleOrders.slice(0, 7).map(o => (
                                        <tr key={o.id} className={`hover:bg-[#faf7f2] transition-colors ${!o.assignedStore ? 'bg-[#fefce8]/70' : ''}`}>
                                            <td className="py-3 px-5 font-mono font-bold text-[#1c1917]">
                                                <Link href="/staff/orders" className="hover:text-[#bfa81f]">
                                                    {o.orderNumber}
                                                </Link>
                                                {!o.assignedStore && (
                                                    <div className="mt-1">
                                                        <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/40">
                                                            <span className="w-1 h-1 rounded-full bg-[#bfa81f] animate-ping inline-block" />
                                                            Unassigned
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <p className="font-semibold text-[#1c1917]">{o.customer.name}</p>
                                                <p className="text-[11px] text-zinc-500 font-mono">{o.customer.phone}</p>
                                            </td>
                                            {isDirector && (
                                                <td className="py-3 px-4">
                                                    <select
                                                        value={o.assignedStore || ''}
                                                        onChange={e => handleQuickAssign(o.id, (e.target.value || null) as any)}
                                                        className={`px-2 py-1 rounded-lg border text-[11px] focus:outline-none cursor-pointer transition-all ${
                                                            !o.assignedStore
                                                                ? 'bg-[#fefce8] border-[#bfa81f] text-[#8a7510] font-bold'
                                                                : 'bg-white border-zinc-200 text-[#1c1917]'
                                                        }`}
                                                    >
                                                        <option value="">Assign Store...</option>
                                                        <option value="tollygunge">Tollygunge</option>
                                                        <option value="alipore">Alipore</option>
                                                    </select>
                                                </td>
                                            )}
                                            <td className="py-3 px-4">
                                                {getStatusBadge(o.status)}
                                            </td>
                                            <td className="py-3 px-4 text-right font-bold text-[#1c1917] tabular-nums">
                                                ₹{o.total.toLocaleString('en-IN')}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button
                                                        onClick={() => generateCourierShippingLabel(o, isDirector ? (o.assignedStore ? STORE_LABELS[o.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                                        title="Print Product Shipping Label (with QR Code)"
                                                        className="p-1.5 rounded-lg bg-[#faf7f2] hover:bg-[#fefce8] text-zinc-700 border border-black/[0.08] cursor-pointer transition-colors"
                                                    >
                                                        <Tag size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => generateProductManifest(o, isDirector ? (o.assignedStore ? STORE_LABELS[o.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                                        title="Print Product Manifest Docket (Per-Item)"
                                                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer transition-colors"
                                                    >
                                                        <FileText size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            const note = o.specialNote || '';
                                                            const p = parseSpecialNote(note);
                                                            generateGiftCard({
                                                                recipientName: p['recipient_name'] || o.customer.name,
                                                                senderName: p['sender_name'] || '',
                                                                message: p['message'] || note,
                                                                occasion: p['occasion'] || '',
                                                                orderNumber: o.orderNumber,
                                                            });
                                                        }}
                                                        title="Print Luxury Gift Message Card (5×7″)"
                                                        className="p-1.5 rounded-lg bg-[#fefce8] hover:bg-[#fef9c3] text-[#8a7510] border border-[#bfa81f]/30 cursor-pointer transition-colors"
                                                    >
                                                        <Gift size={12} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {visibleOrders.length === 0 && (
                                        <tr>
                                            <td colSpan={isDirector ? 6 : 5} className="py-8 text-center text-zinc-500">
                                                No orders recorded for this view.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Side Widget (1 Col) */}
                <div className="space-y-4">
                    {/* Reception Check-In */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Reception Desk</CardTitle>
                            <CardDescription>Register walk-in guests &amp; issue a 15% discount voucher</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-xs text-zinc-600 leading-relaxed">
                                Register walk-in guests to automatically send a <strong>15% VIP discount voucher</strong>.
                            </p>
                            <button
                                onClick={() => setModalOpen(true)}
                                className="w-full py-2.5 px-4 rounded-xl bg-[#bfa81f] text-white hover:bg-[#a89216] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                            >
                                <Plus size={14} />
                                <span>Check-In Guest Customer</span>
                            </button>
                        </CardContent>
                    </Card>

                    {/* Permissions Overview */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Account &amp; Access</CardTitle>
                            <CardDescription>
                                Logged in as <strong className="text-[#1c1917]">{staff?.name}</strong>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-xs">
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Store Scope:</span>
                                <span className="text-emerald-700 font-semibold">{storeDisplayName}</span>
                            </div>
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Order Assignment:</span>
                                <span className={isDirector ? "text-emerald-700 font-semibold" : "text-zinc-500 font-semibold"}>
                                    {isDirector ? "Director Access ✓" : "Restricted"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Manifest &amp; Label Print:</span>
                                <span className="text-emerald-700 font-semibold">Enabled ✓</span>
                            </div>
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Live Order Sound Alert:</span>
                                <span className="text-emerald-700 font-semibold">Active ✓</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Check-In Modal */}
            <AddCustomerModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onCustomerAdded={() => loadData()}
            />
        </div>
    );
}
