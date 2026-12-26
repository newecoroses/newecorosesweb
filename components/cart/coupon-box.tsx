'use client';

import { useEffect, useState } from 'react';
import { Tag, Loader2, X, CheckCircle2, ChevronDown } from 'lucide-react';

interface Listed {
    code: string;
    description: string;
    type: 'percent' | 'fixed';
    value: number;
    maxDiscount?: number;
    minOrder?: number;
}

interface Props {
    subtotal: number;
    applied: boolean;
    code: string;
    discount: number;
    busy: boolean;
    message: { ok: boolean; text: string } | null;
    onApply: (code: string) => Promise<boolean>;
    onRemove: () => void;
    /** The storewide 10% offer. It lives inside "View available coupons" like any other coupon. */
    offer?: { amount: number; applied: boolean; onApply: () => void; onRemove: () => void } | null;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function savingFor(c: Listed, subtotal: number): number {
    let a = c.type === 'percent' ? Math.round(subtotal * (c.value / 100)) : Math.round(c.value);
    if (c.type === 'percent' && c.maxDiscount) a = Math.min(a, c.maxDiscount);
    return Math.max(0, Math.min(a, subtotal));
}

/** Coupon area: type a code, or open "View available coupons" and press Apply on one. */
export default function CouponBox({ subtotal, applied, code, discount, busy, message, onApply, onRemove, offer }: Props) {
    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);
    const [list, setList] = useState<Listed[] | null>(null);
    const [applyingCode, setApplyingCode] = useState('');

    useEffect(() => {
        if (!open || list) return;
        let cancelled = false;
        fetch('/api/coupon/available', { cache: 'no-store' })
            .then(r => r.json())
            .then(d => { if (!cancelled) setList(d.coupons || []); })
            .catch(() => { if (!cancelled) setList([]); });
        return () => { cancelled = true; };
    }, [open, list]);

    const appliedRow = (title: string, sub: string, onClick: () => void) => (
        <div className="border rounded-[16px] p-3.5 flex items-center justify-between gap-3 bg-emerald-50/80 border-emerald-200">
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 bg-emerald-100 text-emerald-700 border-emerald-200">
                    <CheckCircle2 size={16} className="stroke-[2.3]" />
                </div>
                <div className="min-w-0">
                    <div className="text-[13px] font-bold tracking-tight text-emerald-900 truncate">{title}</div>
                    <p className="text-[11px] font-medium leading-tight text-emerald-700">{sub}</p>
                </div>
            </div>
            <button
                type="button"
                onClick={onClick}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer flex-shrink-0"
            >
                Remove
            </button>
        </div>
    );

    if (applied) return appliedRow(`Coupon ${code} applied`, `Saving ${inr(discount)} on this order`, onRemove);
    if (offer?.applied) return appliedRow('10% Discount Applied', `Saving ${inr(offer.amount)} on this order`, offer.onRemove);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const ok = await onApply(value);
        if (ok) { setValue(''); setOpen(false); }
    };

    const applyListed = async (c: string) => {
        setApplyingCode(c);
        const ok = await onApply(c);
        setApplyingCode('');
        if (ok) setOpen(false);
    };

    const rowBtn = 'px-3.5 h-8 rounded-lg text-xs font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white transition-colors cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 flex-shrink-0';
    const hasAny = (list && list.length > 0) || (offer && offer.amount > 0);

    return (
        <div className="border rounded-[16px] p-3.5 bg-white border-black/[0.08] shadow-2xs">
            <form onSubmit={submit} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 bg-gray-100 text-black border-black/[0.08]">
                    <Tag size={15} className="stroke-[2.3]" />
                </div>
                <input
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value.toUpperCase())}
                    placeholder="Have a coupon code? Enter it here"
                    aria-label="Coupon code"
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={24}
                    className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-black/[0.12] bg-[#fafafa] text-[13px] font-semibold tracking-wide text-[#111] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#888] outline-none focus:border-[#bfa81f] focus:bg-white"
                />
                <button
                    type="submit"
                    disabled={busy || !value.trim()}
                    className="px-4 h-9 rounded-lg text-xs font-bold bg-[#bfa81f] hover:bg-[#a89216] text-white transition-colors cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 flex-shrink-0"
                >
                    {busy && !applyingCode ? <Loader2 size={14} className="animate-spin" /> : null}
                    Apply
                </button>
            </form>

            {message && !message.ok && (
                <p className="mt-2 ml-[42px] text-[11.5px] font-medium flex items-center gap-1 text-rose-600">
                    <X size={12} className="stroke-[2.6] flex-shrink-0" />
                    {message.text}
                </p>
            )}

            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                className="mt-2.5 ml-[42px] inline-flex items-center gap-1 text-[12px] font-bold text-[#9a8514] hover:text-[#7d6c10] cursor-pointer"
            >
                View available coupons
                <ChevronDown size={14} className={`stroke-[2.6] transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="mt-2.5 space-y-2">
                    {list === null && <p className="text-[12px] text-[#777] ml-[42px]">Loading…</p>}
                    {list !== null && !hasAny && <p className="text-[12px] text-[#777] ml-[42px]">No coupons are available right now.</p>}

                    {offer && offer.amount > 0 && (
                        <div className="rounded-xl border border-dashed border-[#bfa81f]/60 bg-[#fffdf3] p-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <span className="inline-block text-[11px] font-extrabold tracking-wider text-[#7d6c10] bg-[#bfa81f]/15 px-2 py-0.5 rounded">10% OFF</span>
                                <p className="mt-1 text-[12.5px] font-bold text-[#111]">10% off, up to ₹120</p>
                                <p className="text-[11px] font-medium text-[#666]">Save {inr(offer.amount)} on your order</p>
                            </div>
                            <button type="button" onClick={offer.onApply} className={rowBtn}>Apply</button>
                        </div>
                    )}

                    {(list || []).map(c => {
                        const need = c.minOrder && subtotal < c.minOrder ? c.minOrder - subtotal : 0;
                        const save = savingFor(c, subtotal);
                        return (
                            <div key={c.code} className="rounded-xl border border-dashed border-[#bfa81f]/60 bg-[#fffdf3] p-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-block text-[11px] font-extrabold tracking-wider text-[#7d6c10] bg-[#bfa81f]/15 px-2 py-0.5 rounded">{c.code}</span>
                                    <p className="mt-1 text-[12.5px] font-bold text-[#111]">
                                        {c.type === 'percent' ? `${c.value}% off${c.maxDiscount ? `, up to ${inr(c.maxDiscount)}` : ''}` : `${inr(c.value)} off`}
                                    </p>
                                    <p className="text-[11px] font-medium text-[#666]">
                                        {need > 0
                                            ? `Add ${inr(need)} more to use this`
                                            : c.description || (save > 0 ? `Save ${inr(save)} on your order` : '')}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    disabled={need > 0 || busy}
                                    onClick={() => applyListed(c.code)}
                                    className={rowBtn}
                                >
                                    {applyingCode === c.code ? <Loader2 size={14} className="animate-spin" /> : null}
                                    Apply
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
