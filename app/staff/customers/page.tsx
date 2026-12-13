'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
    Users,
    Search,
    Phone,
    MapPin,
    ShoppingBag,
    TrendingUp,
    Mail,
    Plus,
    Calendar,
    Gift,
    Sparkles,
    CheckCircle2,
    RefreshCw
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { AddCustomerModal } from '@/components/admin/add-customer-modal';
import { CustomerRecord } from '@/lib/customer-store';
import { getStaffCache, setStaffCache } from '@/lib/staff-cache';

export default function StaffCustomersPage() {
    const cachedCustomers = getStaffCache<CustomerRecord[]>('staff_customers');
    const [customers, setCustomers] = useState<CustomerRecord[]>(() => cachedCustomers || []);
    const [loading, setLoading] = useState(() => !cachedCustomers?.length);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);

    const fetchCustomers = async (silent = false) => {
        if (!silent && !getStaffCache<CustomerRecord[]>('staff_customers')?.length) {
            setLoading(true);
        }
        try {
            const res = await fetch('/api/customers', { cache: 'no-store' });
            const data = await res.json();
            if (data.success && data.customers) {
                setCustomers(data.customers);
                setStaffCache('staff_customers', data.customers);
            }
        } catch (err) {
            console.error('Error fetching customers in staff portal:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers(Boolean(cachedCustomers?.length));
    }, []);

    const filtered = useMemo(() => {
        return customers.filter(c => {
            return (
                c.name.toLowerCase().includes(search.toLowerCase()) ||
                c.phone.includes(search) ||
                (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
                (c.specialDayType && c.specialDayType.toLowerCase().includes(search.toLowerCase())) ||
                c.purchasedItems.some(i => i.toLowerCase().includes(search.toLowerCase()))
            );
        });
    }, [customers, search]);

    const inStoreCount = customers.filter(c => c.source === 'in-store' || c.source === 'reception').length;
    const totalSpent = customers.reduce((sum, c) => sum + (c.amountSpent || 0), 0);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Reception & Customer Desk"
                description="Check-in boutique guests, capture special occasions & issue exclusive 15% discount greetings"
                tag="Reception Desk"
            >
                <button
                    onClick={() => fetchCustomers(false)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#fefce8] text-[#1c1917] text-xs font-semibold border border-black/[0.12] transition-colors cursor-pointer shadow-2xs"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>

                <button
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bfa81f] text-white hover:bg-[#a89216] text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                    <Plus size={14} className="stroke-[2.5]" />
                    <span>Check-In Guest Customer</span>
                </button>
            </PageHeader>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Registered Customers', value: loading ? '—' : customers.length, icon: Users },
                    { label: 'In-Store Check-Ins', value: loading ? '—' : inStoreCount, icon: Gift },
                    { label: 'Total In-Store Revenue', value: loading ? '—' : `₹${totalSpent.toLocaleString('en-IN')}`, icon: TrendingUp },
                    { label: 'VIP 15% Offer Ready', value: 'Active', icon: Sparkles },
                ].map(item => (
                    <Card key={item.label}>
                        <CardContent className="flex items-center gap-4 py-5">
                            <div className="w-10 h-10 rounded-xl bg-[#fefce8] flex items-center justify-center border border-[#bfa81f]/30 flex-shrink-0">
                                <item.icon size={18} className="text-[#8a7510]" />
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 font-medium">{item.label}</p>
                                <p className="text-2xl font-bold text-[#1c1917] tabular-nums">{item.value}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Table */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
                    <div>
                        <CardTitle>Customer Directory</CardTitle>
                        <CardDescription>
                            All registered in-store guests and online shoppers
                        </CardDescription>
                    </div>

                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search by name, phone, bouquet, anniversary..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-[#faf7f2] border border-zinc-200 rounded-xl text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#bfa81f] w-64"
                        />
                    </div>
                </CardHeader>

                <CardContent className="px-0 py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-zinc-200 bg-[#faf7f2] text-zinc-500 uppercase text-[10px] tracking-wider font-semibold">
                                    <th className="py-3 px-5">Customer</th>
                                    <th className="py-3 px-4">Contact</th>
                                    <th className="py-3 px-4">Special Occasion / DOB</th>
                                    <th className="py-3 px-4">Purchased Item(s)</th>
                                    <th className="py-3 px-4 text-right">Amount</th>
                                    <th className="py-3 px-4 text-center">15% Promo</th>
                                    <th className="py-3 px-5 text-right">Check-In Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-zinc-500">
                                            Loading customer directory...
                                        </td>
                                    </tr>
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-zinc-500">
                                            No customers found. Click &ldquo;Check-In Guest Customer&rdquo; to add someone.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(c => (
                                        <tr key={c.id} className="hover:bg-[#faf7f2] transition-colors">
                                            <td className="py-3 px-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-[#fefce8] border border-[#bfa81f]/35 flex items-center justify-center text-xs font-bold text-[#8a7510] flex-shrink-0">
                                                        {c.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-[#1c1917]">{c.name}</p>
                                                        <span className="text-[10px] text-zinc-500 capitalize">
                                                            {c.source === 'online' ? 'Online Shopper' : 'In-Store Walk-In'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-3 px-4">
                                                <div className="space-y-0.5">
                                                    <span className="flex items-center gap-1.5 text-[#1c1917] font-mono">
                                                        <Phone size={11} className="text-zinc-400" />
                                                        {c.phone}
                                                    </span>
                                                    {c.email && (
                                                        <span className="flex items-center gap-1.5 text-zinc-500">
                                                            <Mail size={11} className="text-zinc-400" />
                                                            {c.email}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="py-3 px-4">
                                                {c.specialDay || c.dob ? (
                                                    <div className="space-y-1">
                                                        {c.specialDay && (
                                                            <div className="flex items-center gap-1.5 text-zinc-700">
                                                                <Gift size={11} className="text-[#bfa81f]" />
                                                                <span className="font-medium text-[11px]">
                                                                    {c.specialDayType || 'Occasion'}:{' '}
                                                                    <span className="text-[#1c1917] font-semibold">
                                                                        {new Date(c.specialDay).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                                                    </span>
                                                                </span>
                                                            </div>
                                                        )}
                                                        {c.dob && (
                                                            <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
                                                                <Calendar size={11} className="text-zinc-400" />
                                                                <span>DOB: {new Date(c.dob).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-zinc-400">—</span>
                                                )}
                                            </td>

                                            <td className="py-3 px-4 max-w-[200px]">
                                                {c.purchasedItems.length > 0 ? (
                                                    <div className="flex flex-wrap gap-1">
                                                        {c.purchasedItems.map(item => (
                                                            <span
                                                                key={item}
                                                                className="inline-block px-2 py-0.5 rounded-md bg-[#faf7f2] text-[#1c1917] text-[10px] border border-zinc-200 truncate max-w-[160px]"
                                                                title={item}
                                                            >
                                                                {item}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-zinc-400">—</span>
                                                )}
                                            </td>

                                            <td className="py-3 px-4 text-right font-bold text-[#1c1917] tabular-nums">
                                                ₹{(c.amountSpent || 0).toLocaleString('en-IN')}
                                            </td>

                                            <td className="py-3 px-4 text-center">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    <CheckCircle2 size={10} />
                                                    10% Auto (Max ₹120)
                                                </span>
                                            </td>

                                            <td className="py-3 px-5 text-right text-zinc-500 text-[11px] tabular-nums">
                                                {new Date(c.createdAt).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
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

            {/* Check-In Modal */}
            <AddCustomerModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onCustomerAdded={() => fetchCustomers()}
            />
        </div>
    );
}
