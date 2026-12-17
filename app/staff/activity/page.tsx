'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, RefreshCw, Activity } from 'lucide-react';
import { getStaffCache, setStaffCache } from '@/lib/staff-cache';

interface ActivityItem {
    id: string;
    staffId: string;
    staffName: string;
    action: string;
    productId?: string;
    productName?: string;
    details: string;
    timestamp: string;
}

const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'price', label: 'Price' },
    { id: 'visibility', label: 'Visibility' },
    { id: 'stock', label: 'Stock' },
    { id: 'order', label: 'Orders' },
    { id: 'auth', label: 'Login' },
];

const AVATAR_TONES = [
    'bg-violet-100 text-violet-700',
    'bg-emerald-100 text-emerald-700',
    'bg-sky-100 text-sky-700',
    'bg-rose-100 text-rose-700',
    'bg-orange-100 text-orange-700',
];

function actionTone(action: string): { pill: string; dot: string } {
    const a = action.toLowerCase();
    if (a.includes('price')) return { pill: 'bg-violet-50 text-violet-700', dot: 'bg-violet-500' };
    if (a.includes('stock')) return { pill: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' };
    if (a.includes('visib')) return { pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' };
    if (a.includes('order')) return { pill: 'bg-orange-50 text-orange-700', dot: 'bg-orange-500' };
    if (a.includes('log')) return { pill: 'bg-zinc-100 text-zinc-600', dot: 'bg-zinc-400' };
    return { pill: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' };
}

function dayLabel(d: Date): string {
    const today = new Date();
    const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((startOf(today) - startOf(d)) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' });
}

export default function StaffActivityPage() {
    const cachedLogs = getStaffCache<ActivityItem[]>('staff_activity');
    const [logs, setLogs] = useState<ActivityItem[]>(() => cachedLogs || []);
    const [loading, setLoading] = useState(() => !cachedLogs?.length);
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('all');

    const loadLogs = useCallback(async (silent = false) => {
        if (!silent && !getStaffCache<ActivityItem[]>('staff_activity')?.length) {
            setLoading(true);
        }
        try {
            const res = await fetch('/api/staff/activity?limit=300', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                const next = data.logs || [];
                setLogs(next);
                setStaffCache('staff_activity', next);
            }
        } catch (err) {
            console.error('Failed to load activity logs:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLogs(Boolean(cachedLogs?.length));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadLogs]);

    const filteredLogs = useMemo(() => {
        const q = search.trim().toLowerCase();
        return logs
            .filter(item => {
                const matchesSearch =
                    !q ||
                    (item.staffName || '').toLowerCase().includes(q) ||
                    (item.productName && item.productName.toLowerCase().includes(q)) ||
                    (item.action || '').toLowerCase().includes(q) ||
                    (item.details || '').toLowerCase().includes(q);
                if (!matchesSearch) return false;
                if (actionFilter !== 'all') {
                    const act = (item.action || '').toLowerCase();
                    if (actionFilter === 'price' && !act.includes('price')) return false;
                    if (actionFilter === 'visibility' && !act.includes('visib')) return false;
                    if (actionFilter === 'stock' && !act.includes('stock')) return false;
                    if (actionFilter === 'order' && !act.includes('order')) return false;
                    if (actionFilter === 'auth' && !act.includes('log')) return false;
                }
                return true;
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [logs, search, actionFilter]);

    const groups = useMemo(() => {
        const map = new Map<string, ActivityItem[]>();
        filteredLogs.forEach(item => {
            const label = dayLabel(new Date(item.timestamp));
            map.set(label, [...(map.get(label) || []), item]);
        });
        return Array.from(map.entries());
    }, [filteredLogs]);

    const todayCount = useMemo(() => logs.filter(l => dayLabel(new Date(l.timestamp)) === 'Today').length, [logs]);
    const staffCount = useMemo(() => new Set(logs.map(l => l.staffName)).size, [logs]);

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Workspace Log</p>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1c1917] mt-1">Activity</h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-5 text-right">
                        <div>
                            <p className="text-lg font-semibold text-[#1c1917] tabular-nums leading-none">{todayCount}</p>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 mt-1">Today</p>
                        </div>
                        <div className="w-px h-8 bg-black/10" />
                        <div>
                            <p className="text-lg font-semibold text-[#1c1917] tabular-nums leading-none">{staffCount}</p>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 mt-1">Staff</p>
                        </div>
                    </div>
                    <button
                        onClick={() => loadLogs(false)}
                        disabled={loading}
                        aria-label="Refresh"
                        title="Refresh"
                        className="w-10 h-10 rounded-full border border-black/[0.08] bg-white hover:border-[#1c1917] flex items-center justify-center text-zinc-600 hover:text-[#1c1917] transition-colors cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="space-y-3">
                <div className="relative">
                    <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                        type="text"
                        placeholder="Search"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full h-12 pl-11 pr-4 bg-white border border-black/[0.08] rounded-full text-[13px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#1c1917] focus:ring-4 focus:ring-black/[0.04] transition-all shadow-[0_6px_20px_-12px_rgba(28,25,23,0.25)]"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-1 px-1 pb-1">
                    {FILTERS.map(f => {
                        const active = actionFilter === f.id;
                        return (
                            <button
                                key={f.id}
                                onClick={() => setActionFilter(f.id)}
                                className={`px-4 h-9 rounded-full text-xs font-semibold whitespace-nowrap border transition-all duration-300 cursor-pointer ${active ? 'bg-[#1c1917] border-[#1c1917]' : 'bg-white border-black/10 text-zinc-600 hover:border-[#1c1917] hover:text-[#1c1917]'}`}
                                style={active ? { color: '#ffffff' } : undefined}
                            >
                                {f.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Timeline */}
            {loading ? (
                <div className="py-24 text-center text-zinc-400"><RefreshCw size={20} className="animate-spin mx-auto" /></div>
            ) : groups.length === 0 ? (
                <div className="py-24 text-center bg-white rounded-3xl border border-black/[0.06]">
                    <Activity size={24} strokeWidth={1.4} className="mx-auto text-zinc-300" />
                </div>
            ) : (
                <div className="space-y-7">
                    {groups.map(([label, items]) => (
                        <div key={label}>
                            <div className="flex items-center gap-3 mb-3 px-1">
                                <h2 className="text-[11px] uppercase tracking-[0.2em] font-bold text-zinc-500">{label}</h2>
                                <span className="text-[11px] text-zinc-300 tabular-nums">{items.length}</span>
                                <span className="flex-1 h-px bg-black/[0.06]" />
                            </div>
                            <div className="bg-white rounded-3xl border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] divide-y divide-black/[0.05] overflow-hidden">
                                {items.map(item => {
                                    const tone = actionTone(item.action || '');
                                    const initial = (item.staffName || '?').charAt(0).toUpperCase();
                                    const avatar = AVATAR_TONES[(initial.charCodeAt(0) || 0) % AVATAR_TONES.length];
                                    return (
                                        <div key={item.id} className="flex items-start gap-4 px-5 py-4 hover:bg-[#faf7f2]/60 transition-colors">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold flex-shrink-0 ${avatar}`}>
                                                {initial}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-[13px] font-semibold text-[#1c1917]">{item.staffName}</span>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${tone.pill}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${tone.dot}`} />
                                                        {item.action}
                                                    </span>
                                                </div>
                                                {(item.productName || item.details) && (
                                                    <p className="text-[12.5px] text-zinc-500 mt-1 leading-relaxed break-words">
                                                        {item.productName && <span className="font-medium text-[#1c1917]">{item.productName}</span>}
                                                        {item.productName && item.details ? <span className="text-zinc-300"> · </span> : null}
                                                        {item.details}
                                                    </p>
                                                )}
                                            </div>
                                            <time className="text-[11.5px] text-zinc-400 tabular-nums whitespace-nowrap pt-0.5" dateTime={item.timestamp}>
                                                {new Date(item.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                            </time>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
