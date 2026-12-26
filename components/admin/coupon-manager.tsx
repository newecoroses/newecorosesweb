'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Loader2 } from 'lucide-react';

interface Row {
    code: string;
    description: string;
    type: 'percent' | 'fixed';
    value: string;
    maxDiscount: string;
    minOrder: string;
    expiresAt: string;
    active: boolean;
    listed: boolean;
}

const blank = (): Row => ({ code: '', description: '', type: 'percent', value: '10', maxDiscount: '', minOrder: '', expiresAt: '', active: true, listed: false });

const field = 'w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#bfa81f]';
const label = 'block text-[11px] font-semibold text-zinc-400 mb-1';

/** Create / switch off the promo codes customers can type in the cart and checkout. */
export default function CouponManager() {
    const [rows, setRows] = useState<Row[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/admin/coupons', { cache: 'no-store' });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not load');
                setRows((data.coupons || []).map((c: any): Row => ({
                    code: c.code, description: c.description || '', type: c.type, value: String(c.value),
                    maxDiscount: c.maxDiscount ? String(c.maxDiscount) : '', minOrder: c.minOrder ? String(c.minOrder) : '',
                    expiresAt: c.expiresAt || '', active: c.active !== false, listed: c.listed === true,
                })));
            } catch (e: any) {
                setMsg({ ok: false, text: e.message });
            }
            setLoading(false);
        })();
    }, []);

    const patch = (i: number, p: Partial<Row>) => { setRows(rs => rs.map((r, j) => (j === i ? { ...r, ...p } : r))); setDirty(true); };
    const add = () => { setRows(rs => [...rs, blank()]); setDirty(true); };
    const remove = (i: number) => {
        if (!confirm('Delete this coupon?')) return;
        setRows(rs => rs.filter((_, j) => j !== i));
        setDirty(true);
    };

    const save = async () => {
        setSaving(true);
        setMsg(null);
        try {
            const res = await fetch('/api/admin/coupons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    coupons: rows.map(r => ({
                        code: r.code, description: r.description, type: r.type, value: Number(r.value),
                        maxDiscount: r.maxDiscount ? Number(r.maxDiscount) : undefined,
                        minOrder: r.minOrder ? Number(r.minOrder) : undefined,
                        expiresAt: r.expiresAt || undefined, active: r.active, listed: r.listed,
                    })),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            const dropped = rows.length - data.coupons.length;
            setDirty(false);
            setMsg({ ok: true, text: dropped > 0 ? `Saved. ${dropped} row(s) were skipped (empty code, no value, or a repeated code).` : 'Saved. The codes work on the website right away.' });
        } catch (e: any) {
            setMsg({ ok: false, text: e.message });
        }
        setSaving(false);
    };

    if (loading) return <p className="text-sm text-zinc-400">Loading coupons…</p>;

    return (
        <div className="space-y-4">
            {rows.length === 0 && (
                <p className="text-sm text-zinc-400">No coupon codes yet. Press &ldquo;Add coupon&rdquo; to create one.</p>
            )}

            {rows.map((r, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#0f1118] border border-white/[0.08] space-y-3">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <span className={label}>Code (customers type this)</span>
                            <input className={`${field} uppercase font-semibold tracking-wide`} value={r.code} maxLength={24}
                                placeholder="WELCOME10" onChange={e => patch(i, { code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} />
                        </div>
                        <div>
                            <span className={label}>Type</span>
                            <select className={field} value={r.type} onChange={e => patch(i, { type: e.target.value as Row['type'] })}>
                                <option value="percent">Percent off (%)</option>
                                <option value="fixed">Fixed amount off (₹)</option>
                            </select>
                        </div>
                        <div>
                            <span className={label}>{r.type === 'percent' ? 'Percent (e.g. 10)' : 'Rupees off (e.g. 150)'}</span>
                            <input className={field} type="number" min={1} value={r.value} onChange={e => patch(i, { value: e.target.value })} />
                        </div>
                        <div>
                            <span className={label}>Max discount ₹ (percent only)</span>
                            <input className={field} type="number" min={1} value={r.maxDiscount} disabled={r.type !== 'percent'}
                                placeholder="no limit" onChange={e => patch(i, { maxDiscount: e.target.value })} />
                        </div>
                        <div>
                            <span className={label}>Minimum order ₹</span>
                            <input className={field} type="number" min={1} value={r.minOrder} placeholder="none" onChange={e => patch(i, { minOrder: e.target.value })} />
                        </div>
                        <div>
                            <span className={label}>Last valid day</span>
                            <input className={field} type="date" value={r.expiresAt} onChange={e => patch(i, { expiresAt: e.target.value })} />
                        </div>
                        <div className="col-span-2">
                            <span className={label}>Note for you (optional)</span>
                            <input className={field} value={r.description} maxLength={120} placeholder="e.g. Instagram giveaway" onChange={e => patch(i, { description: e.target.value })} />
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                            <label className="flex items-center gap-2 text-sm text-zinc-200 cursor-pointer select-none">
                                <input type="checkbox" checked={r.active} onChange={e => patch(i, { active: e.target.checked })} className="w-4 h-4 accent-[#bfa81f]" />
                                Active (customers can use it)
                            </label>
                            <label className="flex items-center gap-2 text-sm text-zinc-200 cursor-pointer select-none">
                                <input type="checkbox" checked={r.listed} onChange={e => patch(i, { listed: e.target.checked })} className="w-4 h-4 accent-[#bfa81f]" />
                                Show in &ldquo;View available coupons&rdquo;
                            </label>
                        </div>
                        <button type="button" onClick={() => remove(i)} className="flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer">
                            <Trash2 size={14} /> Delete
                        </button>
                    </div>
                </div>
            ))}

            <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={add}
                    className="flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 cursor-pointer">
                    <Plus size={16} /> Add coupon
                </button>
                <button type="button" onClick={save} disabled={saving || !dirty}
                    className="flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save changes
                </button>
                {msg && <span className={`text-sm ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</span>}
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
                Tick &ldquo;Show in View available coupons&rdquo; to list a code for every customer; leave it unticked for a private code you give out yourself. A coupon replaces the automatic 10% offer (they do not add together). The website checks every code again when the order is placed, so a switched-off or expired code cannot be used.
            </p>
        </div>
    );
}
