'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Package,
    FolderOpen,
    Calendar,
    Users,
    Star,
    Image as ImageIcon,
    Settings,
    MessageSquare,
    Shield,
    LogOut,
    Menu,
    X,
    Megaphone,
    Sparkles,
    BarChart3,
    UserCheck,
    ShoppingBag,
    ArrowUpRight,
    Search,
    Tag,
    FlaskConical,
    TriangleAlert,
    CornerDownLeft,
} from 'lucide-react';
import { ThemeToggle } from '@/components/admin/ui/theme-toggle';

interface NavItem {
    href: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
    badge?: string;
    exact?: boolean;
    keywords?: string;
}

interface NavGroup {
    group: string;
    items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        group: 'Overview',
        items: [
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true, keywords: 'home overview stats' },
            { href: '/admin/analytics', label: 'Analytics', icon: BarChart3, keywords: 'traffic visitors reports' },
        ],
    },
    {
        group: 'Sales',
        items: [
            { href: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: 'Live', keywords: 'deliveries payments' },
            { href: '/admin/customers', label: 'Customers', icon: Users, keywords: 'clients people crm' },
            { href: '/admin/inventory', label: 'Inventory', icon: Package, keywords: 'stock' },
            { href: '/admin/discounts', label: 'Discounts', icon: Tag, keywords: 'coupons offers promo' },
        ],
    },
    {
        group: 'Catalog',
        items: [
            { href: '/admin/products', label: 'Products', icon: Package, keywords: 'items bouquets prices' },
            { href: '/admin/collections', label: 'Collections', icon: FolderOpen, keywords: 'categories' },
            { href: '/admin/celebrations', label: 'Celebrations', icon: Calendar, keywords: 'occasions birthday' },
            { href: '/admin/relationships', label: 'Relationships', icon: Users, keywords: 'for her him' },
            { href: '/admin/featured', label: 'Featured Picks', icon: Sparkles, keywords: 'best picks homepage' },
        ],
    },
    {
        group: 'Marketing',
        items: [
            { href: '/admin/banners', label: 'Banners Slider', icon: ImageIcon, keywords: 'hero slides' },
            { href: '/admin/announcements', label: 'Announcements', icon: Megaphone, keywords: 'notice bar' },
            { href: '/admin/testimonials', label: 'Customer Reviews', icon: Star, keywords: 'testimonials ratings' },
        ],
    },
    {
        group: 'System',
        items: [
            { href: '/admin/staff', label: 'Staff Management', icon: UserCheck, keywords: 'team accounts permissions' },
            { href: '/admin/whatsapp', label: 'WhatsApp Automation', icon: MessageSquare, keywords: 'messages' },
            { href: '/admin/banned-words', label: 'Banned Words', icon: Shield, keywords: 'moderation' },
            { href: '/admin/settings', label: 'Site Settings', icon: Settings, keywords: 'config' },
            { href: '/admin/testing', label: 'Payment Sandbox', icon: FlaskConical, badge: '₹1', keywords: 'razorpay test' },
        ],
    },
];

