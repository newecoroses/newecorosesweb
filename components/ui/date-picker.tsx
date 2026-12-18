'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (v: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    const [y, m, d] = v.split('-').map(Number);
    return { y, m: m - 1, d };
};

interface Props {
    value: string;               // YYYY-MM-DD or ''
    onChange: (v: string) => void;
    placeholder?: string;
    max?: string;                // YYYY-MM-DD
    min?: string;
    align?: 'left' | 'right';
    className?: string;
    /** Flat cream field (used inside compact panels). */
    soft?: boolean;
    /** White field with a thin outline (profile forms). */
    outlined?: boolean;
}

export default function DatePicker({ value, onChange, placeholder = 'Select date', max, min, align = 'left', className = '', soft = false, outlined = false }: Props) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const sel = parse(value);
    const now = new Date();
    const [view, setView] = useState({ y: sel?.y ?? now.getFullYear(), m: sel?.m ?? now.getMonth() });

    useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
    }, [open]);

    const cells = useMemo(() => {
        const first = new Date(view.y, view.m, 1).getDay();
        const total = new Date(view.y, view.m + 1, 0).getDate();
        const out: (number | null)[] = Array(first).fill(null);
        for (let d = 1; d <= total; d++) out.push(d);
        return out;
    }, [view]);

    const disabled = (d: number) => {
        const iso = toIso(view.y, view.m, d);
        return (!!max && iso > max) || (!!min && iso < min);
    };

    const shift = (delta: number) => {
        setView(v => {
            const t = v.m + delta;
            return { y: v.y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
        });
    };

    const years = useMemo(() => {
        const maxY = max ? parse(max)?.y ?? now.getFullYear() + 5 : now.getFullYear() + 5;
        const minY = min ? parse(min)?.y ?? 1920 : 1920;
        const list: number[] = [];
        for (let y = maxY; y >= minY; y--) list.push(y);
        return list;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [max, min]);

    const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
    const label = sel ? new Date(sel.y, sel.m, sel.d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

    return (
        <div ref={ref} className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => {
                    if (!open) setView({ y: sel?.y ?? now.getFullYear(), m: sel?.m ?? now.getMonth() });
                    setOpen(o => !o);
                }}
                aria-haspopup="dialog"
                aria-expanded={open}
                className={outlined
                    ? `w-full h-[52px] rounded-xl border bg-white px-4 flex items-center gap-3 text-left text-[14px] transition-colors cursor-pointer ${open ? 'border-[#1c1917]' : 'border-black/[0.14] hover:border-black/30'}`
                    : soft
                    ? `w-full h-12 rounded-2xl border px-4 flex items-center gap-3 text-left text-[14px] transition-colors cursor-pointer ${open ? 'border-[#1c1917] bg-white' : 'border-transparent bg-[#f6f3ee] hover:bg-[#f1ede6]'}`
                    : `w-full h-[52px] rounded-2xl border bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] px-4 flex items-center gap-3 text-left text-[14px] transition-all cursor-pointer ${open ? 'border-[#bfa81f] ring-4 ring-[#bfa81f]/10' : 'border-black/[0.09] hover:border-black/20'}`}
            >
                <CalendarDays size={16} strokeWidth={1.5} className={`flex-shrink-0 ${soft || outlined ? 'text-[#8a857b]' : 'text-[#bfa81f]'}`} />
                <span className={`flex-1 truncate ${sel ? 'text-[#1c1917]' : 'text-[#b3aea5]'}`}>{label || placeholder}</span>
                {sel && (
                    <span
                        role="button"
                        aria-label="Clear date"
                        onClick={e => { e.stopPropagation(); onChange(''); }}
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#a09b91] hover:text-[#1c1917] hover:bg-black/[0.05]"
                    >
                        <X size={13} />
                    </span>
                )}
            </button>

            {open && (
                <div
                    role="dialog"
                    aria-label="Choose a date"
                    className={`absolute z-50 mt-2 w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-black/[0.07] shadow-[0_24px_60px_-20px_rgba(28,25,23,0.35)] p-4 ${align === 'right' ? 'right-0' : 'left-0'}`}
                >
                    <div className="flex items-center gap-1 mb-3">
                        <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="w-9 h-9 rounded-full flex items-center justify-center text-[#6b665c] hover:bg-black/[0.05] cursor-pointer"><ChevronLeft size={16} /></button>
                        <div className="flex-1 flex items-center justify-center gap-1">
                            <select
                                value={view.m}
                                onChange={e => setView(v => ({ ...v, m: Number(e.target.value) }))}
                                className="bg-transparent text-[14px] font-semibold text-[#1c1917] outline-none cursor-pointer hover:text-[#bfa81f] appearance-none text-center"
                                aria-label="Month"
                            >
                                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                            </select>
                            <select
                                value={view.y}
                                onChange={e => setView(v => ({ ...v, y: Number(e.target.value) }))}
                                className="bg-transparent text-[14px] font-semibold text-[#1c1917] outline-none cursor-pointer hover:text-[#bfa81f] appearance-none text-center"
                                aria-label="Year"
                            >
                                {!years.includes(view.y) && <option value={view.y}>{view.y}</option>}
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                        <button type="button" onClick={() => shift(1)} aria-label="Next month" className="w-9 h-9 rounded-full flex items-center justify-center text-[#6b665c] hover:bg-black/[0.05] cursor-pointer"><ChevronRight size={16} /></button>
                    </div>

                    <div className="grid grid-cols-7 mb-1">
                        {DAYS.map(d => <div key={d} className="h-8 flex items-center justify-center text-[10.5px] font-semibold uppercase tracking-wider text-[#a09b91]">{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-y-1">
                        {cells.map((d, i) => {
                            if (d === null) return <div key={`e${i}`} />;
                            const iso = toIso(view.y, view.m, d);
                            const isSel = iso === value;
                            const isToday = iso === todayIso;
                            const off = disabled(d);
                            return (
                                <button
                                    key={d}
                                    type="button"
                                    disabled={off}
                                    onClick={() => { onChange(iso); setOpen(false); }}
                                    className={`h-9 w-9 mx-auto rounded-full text-[13px] font-medium flex items-center justify-center transition-colors
                                        ${isSel ? 'bg-[#1c1917]' : isToday ? 'ring-1 ring-[#bfa81f] text-[#1c1917] hover:bg-[#bfa81f]/10' : 'text-[#1c1917] hover:bg-black/[0.05]'}
                                        ${off ? 'opacity-25 cursor-not-allowed hover:bg-transparent' : 'cursor-pointer'}`}
                                    style={isSel ? { color: '#ffffff' } : undefined}
                                >
                                    {d}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-black/[0.06]">
                        <button type="button" onClick={() => { onChange(''); setOpen(false); }} className="text-[12.5px] font-semibold text-[#8a857b] hover:text-[#1c1917] cursor-pointer">Clear</button>
                        <button
                            type="button"
                            disabled={!!max && todayIso > max}
                            onClick={() => { onChange(todayIso); setOpen(false); }}
                            className="text-[12.5px] font-semibold text-[#bfa81f] hover:text-[#a89216] disabled:opacity-30 cursor-pointer"
                        >
                            Today
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
