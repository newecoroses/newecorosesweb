'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Check, ArrowUpRight, Gift } from 'lucide-react';
import Link from 'next/link';
import DatePicker from '@/components/ui/date-picker';

export interface OccasionReminder {
    id: string;
    title: string;
    recipient: string;
    relationship: string;
    date: string; // YYYY-MM-DD
    notes?: string;
    createdAt: string;
}

const STORAGE_KEY = 'newecoroses_user_reminders';

const RELATIONSHIPS = ['Her', 'Him', 'Wife', 'Husband', 'Girlfriend', 'Boyfriend', 'Mom', 'Dad', 'Friend', 'Sister', 'Brother', 'Colleague', 'Other'];
const OCCASION_TYPES = ['Birthday', 'Anniversary', 'Valentine’s Day', "Mother's Day", "Father's Day", 'Graduation', 'Housewarming', 'Special Date'];

const INK = '#1c1917';
const input =
    'w-full h-12 rounded-2xl border border-transparent bg-[#f6f3ee] hover:bg-[#f1ede6] focus:bg-white focus:border-[#1c1917] px-4 text-[14px] text-[#1c1917] outline-none transition-colors placeholder:text-[#a8a398]';
const label = 'block text-[11px] font-medium text-[#8a857b] mb-2';

function daysUntil(dateStr: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [, month, day] = dateStr.split('-').map(Number);
    const next = new Date(today.getFullYear(), month - 1, day);
    if (next.getTime() < today.getTime()) next.setFullYear(today.getFullYear() + 1);
    return Math.round((next.getTime() - today.getTime()) / 86400000);
}