const ALL_ITEMS = NAV_GROUPS.flatMap(g => g.items);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [legacyPassword, setLegacyPassword] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchIdx, setSearchIdx] = useState(0);

    // Session check — done on the server (signed HttpOnly cookie), not a browser cookie
    useEffect(() => {
        if (pathname === '/admin/login') {
            setLoading(false);
            return;
        }
        let cancelled = false;
        (async () => {
            try {
                const res = await fetch('/api/admin/auth', { cache: 'no-store' });
                const data = await res.json();
                if (cancelled) return;
                if (!data?.authenticated) {
                    router.replace('/admin/login');
                    return;
                }
                setLegacyPassword(!!data.legacyPassword);
            } catch {
                if (!cancelled) router.replace('/admin/login');
                return;
            }
            if (!cancelled) setLoading(false);
        })();
        return () => {
            cancelled = true;
        };
    }, [pathname, router]);

    // ⌘K / Ctrl+K command palette, Esc to close
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSearchOpen(prev => !prev);
            }
            if (e.key === 'Escape') setSearchOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => {
        if (searchOpen) {
            setSearchQuery('');
            setSearchIdx(0);
        }
    }, [searchOpen]);

    // close the mobile drawer on navigation
    useEffect(() => {
        setSidebarOpen(false);
    }, [pathname]);

    const handleLogout = async () => {
        try {
            await fetch('/api/admin/auth', { method: 'DELETE' });
        } catch {
            /* ignore */
        }
        try {
            const { supabase } = await import('@/lib/supabase');
            await supabase.auth.signOut();
        } catch {
            /* ignore */
        }
        router.replace('/admin/login');
    };

    const currentItem = useMemo(
        () => ALL_ITEMS.find(item => (item.exact ? pathname === item.href : pathname.startsWith(item.href))),
        [pathname]
    );

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return ALL_ITEMS;
        return ALL_ITEMS.filter(i => i.label.toLowerCase().includes(q) || i.href.includes(q) || (i.keywords || '').includes(q));
    }, [searchQuery]);

    if (pathname === '/admin/login') return <>{children}</>;

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-[#090a0f] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#f6f5f2] dark:bg-[#090a0f] text-zinc-900 dark:text-zinc-100 flex overflow-hidden font-sans">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
            )}

            {/* ── Sidebar ─────────────────────────────────────────── */}
            <aside
                className={`fixed top-0 left-0 bottom-0 w-[268px] bg-white dark:bg-[#0d0f17] border-r border-black/[0.06] dark:border-white/[0.07] z-50 flex flex-col transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 lg:static lg:z-auto`}
            >
                {/* Brand */}
                <div className="h-[72px] px-5 flex items-center justify-between flex-shrink-0">
                    <Link href="/admin" className="flex items-center gap-3 select-none min-w-0">
                        <span className="w-10 h-10 rounded-full bg-white ring-1 ring-black/10 dark:ring-white/15 overflow-hidden flex items-center justify-center flex-shrink-0 p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/favicon_io/android-chrome-192x192.png"
                                alt="New Eco Roses"
                                className="w-full h-full object-contain rounded-full"
                            />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-serif text-[13px] font-bold tracking-[0.22em] text-zinc-900 dark:text-white truncate">NEW ECO ROSES</span>
                            <span className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-400">Admin</span>
                            </span>
                        </span>
                    </Link>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer" aria-label="Close menu">
                        <X size={18} />
                    </button>
                </div>

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto py-2 px-3.5 space-y-5 no-scrollbar">
                    {NAV_GROUPS.map(group => (
                        <div key={group.group}>
                            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">{group.group}</p>
                            <div className="space-y-0.5">
                                {group.items.map(item => {
                                    const Icon = item.icon;
                                    const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group flex items-center gap-3 h-10 px-3 rounded-2xl text-[13px] transition-all duration-200 cursor-pointer ${
                                                active
                                                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-semibold shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)]'
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-white font-medium'
                                            }`}
                                        >
                                            <Icon size={17} strokeWidth={active ? 2.1 : 1.7} className="flex-shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                            {item.badge && (
                                                <span
                                                    className={`ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                                                        active
                                                            ? 'bg-white/20 text-white dark:bg-black/10 dark:text-zinc-900'
                                                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    }`}
                                                >
                                                    {item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Profile */}
                <div className="p-3.5 flex-shrink-0">
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06]">
                        <span className="w-9 h-9 rounded-full bg-white ring-1 ring-black/10 dark:ring-white/15 overflow-hidden flex items-center justify-center flex-shrink-0 p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-contain rounded-full" />
                        </span>
                        <span className="flex-1 min-w-0">
                            <span className="block text-xs font-bold text-zinc-900 dark:text-white truncate">Store Admin</span>
                            <span className="block text-[10px] text-zinc-500 truncate">Full access</span>
                        </span>
                        <button
                            onClick={handleLogout}
                            title="Sign out"
                            aria-label="Sign out"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                            <LogOut size={15} />
                        </button>
                    </div>
                    <p className="mt-3 text-center text-[10px] text-zinc-400 dark:text-zinc-600">Designed by Aditya Choudhury</p>
                </div>
            </aside>

            {/* ── Main ────────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-[72px] bg-white/80 dark:bg-[#0d0f17]/80 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between px-4 sm:px-6 gap-3 sticky top-0 z-30 flex-shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer" aria-label="Open menu">
                            <Menu size={20} />
                        </button>
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">Admin</p>
                            <h1 className="text-[17px] font-semibold text-zinc-900 dark:text-white truncate leading-tight">{currentItem?.label ?? 'Dashboard'}</h1>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="hidden md:flex items-center gap-3 h-10 px-4 w-full max-w-sm rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-transparent hover:border-black/10 dark:hover:border-white/15 text-xs text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
                    >
                        <Search size={14} />
                        <span className="truncate">Jump to a page or tool…</span>
                        <kbd className="ml-auto text-[10px] px-1.5 py-0.5 rounded-md bg-white dark:bg-white/10 border border-black/10 dark:border-white/10 font-mono">⌘K</kbd>
                    </button>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-white/[0.06] cursor-pointer"
                            aria-label="Search"
                        >
                            <Search size={16} />
                        </button>
                        <div className="hidden lg:flex items-center gap-2 h-10 px-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Store live
                        </div>
                        <ThemeToggle />
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-zinc-900 dark:bg-white text-xs font-semibold transition-all hover:opacity-90 cursor-pointer"
                        >
                            <span className="text-white dark:text-zinc-900">Live Site</span>
                            <ArrowUpRight size={14} className="text-white dark:text-zinc-900" />
                        </a>
                    </div>
                </header>

                {legacyPassword && (
                    <div className="flex items-start sm:items-center gap-3 px-4 sm:px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs">
                        <TriangleAlert size={15} className="flex-shrink-0 mt-0.5 sm:mt-0" />
                        <span className="leading-relaxed">
                            Your admin password is still the old built-in one. Add <b>ADMIN_PASSWORD</b> in your hosting settings (see ADMIN_SETUP.md) to replace it.
                        </span>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    <div className="max-w-7xl mx-auto">{children}</div>
                </main>
            </div>

            {/* ── Command palette ─────────────────────────────────── */}
            {searchOpen && (
                <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
                    <div
                        className="relative w-full max-w-lg bg-white dark:bg-[#12141c] border border-black/[0.08] dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="px-4 h-14 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-3">
                            <Search size={16} className="text-zinc-400" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Jump to a page or tool…"
                                value={searchQuery}
                                onChange={e => {
                                    setSearchQuery(e.target.value);
                                    setSearchIdx(0);
                                }}
                                onKeyDown={e => {
                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        setSearchIdx(i => Math.min(i + 1, searchResults.length - 1));
                                    } else if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        setSearchIdx(i => Math.max(i - 1, 0));
                                    } else if (e.key === 'Enter' && searchResults[searchIdx]) {
                                        setSearchOpen(false);
                                        router.push(searchResults[searchIdx].href);
                                    }
                                }}
                                className="w-full bg-transparent text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none"
                            />
                            <kbd className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 text-zinc-500 border border-black/5 dark:border-white/10">ESC</kbd>
                        </div>
                        <div className="p-2 max-h-80 overflow-y-auto">
                            {searchResults.length === 0 ? (
                                <p className="text-center py-8 text-xs text-zinc-500">Nothing matches &ldquo;{searchQuery}&rdquo;</p>
                            ) : (
                                searchResults.map((item, i) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.href}
                                            type="button"
                                            onMouseEnter={() => setSearchIdx(i)}
                                            onClick={() => {
                                                setSearchOpen(false);
                                                router.push(item.href);
                                            }}
                                            className={`w-full flex items-center justify-between gap-3 h-11 px-3 rounded-2xl text-left text-[13px] transition-colors cursor-pointer ${
                                                i === searchIdx ? 'bg-zinc-100 dark:bg-white/[0.08]' : ''
                                            }`}
                                        >
                                            <span className="flex items-center gap-3 min-w-0">
                                                <Icon size={16} className="text-zinc-500 flex-shrink-0" />
                                                <span className="font-medium text-zinc-900 dark:text-white truncate">{item.label}</span>
                                            </span>
                                            {i === searchIdx ? <CornerDownLeft size={13} className="text-zinc-400" /> : <span className="text-[11px] text-zinc-400 font-mono">{item.href}</span>}
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
