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
    RefreshCw,
    Shield
} from 'lucide-react';
import { StaffPermissions } from '@/lib/staff-auth';
import { ThemeToggle } from '@/components/admin/ui/theme-toggle';
import { FloatingActionBar, ActionBarItem } from '@/components/ui/floating-action-bar';
import { LuxuryStartButton } from '@/components/ui/luxury-start-button';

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
        color: 'text-amber-400',
        badgeStyle: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        defaultPin: 'atanu123',
    },
    {
        id: 'tollygunge',
        name: 'Tollygunge Store',
        role: 'Store Counter Staff',
        badge: 'Tollygunge Outlet',
        storeId: 'tollygunge' as const,
        icon: StoreLogoIcon,
        color: 'text-emerald-400',
        badgeStyle: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        defaultPin: 'ecorose@tolly',
    },
    {
        id: 'alipore',
        name: 'Alipore Store',
        role: 'Store Counter Staff',
        badge: 'Alipore Outlet',
        storeId: 'alipore' as const,
        icon: StoreLogoIcon,
        color: 'text-sky-400',
        badgeStyle: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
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

const STAFF_ACTION_BAR_ITEMS: ActionBarItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/staff', exact: true, icon: <LayoutDashboard size={17} /> },
    { id: 'orders', label: 'Orders & Deliveries', href: '/staff/orders', icon: <ShoppingBag size={17} /> },
    { id: 'customers', label: 'Customers', href: '/staff/customers', icon: <Users size={17} /> },
    { id: 'products', label: 'Products', href: '/staff/products', icon: <Package size={17} /> },
    { id: 'activity', label: 'Activity Log', href: '/staff/activity', icon: <Clock size={17} /> },
    { id: 'guide', label: 'User Guide', href: '/staff/guide', icon: <BookOpen size={17} /> },
];