export default function RemindersModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [reminders, setReminders] = useState<OccasionReminder[]>([]);
    const [view, setView] = useState<'list' | 'add'>('list');

    const [title, setTitle] = useState('Birthday');
    const [recipient, setRecipient] = useState('');
    const [relationship, setRelationship] = useState('Wife');
    const [date, setDate] = useState('');
    const [notes, setNotes] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setReminders(parsed);
            }
        } catch { /* ignore */ }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    const persist = (next: OccasionReminder[]) => {
        setReminders(next);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    };

    const add = (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !recipient.trim()) return;
        persist([{
            id: Date.now().toString(),
            title,
            recipient: recipient.trim(),
            relationship,
            date,
            notes: notes.trim() || undefined,
            createdAt: new Date().toISOString(),
        }, ...reminders]);
        setRecipient(''); setDate(''); setNotes('');
        setSaved(true);
        setTimeout(() => { setSaved(false); setView('list'); }, 800);
    };

    const sorted = [...reminders].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[3px]"
                    />

                    <motion.div
                        role="dialog" aria-modal="true" aria-label="Special dates"
                        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="relative z-50 w-full sm:max-w-[460px] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.5)] flex flex-col max-h-[88vh] sm:max-h-[84vh] overflow-hidden"
                    >
                        {/* grab handle (mobile) */}
                        <span className="sm:hidden mx-auto mt-2.5 mb-1 w-9 h-1 rounded-full bg-black/15" />

                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-5 sm:pt-8 pb-6">
                            <div>
                                <h3 className="font-sans text-[22px] font-semibold text-[#1c1917] tracking-[-0.02em] leading-tight">
                                    {view === 'list' ? 'Special dates' : 'New reminder'}
                                </h3>
                                <p className="text-[13px] text-[#8a857b] mt-1">
                                    {view === 'list' ? `${reminders.length} saved on this device` : 'Birthdays, anniversaries and more'}
                                </p>
                            </div>
                            <button
                                onClick={onClose} aria-label="Close"
                                className="w-10 h-10 -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#8a857b] hover:text-[#1c1917] hover:bg-black/[0.05] transition-colors cursor-pointer"
                            >
                                <X size={19} strokeWidth={1.5} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 sm:px-8 pb-6 overflow-y-auto flex-1">
                            {view === 'list' ? (
                                reminders.length === 0 ? (
                                    <div className="py-14 text-center">
                                        <p className="text-[15px] font-semibold text-[#1c1917]">No reminders yet</p>
                                        <p className="text-[13px] text-[#8a857b] mt-1.5 leading-relaxed max-w-[260px] mx-auto">
                                            Save a birthday or anniversary and it will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-black/[0.06]">
                                        {sorted.map(r => {
                                            const d = daysUntil(r.date);
                                            const soon = d <= 7;
                                            const dt = new Date(r.date + 'T00:00:00');
                                            return (
                                                <li key={r.id} className="flex items-center gap-4 py-4 first:pt-0">
                                                    <div className="w-12 flex-shrink-0 text-left">
                                                        <p className="text-[20px] font-semibold text-[#1c1917] leading-none tabular-nums">{dt.getDate()}</p>
                                                        <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#8a857b] mt-1">{dt.toLocaleString('en-IN', { month: 'short' })}</p>
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-[14.5px] font-semibold text-[#1c1917] truncate">{r.recipient}</p>
                                                        <p className="text-[12px] text-[#8a857b] truncate mt-0.5">{r.title} · {r.relationship}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1 flex-shrink-0">
                                                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium mr-1" style={{ color: soon ? '#1c1917' : '#8a857b' }}>
                                                            {soon && <span className="w-1.5 h-1.5 rounded-full bg-[#1c1917]" />}
                                                            {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d} days`}
                                                        </span>
                                                        <Link
                                                            href={`/shop?relation=${r.relationship.toLowerCase()}`} onClick={onClose} title="Find gifts" aria-label="Find gifts"
                                                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6b665c] hover:text-[#1c1917] hover:bg-black/[0.05] transition-colors"
                                                        >
                                                            <Gift size={16} strokeWidth={1.5} />
                                                        </Link>
                                                        <button
                                                            type="button" onClick={() => persist(reminders.filter(x => x.id !== r.id))} title="Delete" aria-label="Delete reminder"
                                                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#a8a398] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                                        >
                                                            <Trash2 size={15} strokeWidth={1.5} />
                                                        </button>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )
                            ) : (
                                <form onSubmit={add} className="space-y-5">
                                    <div>
                                        <span className={label}>Occasion</span>
                                        <div className="flex flex-wrap gap-2">
                                            {OCCASION_TYPES.map(o => (
                                                <button
                                                    key={o} type="button" onClick={() => setTitle(o)}
                                                    className={`h-9 px-4 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${title === o ? 'bg-[#1c1917]' : 'bg-[#f6f3ee] text-[#57534e] hover:bg-[#ede8df]'}`}
                                                    style={title === o ? { color: '#ffffff' } : undefined}
                                                >
                                                    {o}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className={label} htmlFor="rem-name">Name</label>
                                            <input id="rem-name" required type="text" placeholder="Priya" value={recipient} onChange={e => setRecipient(e.target.value)} className={input} maxLength={60} />
                                        </div>
                                        <div>
                                            <label className={label} htmlFor="rem-rel">Relation</label>
                                            <select id="rem-rel" value={relationship} onChange={e => setRelationship(e.target.value)} className={`${input} cursor-pointer`}>
                                                {RELATIONSHIPS.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <span className={label}>Date</span>
                                        <DatePicker soft value={date} onChange={setDate} placeholder="Select date" />
                                    </div>

                                    <div>
                                        <label className={label} htmlFor="rem-notes">Note (optional)</label>
                                        <input id="rem-notes" type="text" placeholder="Loves red roses" value={notes} onChange={e => setNotes(e.target.value)} className={input} maxLength={100} />
                                    </div>

                                    <button
                                        type="submit" disabled={saved || !date || !recipient.trim()}
                                        className="w-full h-12 rounded-full text-[13px] font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-40 active:scale-[0.99] cursor-pointer"
                                        style={{ background: saved ? '#16a34a' : INK, color: '#ffffff' }}
                                    >
                                        {saved ? <><Check size={16} /> Saved</> : 'Save reminder'}
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-6 sm:px-8 py-4 border-t border-black/[0.06] flex items-center justify-between">
                            {view === 'list' ? (
                                <>
                                    <button
                                        type="button" onClick={() => setView('add')}
                                        className="inline-flex items-center gap-2 h-11 px-5 rounded-full text-[12.5px] font-semibold tracking-wide transition-colors cursor-pointer"
                                        style={{ background: INK, color: '#ffffff' }}
                                    >
                                        <Plus size={15} strokeWidth={2} /> Add reminder
                                    </button>
                                    <Link href="/shop" onClick={onClose} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#6b665c] hover:text-[#1c1917] transition-colors">
                                        Browse gifts <ArrowUpRight size={14} strokeWidth={1.6} />
                                    </Link>
                                </>
                            ) : (
                                <button type="button" onClick={() => setView('list')} className="text-[12.5px] font-medium text-[#6b665c] hover:text-[#1c1917] transition-colors cursor-pointer">
                                    ← Back to reminders
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
