'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, ChevronUp, ChevronDown, FileText, ExternalLink } from 'lucide-react';
import { DEFAULT_SEO_HEADING, type SeoPost } from '@/lib/seo-types';

const newId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export default function AdminSeoPage() {
    const [heading, setHeading] = useState(DEFAULT_SEO_HEADING);
    const [posts, setPosts] = useState<SeoPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/admin/seo', { cache: 'no-store' });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not load');
                setHeading(data.heading || DEFAULT_SEO_HEADING);
                setPosts(data.posts || []);
            } catch (e: any) {
                setMsg({ ok: false, text: e.message });
            }
            setLoading(false);
        })();
    }, []);

    const update = (id: string, patch: Partial<SeoPost>) => {
        setPosts(ps => ps.map(p => (p.id === id ? { ...p, ...patch } : p)));
        setDirty(true);
    };
    const move = (i: number, dir: -1 | 1) => {
        setPosts(ps => {
            const j = i + dir;
            if (j < 0 || j >= ps.length) return ps;
            const c = [...ps];
            [c[i], c[j]] = [c[j], c[i]];
            return c;
        });
        setDirty(true);
    };
    const add = () => {
        setPosts(ps => [...ps, { id: newId(), title: '', body: '', published: true }]);
        setDirty(true);
    };
    const remove = (id: string) => {
        if (!confirm('Delete this post?')) return;
        setPosts(ps => ps.filter(p => p.id !== id));
        setDirty(true);
    };

    const save = async () => {
        setSaving(true);
        setMsg(null);
        try {
            const res = await fetch('/api/admin/seo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ heading, posts }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Save failed');
            setPosts(data.content.posts);
            setHeading(data.content.heading);
            setDirty(false);
            setMsg({ ok: true, text: 'Saved. It shows at the bottom of the website within a few minutes.' });
        } catch (e: any) {
            setMsg({ ok: false, text: e.message });
        }
        setSaving(false);
    };

    const field = 'w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors placeholder:text-gray-600';

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-800/80 rounded-xl flex items-center justify-center">
                        <FileText size={20} className="text-zinc-100" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">SEO Content</h1>
                        <p className="text-gray-400 text-sm mt-0.5">Articles shown only at the very bottom of every page, for Google</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <a href="/#journal" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm px-3 py-2.5">
                        <ExternalLink size={14} /> View
                    </a>
                    <button onClick={save} disabled={saving || !dirty}
                        className="flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] disabled:opacity-40 text-black font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                        <Save size={15} /> {saving ? 'Saving…' : 'Save'}
                    </button>
                </div>
            </div>

            {msg && (
                <div className={`text-sm rounded-xl px-4 py-3 mb-4 border ${msg.ok ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {msg.text}
                </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-5 text-sm text-gray-400 leading-relaxed">
                <p className="text-gray-300 font-medium mb-1">How to write</p>
                <p>Write normally. Leave a blank line between paragraphs. Start a line with <code className="text-zinc-200">## </code> for a sub-heading, with <code className="text-zinc-200">- </code> for a bullet, and use <code className="text-zinc-200">[text](/shop)</code> for a link. Use real, useful text about your products and city (for example "luxury rose bouquets in India"). Do not stuff keywords, since Google penalises that.</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-5">
                <label className="text-gray-400 text-xs uppercase tracking-wider font-medium block mb-1.5">Section title</label>
                <input value={heading} maxLength={80} onChange={e => { setHeading(e.target.value); setDirty(true); }} className={field} />
            </div>

            {loading ? (
                <div className="space-y-3">{[0, 1].map(i => <div key={i} className="h-40 bg-gray-900 rounded-2xl animate-pulse" />)}</div>
            ) : (
                <div className="space-y-4">
                    {posts.length === 0 && <div className="text-center text-gray-500 py-12 bg-gray-900 border border-gray-800 rounded-2xl">No posts yet. Add your first one.</div>}
                    {posts.map((p, i) => (
                        <div key={p.id} className={`bg-gray-900 border border-gray-800 rounded-2xl p-5 ${!p.published ? 'opacity-60' : ''}`}>
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-gray-500 text-xs">Post {i + 1}</span>
                                <div className="flex items-center gap-1">
                                    <label className="flex items-center gap-2 text-gray-300 text-xs mr-3 cursor-pointer">
                                        <input type="checkbox" checked={p.published} onChange={e => update(p.id, { published: e.target.checked })} className="w-4 h-4 accent-zinc-400" />
                                        Published
                                    </label>
                                    <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1.5 text-gray-500 hover:text-white disabled:opacity-30" aria-label="Move up"><ChevronUp size={16} /></button>
                                    <button onClick={() => move(i, 1)} disabled={i === posts.length - 1} className="p-1.5 text-gray-500 hover:text-white disabled:opacity-30" aria-label="Move down"><ChevronDown size={16} /></button>
                                    <button onClick={() => remove(p.id)} className="p-1.5 text-gray-500 hover:text-red-400" aria-label="Delete"><Trash2 size={15} /></button>
                                </div>
                            </div>
                            <input value={p.title} maxLength={140} onChange={e => update(p.id, { title: e.target.value })} placeholder="Title, e.g. Luxury rose bouquets in India" className={`${field} mb-3`} />
                            <textarea value={p.body} onChange={e => update(p.id, { body: e.target.value })} rows={10} placeholder="Write your article here…" className={`${field} leading-relaxed`} />
                            <p className="text-gray-600 text-xs mt-1.5">{p.body.trim().split(/\s+/).filter(Boolean).length} words</p>
                        </div>
                    ))}
                    <button onClick={add} className="w-full flex items-center justify-center gap-2 border border-dashed border-gray-700 hover:border-gray-500 text-gray-300 rounded-2xl py-4 text-sm transition-colors">
                        <Plus size={16} /> Add post
                    </button>
                </div>
            )}
        </div>
    );
}