export default function StaffLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [staff, setStaff] = useState<StaffInfo | null>(null);

    // Outlet switcher dropdown & modal
    const [switcherOpen, setSwitcherOpen] = useState(false);
    const [switchTarget, setSwitchTarget] = useState<typeof OUTLET_ACCOUNTS[0] | null>(null);
    const [switchPin, setSwitchPin] = useState('');
    const [switching, setSwitching] = useState(false);
    const [switchError, setSwitchError] = useState('');

    const verifySession = async () => {
        try {
            const res = await fetch('/api/staff/auth');
            if (!res.ok) {
                router.push('/staff/login');
                return;
            }
            const data = await res.json();
            if (data.authenticated && data.staff) {
                setStaff(data.staff);
                setLoading(false);
            } else {
                router.push('/staff/login');
            }
        } catch {
            router.push('/staff/login');
        }
    };

    useEffect(() => {
        if (pathname === '/staff/login') {
            setLoading(false);
            return;
        }
        verifySession();
    }, [pathname]);

    const handleLogout = async () => {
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
            <div className="min-h-screen bg-[#090a0f] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
        <div className="h-screen bg-slate-50 dark:bg-[#090a0f] text-zinc-900 dark:text-zinc-100 flex overflow-hidden font-sans">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 dark:bg-black/80 z-40 lg:hidden backdrop-blur-xs transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── Action-Bar Left Sidebar Rail ────────────────────────────── */}
            <aside
                className={`fixed top-0 left-0 bottom-0 w-[72px] bg-white/95 dark:bg-[#0d0f17]/95 backdrop-blur-md border-r border-zinc-200 dark:border-white/[0.08] z-50 flex flex-col items-center py-4 justify-between transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0 lg:static lg:z-auto`}
            >
                {/* Brand Logo & Outlet Indicator */}
                <div className="flex flex-col items-center gap-2.5">
                    <Link
                        href="/staff"
                        onClick={() => setSidebarOpen(false)}
                        className="group relative w-11 h-11 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-[#151824] border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center transition-transform hover:scale-105"
                        aria-label="New Eco Roses Staff"
                    >
                        <img
                            src="/favicon_io/android-chrome-512x512.png"
                            alt="New Eco Roses"
                            width={30}
                            height={30}
                            className="w-7 h-7 object-contain"
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/favicon_io/android-chrome-192x192.png';
                            }}
                        />
                        <div className="action-bar-tooltip">
                            New Eco Roses Staff
                        </div>
                    </Link>

                    {/* Quick Outlet Persona Indicator / Switcher Trigger */}
                    <button
                        type="button"
                        onClick={() => setSwitcherOpen(!switcherOpen)}
                        className="group relative w-8 h-8 rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.1] flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                        title={currentOutlet.name}
                    >
                        <currentOutlet.icon size={15} className={currentOutlet.color} />
                        <div className="action-bar-tooltip">
                            {currentOutlet.name} &bull; Switch ID
                        </div>
                    </button>

                    {/* Mobile close button */}
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-1 rounded-lg"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Vertical Action-Bar Navigation */}
                <div className="flex-1 my-3 flex items-center justify-center overflow-y-auto no-scrollbar py-2 w-full">
                    <FloatingActionBar
                        orientation="vertical"
                        items={isDirector ? STAFF_ACTION_BAR_ITEMS : STAFF_ACTION_BAR_ITEMS.filter(i => i.href === '/staff' || i.href === '/staff/orders' || i.href === '/staff/customers' || i.href === '/staff/guide')}
                        className="w-full"
                    />
                </div>

                {/* Footer Controls: Sign out & Avatar */}
                <div className="flex flex-col items-center gap-3 pt-3 border-t border-zinc-200 dark:border-white/[0.06] w-full px-2">
                    <button
                        onClick={handleLogout}
                        title="Sign Out"
                        className="group relative w-10 h-10 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                    >
                        <LogOut size={16} />
                        <div className="action-bar-tooltip">
                            Sign Out
                        </div>
                    </button>
                    <div
                        className="group relative w-8 h-8 rounded-full bg-zinc-900 text-white dark:bg-zinc-800 flex items-center justify-center font-extrabold text-xs shadow-xs cursor-default"
                    >
                        {staff?.name?.charAt(0).toUpperCase() || 'S'}
                        <div className="action-bar-tooltip">
                            {staff?.name || 'Staff Member'}
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Main View Area ─────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white/90 dark:bg-[#0d0f17]/90 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between px-4 sm:px-6 gap-3 sticky top-0 z-30">
                    {/* Left: Mobile hamburger + Breadcrumb */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            <Link href="/staff" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
                                Staff Portal
                            </Link>
                            <ChevronRight size={13} className="text-zinc-400 dark:text-zinc-600" />
                            <span className="text-zinc-950 dark:text-white font-semibold truncate">
                                {currentItem?.label ?? 'Dashboard'}
                            </span>
                        </div>
                    </div>

                    {/* Right: Outlet ID Switcher + Theme + Site Link */}
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        {/* 3-IDs Dropdown Switcher Button in Header */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setSwitcherOpen(!switcherOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200 dark:border-white/[0.1] transition-all cursor-pointer text-xs"
                            >
                                <currentOutlet.icon size={13} className={currentOutlet.color} />
                                <span className="font-bold text-zinc-900 dark:text-white hidden md:inline">
                                    {currentOutlet.name}
                                </span>
                                <span className="font-bold text-zinc-900 dark:text-white md:hidden">
                                    {currentOutlet.id === 'atanu' ? 'Director' : currentOutlet.name.split(' ')[0]}
                                </span>
                                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${currentOutlet.badgeStyle}`}>
                                    {isDirector ? 'Director' : 'Store'}
                                </span>
                                <ChevronDown size={13} className={`text-zinc-400 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown in header */}
                            {switcherOpen && (
                                <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-[#141724] border border-zinc-200 dark:border-white/[0.12] rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-zinc-100 dark:divide-white/[0.06] animate-in fade-in">
                                    <div className="p-3 bg-zinc-50 dark:bg-white/[0.02]">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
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
                                                        ? 'bg-zinc-100/80 dark:bg-white/[0.08]'
                                                        : 'hover:bg-zinc-50 dark:hover:bg-white/[0.04]'
                                                }`}
                                            >
                                                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-white/[0.08] flex items-center justify-center flex-shrink-0">
                                                    <Icon size={15} className={outlet.color} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                                                            {outlet.name}
                                                        </span>
                                                        {isCurrent && (
                                                            <Check size={12} className="text-emerald-500 stroke-[3]" />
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

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* Live Site */}
                        <LuxuryStartButton
                            href="/"
                            target="_blank"
                            size="sm"
                            text="Live Site"
                            icon={<ArrowUpRight size={13} />}
                        />
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#090a0f]">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>

            {/* Switch Account PIN Confirmation Modal */}
            {switchTarget && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in"
                    onClick={() => setSwitchTarget(null)}
                >
                    <div
                        className="w-full max-w-sm bg-[#12141c] border border-white/[0.12] rounded-3xl p-6 shadow-2xl space-y-4"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-white/[0.08] flex items-center justify-center">
                                    <switchTarget.icon size={16} className={switchTarget.color} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white">Switch to {switchTarget.name}</h3>
                                    <p className="text-[11px] text-zinc-400">{switchTarget.role}</p>
                                </div>
                            </div>
                            <button onClick={() => setSwitchTarget(null)} className="text-zinc-400 hover:text-white p-1">
                                <X size={16} />
                            </button>
                        </div>

                        {switchError && (
                            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                                {switchError}
                            </div>
                        )}

                        <form onSubmit={confirmSwitch} className="space-y-3.5">
                            <div>
                                <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                                    Account PIN / Password
                                </label>
                                <div className="relative">
                                    <Lock size={14} className="text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="password"
                                        autoFocus
                                        value={switchPin}
                                        onChange={e => setSwitchPin(e.target.value)}
                                        placeholder={`Enter PIN for ${switchTarget.name}`}
                                        className="w-full bg-[#161a26] border border-white/[0.1] focus:border-zinc-400 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none font-mono"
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
                                    className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <LuxuryStartButton
                                    type="submit"
                                    disabled={switching}
                                    variant="emerald"
                                    size="sm"
                                    className="flex-1 justify-center"
                                    text={switching ? 'Switching...' : 'Confirm Switch'}
                                />
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
