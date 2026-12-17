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
    CheckCircle2,
    RefreshCw,
    Eye,
    X,
    Copy,
    Check,
    StickyNote,
    MessageCircle,
} from 'lucide-react';
import { AddCustomerModal } from '@/components/admin/add-customer-modal';
import { CustomerRecord } from '@/lib/customer-store';
import { getStaffCache, setStaffCache } from '@/lib/staff-cache';

function CouponIcon({ size = 16, strokeWidth = 1.6, className, style }: { size?: number; strokeWidth?: number; className?: string; style?: React.CSSProperties }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            style={style}
            aria-hidden="true"
        >
            {/* ticket with side notches */}
            <path
                d="M5 5.5h14a2 2 0 0 1 2 2v2.4a2.1 2.1 0 0 0 0 4.2v2.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.4a2.1 2.1 0 0 0 0-4.2V7.5a2 2 0 0 1 2-2z"
                fill="currentColor"
                fillOpacity="0.14"
            />
            {/* perforation */}
            <path d="M9 7.6v1.1M9 11.45v1.1M9 15.3v1.1" strokeWidth={strokeWidth * 0.85} />
            {/* percent mark */}
            <circle cx="13" cy="10" r="1" />
            <circle cx="17" cy="14" r="1" />
            <path d="M17 9.6l-4 4.8" />
        </svg>
    );
}

