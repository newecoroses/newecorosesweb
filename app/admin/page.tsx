'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
    RefreshCw,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    TrendingUp,
    ShoppingBag,
    Package,
    Eye,
    MessageSquare,
    AlertTriangle,
    Truck,
    CheckCircle2,
    Clock,
    Store,
    BarChart3,
    Settings,
    Tag,
    ChevronRight,
} from 'lucide-react';
import type { SavedOrder } from '@/lib/order-cache';

/* ── helpers ───────────────────────────────────────────────── */
const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const dayKey = (d: Date | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const NOT_REVENUE = new Set(['cancelled', 'payment_pending', 'payment_failed']);
const isSale = (o: SavedOrder) => !NOT_REVENUE.has(o.status);
const pct = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : cur > 0 ? 100 : 0);

const STATUS_STYLE: Record<string, { label: string; cls: string; icon: React.ReactNode }> = {
    confirmed: { label: 'Confirmed', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-300', icon: <Clock size={11} /> },
    paid: { label: 'Paid', cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300', icon: <CheckCircle2 size={11} /> },
    processing: { label: 'Out for delivery', cls: 'bg-violet-500/10 text-violet-600 dark:text-violet-300', icon: <Truck size={11} /> },
    delivered: { label: 'Delivered', cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300', icon: <CheckCircle2 size={11} /> },
    cancelled: { label: 'Cancelled', cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-300', icon: null },
    payment_pending: { label: 'Awaiting payment', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-300', icon: <Clock size={11} /> },
    payment_failed: { label: 'Payment failed', cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-300', icon: null },
};

type Overview = { visitors: { today: number; week: number; month: number }; enquiries: { today: number; week: number; month: number } };
type LowProduct = { id: string; name: string; slug?: string; stock: number };

const CARD = 'rounded-3xl bg-white dark:bg-[#0d0f17] border border-black/[0.06] dark:border-white/[0.07]';

export default function AdminDashboard() {
    const [orders, setOrders] = useState<SavedOrder[]>([]);
    const [overview, setOverview] = useState<Overview | null>(null);
    const [catalog, setCatalog] = useState({ products: 0, visible: 0, hidden: 0 });
    const [low, setLow] = useState<LowProduct[]>([]);
    const [range, setRange] = useState<7 | 30>(7);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [ordersRes, overviewRes, total, visible, hidden, lowRes] = await Promise.all([
                fetch('/api/orders', { cache: 'no-store' }).then(r => r.json()).catch(() => null),
                fetch('/api/admin/analytics/overview', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
                supabase.from('products').select('*', { count: 'exact', head: true }),
                supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_visible', true),
                supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_visible', false),
                supabase.from('products').select('id,name,slug,stock').lt('stock', 5).order('stock', { ascending: true }).limit(6),
            ]);
            if (ordersRes?.success && Array.isArray(ordersRes.orders)) setOrders(ordersRes.orders);
            else if (ordersRes) setError('Could not load orders. Please sign in again.');
            if (overviewRes?.visitors) setOverview(overviewRes);
            setCatalog({ products: total.count ?? 0, visible: visible.count ?? 0, hidden: hidden.count ?? 0 });
            setLow(((lowRes.data as LowProduct[]) || []).filter(p => typeof p.stock === 'number'));
        } catch {
            setError('Something went wrong while loading the dashboard.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    /* ── real numbers from real orders ─────────────────────── */
    const m = useMemo(() => {
        const sales = orders.filter(isSale);
        const todayK = dayKey(new Date());
        const yest = new Date(Date.now() - 86400000);
        const sum = (list: SavedOrder[]) => list.reduce((a, o) => a + (o.total || 0), 0);

        const byDay = new Map<string, { revenue: number; orders: number }>();
        sales.forEach(o => {
            const k = dayKey(o.createdAt);
            const e = byDay.get(k) || { revenue: 0, orders: 0 };
            e.revenue += o.total || 0;
            e.orders += 1;
            byDay.set(k, e);
        });

        const series = (days: number) =>
            Array.from({ length: days }, (_, i) => {
                const d = new Date(Date.now() - (days - 1 - i) * 86400000);
                const k = dayKey(d);
                const e = byDay.get(k) || { revenue: 0, orders: 0 };
                return { key: k, label: d.toLocaleDateString('en-IN', days <= 7 ? { weekday: 'short', timeZone: 'Asia/Kolkata' } : { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }), ...e };
            });

        const cur7 = series(7);
        const prev7 = Array.from({ length: 7 }, (_, i) => byDay.get(dayKey(new Date(Date.now() - (13 - i) * 86400000))) || { revenue: 0, orders: 0 });
        const rev7 = cur7.reduce((a, d) => a + d.revenue, 0);
        const prevRev7 = prev7.reduce((a, d) => a + d.revenue, 0);
        const ord7 = cur7.reduce((a, d) => a + d.orders, 0);
        const prevOrd7 = prev7.reduce((a, d) => a + d.orders, 0);

        const todayOrders = sales.filter(o => dayKey(o.createdAt) === todayK);
        const yestOrders = sales.filter(o => dayKey(o.createdAt) === dayKey(yest));

        const needAction = orders.filter(o => o.status === 'confirmed' || o.status === 'paid');
        const unassigned = needAction.filter(o => !o.assignedStore);
        const awaitingPay = orders.filter(o => o.status === 'payment_pending');

        // top products (units) in the last 30 days
        const since = Date.now() - 30 * 86400000;
        const prod = new Map<string, { name: string; slug: string; image: string; units: number; revenue: number }>();
        sales
            .filter(o => new Date(o.createdAt).getTime() >= since)
            .forEach(o =>
                o.items.forEach(it => {
                    const e = prod.get(it.name) || { name: it.name, slug: it.slug, image: it.image_url, units: 0, revenue: 0 };
                    e.units += it.quantity;
                    e.revenue += it.price * it.quantity;
                    prod.set(it.name, e);
                })
            );
        const top = Array.from(prod.values()).sort((a, b) => b.units - a.units).slice(0, 5);

        // delivery areas (by city)
        const cities = new Map<string, number>();
        sales.forEach(o => {
            const c = (o.shippingAddress?.city || 'Unknown').trim() || 'Unknown';
            cities.set(c, (cities.get(c) || 0) + 1);
        });
        const areas = Array.from(cities.entries()).map(([area, count]) => ({ area, count })).sort((a, b) => b.count - a.count).slice(0, 5);

        const stores = {
            tollygunge: sales.filter(o => o.assignedStore === 'tollygunge').length,
            alipore: sales.filter(o => o.assignedStore === 'alipore').length,
        };

        const allTime = sum(sales);
        return {
            sales,
            allTime,
            aov: sales.length ? allTime / sales.length : 0,
            todayRev: sum(todayOrders),
            todayCount: todayOrders.length,
            yestRev: sum(yestOrders),
            rev7,
            revDelta: pct(rev7, prevRev7),
            ord7,
            ordDelta: pct(ord7, prevOrd7),
            needAction,
            unassigned,
            awaitingPay,
            top,
            areas,
            stores,
            series,
            recent: [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 7),
        };
    }, [orders]);

    const chart = useMemo(() => m.series(range), [m, range]);
    const maxRev = Math.max(1, ...chart.map(d => d.revenue));
    const greeting = (() => {
        const h = Number(new Date().toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }));
        return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    })();

    const alerts = [
        m.needAction.length > 0 && { text: `${m.needAction.length} order${m.needAction.length > 1 ? 's' : ''} need attention`, href: '/admin/orders', tone: 'sky' },
        m.unassigned.length > 0 && { text: `${m.unassigned.length} not assigned to a store`, href: '/admin/orders', tone: 'violet' },
        low.length > 0 && { text: `${low.length} product${low.length > 1 ? 's' : ''} low on stock`, href: '/admin/inventory', tone: 'rose' },
        m.awaitingPay.length > 0 && { text: `${m.awaitingPay.length} awaiting payment`, href: '/admin/orders', tone: 'amber' },
    ].filter(Boolean) as { text: string; href: string; tone: string }[];

    const toneCls: Record<string, string> = {
        sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
        violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-300',
        rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
        amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
    };

    const stat = (
        label: string,
        value: string,
        sub: string,
        grad: string,
        delta?: number,
        href?: string,
        icon?: React.ReactNode
    ) => {
        const body = (
            <div className={`relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br ${grad} h-full`} style={{ color: '#ffffff' }}>
                <div className="flex items-start justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'rgba(255,255,255,0.75)' }}>{label}</p>
                    <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff' }}>{icon}</span>
                </div>
                <p className="mt-4 text-[28px] leading-none font-semibold tabular-nums" style={{ color: '#ffffff' }}>{loading ? '—' : value}</p>
                <div className="mt-3 flex items-center gap-2 text-[11px]" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    {typeof delta === 'number' && !loading && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full font-semibold" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}>
                            {delta >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                            {Math.abs(delta).toFixed(0)}%
                        </span>
                    )}
                    <span className="truncate">{sub}</span>
                </div>
            </div>
        );
        return href ? (
            <Link href={href} className="block transition-transform hover:-translate-y-0.5">{body}</Link>
        ) : (
            body
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">{greeting}</p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white mt-1">Store overview</h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={load}
                        disabled={loading}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer disabled:opacity-60"
                        title="Refresh"
                        aria-label="Refresh"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <Link
                        href="/admin/products"
                        className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-zinc-900 dark:bg-white text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                        <Plus size={14} className="text-white dark:text-zinc-900" />
                        <span className="text-white dark:text-zinc-900">Add product</span>
                    </Link>
                </div>
            </div>

            {error && (
                <div className="rounded-2xl px-4 py-3 text-xs bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">{error}</div>
            )}

            {/* Needs attention */}
            {alerts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {alerts.map(a => (
                        <Link key={a.text} href={a.href} className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold ${toneCls[a.tone]} hover:opacity-80 transition-opacity`}>
                            <AlertTriangle size={13} />
                            {a.text}
                            <ChevronRight size={13} className="opacity-60" />
                        </Link>
                    ))}
                </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stat('Revenue · 7 days', inr(m.rev7), `${inr(m.todayRev)} today`, 'from-violet-500 to-purple-900', m.revDelta, '/admin/orders', <TrendingUp size={16} />)}
                {stat('Orders · 7 days', String(m.ord7), `${m.todayCount} today · avg ${inr(m.aov)}`, 'from-emerald-500 to-emerald-900', m.ordDelta, '/admin/orders', <ShoppingBag size={16} />)}
                {stat('Visitors today', overview ? String(overview.visitors.today) : '—', overview ? `${overview.enquiries.today} enquiries · ${overview.visitors.month} this month` : 'Analytics unavailable', 'from-sky-500 to-sky-900', undefined, '/admin/analytics', <Eye size={16} />)}
                {stat('Products', String(catalog.products), `${catalog.visible} live · ${catalog.hidden} hidden`, 'from-rose-500 to-rose-900', undefined, '/admin/products', <Package size={16} />)}
            </div>

            {/* Chart + top products */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`${CARD} p-6 lg:col-span-2`}>
                    <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
                        <div>
                            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Revenue</h3>
                            <p className="text-xs text-zinc-500 mt-0.5">From real orders · cancelled and unpaid orders left out</p>
                        </div>
                        <div className="inline-flex p-1 rounded-full bg-zinc-100 dark:bg-white/[0.06]">
                            {([7, 30] as const).map(r => (
                                <button
                                    key={r}
                                    onClick={() => setRange(r)}
                                    className={`px-4 h-8 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                        range === r ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                                    }`}
                                >
                                    {r} days
                                </button>
                            ))}
                        </div>
                    </div>

                    {chart.some(d => d.revenue > 0) ? (
                        <div>
                            <div className="flex items-end gap-1.5 h-52">
                                {chart.map(d => (
                                    <div key={d.key} className="group relative flex-1 h-full flex items-end">
                                        <div
                                            className="w-full rounded-t-lg bg-gradient-to-t from-violet-700 to-violet-400 transition-all group-hover:from-violet-600 group-hover:to-violet-300"
                                            style={{ height: `${Math.max(d.revenue > 0 ? 4 : 1, (d.revenue / maxRev) * 100)}%`, opacity: d.revenue > 0 ? 1 : 0.25 }}
                                        />
                                        <span className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 px-2.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-[11px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 text-white dark:text-zinc-900 shadow-lg">
                                            {d.label}: {inr(d.revenue)} · {d.orders} order{d.orders === 1 ? '' : 's'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between mt-3 text-[11px] text-zinc-400">
                                <span>{chart[0].label}</span>
                                <span>{chart[Math.floor(chart.length / 2)].label}</span>
                                <span>{chart[chart.length - 1].label}</span>
                            </div>
                        </div>
                    ) : (
                        <div className="h-52 flex items-center justify-center text-sm text-zinc-400">{loading ? '' : 'No sales in this period yet'}</div>
                    )}
                </div>

                <div className={`${CARD} p-6`}>
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Top products</h3>
                        <span className="text-[11px] text-zinc-400">30 days</span>
                    </div>
                    {m.top.length > 0 ? (
                        <div className="space-y-4">
                            {m.top.map((p, i) => (
                                <div key={p.name} className="flex items-center gap-3">
                                    <span className="w-6 text-[11px] text-zinc-400 tabular-nums">{i + 1}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-zinc-900 dark:text-white truncate">{p.name}</p>
                                        <p className="text-[11px] text-zinc-500">{inr(p.revenue)}</p>
                                    </div>
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.07] text-zinc-700 dark:text-zinc-200 tabular-nums">{p.units} sold</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-sm text-zinc-400">{loading ? '' : 'No sales yet'}</div>
                    )}
                </div>
            </div>

            {/* Recent orders + side column */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`${CARD} p-6 lg:col-span-2`}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Recent orders</h3>
                        <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
                            View all <ArrowUpRight size={13} />
                        </Link>
                    </div>
                    {m.recent.length > 0 ? (
                        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                            {m.recent.map(o => {
                                const st = STATUS_STYLE[o.status] || { label: o.status, cls: 'bg-zinc-500/10 text-zinc-500', icon: null };
                                return (
                                    <Link key={o.id} href="/admin/orders" className="flex items-center gap-4 py-3.5 -mx-2 px-2 rounded-2xl hover:bg-zinc-50 dark:hover:bg-white/[0.04] transition-colors">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                                                {o.customer?.name || 'Customer'} <span className="text-zinc-400 font-normal">· {o.orderNumber}</span>
                                            </p>
                                            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                                {o.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}
                                            </p>
                                        </div>
                                        <span className={`hidden sm:inline-flex items-center gap-1 px-2.5 h-6 rounded-full text-[10.5px] font-semibold ${st.cls}`}>
                                            {st.icon}
                                            {st.label}
                                        </span>
                                        <span className="text-sm font-semibold text-zinc-900 dark:text-white tabular-nums w-20 text-right">{inr(o.total)}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-sm text-zinc-400">{loading ? '' : 'No orders yet'}</div>
                    )}
                </div>

                <div className="space-y-6">
                    {/* Live + stores */}
                    <div className={`${CARD} p-6`}>
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">Stores</h3>
                        <div className="space-y-3">
                            {[
                                { name: 'Tollygunge', n: m.stores.tollygunge, c: 'bg-emerald-500' },
                                { name: 'Alipore', n: m.stores.alipore, c: 'bg-sky-500' },
                                { name: 'Unassigned', n: m.unassigned.length, c: 'bg-rose-500' },
                            ].map(s => (
                                <div key={s.name} className="flex items-center gap-3 text-sm">
                                    <span className={`w-2 h-2 rounded-full ${s.c}`} />
                                    <span className="flex-1 text-zinc-700 dark:text-zinc-300">{s.name}</span>
                                    <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">{s.n}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Low stock */}
                    <div className={`${CARD} p-6`}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Low stock</h3>
                            <Link href="/admin/inventory" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">Manage</Link>
                        </div>
                        {low.length > 0 ? (
                            <div className="space-y-3">
                                {low.map(p => (
                                    <div key={p.id} className="flex items-center gap-3 text-sm">
                                        <span className="flex-1 truncate text-zinc-700 dark:text-zinc-300">{p.name}</span>
                                        <span className={`px-2.5 h-6 inline-flex items-center rounded-full text-[11px] font-semibold ${p.stock <= 0 ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300' : 'bg-amber-500/10 text-amber-600 dark:text-amber-300'}`}>
                                            {p.stock <= 0 ? 'Out' : `${p.stock} left`}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-zinc-400 py-3">{loading ? '' : 'Everything is in stock'}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Areas + quick links */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`${CARD} p-6`}>
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">Delivery areas</h3>
                    {m.areas.length > 0 ? (
                        <div className="space-y-4">
                            {m.areas.map(a => (
                                <div key={a.area}>
                                    <div className="flex justify-between text-sm mb-1.5">
                                        <span className="text-zinc-700 dark:text-zinc-300">{a.area}</span>
                                        <span className="text-zinc-500 tabular-nums">{a.count}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-white/[0.07] overflow-hidden">
                                        <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500" style={{ width: `${Math.max(4, (a.count / m.areas[0].count) * 100)}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-zinc-400 py-3">{loading ? '' : 'No orders yet'}</p>
                    )}
                </div>

                <div className={`${CARD} p-6 lg:col-span-2`}>
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">Quick actions</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                            { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
                            { href: '/admin/products', label: 'Products', icon: Package },
                            { href: '/admin/discounts', label: 'Discounts', icon: Tag },
                            { href: '/admin/customers', label: 'Customers', icon: Store },
                            { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
                            { href: '/admin/whatsapp', label: 'WhatsApp', icon: MessageSquare },
                            { href: '/admin/settings', label: 'Settings', icon: Settings },
                        ].map(q => {
                            const Icon = q.icon;
                            return (
                                <Link
                                    key={q.href}
                                    href={q.href}
                                    className="group flex items-center gap-3 h-14 px-4 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] hover:border-zinc-900/40 dark:hover:border-white/30 transition-all"
                                >
                                    <Icon size={17} className="text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{q.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
