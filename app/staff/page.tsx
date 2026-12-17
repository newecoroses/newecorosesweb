'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import { RefreshCw, Plus, Tag, FileText, Gift, Search, X, Eye, ChevronDown, Check } from 'lucide-react';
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
import { useProductImages, ProductThumb, LiveLink } from '@/lib/order-images';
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

type IconProps = { size?: number; className?: string };

const svgBase = (size: number, className?: string) => ({
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
});

/** Stacked sheets with ruled lines */
function BatchManifestIcon({ size = 16, className }: IconProps) {
    return (
        <svg {...svgBase(size, className)}>
            <path d="M8 3.5h8.2L20 7.3V17a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 7 17V5A1.5 1.5 0 0 1 8 3.5Z" fill="currentColor" fillOpacity="0.1" />
            <path d="M16 3.5V7.5h4" />
            <path d="M10 11h6M10 14h6M10 8.5h2.5" />
            <path d="M4.5 7v12A1.5 1.5 0 0 0 6 20.5h9" opacity="0.55" />
        </svg>
    );
}

/** Clipboard with a bloom and checklist */
function ProductManifestIcon({ size = 16, className }: IconProps) {
    return (
        <svg {...svgBase(size, className)}>
            <rect x="5" y="4.5" width="14" height="16" rx="2.5" fill="currentColor" fillOpacity="0.1" />
            <path d="M9.5 4.5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v.5" />
            <rect x="9" y="3.5" width="6" height="2.6" rx="1.1" fill="currentColor" fillOpacity="0.25" />
            <path d="m8.4 11.2 1.2 1.2 2-2.3" />
            <path d="M13.5 11.3h2.6" />
            <path d="m8.4 16 1.2 1.2 2-2.3" />
            <path d="M13.5 16.1h2.6" />
        </svg>
    );
}

/** Tag with barcode strip */
function ShippingLabelIcon({ size = 16, className }: IconProps) {
    return (
        <svg {...svgBase(size, className)}>
            <path d="M3.8 5.6A1.8 1.8 0 0 1 5.6 3.8h5.1c.5 0 .9.2 1.3.5l8 8a1.8 1.8 0 0 1 0 2.5l-5.1 5.1a1.8 1.8 0 0 1-2.5 0l-8-8a1.8 1.8 0 0 1-.5-1.3Z" fill="currentColor" fillOpacity="0.1" />
            <circle cx="8" cy="8" r="1.4" fill="currentColor" fillOpacity="0.35" />
            <path d="M10.8 14.4l3.6-3.6M11.8 16.4l4.6-4.6M9.8 12.4l2.6-2.6" opacity="0.7" />
        </svg>
    );
}

/** Gift slip: ribbon-wrapped card with a spark */
function DeliverySlipIcon({ size = 16, className }: IconProps) {
    return (
        <svg {...svgBase(size, className)}>
            <rect x="4" y="9.5" width="16" height="10.5" rx="2.2" fill="currentColor" fillOpacity="0.1" />
            <path d="M3.2 9.5h17.6" />
            <path d="M12 9.5V20" />
            <path d="M12 9.5c-1.2-3.4-5-3.9-5-1.7 0 1.4 2.3 1.7 5 1.7Zm0 0c1.2-3.4 5-3.9 5-1.7 0 1.4-2.3 1.7-5 1.7Z" fill="currentColor" fillOpacity="0.2" />
            <path d="M19.5 3.2v2.6M18.2 4.5h2.6" opacity="0.8" />
        </svg>
    );
}

const OUTLET_OPTIONS = [
    { value: '', label: 'Unassigned', dot: 'bg-zinc-300' },
    { value: 'tollygunge', label: 'Tollygunge', dot: 'bg-emerald-500' },
    { value: 'alipore', label: 'Alipore', dot: 'bg-sky-500' },
];

function OutletSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
    const btnRef = useRef<HTMLButtonElement>(null);
    const current = OUTLET_OPTIONS.find(o => o.value === value) || OUTLET_OPTIONS[0];

    useEffect(() => {
        if (!open) return;
        const close = () => setOpen(false);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [open]);

    const toggle = () => {
        if (!open && btnRef.current) {
            const r = btnRef.current.getBoundingClientRect();
            const menuH = 3 * 44 + 12;
            const top = r.bottom + 8 + menuH > window.innerHeight ? r.top - menuH - 8 : r.bottom + 8;
            setPos({ top, left: r.left });
        }
        setOpen(o => !o);
    };

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                onClick={toggle}
                className={`h-9 pl-3 pr-2.5 rounded-full border text-[13px] bg-white text-[#1c1917] inline-flex items-center gap-2 transition-all cursor-pointer ${
                    open ? 'border-zinc-400 ring-4 ring-black/5' : 'border-zinc-200 hover:border-zinc-400'
                }`}
            >
                <span className={`w-2 h-2 rounded-full ${value ? current.dot : 'bg-zinc-300'}`} />
                <span>{value ? current.label : 'Assign'}</span>
                <ChevronDown size={14} className={`text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && pos && (
                <>
                    <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />
                    <div
                        className="fixed z-[91] w-52 p-1.5 rounded-2xl bg-white border border-black/[0.06] shadow-[0_24px_50px_-12px_rgba(28,25,23,0.28)]"
                        style={{ top: pos.top, left: pos.left }}
                    >
                        {OUTLET_OPTIONS.map(opt => (
                            <button
                                key={opt.value || 'none'}
                                type="button"
                                onClick={() => { onChange(opt.value); setOpen(false); }}
                                className={`w-full h-11 px-3 rounded-xl flex items-center gap-3 text-sm text-left transition-colors cursor-pointer ${
                                    opt.value === value ? 'bg-[#faf7f2]' : 'hover:bg-[#faf7f2]'
                                }`}
                            >
                                <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                                <span className="flex-1 text-[#1c1917]">{opt.label}</span>
                                {opt.value === value && <Check size={15} className="text-zinc-500" />}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </>
    );
}

export default function StaffDashboardPage() {
    const { candidates, liveUrl } = useProductImages();
    const cachedDash = getStaffCache<StaffDashboardCache>('staff_dashboard');
    const cachedStaff = getStaffCache<StaffInfo>('staff_auth');

    const [orders, setOrders] = useState<SavedOrder[]>(() => cachedDash?.orders || []);
    const [staff, setStaff] = useState<StaffInfo | null>(() => cachedStaff);
    const [productCount, setProductCount] = useState<number>(() => cachedDash?.productCount || 0);
    const [inStockCount, setInStockCount] = useState<number>(() => cachedDash?.inStockCount || 0);
    const [loading, setLoading] = useState(() => !cachedDash);
    const [modalOpen, setModalOpen] = useState(false);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [pickerType, setPickerType] = useState<'manifest' | 'label' | 'slip'>('manifest');
    const [detailOrder, setDetailOrder] = useState<SavedOrder | null>(null);
    const [pickerQuery, setPickerQuery] = useState('');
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

    const STATUS_STYLE: Record<string, string> = {
        paid: 'bg-emerald-50 text-emerald-700',
        confirmed: 'bg-sky-50 text-sky-700',
        processing: 'bg-sky-50 text-sky-700',
        delivered: 'bg-emerald-50 text-emerald-700',
        cancelled: 'bg-rose-50 text-rose-700',
        payment_pending: 'bg-amber-50 text-amber-700',
        payment_failed: 'bg-rose-50 text-rose-700',
    };
    const STATUS_LABEL: Record<string, string> = {
        paid: 'Paid', confirmed: 'Confirmed', processing: 'In Transit', delivered: 'Delivered',
        cancelled: 'Cancelled', payment_pending: 'Pending', payment_failed: 'Failed',
    };
    const getStatusBadge = (status: SavedOrder['status']) => (
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full ${STATUS_STYLE[status] || 'bg-zinc-100 text-zinc-600'}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
            {STATUS_LABEL[status] || status}
        </span>
    );

    const shownOrders = useMemo(
        () => (manifestStoreFilter === 'all' ? visibleOrders : visibleOrders.filter(o => o.assignedStore === manifestStoreFilter)),
        [visibleOrders, manifestStoreFilter]
    );

    const stats: { label: string; value: string; href: string; alert?: boolean; tone?: string }[] = isDirector
        ? [
            { label: 'Revenue', value: `₹${combinedRevenue.toLocaleString('en-IN')}`, href: '/staff/orders', tone: 'gold' },
            { label: 'Tollygunge', value: `₹${tollygungeRevenue.toLocaleString('en-IN')}`, href: '/staff/orders', tone: 'emerald' },
            { label: 'Alipore', value: `₹${aliporeRevenue.toLocaleString('en-IN')}`, href: '/staff/orders', tone: 'sky' },
            { label: 'Unassigned', value: String(unassignedOrders.length), href: '/staff/orders', alert: unassignedOrders.length > 0, tone: 'rose' },
        ]
        : [
            { label: 'Sales', value: `₹${storeSpecificRevenue.toLocaleString('en-IN')}`, href: '/staff/orders', tone: 'gold' },
            { label: 'To Prepare', value: String(storeActiveOrders.length), href: '/staff/orders', tone: 'sky' },
            { label: 'Delivered', value: String(storeDeliveredOrders.length), href: '/staff/orders', tone: 'emerald' },
        ];

    const TONES: Record<string, string> = {
        gold: 'bg-gradient-to-br from-violet-500 to-purple-900 shadow-[0_14px_30px_-14px_rgba(88,28,135,0.7)]',
        emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-800 shadow-[0_14px_30px_-14px_rgba(6,95,70,0.7)]',
        sky: 'bg-gradient-to-br from-sky-500 to-sky-800 shadow-[0_14px_30px_-14px_rgba(3,105,161,0.7)]',
        rose: 'bg-gradient-to-br from-rose-500 to-rose-800 shadow-[0_14px_30px_-14px_rgba(159,18,57,0.7)]',
    };

    const openPicker = (type: 'manifest' | 'label' | 'slip') => {
        setPickerType(type);
        setPickerQuery('');
        setPickerOpen(true);
    };

    const PICKER_TITLES = { manifest: 'Product Manifest', label: 'Shipping Label', slip: 'Delivery Slip' } as const;

    const runPicker = (o: SavedOrder) => {
        const name = isDirector ? (o.assignedStore ? STORE_LABELS[o.assignedStore] : 'New Eco Roses') : storeDisplayName;
        if (pickerType === 'manifest') generateProductManifest(o, name);
        else if (pickerType === 'label') generateCourierShippingLabel(o, name);
        else generateLuxuryDeliverySlip(o, name);
        setPickerOpen(false);
    };

    const tools = [
        {
            label: 'Batch Manifest',
            icon: BatchManifestIcon,
            onClick: () => {
                const target = shownOrders;
                generateBatchManifest(target, manifestStoreFilter === 'all' ? 'All Outlets Combined' : STORE_LABELS[manifestStoreFilter]);
            },
        },
        { label: 'Product Manifest', icon: ProductManifestIcon, onClick: () => openPicker('manifest') },
        { label: 'Shipping Label', icon: ShippingLabelIcon, onClick: () => openPicker('label') },
        { label: 'Delivery Slip', icon: DeliverySlipIcon, onClick: () => openPicker('slip') },
    ];

    const pickerOrders = shownOrders.filter(o => {
        const q = pickerQuery.trim().toLowerCase();
        if (!q) return true;
        return `${o.orderNumber} ${o.customer.name} ${o.customer.phone}`.toLowerCase().includes(q);
    });

    const outletLabel = (s?: string | null) => (s === 'tollygunge' ? 'Tollygunge' : s === 'alipore' ? 'Alipore' : '');

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <h1 className="text-2xl font-semibold tracking-tight text-[#1c1917]">
                    {isDirector ? 'Dashboard' : storeDisplayName}
                </h1>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => loadData(false)}
                        disabled={loading}
                        aria-label="Refresh"
                        className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-[#1c1917] text-zinc-600 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => setModalOpen(true)}
                        className="h-10 px-5 rounded-full bg-[#1c1917] hover:bg-black text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                        style={{ color: '#ffffff' }}
                    >
                        <Plus size={15} />
                        <span>Customer</span>
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className={`grid grid-cols-2 gap-4 ${stats.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
                {stats.map(st => (
                    <Link
                        key={st.label}
                        href={st.href}
                        className={`group rounded-3xl p-6 transition-transform hover:-translate-y-0.5 ${TONES[st.tone || 'gold']}`}
                    >
                        <p className="text-xs font-medium tracking-wide" style={{ color: 'rgba(255,255,255,0.8)' }}>{st.label}</p>
                        <p
                            className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums ${loading ? 'opacity-50' : ''}`}
                            style={{ color: '#ffffff' }}
                        >
                            {st.value}
                        </p>
                    </Link>
                ))}
            </div>

            {/* Print tools */}
            <div className="flex items-center gap-3 flex-wrap">
                {tools.map(t => {
                    const Icon = t.icon;
                    return (
                        <button
                            key={t.label}
                            onClick={t.onClick}
                            className="h-10 px-4 rounded-full bg-white border border-black/[0.08] hover:border-[#1c1917] hover:bg-[#faf7f2] text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                            <Icon size={18} className="text-zinc-500" />
                            <span>{t.label}</span>
                        </button>
                    );
                })}
                {isDirector && (
                    <div className="ml-auto flex items-center p-1 rounded-full bg-white border border-black/[0.08]">
                        {(['all', 'tollygunge', 'alipore'] as const).map(k => (
                            <button
                                key={k}
                                onClick={() => setManifestStoreFilter(k)}
                                className={`px-3.5 h-8 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                    manifestStoreFilter === k ? 'bg-[#1c1917]' : 'text-zinc-500 hover:text-[#1c1917]'
                                }`}
                                style={manifestStoreFilter === k ? { color: '#ffffff' } : undefined}
                            >
                                {k === 'all' ? 'All' : outletLabel(k)}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Orders */}
            <div className="bg-white rounded-3xl border border-black/[0.06] overflow-hidden">
                <div className="flex items-center justify-between px-6 py-5">
                    <h2 className="text-base font-semibold text-[#1c1917]">Orders</h2>
                    <Link href="/staff/orders" className="text-sm text-zinc-500 hover:text-[#1c1917] font-medium">
                        View all
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="text-[11px] uppercase tracking-wider text-zinc-400 border-y border-zinc-100">
                                <th className="py-3 px-6 font-medium">Order</th>
                                <th className="py-3 px-4 font-medium">Customer</th>
                                {isDirector && <th className="py-3 px-4 font-medium">Outlet</th>}
                                <th className="py-3 px-4 font-medium">Status</th>
                                <th className="py-3 px-4 font-medium text-right">Amount</th>
                                <th className="py-3 px-6 font-medium text-right" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {shownOrders.slice(0, 7).map(o => (
                                <tr key={o.id} className="hover:bg-[#faf7f2]/70 transition-colors">
                                    <td className="py-4 px-6">
                                        <Link href="/staff/orders" className="font-mono text-[13px] font-medium text-[#1c1917] hover:text-[#1c1917]">
                                            {o.orderNumber}
                                        </Link>
                                    </td>
                                    <td className="py-4 px-4 text-[#1c1917]">{o.customer.name}</td>
                                    {isDirector && (
                                        <td className="py-4 px-4">
                                            <OutletSelect
                                                value={o.assignedStore || ''}
                                                onChange={v => handleQuickAssign(o.id, (v || null) as any)}
                                            />
                                        </td>
                                    )}
                                    <td className="py-4 px-4">{getStatusBadge(o.status)}</td>
                                    <td className="py-4 px-4 text-right font-medium text-[#1c1917] tabular-nums">
                                        ₹{o.total.toLocaleString('en-IN')}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => setDetailOrder(o)}
                                                title="View details"
                                                className="w-8 h-8 rounded-full hover:bg-[#faf7f2] text-zinc-500 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <Eye size={14} />
                                            </button>
                                            <button
                                                onClick={() => generateCourierShippingLabel(o, isDirector ? (o.assignedStore ? STORE_LABELS[o.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                                title="Shipping label"
                                                className="w-8 h-8 rounded-full hover:bg-[#faf7f2] text-zinc-500 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <Tag size={14} />
                                            </button>
                                            <button
                                                onClick={() => generateProductManifest(o, isDirector ? (o.assignedStore ? STORE_LABELS[o.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                                title="Product manifest"
                                                className="w-8 h-8 rounded-full hover:bg-[#faf7f2] text-zinc-500 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <FileText size={14} />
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
                                                title="Gift card"
                                                className="w-8 h-8 rounded-full hover:bg-[#faf7f2] text-zinc-500 hover:text-[#1c1917] flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <Gift size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {shownOrders.length === 0 && (
                                <tr>
                                    <td colSpan={isDirector ? 6 : 5} className="py-12 text-center text-zinc-400 text-sm">
                                        No orders
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {pickerOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                    onClick={() => setPickerOpen(false)}
                >
                    <div
                        className="w-full max-w-lg max-h-[80vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 pt-5 pb-3">
                            <h3 className="text-base font-semibold text-[#1c1917]">{PICKER_TITLES[pickerType]}</h3>
                            <button
                                onClick={() => setPickerOpen(false)}
                                aria-label="Close"
                                className="w-8 h-8 rounded-full hover:bg-zinc-100 text-zinc-500 flex items-center justify-center cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="px-6 pb-3">
                            <div className="relative">
                                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                <input
                                    autoFocus
                                    value={pickerQuery}
                                    onChange={e => setPickerQuery(e.target.value)}
                                    placeholder="Search"
                                    className="w-full h-11 pl-10 pr-4 rounded-full bg-[#faf7f2] border border-zinc-200 focus:border-[#1c1917] focus:ring-4 focus:ring-black/[0.04] text-sm focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="overflow-y-auto px-3 pb-4 divide-y divide-zinc-100">
                            {pickerOrders.map(o => (
                                <button
                                    key={o.id}
                                    onClick={() => runPicker(o)}
                                    className="w-full flex items-center gap-4 px-3 py-3.5 rounded-2xl hover:bg-[#faf7f2] text-left transition-colors cursor-pointer"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="font-mono text-[13px] font-medium text-[#1c1917]">{o.orderNumber}</p>
                                        <p className="text-sm text-zinc-500 truncate">{o.customer.name}</p>
                                    </div>
                                    {getStatusBadge(o.status)}
                                    <p className="w-16 text-right text-sm font-medium text-[#1c1917] tabular-nums">₹{o.total.toLocaleString('en-IN')}</p>
                                </button>
                            ))}
                            {pickerOrders.length === 0 && (
                                <p className="py-10 text-center text-sm text-zinc-400">No orders</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {detailOrder && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                    onClick={() => setDetailOrder(null)}
                >
                    <div
                        className="w-full max-w-xl max-h-[88vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100">
                            <div className="flex items-center gap-3">
                                <h3 className="font-mono text-base font-semibold text-[#1c1917]">{detailOrder.orderNumber}</h3>
                                {getStatusBadge(detailOrder.status)}
                            </div>
                            <button
                                onClick={() => setDetailOrder(null)}
                                aria-label="Close"
                                className="w-8 h-8 rounded-full hover:bg-zinc-100 text-zinc-500 flex items-center justify-center cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="overflow-y-auto px-6 py-5 space-y-6">
                            {/* Products */}
                            <div className="space-y-3">
                                {detailOrder.items.map((it, i) => (
                                    <div key={`${it.id}-${i}`} className="flex items-center gap-4">
                                        <ProductThumb item={it} candidates={candidates(it)} size={64} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-[#1c1917] truncate">{it.name}</p>
                                            <p className="text-xs text-zinc-500 tabular-nums">₹{it.price.toLocaleString('en-IN')} × {it.quantity}</p>
                                        </div>
                                        <LiveLink url={liveUrl(it)} className="text-zinc-500 hover:text-[#1c1917] hover:bg-zinc-100" />
                                        <p className="text-sm font-medium text-[#1c1917] tabular-nums">₹{(it.price * it.quantity).toLocaleString('en-IN')}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Customer & delivery */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="rounded-2xl bg-[#faf7f2] p-4 space-y-1">
                                    <p className="font-medium text-[#1c1917]">{detailOrder.customer.name}</p>
                                    <p className="text-zinc-500 font-mono text-xs">{detailOrder.customer.phone}</p>
                                    {detailOrder.customer.email && <p className="text-zinc-500 text-xs break-all">{detailOrder.customer.email}</p>}
                                </div>
                                <div className="rounded-2xl bg-[#faf7f2] p-4 text-zinc-600 text-xs leading-relaxed">
                                    {[detailOrder.shippingAddress?.line1, detailOrder.shippingAddress?.line2, detailOrder.shippingAddress?.city, detailOrder.shippingAddress?.postalCode]
                                        .filter(Boolean)
                                        .join(', ')}
                                </div>
                            </div>

                            {detailOrder.specialNote && (
                                <p className="rounded-2xl bg-[#faf7f2] border border-black/[0.06] p-4 text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
                                    {detailOrder.specialNote}
                                </p>
                            )}

                            {/* Totals */}
                            <div className="space-y-1.5 text-sm">
                                <div className="flex justify-between text-zinc-500 tabular-nums"><span>Subtotal</span><span>₹{detailOrder.subtotal.toLocaleString('en-IN')}</span></div>
                                {detailOrder.discountAmount > 0 && (
                                    <div className="flex justify-between text-zinc-500 tabular-nums"><span>Discount</span><span>−₹{detailOrder.discountAmount.toLocaleString('en-IN')}</span></div>
                                )}
                                <div className="flex justify-between text-zinc-500 tabular-nums"><span>Delivery</span><span>₹{detailOrder.shippingCost.toLocaleString('en-IN')}</span></div>
                                <div className="flex justify-between pt-2 border-t border-zinc-100 text-base font-semibold text-[#1c1917] tabular-nums"><span>Total</span><span>₹{detailOrder.total.toLocaleString('en-IN')}</span></div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 px-6 py-4 border-t border-zinc-100">
                            <button
                                onClick={() => generateProductManifest(detailOrder, isDirector ? (detailOrder.assignedStore ? STORE_LABELS[detailOrder.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                className="h-10 px-4 rounded-full bg-white border border-black/[0.1] hover:border-[#1c1917] hover:bg-[#faf7f2] text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-colors cursor-pointer"
                            >
                                <FileText size={14} className="text-zinc-500" />
                                <span>Manifest</span>
                            </button>
                            <button
                                onClick={() => generateCourierShippingLabel(detailOrder, isDirector ? (detailOrder.assignedStore ? STORE_LABELS[detailOrder.assignedStore] : 'New Eco Roses') : storeDisplayName)}
                                className="h-10 px-4 rounded-full bg-white border border-black/[0.1] hover:border-[#1c1917] hover:bg-[#faf7f2] text-[13px] text-[#1c1917] inline-flex items-center gap-2 transition-colors cursor-pointer"
                            >
                                <Tag size={14} className="text-zinc-500" />
                                <span>Label</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AddCustomerModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onCustomerAdded={() => loadData()}
            />
        </div>
    );
}