export default function StaffCustomersPage() {
    const cachedCustomers = getStaffCache<CustomerRecord[]>('staff_customers');
    const [customers, setCustomers] = useState<CustomerRecord[]>(() => cachedCustomers || []);
    const [loading, setLoading] = useState(() => !cachedCustomers?.length);
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewing, setViewing] = useState<CustomerRecord | null>(null);
    const [copied, setCopied] = useState<string | null>(null);

    const copy = (key: string, text: string) => {
        try { navigator.clipboard?.writeText(text); } catch { /* ignore */ }
        setCopied(key);
        setTimeout(() => setCopied(cur => (cur === key ? null : cur)), 1500);
    };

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

    const WHITE = { color: '#ffffff' } as const;

    const fmtDate = (d?: string, withYear = true) =>
        d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', ...(withYear ? { year: 'numeric' as const } : {}) }) : '—';

    const daysUntilNext = (d?: string): number | null => {
        if (!d) return null;
        const src = new Date(d);
        if (isNaN(src.getTime())) return null;
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let next = new Date(now.getFullYear(), src.getMonth(), src.getDate());
        if (next < today) next = new Date(now.getFullYear() + 1, src.getMonth(), src.getDate());
        return Math.round((next.getTime() - today.getTime()) / 86400000);
    };

    const waLink = (phone: string) => {
        const digits = phone.replace(/\D/g, '');
        return `https://wa.me/${digits.length === 10 ? '91' + digits : digits}`;
    };

    const stats = [
        { label: 'Registered Customers', value: loading ? '—' : String(customers.length), icon: Users, grad: 'from-violet-500 to-purple-900', shadow: 'shadow-[0_18px_34px_-18px_rgba(109,40,217,0.7)]' },
        { label: 'In-Store Check-Ins', value: loading ? '—' : String(inStoreCount), icon: Gift, grad: 'from-emerald-500 to-emerald-800', shadow: 'shadow-[0_18px_34px_-18px_rgba(5,150,105,0.7)]' },
        { label: 'Total In-Store Revenue', value: loading ? '—' : `₹${totalSpent.toLocaleString('en-IN')}`, icon: TrendingUp, grad: 'from-sky-500 to-sky-800', shadow: 'shadow-[0_18px_34px_-18px_rgba(2,132,199,0.7)]' },
        { label: 'VIP 15% Offer Ready', value: 'Active', icon: CouponIcon, grad: 'from-rose-500 to-rose-800', shadow: 'shadow-[0_18px_34px_-18px_rgba(225,29,72,0.7)]' },
    ];

    const avatarTones = ['bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-sky-100 text-sky-700', 'bg-rose-100 text-rose-700', 'bg-orange-100 text-orange-700'];
    const toneFor = (name: string) => avatarTones[(name.charCodeAt(0) || 0) % avatarTones.length];

    return (
        <div className="space-y-6 max-w-[1400px]">
            {/* Header */}
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Reception Desk</p>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1c1917] mt-1">Customers</h1>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => fetchCustomers(false)}
                        disabled={loading}
                        aria-label="Refresh"
                        title="Refresh"
                        className="w-10 h-10 rounded-full border border-black/[0.08] bg-white hover:border-[#1c1917] flex items-center justify-center text-zinc-600 hover:text-[#1c1917] transition-colors cursor-pointer"
                    >
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-[#1c1917] hover:bg-black text-xs font-semibold transition-all shadow-[0_10px_22px_-10px_rgba(28,25,23,0.7)] cursor-pointer"
                        style={WHITE}
                    >
                        <Plus size={14} strokeWidth={2.5} style={WHITE} />
                        <span style={WHITE}>Check-In Guest Customer</span>
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {stats.map(item => (
                    <div key={item.label} className={`relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br ${item.grad} ${item.shadow}`}>
                        <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10" />
                        <div className="relative flex flex-col gap-4">
                            <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                                <item.icon size={16} strokeWidth={1.6} style={WHITE} />
                            </span>
                            <div>
                                <p className="text-2xl sm:text-[28px] font-semibold tabular-nums tracking-tight leading-none" style={WHITE}>{item.value}</p>
                                <p className="text-[11px] mt-2 font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>{item.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Directory */}
            <div className="bg-white rounded-3xl border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] overflow-hidden">
                <div className="flex items-center justify-between gap-3 flex-wrap px-5 sm:px-6 py-4 border-b border-black/[0.05]">
                    <div className="flex items-baseline gap-2.5">
                        <h2 className="text-[15px] font-semibold text-[#1c1917] tracking-tight">Customer Directory</h2>
                        <span className="text-[11px] text-zinc-400 tabular-nums">{filtered.length}</span>
                    </div>
                    <div className="relative w-full sm:w-80">
                        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Search"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 bg-[#faf7f2] border border-transparent rounded-full text-[12px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-[#1c1917] transition-colors"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-black/[0.05] text-zinc-400 uppercase text-[10px] tracking-[0.16em] font-semibold">
                                <th className="py-3.5 pl-6 pr-3">Customer</th>
                                <th className="py-3.5 px-4">Contact</th>
                                <th className="py-3.5 px-4">Occasion</th>
                                <th className="py-3.5 px-4">Items</th>
                                <th className="py-3.5 px-4 text-right">Amount</th>
                                <th className="py-3.5 px-4 text-center">Promo</th>
                                <th className="py-3.5 px-4 text-right">Check-In</th>
                                <th className="py-3.5 pl-2 pr-6 w-12"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.04]">
                            {loading ? (
                                <tr><td colSpan={8} className="py-20 text-center text-zinc-400"><RefreshCw size={18} className="animate-spin mx-auto" /></td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={8} className="py-20 text-center text-zinc-400"><Users size={22} className="mx-auto" strokeWidth={1.4} /></td></tr>
                            ) : (
                                filtered.map(c => (
                                    <tr key={c.id} onClick={() => setViewing(c)} className="hover:bg-[#faf7f2]/70 transition-colors cursor-pointer">
                                        <td className="py-3.5 pl-6 pr-3">
                                            <div className="flex items-center gap-3.5">
                                                <div className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${toneFor(c.name)}`}>
                                                    {c.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-medium text-[#1c1917] text-[13px] truncate max-w-[200px]">{c.name}</p>
                                                    <span className={`inline-flex items-center gap-1.5 text-[10.5px] mt-0.5 ${c.source === 'online' ? 'text-sky-600' : 'text-emerald-600'}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${c.source === 'online' ? 'bg-sky-500' : 'bg-emerald-500'}`} />
                                                        {c.source === 'online' ? 'Online' : 'In-store'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="py-3.5 px-4">
                                            <div className="space-y-0.5">
                                                <span className="flex items-center gap-1.5 text-[#1c1917] tabular-nums text-[12px]">
                                                    <Phone size={11} className="text-zinc-300" />
                                                    {c.phone}
                                                </span>
                                                {c.email && (
                                                    <span className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                                                        <Mail size={11} className="text-zinc-300" />
                                                        <span className="truncate max-w-[180px]">{c.email}</span>
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="py-3.5 px-4">
                                            {c.specialDay || c.dob ? (
                                                <div className="space-y-1">
                                                    {c.specialDay && (
                                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-700 bg-violet-50 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                            <Gift size={10} />
                                                            {c.specialDayType || 'Occasion'} · {new Date(c.specialDay).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                                                        </span>
                                                    )}
                                                    {c.dob && (
                                                        <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] whitespace-nowrap">
                                                            <Calendar size={10} />
                                                            {new Date(c.dob).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-zinc-300">—</span>
                                            )}
                                        </td>

                                        <td className="py-3.5 px-4 max-w-[220px]">
                                            {c.purchasedItems.length > 0 ? (
                                                <div className="flex flex-wrap gap-1">
                                                    {c.purchasedItems.slice(0, 2).map(item => (
                                                        <span
                                                            key={item}
                                                            className="inline-block px-2.5 py-1 rounded-full bg-[#faf7f2] text-zinc-600 text-[10.5px] border border-black/[0.05] truncate max-w-[150px]"
                                                            title={item}
                                                        >
                                                            {item}
                                                        </span>
                                                    ))}
                                                    {c.purchasedItems.length > 2 && (
                                                        <span className="inline-block px-2 py-1 rounded-full bg-zinc-100 text-zinc-500 text-[10.5px] font-semibold" title={c.purchasedItems.slice(2).join(', ')}>
                                                            +{c.purchasedItems.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-zinc-300">—</span>
                                            )}
                                        </td>

                                        <td className="py-3.5 px-4 text-right text-[14px] font-semibold text-[#1c1917] tabular-nums whitespace-nowrap">
                                            ₹{(c.amountSpent || 0).toLocaleString('en-IN')}
                                        </td>

                                        <td className="py-3.5 px-4 text-center">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 whitespace-nowrap">
                                                <CheckCircle2 size={10} />
                                                10% · max ₹120
                                            </span>
                                        </td>

                                        <td className="py-3.5 px-4 text-right text-zinc-400 text-[11.5px] tabular-nums whitespace-nowrap">
                                            {new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>

                                        <td className="py-3.5 pl-2 pr-6">
                                            <button
                                                onClick={e => { e.stopPropagation(); setViewing(c); }}
                                                title="View details"
                                                aria-label="View details"
                                                className="w-9 h-9 rounded-full border border-black/[0.08] bg-white hover:border-[#1c1917] flex items-center justify-center text-zinc-500 hover:text-[#1c1917] transition-colors cursor-pointer"
                                            >
                                                <Eye size={15} strokeWidth={1.6} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Customer detail */}
            {viewing && (() => {
                const c = viewing;
                const occasionDays = daysUntilNext(c.specialDay);
                const birthdayDays = daysUntilNext(c.dob);
                const g = c.greetingEmailStatus;
                const row = (label: string, value: React.ReactNode) => (
                    <div className="flex items-center justify-between gap-4 py-3 border-b border-black/[0.05] last:border-0">
                        <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-400">{label}</span>
                        <span className="text-[13px] font-medium text-[#1c1917] text-right break-all">{value}</span>
                    </div>
                );
                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 bg-black/60 backdrop-blur-md" onClick={() => setViewing(null)}>
                        <div
                            className="relative w-full max-w-2xl bg-[#faf7f2] sm:rounded-[32px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] flex flex-col h-full sm:h-auto sm:max-h-[92vh] overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="flex items-center gap-4 px-5 sm:px-7 py-5 bg-white border-b border-black/[0.06] flex-shrink-0">
                                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-semibold flex-shrink-0 ${toneFor(c.name)}`}>
                                    {c.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-lg sm:text-xl font-semibold text-[#1c1917] tracking-tight truncate">{c.name}</h2>
                                    <span className={`inline-flex items-center gap-1.5 text-[11px] mt-0.5 ${c.source === 'online' ? 'text-sky-600' : 'text-emerald-600'}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${c.source === 'online' ? 'bg-sky-500' : 'bg-emerald-500'}`} />
                                        {c.source === 'online' ? 'Online shopper' : c.source === 'reception' ? 'Reception check-in' : 'In-store walk-in'}
                                    </span>
                                </div>
                                <button onClick={() => setViewing(null)} aria-label="Close" className="w-10 h-10 rounded-full border border-black/[0.08] bg-white hover:border-[#1c1917] flex items-center justify-center text-zinc-600 hover:text-[#1c1917] transition-colors cursor-pointer flex-shrink-0">
                                    <X size={17} />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                                {/* Quick actions + spend */}
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
                                    <div className="rounded-3xl p-5 bg-gradient-to-br from-violet-500 to-purple-900 shadow-[0_18px_34px_-18px_rgba(109,40,217,0.7)]">
                                        <p className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>Total spent</p>
                                        <p className="text-3xl font-semibold tabular-nums tracking-tight mt-1" style={WHITE}>₹{(c.amountSpent || 0).toLocaleString('en-IN')}</p>
                                    </div>
                                    <div className="flex sm:flex-col gap-2">
                                        <a href={`tel:${c.phone}`} className="flex-1 inline-flex items-center justify-center gap-2 px-5 h-11 rounded-full bg-[#1c1917] hover:bg-black text-xs font-semibold transition-colors" style={WHITE}>
                                            <Phone size={14} style={WHITE} /><span style={WHITE}>Call</span>
                                        </a>
                                        <a href={waLink(c.phone)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 px-5 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold transition-colors" style={WHITE}>
                                            <MessageCircle size={14} style={WHITE} /><span style={WHITE}>WhatsApp</span>
                                        </a>
                                    </div>
                                </div>

                                {/* Contact */}
                                <div className="bg-white rounded-3xl border border-black/[0.06] px-5 py-1">
                                    {row('Phone', (
                                        <span className="inline-flex items-center gap-2 tabular-nums">
                                            {c.phone}
                                            <button onClick={() => copy('phone', c.phone)} aria-label="Copy phone" className="text-zinc-300 hover:text-[#1c1917] cursor-pointer">
                                                {copied === 'phone' ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                                            </button>
                                        </span>
                                    ))}
                                    {row('Email', c.email ? (
                                        <span className="inline-flex items-center gap-2">
                                            {c.email}
                                            <button onClick={() => copy('email', c.email!)} aria-label="Copy email" className="text-zinc-300 hover:text-[#1c1917] cursor-pointer flex-shrink-0">
                                                {copied === 'email' ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                                            </button>
                                        </span>
                                    ) : <span className="text-zinc-300">—</span>)}
                                    {row('Customer since', fmtDate(c.createdAt))}
                                </div>

                                {/* Dates */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="bg-white rounded-3xl border border-black/[0.06] p-5">
                                        <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-400">Birthday</p>
                                        <p className="text-[15px] font-semibold text-[#1c1917] mt-2">{c.dob ? fmtDate(c.dob) : '—'}</p>
                                        {birthdayDays !== null && (
                                            <span className={`inline-flex mt-2 px-2.5 py-1 rounded-full text-[11px] font-semibold ${birthdayDays <= 7 ? 'bg-rose-50 text-rose-700' : 'bg-zinc-100 text-zinc-500'}`}>
                                                {birthdayDays === 0 ? 'Today' : `in ${birthdayDays} day${birthdayDays > 1 ? 's' : ''}`}
                                            </span>
                                        )}
                                    </div>
                                    <div className="bg-white rounded-3xl border border-black/[0.06] p-5">
                                        <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-400">{c.specialDayType || 'Special occasion'}</p>
                                        <p className="text-[15px] font-semibold text-[#1c1917] mt-2">{c.specialDay ? fmtDate(c.specialDay) : '—'}</p>
                                        {occasionDays !== null && (
                                            <span className={`inline-flex mt-2 px-2.5 py-1 rounded-full text-[11px] font-semibold ${occasionDays <= 7 ? 'bg-rose-50 text-rose-700' : 'bg-zinc-100 text-zinc-500'}`}>
                                                {occasionDays === 0 ? 'Today' : `in ${occasionDays} day${occasionDays > 1 ? 's' : ''}`}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Purchases */}
                                <div className="bg-white rounded-3xl border border-black/[0.06] p-5">
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-400">Purchased items</p>
                                        <span className="text-[11px] text-zinc-400 tabular-nums">{c.purchasedItems.length}</span>
                                    </div>
                                    {c.purchasedItems.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {c.purchasedItems.map((item, i) => (
                                                <span key={`${item}-${i}`} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#faf7f2] border border-black/[0.05] text-[12px] text-[#1c1917]">
                                                    <ShoppingBag size={11} className="text-zinc-400" />{item}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-[13px] text-zinc-300">—</p>
                                    )}
                                </div>

                                {/* Notes */}
                                {c.notes && (
                                    <div className="bg-white rounded-3xl border border-black/[0.06] p-5">
                                        <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-zinc-400 mb-2"><StickyNote size={12} />Notes</p>
                                        <p className="text-[13px] text-[#1c1917] leading-relaxed whitespace-pre-wrap">{c.notes}</p>
                                    </div>
                                )}

                                {/* Greeting offer */}
                                <div className="bg-white rounded-3xl border border-black/[0.06] px-5 py-1">
                                    {row('Offer', (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                                            <CheckCircle2 size={11} />{g ? `${g.discountPercent}% off` : '10% · max ₹120'}
                                        </span>
                                    ))}
                                    {g && row('Coupon', (
                                        <span className="inline-flex items-center gap-2 font-mono tracking-wide">
                                            {g.couponCode}
                                            <button onClick={() => copy('coupon', g.couponCode)} aria-label="Copy coupon" className="text-zinc-300 hover:text-[#1c1917] cursor-pointer">
                                                {copied === 'coupon' ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                                            </button>
                                        </span>
                                    ))}
                                    {g && row('Greeting email', (
                                        <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${g.sent ? 'text-emerald-700' : g.queued ? 'text-orange-600' : 'text-zinc-400'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${g.sent ? 'bg-emerald-500' : g.queued ? 'bg-orange-500' : 'bg-zinc-300'}`} />
                                            {g.sent ? `Sent${g.sentAt ? ' · ' + fmtDate(g.sentAt) : ''}` : g.queued ? 'Queued' : 'Not sent'}
                                        </span>
                                    ))}
                                    {g?.previewSubject && row('Subject', <span className="font-normal text-zinc-600">{g.previewSubject}</span>)}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Check-In Modal */}
            <AddCustomerModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                onCustomerAdded={() => fetchCustomers()}
            />
        </div>
    );
}
