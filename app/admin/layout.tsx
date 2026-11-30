'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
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
    ChevronRight,
    Megaphone,
    Sparkles,
    BarChart3,
    UserCheck,
    ShoppingBag,
    ArrowUpRight,
    Search,
    Tag,
    ExternalLink,
    FlaskConical
} from 'lucide-react';
import { ThemeToggle } from '@/components/admin/ui/theme-toggle';
import { FloatingActionBar, ActionBarItem } from '@/components/ui/floating-action-bar';
import { LuxuryStartButton } from '@/components/ui/luxury-start-button';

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

const NAV_GROUPS: NavGroup[] = [
    {
        group: 'Overview',
        items: [
            { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
            { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
        ],
    },
    {
        group: 'E-Commerce',
        items: [
            { href: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: 'Live' },
            { href: '/admin/customers', label: 'Customers', icon: Users },
            { href: '/admin/inventory', label: 'Inventory', icon: Package },
            { href: '/admin/discounts', label: 'Discounts', icon: Tag },
        ],
    },
    {
        group: 'Catalog',
        items: [
            { href: '/admin/products', label: 'Products', icon: Package },
            { href: '/admin/collections', label: 'Collections', icon: FolderOpen },
            { href: '/admin/celebrations', label: 'Celebrations', icon: Calendar },
            { href: '/admin/relationships', label: 'Relationships', icon: Users },
            { href: '/admin/featured', label: 'Featured Picks', icon: Sparkles },
        ],
    },
    {
        group: 'Marketing',
        items: [
            { href: '/admin/banners', label: 'Banners Slider', icon: ImageIcon },
            { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
            { href: '/admin/testimonials', label: 'Customer Reviews', icon: Star },
        ],
    },
    {
        group: 'Settings',
        items: [
            { href: '/admin/staff', label: 'Staff Management', icon: UserCheck },
            { href: '/admin/whatsapp', label: 'WhatsApp Automation', icon: MessageSquare },
            { href: '/admin/banned-words', label: 'Banned Words', icon: Shield },
            { href: '/admin/settings', label: 'Site Settings', icon: Settings },
        ],
    },
    {
        group: 'Sandbox & QA',
        items: [
            { href: '/admin/testing', label: 'Payment Sandbox', icon: FlaskConical, badge: '₹1 Live' },
        ],
    },
];

const ADMIN_ACTION_BAR_ITEMS: ActionBarItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/admin', exact: true, icon: <LayoutDashboard size={18} /> },
    { id: 'orders', label: 'Orders', href: '/admin/orders', badge: 'Live', icon: <ShoppingBag size={18} /> },
    { id: 'products', label: 'Products', href: '/admin/products', icon: <Package size={18} /> },
    { id: 'inventory', label: 'Inventory', href: '/admin/inventory', icon: <FolderOpen size={18} /> },
    { id: 'customers', label: 'Customers', href: '/admin/customers', icon: <Users size={18} /> },
    { id: 'discounts', label: 'Discounts', href: '/admin/discounts', icon: <Tag size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: <BarChart3 size={18} /> },
    { id: 'banners', label: 'Banners Slider', href: '/admin/banners', icon: <ImageIcon size={18} /> },
    { id: 'staff', label: 'Staff Management', href: '/admin/staff', icon: <UserCheck size={18} /> },
    { id: 'testing', label: 'Payment Sandbox', href: '/admin/testing', badge: '₹1', icon: <FlaskConical size={18} /> },
    { id: 'settings', label: 'Site Settings', href: '/admin/settings', icon: <Settings size={18} /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const checkAuth = () => {
            const isAuth = Cookies.get('admin_auth') === 'true';

            if (!isAuth && pathname !== '/admin/login') {
                router.push('/admin/login');
            }
            setLoading(false);
        };
        checkAuth();
    }, [pathname, router]);

    // Keyboard shortcut for Cmd+K search
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setSearchOpen(prev => !prev);
            }
            if (e.key === 'Escape') {
                setSearchOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleLogout = async () => {
        Cookies.remove('admin_auth');
        const { supabase } = await import('@/lib/supabase');
        await supabase.auth.signOut();
        router.push('/admin/login');
    };

    if (pathname === '/admin/login') {
        return <>{children}</>;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#090a0f] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    // Active item & breadcrumbs helper
    const allItems = NAV_GROUPS.flatMap(g => g.items);
    const currentItem = allItems.find(item =>
        item.exact ? pathname === item.href : pathname.startsWith(item.href)
    );

    // Search results for command palette
    const searchResults = allItems.filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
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
                {/* Brand Logo with Hint Tooltip */}
                <div className="flex flex-col items-center gap-2">
                    <Link
                        href="/admin"
                        onClick={() => setSidebarOpen(false)}
                        className="group relative w-11 h-11 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-[#151824] border border-zinc-200 dark:border-zinc-700/50 flex items-center justify-center transition-transform hover:scale-105"
                        aria-label="New Eco Roses Admin"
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
                            New Eco Roses Admin
                        </div>
                    </Link>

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
                        items={ADMIN_ACTION_BAR_ITEMS}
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
                        A
                        <div className="action-bar-tooltip">
                            Store Admin
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── Main View Area ─────────────────────────────────────── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* OrbynAdmin Header */}
                <header className="h-16 bg-white/90 dark:bg-[#0d0f17]/90 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between px-4 sm:px-6 gap-4 sticky top-0 z-30">
                    {/* Left: Mobile hamburger + Breadcrumb */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                            <Menu size={20} />
                        </button>

                        {/* Breadcrumbs */}
                        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            <Link href="/admin" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
                                Admin
                            </Link>
                            <ChevronRight size={13} className="text-zinc-400 dark:text-zinc-600" />
                            <span className="text-zinc-950 dark:text-white font-semibold truncate">
                                {currentItem?.label ?? 'Dashboard'}
                            </span>
                        </div>
                    </div>

                    {/* Center: Quick Search Trigger */}
                    <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="hidden md:flex items-center gap-3 px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-[#141724] dark:hover:bg-[#1a1e2f] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs text-zinc-600 dark:text-zinc-400 transition-all cursor-pointer w-72"
                    >
                        <Search size={14} className="text-zinc-400" />
                        <span className="truncate">Search catalog, orders, settings...</span>
                        <kbd className="ml-auto text-[10px] bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 font-mono">
                            ⌘K
                        </kbd>
                    </button>

                    {/* Right: Live Status Pill & Store Link */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {/* Live Status Indicator */}
                        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Store Live</span>
                        </div>

                        {/* Dark / Light Mode Switch */}
                        <ThemeToggle />

                        {/* View Storefront CTA */}
                        <LuxuryStartButton
                            href="/"
                            target="_blank"
                            size="sm"
                            text="Live Site"
                            icon={<ArrowUpRight size={13} />}
                        />
                    </div>
                </header>

                {/* Page Content Container */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-[#090a0f]">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>

            {/* Command Palette Modal (Cmd+K) */}
            {searchOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150"
                    onClick={() => setSearchOpen(false)}
                >
                    <div
                        className="relative w-full max-w-lg bg-[#12141c] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="p-3 border-b border-white/[0.08] flex items-center gap-2.5">
                            <Search size={16} className="text-zinc-400" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Jump to page or tool..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                            />
                            <kbd className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700">
                                ESC
                            </kbd>
                        </div>
                        <div className="p-2 max-h-72 overflow-y-auto space-y-1">
                            {searchResults.length === 0 ? (
                                <p className="text-center py-6 text-xs text-zinc-500">
                                    No administrative pages found matching &ldquo;{searchQuery}&rdquo;
                                </p>
                            ) : (
                                searchResults.map(item => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.href}
                                            type="button"
                                            onClick={() => {
                                                setSearchOpen(false);
                                                router.push(item.href);
                                            }}
                                            className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.06] text-left text-xs text-zinc-200 transition-colors cursor-pointer group"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Icon size={15} className="text-zinc-400 group-hover:text-zinc-400" />
                                                <span className="font-semibold text-white">{item.label}</span>
                                            </div>
                                            <span className="text-[11px] text-zinc-500 font-mono">
                                                {item.href}
                                            </span>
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
