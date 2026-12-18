'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    ShoppingBag,
    Package,
    BarChart3,
    Clock,
    LogOut,
    Menu,
    X,
    ChevronRight,
    ChevronDown,
    ArrowUpRight,
    BookOpen,
    Lock,
    Loader2,
    Check,
    Moon,
    Sun,
} from 'lucide-react';
import './staff-dark.css';
import { StaffPermissions } from '@/lib/staff-auth';
import { getStaffCache, setStaffCache, clearStaffCache } from '@/lib/staff-cache';

interface StaffInfo {
    id: string;
    username: string;
    name: string;
    role: 'staff' | 'supervisor' | 'director';
    storeId?: 'director' | 'tollygunge' | 'alipore';
    permissions?: StaffPermissions;
}

interface NavItem {
    href: string;
    label: string;
    icon: any;
    badge?: string;
    exact?: boolean;
}

interface NavGroup {
    group: string;
    items: NavItem[];
}

function StoreLogoIcon({ size = 15 }: { size?: number; className?: string }) {
    return (
        <img
            src="/favicon_io/android-chrome-192x192.png"
            alt="New Eco Roses"
            width={size}
            height={size}
            style={{ width: size, height: size, objectFit: 'contain', borderRadius: 3 }}
        />
    );
}

const OUTLET_ACCOUNTS = [
    {
        id: 'atanu',
        name: 'Atanu',
        role: 'Boutique Director',
        badge: 'Director (Both Stores)',
        storeId: 'director' as const,
        icon: StoreLogoIcon,
        color: 'text-[#1c1917]',
        badgeStyle: 'bg-zinc-100 text-zinc-700 border-zinc-200',
        defaultPin: 'atanu123',
    },
    {
        id: 'tollygunge',
        name: 'Tollygunge Store',
        role: 'Store Counter Staff',
        badge: 'Tollygunge Outlet',
        storeId: 'tollygunge' as const,
        icon: StoreLogoIcon,
        color: 'text-emerald-700',
        badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        defaultPin: 'ecorose@tolly',
    },
    {
        id: 'alipore',
        name: 'Alipore Store',
        role: 'Store Counter Staff',
        badge: 'Alipore Outlet',
        storeId: 'alipore' as const,
        icon: StoreLogoIcon,
        color: 'text-sky-700',
        badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
        defaultPin: 'ecorose@alipur',
    },
];

