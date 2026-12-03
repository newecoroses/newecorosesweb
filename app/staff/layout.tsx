'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    BarChart3,
    Users,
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
} from 'lucide-react';
import { StaffPermissions } from '@/lib/staff-auth';
import { LuxuryStartButton } from '@/components/ui/luxury-start-button';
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
        color: 'text-[#8a7510]',
        badgeStyle: 'bg-[#fefce8] text-[#8a7510] border-[#bfa81f]/40',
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

    useEffect(() => {
        // Force white & golden yellow light theme across Staff Portal
        const root = document.documentElement;
        root.classList.remove('dark');
        root.classList.add('light');
        root.setAttribute('data-theme', 'light');
    }, []);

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
            <div className="min-h-screen bg-[#faf7f2] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#bfa81f] border-t-transparent rounded-full animate-spin" />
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
        <div className="ner-staff-theme h-screen bg-[#faf7f2] text-[#1c1917] flex overflow-hidden font-sans">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── White & Golden Yellow Luxury Atelier Sidebar ─────────────────── */}
            <aside
                className={`fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-black/[0.08] z-50 flex flex-col transition-transform duration-300 shadow-sm lg:shadow-none ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 lg:static lg:z-auto`}
            >
                {/* Brand Header */}
                <div className="p-4 sm:p-5 border-b border-black/[0.07] flex items-center justify-between">
                    <Link
                        href="/staff"
                        className="flex items-center gap-3 select-none group min-w-0"
                    >
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#fefce8] border border-[#bfa81f]/35 flex items-center justify-center flex-shrink-0">
                            <img
                                src="/favicon_io/android-chrome-512x512.png"
                                alt="New Eco Roses"
                                width={36}
                                height={36}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = '/favicon_io/android-chrome-192x192.png';
                                }}
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="font-serif font-black text-[#1c1917] text-sm tracking-wide truncate group-hover:text-[#bfa81f] transition-colors">
                                NEW ECO ROSES
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#bfa81f] animate-pulse" />
                                <span className="text-[10px] text-[#8a7510] font-bold uppercase tracking-wider">
                                    Staff Portal
                                </span>
                            </div>
                        </div>
                    </Link>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-zinc-500 hover:text-[#1c1917] p-1 rounded-lg"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* 3-IDs Outlet Switcher in Sidebar */}
                <div className="p-3 border-b border-black/[0.06] bg-[#faf7f2]">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-1 mb-1.5 flex items-center justify-between">
                        <span>Active Account</span>
                        <span className="text-[9px] text-[#8a7510] font-semibold">Switch ID ▼</span>
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setSwitcherOpen(!switcherOpen)}
                            className="w-full flex items-center gap-2 p-2 rounded-xl bg-white border border-black/[0.1] hover:border-[#bfa81f] text-left transition-all cursor-pointer shadow-2xs"
                        >
                            <div className="w-6 h-6 rounded-lg bg-[#fefce8] border border-[#bfa81f]/30 flex items-center justify-center flex-shrink-0">
                                <currentOutlet.icon size={13} className={currentOutlet.color} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-[#1c1917] truncate leading-none">
                                    {currentOutlet.name}
                                </p>
                                <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                                    {currentOutlet.badge}
                                </p>
                            </div>
                            <ChevronDown size={14} className={`text-zinc-400 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {switcherOpen && (
                            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-black/[0.1] rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-zinc-100">
                                {OUTLET_ACCOUNTS.map((outlet) => {
                                    const Icon = outlet.icon;
                                    const isCurrent = outlet.id === staff?.username || outlet.storeId === staff?.storeId;
                                    return (
                                        <button
                                            key={outlet.id}
                                            type="button"
                                            onClick={() => triggerSwitch(outlet)}
                                            className={`w-full flex items-center gap-2.5 p-2.5 text-left transition-colors cursor-pointer ${
                                                isCurrent
                                                    ? 'bg-[#fefce8]'
                                                    : 'hover:bg-[#faf7f2]'
                                            }`}
                                        >
                                            <div className="w-6 h-6 rounded-lg bg-[#faf7f2] border border-black/[0.08] flex items-center justify-center flex-shrink-0">
                                                <Icon size={13} className={outlet.color} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-xs font-bold text-[#1c1917] truncate">
                                                        {outlet.name}
                                                    </span>
                                                    {isCurrent && (
                                                        <Check size={11} className="text-[#bfa81f] stroke-[3]" />
                                                    )}
                                                </div>
                                                <span className="text-[9.5px] text-zinc-500 block truncate">
                                                    {outlet.role}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Open Navigation Items (Grouped & Visible) */}
                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5 no-scrollbar">
                    {visibleGroups.map(group => (
                        <div key={group.group}>
                            <p className="text-zinc-400 text-[10px] uppercase tracking-widest font-bold px-3 mb-2">
                                {group.group}
                            </p>
                            <div className="space-y-1">
                                {group.items.map(item => {
                                    const Icon = item.icon;
                                    const isActive = item.exact
                                        ? pathname === item.href
                                        : pathname.startsWith(item.href);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setSidebarOpen(false)}
                                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                                                isActive
                                                    ? 'bg-[#bfa81f] text-white font-bold shadow-sm'
                                                    : 'text-zinc-600 hover:text-[#1c1917] hover:bg-[#fefce8] hover:translate-x-0.5'
                                            }`}
                                        >
                                            <Icon
                                                size={16}
                                                className={`flex-shrink-0 transition-transform group-hover:scale-105 ${
                                                    isActive
                                                        ? 'text-white stroke-[2.5px]'
                                                        : 'text-zinc-500 group-hover:text-[#bfa81f]'
                                                }`}
                                            />
                                            <span className="truncate">{item.label}</span>
                                            {item.badge && (
                                                <span
                                                    className={`ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider ${
                                                        isActive
                                                            ? 'bg-white/25 text-white'
                                                            : 'bg-[#fefce8] text-[#8a7510] border border-[#bfa81f]/30'
                                                    }`}
                                                >
                                                    {item.badge}
                                                </span>
                                            )}
                                            {isActive && !item.badge && (
                                                <ChevronRight size={13} className="ml-auto opacity-85" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer User Profile & Logout */}
                <div className="p-3.5 border-t border-black/[0.07] bg-[#faf7f2] space-y-2">
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-white border border-black/[0.08] shadow-2xs">
                        <div className="w-8 h-8 rounded-full bg-[#bfa81f] text-white flex items-center justify-center font-extrabold text-xs flex-shrink-0 shadow-xs">
                            {staff?.name?.charAt(0).toUpperCase() || 'S'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[#1c1917] text-xs font-bold truncate">{staff?.name || 'Staff'}</p>
                            <p className="text-zinc-500 text-[10px] font-semibold truncate tracking-wide">
                                {isDirector ? 'Boutique Director' : currentOutlet.name}
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            title="Sign Out"
                            className="text-zinc-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors ml-auto cursor-pointer"
                        >
                            <LogOut size={15} />
                        </button>
                    </div>

                    <div className="mt-2 text-[10px] text-zinc-500 text-center leading-relaxed">
                        <div>Designed by <span className="text-[#1c1917] font-semibold">Aditya Choudhury</span></div>
                        <div className="text-[#8a7510] font-semibold">New Eco Roses</div>
                    </div>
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
                            className="lg:hidden text-zinc-600 hover:text-[#1c1917] p-1.5 rounded-lg hover:bg-[#fefce8] transition-colors cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-zinc-500">
                            <Link href="/staff" className="hover:text-[#bfa81f] transition-colors">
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
                        {/* 3-IDs Dropdown Switcher Button in Header */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setSwitcherOpen(!switcherOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#fefce8] hover:bg-[#fef9c3]/70 border border-[#bfa81f]/35 transition-all cursor-pointer text-xs"
                            >
                                <currentOutlet.icon size={13} className={currentOutlet.color} />
                                <span className="font-bold text-[#1c1917] hidden md:inline">
                                    {currentOutlet.name}
                                </span>
                                <span className="font-bold text-[#1c1917] md:hidden">
                                    {currentOutlet.id === 'atanu' ? 'Director' : currentOutlet.name.split(' ')[0]}
                                </span>
                                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${currentOutlet.badgeStyle}`}>
                                    {isDirector ? 'Director' : 'Store'}
                                </span>
                                <ChevronDown size={13} className={`text-zinc-500 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown in header */}
                            {switcherOpen && (
                                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-black/[0.1] rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-zinc-100 animate-in fade-in">
                                    <div className="p-3 bg-[#faf7f2]">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a7510]">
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
                                                className={`w-full flex items-center gap-3 p-3 text-left transition-colors cursor-pointer ${
                                                    isCurrent
                                                        ? 'bg-[#fefce8]'
                                                        : 'hover:bg-[#faf7f2]'
                                                }`}
                                            >
                                                <div className="w-8 h-8 rounded-xl bg-[#faf7f2] border border-black/[0.08] flex items-center justify-center flex-shrink-0">
                                                    <Icon size={15} className={outlet.color} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xs font-bold text-[#1c1917] truncate">
                                                            {outlet.name}
                                                        </span>
                                                        {isCurrent && (
                                                            <Check size={12} className="text-[#bfa81f] stroke-[3]" />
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
                        <LuxuryStartButton
                            href="/"
                            target="_blank"
                            size="sm"
                            variant="amber"
                            text="Live Site"
                            icon={<ArrowUpRight size={13} />}
                        />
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
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in"
                    onClick={() => setSwitchTarget(null)}
                >
                    <div
                        className="w-full max-w-sm bg-white border border-black/[0.1] rounded-3xl p-6 shadow-2xl space-y-4"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-[#fefce8] border border-[#bfa81f]/30 flex items-center justify-center">
                                    <switchTarget.icon size={16} className={switchTarget.color} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#1c1917]">Switch to {switchTarget.name}</h3>
                                    <p className="text-[11px] text-zinc-500">{switchTarget.role}</p>
                                </div>
                            </div>
                            <button onClick={() => setSwitchTarget(null)} className="text-zinc-400 hover:text-[#1c1917] p-1 cursor-pointer">
                                <X size={16} />
                            </button>
                        </div>

                        {switchError && (
                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                {switchError}
                            </div>
                        )}

                        <form onSubmit={confirmSwitch} className="space-y-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-zinc-700 block mb-1">
                                    Account PIN / Password
                                </label>
                                <div className="relative">
                                    <Lock size={14} className="text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="password"
                                        autoFocus
                                        value={switchPin}
                                        onChange={e => setSwitchPin(e.target.value)}
                                        placeholder={`Enter PIN for ${switchTarget.name}`}
                                        className="w-full bg-[#faf7f2] border border-zinc-200 focus:border-[#bfa81f] rounded-xl pl-9 pr-3 py-2 text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none font-mono"
                                    />
                                </div>
                                <p className="text-[10px] text-zinc-500 mt-1">
                                    Enter your account password to switch.
                                </p>
                            </div>

                            <div className="flex gap-2 pt-1 items-center">
                                <button
                                    type="button"
                                    onClick={() => setSwitchTarget(null)}
                                    className="flex-1 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={switching}
                                    className="flex-1 py-2.5 rounded-xl bg-[#bfa81f] hover:bg-[#a89216] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs disabled:opacity-50"
                                >
                                    {switching ? 'Switching...' : 'Confirm Switch'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
