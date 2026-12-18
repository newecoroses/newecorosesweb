'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Search, Phone, Mail, Plus, Calendar, Gift, CheckCircle2, RefreshCw, X, Download, MessageCircle, Copy, Check, ArrowUpRight, ChevronDown,
} from 'lucide-react';
import { AddCustomerModal } from '@/components/admin/add-customer-modal';
import { CustomerRecord } from '@/lib/customer-store';

type SourceFilter = 'all' | 'in-store' | 'online';
type Sort = 'new' | 'spent' | 'name';
type Extra = 'all' | 'occasion' | 'noemail' | 'vip';

const inr = (n?: number) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
const fmtDay = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const VIP_MIN = 5000;
const isStore = (c: CustomerRecord) => c.source === 'in-store' || c.source === 'reception';

function waLink(phone: string, text: string) {
    const digits = phone.replace(/\D/g, '');
    const num = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

/** Days until the next yearly occurrence of a YYYY-MM-DD date (0 = today). */
function daysUntil(date?: string) {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(+d)) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), d.getMonth(), d.getDate());
    if (next < today) next = new Date(now.getFullYear() + 1, d.getMonth(), d.getDate());
    return Math.round((+next - +today) / 86400000);
}

function csvCell(v: unknown) {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function exportCsv(list: CustomerRecord[]) {
    const head = ['Name', 'Phone', 'Email', 'Source', 'Special day type', 'Special day', 'DOB', 'Amount spent', 'Purchased items', 'Notes', 'Added'];
    const rows = list.map(c => [c.name, c.phone, c.email, c.source, c.specialDayType, c.specialDay, c.dob, c.amountSpent ?? 0, c.purchasedItems.join('; '), c.notes, c.createdAt]);
    const csv = [head, ...rows].map(r => r.map(csvCell).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

const CARD = 'rounded-3xl bg-white dark:bg-[#0d0f17] border border-black/[0.06] dark:border-white/[0.07]';
const PILL = 'h-10 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-transparent focus:border-zinc-900/30 dark:focus:border-white/30 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors';
const BTN = 'inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50';
const BTN_LIGHT = `${BTN} bg-zinc-100 dark:bg-white/[0.07] text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-white/[0.12]`;

export default function AdminCustomersPage() {
    const [customers, setCustomers] = useState<CustomerRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [source, setSource] = useState<SourceFilter>('all');
    const [extra, setExtra] = useState<Extra>('all');
    const [sort, setSort] = useState<Sort>('new');
    const [limit, setLimit] = useState(25);
    const [modalOpen, setModalOpen] = useState(false);
    const [openId, setOpenId] = useState<string | null>(null);
    const [copied, setCopied] = useState('');

    const fetchCustomers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/customers', { cache: 'no-store' });
            if (res.status === 401) { setError('Your session has expired. Please sign in again.'); return; }
            const data = await res.json();
            if (data.success && data.customers) { setCustomers(data.customers); setError(''); }
            else setError(data.error || 'Could not load customers.');
        } catch {
            setError('Network error while loading customers.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchCustomers(); }, [fetchCustomers]);
    useEffect(() => { setLimit(25); }, [search, source, extra, sort]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const list = customers.filter(c => {
            if (q && ![c.name, c.phone, c.email, c.specialDayType, c.notes, ...c.purchasedItems].join(' ').toLowerCase().includes(q)) return false;
            if (source === 'in-store' && !isStore(c)) return false;
            if (source === 'online' && c.source !== 'online') return false;
            if (extra === 'occasion') { const d = daysUntil(c.specialDay); if (d === null || d > 30) return false; }
            if (extra === 'noemail' && c.email) return false;
            if (extra === 'vip' && (c.amountSpent || 0) < VIP_MIN) return false;
            return true;
        });
        list.sort((a, b) => sort === 'spent' ? (b.amountSpent || 0) - (a.amountSpent || 0) : sort === 'name' ? a.name.localeCompare(b.name) : +new Date(b.createdAt) - +new Date(a.createdAt));
        return list;
    }, [customers, search, source, extra, sort]);

    const totalRevenue = customers.reduce((s, c) => s + (c.amountSpent || 0), 0);
    const storeCount = customers.filter(isStore).length;
    const onlineCount = customers.filter(c => c.source === 'online').length;
    const upcoming = customers.filter(c => { const d = daysUntil(c.specialDay); return d !== null && d <= 30; }).length;
    const open = customers.find(c => c.id === openId) || null;
    const shown = filtered.slice(0, limit);

    const copy = async (t: string, k: string) => {
        try { await navigator.clipboard.writeText(t); setCopied(k); setTimeout(() => setCopied(''), 1400); } catch { /* ignore */ }
    };

    const chips: { key: Extra; label: string; n?: number }[] = [
        { key: 'all', label: 'Everyone' },
        { key: 'occasion', label: 'Occasion within 30 days', n: upcoming },
        { key: 'vip', label: `Top spenders (${inr(VIP_MIN)}+)`, n: customers.filter(c => (c.amountSpent || 0) >= VIP_MIN).length },
        { key: 'noemail', label: 'No email', n: customers.filter(c => !c.email).length },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between gap-4 flex-wrap">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">Sales</p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white mt-1">Customers</h2>
                </div>
                <div className="flex items-center gap-2.5">
                    <button onClick={fetchCustomers} disabled={loading} title="Refresh" aria-label="Refresh" className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer disabled:opacity-60">
                        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={() => exportCsv(filtered)} disabled={!filtered.length} className={`${BTN} h-10 bg-white dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-zinc-700 dark:text-zinc-200 hover:border-zinc-900 dark:hover:border-white/40`}>
                        <Download size={14} /> Export CSV
                    </button>
                    <button onClick={() => setModalOpen(true)} className={`${BTN} h-10 px-5 bg-zinc-900 dark:bg-white hover:opacity-90`}>
                        <Plus size={14} className="text-white dark:text-zinc-900" />
                        <span className="text-white dark:text-zinc-900">Add customer</span>
                    </button>
                </div>
            </div>

            {error && <div className="rounded-2xl px-4 py-3 text-xs bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">{error}</div>}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Customers', value: String(customers.length), sub: 'In the directory', grad: 'from-violet-500 to-purple-900' },
                    { label: 'In-store', value: String(storeCount), sub: 'Reception guests', grad: 'from-emerald-500 to-emerald-900' },
                    { label: 'Online', value: String(onlineCount), sub: 'Website shoppers', grad: 'from-sky-500 to-sky-900' },
                    { label: 'Lifetime spend', value: inr(totalRevenue), sub: `${upcoming} occasion${upcoming === 1 ? '' : 's'} soon`, grad: 'from-rose-500 to-rose-900' },
                ].map(c => (
                    <div key={c.label} className={`rounded-3xl p-5 bg-gradient-to-br ${c.grad}`} style={{ color: '#ffffff' }}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'rgba(255,255,255,0.75)' }}>{c.label}</p>
                        <p className="mt-3 text-[28px] leading-none font-semibold tabular-nums" style={{ color: '#ffffff' }}>{loading ? '—' : c.value}</p>
                        <p className="mt-2.5 text-[11px]" style={{ color: 'rgba(255,255,255,0.8)' }}>{c.sub}</p>
                    </div>
                ))}
            </div>

            <div className={`${CARD} p-4 sm:p-5 space-y-4`}>
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone, email, item, occasion…" className={`${PILL} w-full pl-11 pr-10 placeholder:text-zinc-400`} />
                        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer" aria-label="Clear search"><X size={14} /></button>}
                    </div>
                    <div className="grid grid-cols-2 gap-3 lg:flex">
                        <select value={source} onChange={e => setSource(e.target.value as SourceFilter)} className={`${PILL} px-4 cursor-pointer`}>
                            <option value="all">All sources</option><option value="in-store">In-store</option><option value="online">Online</option>
                        </select>
                        <select value={sort} onChange={e => setSort(e.target.value as Sort)} className={`${PILL} px-4 cursor-pointer`}>
                            <option value="new">Newest first</option><option value="spent">Highest spend</option><option value="name">Name A–Z</option>
                        </select>
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
                    {chips.map(c => (
                        <button key={c.key} onClick={() => setExtra(c.key)} className={`h-9 px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${extra === c.key ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10'}`}>
                            {c.label}{c.n !== undefined && <span className="opacity-60 ml-1.5 tabular-nums">{c.n}</span>}
                        </button>
                    ))}
                </div>
            </div>

            <div className={`${CARD} overflow-hidden`}>
                <div className="hidden md:grid grid-cols-[2fr_1.6fr_1.3fr_0.9fr_0.9fr_32px] gap-3 items-center px-5 h-12 border-b border-black/[0.06] dark:border-white/[0.07] text-[10.5px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                    <span>Customer</span><span>Contact</span><span>Next occasion</span><span>Spent</span><span>Added</span><span />
                </div>

                {loading && customers.length === 0 ? (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="px-5 py-5"><div className="h-10 rounded-2xl bg-zinc-100 dark:bg-white/[0.05] animate-pulse" /></div>)}</div>
                ) : shown.length === 0 ? (
                    <div className="py-20 text-center text-sm text-zinc-500">
                        No customers match these filters
                        {(search || source !== 'all' || extra !== 'all') && <div><button onClick={() => { setSearch(''); setSource('all'); setExtra('all'); }} className="mt-3 text-xs font-semibold text-zinc-900 dark:text-white underline underline-offset-4 cursor-pointer">Clear filters</button></div>}
                    </div>
                ) : (
                    <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {shown.map(c => {
                            const du = daysUntil(c.specialDay);
                            return (
                                <div key={c.id} onClick={() => setOpenId(c.id)} className="group grid grid-cols-[1fr_auto] md:grid-cols-[2fr_1.6fr_1.3fr_0.9fr_0.9fr_32px] gap-3 items-center px-4 sm:px-5 py-3.5 cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.03]">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center text-sm font-semibold flex-shrink-0"><span className="text-white dark:text-zinc-900">{c.name.charAt(0).toUpperCase()}</span></div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{c.name}</p>
                                            <p className="text-[11px] text-zinc-500">{isStore(c) ? 'In-store' : 'Online'}{(c.amountSpent || 0) >= VIP_MIN && <span className="ml-2 text-amber-600 dark:text-amber-300 font-semibold">Top spender</span>}</p>
                                        </div>
                                    </div>
                                    <div className="hidden md:block min-w-0 text-xs text-zinc-600 dark:text-zinc-300">
                                        <p className="font-mono">{c.phone}</p>
                                        <p className="truncate text-zinc-400">{c.email || 'No email'}</p>
                                    </div>
                                    <div className="hidden md:block text-xs">
                                        {du !== null ? (<><p className="text-zinc-800 dark:text-zinc-100 font-medium truncate">{c.specialDayType || 'Special day'}</p>
                                            <p className={du <= 7 ? 'text-rose-500 font-semibold' : 'text-zinc-400'}>{du === 0 ? 'Today' : du === 1 ? 'Tomorrow' : `in ${du} days`}</p></>) : <span className="text-zinc-400">—</span>}
                                    </div>
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white tabular-nums text-right md:text-left">{inr(c.amountSpent)}</p>
                                    <p className="hidden md:block text-[11px] text-zinc-500">{fmtDay(c.createdAt)}</p>
                                    <ArrowUpRight size={15} className="hidden md:block text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                                </div>
                            );
                        })}
                    </div>
                )}

                {filtered.length > 0 && (
                    <div className="flex items-center justify-between px-5 h-14 border-t border-black/[0.06] dark:border-white/[0.07] text-xs text-zinc-500">
                        <span>Showing {Math.min(limit, filtered.length)} of {filtered.length}</span>
                        {limit < filtered.length && <button onClick={() => setLimit(l => l + 25)} className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-white cursor-pointer">Show more <ChevronDown size={14} /></button>}
                    </div>
                )}
            </div>

            {open && (
                <div className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-sm" onClick={() => setOpenId(null)}>
                    <aside className="w-full max-w-[460px] h-full overflow-y-auto bg-white dark:bg-[#0d0f17] border-l border-black/[0.06] dark:border-white/[0.08] shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 h-[72px] bg-white/90 dark:bg-[#0d0f17]/90 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07]">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center text-sm font-semibold flex-shrink-0"><span className="text-white dark:text-zinc-900">{open.name.charAt(0).toUpperCase()}</span></div>
                                <div className="min-w-0"><p className="text-base font-semibold text-zinc-900 dark:text-white truncate">{open.name}</p><p className="text-[11px] text-zinc-500">Added {fmtDay(open.createdAt)} · {isStore(open) ? 'In-store' : 'Online'}</p></div>
                            </div>
                            <button onClick={() => setOpenId(null)} className="w-9 h-9 rounded-full flex items-center justify-center bg-zinc-100 dark:bg-white/[0.07] text-zinc-600 dark:text-zinc-300 cursor-pointer" aria-label="Close"><X size={16} /></button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl p-4 bg-gradient-to-br from-violet-500 to-purple-900" style={{ color: '#fff' }}><p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'rgba(255,255,255,0.75)' }}>Lifetime spend</p><p className="mt-2 text-xl font-semibold tabular-nums" style={{ color: '#fff' }}>{inr(open.amountSpent)}</p></div>
                                <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500 to-emerald-900" style={{ color: '#fff' }}><p className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'rgba(255,255,255,0.75)' }}>Items bought</p><p className="mt-2 text-xl font-semibold tabular-nums" style={{ color: '#fff' }}>{open.purchasedItems.length}</p></div>
                            </div>

                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Contact</h4>
                                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                                    <div className="flex flex-wrap gap-2">
                                        <a href={`tel:${open.phone}`} className={BTN_LIGHT}><Phone size={13} /> Call</a>
                                        <a href={waLink(open.phone, `Hi ${open.name}, this is New Eco Roses 🌹`)} target="_blank" rel="noopener noreferrer" className={`${BTN} bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20`}><MessageCircle size={13} /> WhatsApp</a>
                                        {open.email && <a href={`mailto:${open.email}`} className={BTN_LIGHT}><Mail size={13} /> Email</a>}
                                    </div>
                                    <button onClick={() => copy(open.phone, 'ph')} className="flex items-center gap-2 text-sm font-mono text-zinc-800 dark:text-zinc-100 cursor-pointer">{open.phone}{copied === 'ph' ? <Check size={13} className="text-emerald-500" /> : <Copy size={12} className="text-zinc-400" />}</button>
                                    <p className="text-xs text-zinc-500 break-all">{open.email || 'No email on file'}</p>
                                </div>
                            </section>

                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Occasions</h4>
                                <div className="rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-2.5 text-sm">
                                    <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-100"><Gift size={14} className="text-zinc-400" />{open.specialDay ? <>{open.specialDayType || 'Special day'}: <b>{fmtDay(open.specialDay)}</b></> : <span className="text-zinc-400">No special day saved</span>}</div>
                                    <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-100"><Calendar size={14} className="text-zinc-400" />{open.dob ? <>Birthday: <b>{fmtDay(open.dob)}</b></> : <span className="text-zinc-400">No date of birth saved</span>}</div>
                                    {open.specialDay && daysUntil(open.specialDay) !== null && daysUntil(open.specialDay)! <= 30 && (
                                        <a href={waLink(open.phone, `Hi ${open.name}, wishing you a lovely ${open.specialDayType || 'special day'} from New Eco Roses! 🌹 Reply to this message for a special offer on flowers & gifts.`)} target="_blank" rel="noopener noreferrer" className={`${BTN} w-full bg-zinc-900 dark:bg-white`}><MessageCircle size={13} className="text-white dark:text-zinc-900" /><span className="text-white dark:text-zinc-900">Send occasion wish on WhatsApp</span></a>
                                    )}
                                </div>
                            </section>

                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Purchased</h4>
                                {open.purchasedItems.length ? <div className="flex flex-wrap gap-2">{open.purchasedItems.map((it, i) => <span key={i} className="px-3 h-7 inline-flex items-center rounded-full bg-zinc-100 dark:bg-white/[0.06] text-xs text-zinc-700 dark:text-zinc-200">{it}</span>)}</div> : <p className="text-sm text-zinc-400">Nothing recorded yet</p>}
                            </section>

                            <section>
                                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Greeting coupon</h4>
                                {open.greetingEmailStatus ? (
                                    <div className="rounded-2xl bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2"><CheckCircle2 size={15} /><span><b>{open.greetingEmailStatus.couponCode}</b> · {open.greetingEmailStatus.discountPercent}% off · {open.greetingEmailStatus.sent ? 'sent' : 'queued'}</span></div>
                                ) : <p className="text-sm text-zinc-400">No coupon issued</p>}
                            </section>

                            {open.notes && <section><h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-400 mb-2.5">Notes</h4><p className="text-sm text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap">{open.notes}</p></section>}
                        </div>
                    </aside>
                </div>
            )}

            <AddCustomerModal open={modalOpen} onClose={() => setModalOpen(false)} onCustomerAdded={() => fetchCustomers()} />
        </div>
    );
}