const STAFF_NAV_GROUPS: NavGroup[] = [
    {
        group: 'Overview',
        items: [
            { href: '/staff', label: 'Dashboard', icon: LayoutDashboard, exact: true },
            { href: '/staff/analytics', label: 'Analytics', icon: BarChart3 },
        ],
    },
    {
        group: 'Operations',
        items: [
            { href: '/staff/orders', label: 'Orders & Deliveries', icon: ShoppingBag, badge: 'Live' },
            { href: '/staff/customers', label: 'Customers & Reception', icon: Users },
        ],
    },
    {
        group: 'Catalog & Merchandising',
        items: [
            { href: '/staff/products', label: 'Products & Best Picks', icon: Package },
        ],
    },
    {
        group: 'Workspace',
        items: [
            { href: '/staff/activity', label: 'Activity Log', icon: Clock },
            { href: '/staff/guide', label: 'User Guide', icon: BookOpen },
        ],
    },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const cachedStaff = pathname !== '/staff/login' ? getStaffCache<StaffInfo>('staff_auth') : null;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(() => pathname !== '/staff/login' && !cachedStaff);
    const [staff, setStaff] = useState<StaffInfo | null>(() => cachedStaff);

    // Outlet switcher dropdown & modal
    const [switcherOpen, setSwitcherOpen] = useState(false);
    const [switchTarget, setSwitchTarget] = useState<typeof OUTLET_ACCOUNTS[0] | null>(null);
    const [switchPin, setSwitchPin] = useState('');
    const [switching, setSwitching] = useState(false);
    const [switchError, setSwitchError] = useState('');

    const verifySession = async () => {
        try {
            const res = await fetch('/api/staff/auth', { cache: 'no-store' });
            if (!res.ok) {
                clearStaffCache();
                router.push('/staff/login');
                return;
            }
            const data = await res.json();
            if (data.authenticated && data.staff) {
                setStaff(data.staff);
                setStaffCache('staff_auth', data.staff);
                setLoading(false);
            } else {
                clearStaffCache();
                router.push('/staff/login');
            }
        } catch {
            if (!getStaffCache<StaffInfo>('staff_auth')) {
                router.push('/staff/login');
            }
        }
    };

    const [isDark, setIsDark] = useState(false);

    // Restore the saved appearance (light is the default)
    useEffect(() => {
        try {
            if (localStorage.getItem('ner_staff_theme') === 'dark') setIsDark(true);
        } catch {}
    }, []);

    useEffect(() => {
        // Staff Portal: white & golden light theme, or the dark appearance when switched on
        const root = document.documentElement;
        const mode = isDark ? 'dark' : 'light';
        root.classList.remove('dark', 'light');
        root.classList.add(mode);
        root.setAttribute('data-theme', mode);
        try {
            localStorage.setItem('ner_staff_theme', mode);
        } catch {}
    }, [isDark]);

    useEffect(() => {
        if (pathname === '/staff/login') {
            setLoading(false);
            return;
        }
        if (!staff) {
            verifySession();
        }
    }, [pathname]);

    const handleLogout = async () => {
        clearStaffCache();
        try {
            await fetch('/api/staff/auth', { method: 'DELETE' });
        } finally {
            router.push('/staff/login');
        }
    };

    // Quick switch to account
    const triggerSwitch = (target: typeof OUTLET_ACCOUNTS[0]) => {
        setSwitcherOpen(false);
        // If director is switching, we can prefill the default pin or switch seamlessly!
        setSwitchTarget(target);
        setSwitchPin(target.defaultPin);
        setSwitchError('');
    };

    const confirmSwitch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!switchTarget) return;

        setSwitching(true);
        setSwitchError('');
        try {
            const res = await fetch('/api/staff/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: switchTarget.id,
                    password: switchPin || switchTarget.defaultPin,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setSwitchError(data.error || 'Failed to switch account. Verify PIN.');
                setSwitching(false);
                return;
            }
            // Successfully switched persona
            clearStaffCache();
            setSwitchTarget(null);
            setSwitchPin('');
            window.location.reload();
        } catch (err: any) {
            setSwitchError(err.message || 'Error switching account.');
            setSwitching(false);
        }
    };

    if (pathname === '/staff/login') {
        return <>{children}</>;
    }

    if (loading) {
        return (
            <div className="ner-staff-theme min-h-screen bg-[#faf7f2] flex items-center justify-center" data-staff-theme={isDark ? 'dark' : 'light'}>
                <div className="w-8 h-8 border-2 border-[#1c1917] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const isDirector = staff?.role === 'director' || staff?.role === 'supervisor' || staff?.storeId === 'director' || staff?.username === 'atanu';
    const currentOutlet = OUTLET_ACCOUNTS.find(o => o.id === staff?.username || o.storeId === staff?.storeId) || OUTLET_ACCOUNTS[0];

    // Filter nav groups: store staff sees limited nav
    const visibleGroups = STAFF_NAV_GROUPS.map(group => {
        if (isDirector) return group;
        // Store staff: limited options as required
        if (group.group === 'Overview') {
            return { ...group, items: group.items.filter(i => i.href === '/staff') };
        }
        if (group.group === 'Catalog & Merchandising') return null;
        if (group.group === 'Workspace') {
            return { ...group, items: group.items.filter(i => i.href === '/staff/guide') };
        }
        return group;
    }).filter(Boolean) as NavGroup[];

    const allItems = STAFF_NAV_GROUPS.flatMap(g => g.items);
    const currentItem = allItems.find(item =>
        item.exact ? pathname === item.href : pathname.startsWith(item.href)
    );

    return (
        <div className="ner-staff-theme h-screen bg-[#faf7f2] text-[#1c1917] flex overflow-hidden font-sans" data-staff-theme={isDark ? 'dark' : 'light'}>
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── Premium Sidebar ─────────────────── */}
            <aside
                className={`fixed top-0 left-0 bottom-0 w-[268px] bg-white border-r border-black/[0.07] z-50 flex flex-col transition-transform duration-300 shadow-xl lg:shadow-none ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 lg:static lg:z-auto`}
            >
                {/* Brand */}
                <div className="px-5 pt-6 pb-5 flex items-center justify-between">
                    <Link href="/staff" className="flex items-center gap-3.5 select-none min-w-0">
                        <div className="w-11 h-11 rounded-full overflow-hidden bg-white ring-1 ring-black/10 shadow-[0_6px_16px_-8px_rgba(28,25,23,0.5)] flex items-center justify-center flex-shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/favicon_io/android-chrome-512x512.png"
                                alt="New Eco Roses"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = '/favicon_io/android-chrome-192x192.png';
                                }}
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="font-serif font-bold text-[#1c1917] text-[13px] tracking-[0.2em] truncate">NEW ECO ROSES</p>
                            <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-[0.24em] mt-1">Staff Portal</p>
                        </div>
                    </Link>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close menu"
                        className="lg:hidden text-zinc-500 hover:text-[#1c1917] p-1.5 rounded-full hover:bg-zinc-100"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Account switcher */}
                <div className="px-4 pb-4">
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setSwitcherOpen(!switcherOpen)}
                            className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#faf7f2] hover:bg-[#f5f0e6] border border-black/[0.05] text-left transition-colors cursor-pointer"
                        >
                            <div className="w-9 h-9 rounded-full overflow-hidden bg-white ring-1 ring-black/10 flex-shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-[#1c1917] truncate leading-none">{currentOutlet.name}</p>
                                <p className="text-[10.5px] text-zinc-400 truncate mt-1">{currentOutlet.badge}</p>
                            </div>
                            <ChevronDown size={15} className={`text-zinc-400 transition-transform duration-300 flex-shrink-0 ${switcherOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {switcherOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-black/[0.08] rounded-2xl shadow-[0_24px_50px_-18px_rgba(28,25,23,0.35)] z-50 overflow-hidden p-1.5 space-y-0.5">
                                {OUTLET_ACCOUNTS.map((outlet) => {
                                    const isCurrent = outlet.id === staff?.username || outlet.storeId === staff?.storeId;
                                    const ring = outlet.storeId === 'tollygunge' ? 'ring-emerald-600/70' : outlet.storeId === 'alipore' ? 'ring-sky-600/70' : 'ring-[#bfa81f]';
                                    return (
                                        <button
                                            key={outlet.id}
                                            type="button"
                                            onClick={() => triggerSwitch(outlet)}
                                            className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors cursor-pointer ${isCurrent ? 'bg-[#faf7f2]' : 'hover:bg-[#faf7f2]'}`}
                                        >
                                            <div className={`w-8 h-8 rounded-full overflow-hidden bg-white ring-2 ${ring} flex-shrink-0`}>
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-[12.5px] font-semibold text-[#1c1917] truncate block">{outlet.name}</span>
                                                <span className="text-[10px] text-zinc-400 block truncate">{outlet.role}</span>
                                            </div>
                                            {isCurrent && <Check size={14} className="text-emerald-600 flex-shrink-0" strokeWidth={3} />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                <div className="mx-5 h-px bg-black/[0.06]" />

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-5 px-4 space-y-6 no-scrollbar">
                    {visibleGroups.map(group => (
                        <div key={group.group}>
                            <p className="text-zinc-400 text-[10px] uppercase tracking-[0.24em] font-bold px-3 mb-2.5">
                                {group.group}
                            </p>
                            <div className="space-y-1">
                                {group.items.map(item => {
                                    const Icon = item.icon;
                                    const isActive = item.exact
                                        ? pathname === item.href
                                        : pathname.startsWith(item.href);
                                    const white = isActive ? { color: '#1c1917' } : undefined;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setSidebarOpen(false)}
                                            style={white}
                                            className={`flex items-center gap-3.5 h-11 px-3.5 rounded-2xl text-[13px] transition-all duration-300 group cursor-pointer ${
                                                isActive
                                                    ? 'bg-[#bfa81f] font-bold shadow-[0_12px_24px_-12px_rgba(191,168,31,0.8)]'
                                                    : 'text-zinc-500 font-medium hover:text-[#1c1917] hover:bg-[#fefce8]'
                                            }`}
                                        >
                                            <Icon
                                                size={17}
                                                strokeWidth={1.6}
                                                style={white}
                                                className={`flex-shrink-0 transition-transform duration-300 group-hover:scale-105 ${isActive ? '' : 'text-zinc-400 group-hover:text-[#1c1917]'}`}
                                            />
                                            <span className="truncate" style={white}>{item.label}</span>
                                            {item.badge && (
                                                <span
                                                    className={`ml-auto inline-flex items-center gap-1.5 text-[9.5px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                                        isActive ? '' : 'bg-emerald-50 text-emerald-700'
                                                    }`}
                                                    style={isActive ? { color: '#1c1917', backgroundColor: 'rgba(255,255,255,0.45)' } : undefined}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isActive ? 'bg-emerald-700' : 'bg-emerald-500'}`} />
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
                <div className="p-4 space-y-3">
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#faf7f2] border border-black/[0.05]">
                        <div className="w-10 h-10 rounded-full bg-white ring-1 ring-black/10 overflow-hidden flex-shrink-0 shadow-sm">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/favicon_io/android-chrome-192x192.png" alt="New Eco Roses" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[#1c1917] text-[13px] font-semibold truncate leading-none">{staff?.name || 'Staff'}</p>
                            <p className="text-zinc-400 text-[10.5px] truncate mt-1">
                                {isDirector ? 'Boutique Director' : currentOutlet.name}
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            title="Sign Out"
                            aria-label="Sign Out"
                            className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-600 hover:bg-white transition-colors cursor-pointer flex-shrink-0"
                        >
                            <LogOut size={16} strokeWidth={1.7} />
                        </button>
                    </div>

                    <p className="text-[10px] text-zinc-400 text-center tracking-wide">
                        Designed by <span className="text-zinc-600 font-semibold">Aditya Choudhury</span>
                    </p>
                </div>
            </aside>

            {/* ── Main View Area ─────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white/95 backdrop-blur-md border-b border-black/[0.08] flex items-center justify-between px-4 sm:px-6 gap-3 sticky top-0 z-30">
                    {/* Left: Mobile hamburger + Breadcrumb */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-zinc-600 hover:text-[#1c1917] p-1.5 rounded-full hover:bg-zinc-100 transition-colors cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-zinc-500">
                            <Link href="/staff" className="hover:text-[#1c1917] transition-colors">
                                Staff Portal
                            </Link>
                            <ChevronRight size={13} className="text-zinc-400" />
                            <span className="text-[#1c1917] font-bold truncate">
                                {currentItem?.label ?? 'Dashboard'}
                            </span>
                        </div>
                    </div>

                    {/* Right: Outlet ID Switcher + Live Site Link */}
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        {/* Light / Dark mode toggle */}
                        <button
                            type="button"
                            onClick={() => setIsDark((d) => !d)}
                            className="w-10 h-10 rounded-full bg-white border border-black/[0.08] hover:border-[#1c1917] text-zinc-600 hover:text-[#1c1917] flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            aria-pressed={isDark}
                        >
                            {isDark ? <Sun size={16} strokeWidth={1.8} /> : <Moon size={16} strokeWidth={1.8} />}
                        </button>

                        {/* 3-IDs Dropdown Switcher Button in Header */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setSwitcherOpen(!switcherOpen)}
                                className="flex items-center gap-2.5 pl-1.5 pr-3 h-10 rounded-full bg-white hover:bg-[#faf7f2] border border-black/10 hover:border-[#1c1917] transition-all cursor-pointer text-xs"
                            >
                                <span className="w-7 h-7 rounded-full overflow-hidden bg-white ring-1 ring-black/10 flex-shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-cover" />
                                </span>
                                <span className="font-semibold text-[#1c1917] hidden md:inline">
                                    {currentOutlet.name}
                                </span>
                                <span className="font-semibold text-[#1c1917] md:hidden">
                                    {currentOutlet.id === 'atanu' ? 'Director' : currentOutlet.name.split(' ')[0]}
                                </span>
                                <span className="hidden sm:inline text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                                    {isDirector ? 'Director' : 'Store'}
                                </span>
                                <ChevronDown size={13} className={`text-zinc-500 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown in header */}
                            {switcherOpen && (
                                <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-black/[0.08] rounded-3xl shadow-[0_24px_50px_-18px_rgba(28,25,23,0.35)] z-50 overflow-hidden p-2 animate-in fade-in">
                                    <div className="px-3 pt-2 pb-3">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                            Switch Staff ID
                                        </p>
                                        <p className="text-[11px] text-zinc-500">
                                            Select boutique account to operate
                                        </p>
                                    </div>
                                    {OUTLET_ACCOUNTS.map((outlet) => {
                                        const Icon = outlet.icon;
                                        const isCurrent = outlet.id === staff?.username || outlet.storeId === staff?.storeId;
                                        return (
                                            <button
                                                key={outlet.id}
                                                type="button"
                                                onClick={() => triggerSwitch(outlet)}
                                                className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition-colors cursor-pointer ${
                                                    isCurrent
                                                        ? 'bg-[#faf7f2]'
                                                        : 'hover:bg-[#faf7f2]'
                                                }`}
                                            >
                                                <div className="w-9 h-9 rounded-full overflow-hidden bg-white ring-1 ring-black/10 flex-shrink-0">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xs font-bold text-[#1c1917] truncate">
                                                            {outlet.name}
                                                        </span>
                                                        {isCurrent && (
                                                            <Check size={12} className="text-emerald-600 stroke-[3]" />
                                                        )}
                                                    </div>
                                                    <p className="text-[10.5px] text-zinc-500 truncate">
                                                        {outlet.role}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Live Site */}
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-[#1c1917] hover:bg-black text-xs font-semibold transition-all shadow-[0_10px_22px_-10px_rgba(28,25,23,0.7)] cursor-pointer"
                            style={{ color: '#ffffff' }}
                        >
                            <span style={{ color: '#ffffff' }}>Live Site</span>
                            <ArrowUpRight size={14} style={{ color: '#ffffff' }} />
                        </a>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-[#faf7f2]">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>

            {/* Switch Account PIN Confirmation Modal */}
            {switchTarget && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in"
                    onClick={() => setSwitchTarget(null)}
                >
                    <div
                        className="w-full max-w-sm bg-white rounded-[28px] p-7 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] space-y-5"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-full overflow-hidden bg-white ring-1 ring-black/10 shadow-sm flex-shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/favicon_io/android-chrome-192x192.png" alt="" className="w-full h-full object-cover" />
                                </div>
                                <div>
                                    <h3 className="text-[15px] font-semibold text-[#1c1917] tracking-tight">{switchTarget.name}</h3>
                                    <p className="text-[11.5px] text-zinc-400 mt-0.5">{switchTarget.role}</p>
                                </div>
                            </div>
                            <button onClick={() => setSwitchTarget(null)} aria-label="Close" className="w-9 h-9 -mt-1 -mr-1 rounded-full flex items-center justify-center text-zinc-400 hover:text-[#1c1917] hover:bg-zinc-100 cursor-pointer">
                                <X size={16} />
                            </button>
                        </div>

                        {switchError && (
                            <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {switchError}
                            </div>
                        )}

                        <form onSubmit={confirmSwitch} className="space-y-4">
                            <div className="relative">
                                <Lock size={15} className="text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                <input
                                    type="password"
                                    autoFocus
                                    value={switchPin}
                                    onChange={e => setSwitchPin(e.target.value)}
                                    placeholder="PIN / Password"
                                    aria-label="Account PIN or password"
                                    className="w-full h-12 bg-[#faf7f2] border border-transparent focus:bg-white focus:border-[#1c1917] rounded-full pl-11 pr-4 text-[13px] text-[#1c1917] placeholder:text-zinc-400 focus:outline-none transition-colors"
                                />
                            </div>

                            <div className="flex gap-2.5 items-center">
                                <button
                                    type="button"
                                    onClick={() => setSwitchTarget(null)}
                                    className="flex-1 h-12 rounded-full border border-black/10 hover:border-[#1c1917] text-zinc-600 hover:text-[#1c1917] text-[13px] font-semibold cursor-pointer transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={switching}
                                    className="flex-1 h-12 rounded-full bg-[#1c1917] hover:bg-black text-[13px] font-semibold cursor-pointer transition-colors shadow-[0_10px_22px_-10px_rgba(28,25,23,0.7)] disabled:opacity-50"
                                    style={{ color: '#ffffff' }}
                                >
                                    <span style={{ color: '#ffffff' }}>{switching ? 'Switching...' : 'Confirm'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
