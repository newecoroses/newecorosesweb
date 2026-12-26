'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, X } from 'lucide-react';

const INK = '#1c1917';
const GOLD = '#bfa81f';

// Rotating hint inside the search box
const HINTS = [
    'birthday flowers',
    'anniversary roses',
    'luxury bouquets',
    'chocolate bouquets',
    'gift hampers',
    'same day delivery',
];

const QUICK = [
    { label: 'Birthday', q: 'birthday' },
    { label: 'Anniversary', q: 'anniversary' },
    { label: 'Roses', q: 'rose' },
    { label: 'Chocolates', q: 'chocolate' },
    { label: 'Hampers', q: 'hamper' },
];

function useHint(paused: boolean) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (paused) return;
        const t = setInterval(() => setI(v => (v + 1) % HINTS.length), 2600);
        return () => clearInterval(t);
    }, [paused]);
    return HINTS[i];
}

/**
 * Navbar search.
 *  - xl screens and up: a wide search box inside the navbar (like the reference).
 *  - smaller screens: a search icon that opens a search panel under the navbar.
 */
export default function NavSearch() {
    const router = useRouter();
    const pathname = usePathname();
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);
    const panelInput = useRef<HTMLInputElement>(null);
    const hint = useHint(focused || query.length > 0);

    useEffect(() => { setPanelOpen(false); }, [pathname]);
    useEffect(() => { if (panelOpen) setTimeout(() => panelInput.current?.focus(), 50); }, [panelOpen]);

    const go = (q: string) => {
        const t = q.trim();
        if (!t) return;
        setPanelOpen(false);
        router.push(`/shop?search=${encodeURIComponent(t)}`);
    };

    return (
        <>
            {/* Wide box (desktop) */}
            <form
                onSubmit={e => { e.preventDefault(); go(query); }}
                role="search"
                className="hidden xl:flex relative items-center flex-1 min-w-[220px] max-w-[460px] h-[46px] rounded-[12px] bg-[#f7f7f7] border border-black/[0.09] hover:border-black/[0.2] focus-within:bg-white focus-within:border-[#bfa81f] focus-within:shadow-[0_0_0_3px_rgba(191,168,31,0.15)] transition-all"
            >
                <Search size={21} strokeWidth={1.7} className="absolute left-4 pointer-events-none" style={{ color: GOLD }} />
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    aria-label="Search gifts and flowers"
                    className="w-full h-full bg-transparent pl-12 pr-3 text-[15px] outline-none"
                    style={{ color: INK }}
                />
                {!query && !focused && (
                    <span key={hint} className="absolute left-12 right-3 truncate pointer-events-none text-[15px] animate-[fadeHint_.5s_ease]" style={{ color: '#78716c' }}>
                        Search &ldquo;{hint}&rdquo; or more
                    </span>
                )}
                {!query && focused && (
                    <span className="absolute left-12 pointer-events-none text-[15px]" style={{ color: '#a8a29e' }}>Search flowers, gifts…</span>
                )}
            </form>

            {/* Icon (smaller screens) */}
            <button
                type="button"
                onClick={() => setPanelOpen(o => !o)}
                aria-label="Search"
                aria-expanded={panelOpen}
                className="xl:hidden ml-auto lg:ml-0 w-[38px] h-[38px] rounded-full flex items-center justify-center hover:bg-black/[0.04] transition-colors cursor-pointer flex-shrink-0"
                style={{ color: INK }}
            >
                {panelOpen ? <X size={20} strokeWidth={1.9} /> : <Search size={20} strokeWidth={1.9} />}
            </button>

            {/* Panel under the navbar (smaller screens) */}
            {panelOpen && (
                <div
                    className="xl:hidden fixed left-0 right-0 z-40 bg-white border-b border-black/[0.08] shadow-[0_14px_30px_rgba(0,0,0,0.10)]"
                    style={{ top: 'var(--mega-menu-top, 62px)' }}
                >
                    <div className="max-w-2xl mx-auto px-4 py-3.5">
                        <form onSubmit={e => { e.preventDefault(); go(query); }} role="search" className="relative flex items-center h-[46px] rounded-xl bg-[#f7f7f7] border border-black/[0.09] focus-within:border-[#bfa81f] focus-within:bg-white transition-colors">
                            <Search size={19} strokeWidth={1.8} className="absolute left-3.5 pointer-events-none" style={{ color: GOLD }} />
                            <input
                                ref={panelInput}
                                type="text"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder={`Search "${hint}" or more`}
                                aria-label="Search gifts and flowers"
                                className="w-full h-full bg-transparent pl-11 pr-3 text-[15px] outline-none"
                                style={{ color: INK }}
                            />
                        </form>
                        <div className="flex flex-wrap gap-2 mt-3">
                            {QUICK.map(c => (
                                <Link key={c.q} href={`/shop?search=${encodeURIComponent(c.q)}`} className="px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border border-black/[0.12] hover:border-[#bfa81f] transition-colors" style={{ color: INK }}>
                                    {c.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <style>{`@keyframes fadeHint { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </>
    );
}
