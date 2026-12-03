'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Clock, Search, RefreshCw, User, Package,
    CheckCircle2, DollarSign, Eye, Sparkles
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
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
    }, [loadLogs]);

    const filteredLogs = useMemo(() => {
        return logs.filter(item => {
            const q = search.toLowerCase();
            const matchesSearch =
                !q ||
                item.staffName.toLowerCase().includes(q) ||
                (item.productName && item.productName.toLowerCase().includes(q)) ||
                item.action.toLowerCase().includes(q) ||
                item.details.toLowerCase().includes(q);

            if (!matchesSearch) return false;

            if (actionFilter !== 'all') {
                const act = item.action.toLowerCase();
                if (actionFilter === 'price' && !act.includes('price')) return false;
                if (actionFilter === 'visibility' && !act.includes('visib')) return false;
                if (actionFilter === 'stock' && !act.includes('stock')) return false;
                if (actionFilter === 'auth' && !act.includes('log')) return false;
            }

            return true;
        });
    }, [logs, search, actionFilter]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Activity Audit Log"
                description="Chronological audit history of staff logins, order updates & stock inspections"
                tag="Workspace Log"
            >
                <button
                    onClick={() => loadLogs(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-black/[0.12] transition-colors cursor-pointer shadow-2xs"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>
            </PageHeader>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
                    <div>
                        <CardTitle>Recent Event History</CardTitle>
                        <CardDescription>All team interactions recorded with timestamp</CardDescription>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Search activity..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#bfa81f] w-56"
                            />
                        </div>

                        <div className="flex items-center gap-1 bg-[#faf7f2] border border-black/[0.08] p-1 rounded-xl text-xs">
                            {['all', 'price', 'visibility', 'stock', 'auth'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setActionFilter(f)}
                                    className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer capitalize ${
                                        actionFilter === f
                                            ? 'bg-[#bfa81f] text-white shadow-xs'
                                            : 'text-zinc-600 hover:text-[#1c1917]'
                                    }`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="px-0 py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
                                    <th className="py-3 px-5">Staff Member</th>
                                    <th className="py-3 px-4">Action</th>
                                    <th className="py-3 px-4">Item / Details</th>
                                    <th className="py-3 px-5 text-right">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center text-zinc-500">
                                            Loading activity trail...
                                        </td>
                                    </tr>
                                ) : filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center text-zinc-500">
                                            No activity logs matching &ldquo;{search}&rdquo;.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map(item => (
                                        <tr key={item.id} className="hover:bg-[#faf7f2] transition-colors">
                                            <td className="py-3 px-5 font-semibold text-[#1c1917]">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-full bg-[#fefce8] border border-[#bfa81f]/35 flex items-center justify-center text-[11px] font-bold text-[#8a7510]">
                                                        {item.staffName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span>{item.staffName}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge variant="secondary">{item.action}</Badge>
                                            </td>
                                            <td className="py-3 px-4 text-zinc-700">
                                                {item.productName && (
                                                    <span className="font-semibold text-[#1c1917] mr-1.5">
                                                        [{item.productName}]
                                                    </span>
                                                )}
                                                <span className="text-zinc-600">{item.details}</span>
                                            </td>
                                            <td className="py-3 px-5 text-right text-zinc-500 text-[11px] font-mono">
                                                {new Date(item.timestamp).toLocaleString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
