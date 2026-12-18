'use client';

import React, { useState } from 'react';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    BarChart3,
    Users,
    Clock,
    Star,
    Check,
    Mail,
    Plus,
    Zap,
    Shield,
    HeartHandshake,
    LifeBuoy,
} from 'lucide-react';

interface Section {
    id: string;
    icon: React.ElementType;
    title: string;
    tone: string;
    summary: string;
    steps: { heading: string; body: string }[];
}

const SECTIONS: Section[] = [
    {
        id: 'dashboard',
        icon: LayoutDashboard,
        title: 'Dashboard',
        tone: 'bg-sky-100 text-sky-700',
        summary: 'Your central overview. See today\'s revenue, pending orders, quick stats, and live activity all at a glance.',
        steps: [
            { heading: 'Stats Cards', body: 'The top row shows today\'s total revenue, number of orders, pending fulfilments, and total products. These update automatically.' },
            { heading: 'Recent Orders', body: 'Scroll down to see the latest orders placed. Click any order to view its full details.' },
            { heading: 'Analytics Snapshot', body: 'A line graph shows WhatsApp enquiries, website visits, and other key metrics over time. Hover over points to read exact values.' },
        ],
    },
    {
        id: 'orders',
        icon: ShoppingBag,
        title: 'Orders and Deliveries',
        tone: 'bg-orange-100 text-orange-700',
        summary: 'Track, manage, and update every order. You can also create new orders for walk-in or WhatsApp customers.',
        steps: [
            { heading: 'Viewing Orders', body: 'All orders are listed with an order number (#001, #002, ...), customer name, amount, and current status. The most recent orders appear at the top.' },
            { heading: 'Filtering by Status', body: 'Click the status tabs (All, Confirmed, Processing, Delivered, Cancelled) to filter the list to what you need.' },
            { heading: 'Updating Order Status', body: 'Click on any order card to open its detail view. Use the "Update Status" dropdown to move it from Confirmed to Out for Delivery to Delivered. Changes are saved and logged instantly.' },
            { heading: 'Creating a Manual Order', body: 'Click the "Add Order" button (top right). Fill in the customer\'s name, phone, address, and select the products they ordered. This is used for walk-in customers or WhatsApp orders.' },
            { heading: 'Order Numbering', body: 'Orders are numbered sequentially starting from #1. Every new order, whether placed online or manually, continues the sequence.' },
        ],
    },
    {
        id: 'customers',
        icon: Users,
        title: 'Customers and Reception',
        tone: 'bg-violet-100 text-violet-700',
        summary: 'Register walk-in customers, log their purchases, and send a welcome discount email, all from one place.',
        steps: [
            { heading: 'Adding a Customer', body: 'Click "Check-In Guest Customer". Enter the customer\'s name and phone number (required). Email, Date of Birth, and special occasions like a Wedding Anniversary are optional but useful for future greetings.' },
            { heading: 'Logging a Purchase', body: 'In the "What did they buy?" field, start typing a product name. Matching suggestions appear from the live product catalogue. Select the right one. You can also note how much they spent.' },
            { heading: 'Welcome Email', body: 'When you save a new customer, the system is set up to automatically send them a welcome email saying "Thank you for shopping with New Eco Roses. Enjoy 15% off on your next online order." Email API keys will be added by the developer. The structure is already in place.' },
            { heading: 'Existing Customers', body: 'All registered customers appear in the table with their total visits, spend, and last order status. Search by name, phone or item, and click the eye icon on any row to see the customer\'s full details, including birthday, occasions, purchases and the greeting offer.' },
        ],
    },
    {
        id: 'products',
        icon: Package,
        title: 'Products and Best Picks',
        tone: 'bg-emerald-100 text-emerald-700',
        summary: 'View all products, set prices, hide or show items on the website, and manage the 12-slot "Our Best Picks" featured section.',
        steps: [
            { heading: 'Product List', body: 'Every product is numbered from #1 upwards. The list shows the product name, collection, current price, visibility status, and whether it is featured.' },
            { heading: 'Setting a Price', body: 'Click the edit (pencil) icon on any product row. Type in the new price and save. The updated price appears instantly on the live website.' },
            { heading: 'Hiding a Product', body: 'Turn off the "Live" switch on a product to hide it from the website without deleting it. It stays in your system but customers cannot see it. Turn it back on to make it visible.' },
            { heading: 'Editing a Product', body: 'Click the dark edit icon on any product to open the full editor: title, description, price, size variants, stock, collection, tag and gifting details. A dot at the bottom shows when you have unsaved changes.' },
            { heading: 'Delivery and Pre-Order', body: 'In the editor, open Delivery & Availability. Choose Same-day delivery (set how long it takes and the last order time) or turn it off and pick a delivery time such as Next day or 3 days. Pre-order is the alternative: turn it on and choose how many days ahead it must be booked. Same-day and Pre-order switch each other off.' },
            { heading: 'Our Best Picks (12 Slots)', body: 'Go to the "Our Best Picks" tab. You will see 12 slots. Each slot can hold one featured product. Click "Change" on any slot to search for a product and replace it. This section is shown prominently on the homepage.' },
            { heading: 'Note on Adding Products', body: 'Staff cannot upload new products or change product images. That is handled by the Admin. You can only update prices and visibility.' },
        ],
    },
    {
        id: 'analytics',
        icon: BarChart3,
        title: 'Analytics',
        tone: 'bg-sky-100 text-sky-700',
        summary: 'Understand how the store is performing, including traffic, enquiries, orders over time, and more.',
        steps: [
            { heading: 'Traffic Overview', body: 'See how many people visited the website each day. The chart shows unique visitors and page views side by side.' },
            { heading: 'WhatsApp Enquiries', body: 'Every time a customer clicks "Enquire on WhatsApp" on a product, it is counted and shown here as a green line on the graph.' },
            { heading: 'Revenue and Orders', body: 'Revenue and order count over time help you understand peak days and slow periods, useful for planning stock and staff.' },
            { heading: 'Monthly Reports', body: 'Use the month selector to view data for any past month. All reports are read-only; you cannot edit analytics data.' },
        ],
    },
    {
        id: 'activity',
        icon: Clock,
        title: 'Activity Log',
        tone: 'bg-zinc-100 text-zinc-600',
        summary: 'A full audit trail of everything that happens: order changes, product edits, customer additions, and logins.',
        steps: [
            { heading: 'What is Logged', body: 'Every action is recorded: orders created or updated, prices changed, products hidden or shown, customers added, Best Picks changed, and logins or logouts.' },
            { heading: 'Who Did What', body: 'Each entry shows the staff member\'s name, the time, and a description of what was done. This creates full accountability.' },
            { heading: 'Read-Only', body: 'The activity log cannot be edited or deleted. It is a permanent record for the owner and administrator to review.' },
        ],
    },
];


const TIPS = [
    { icon: Zap, text: 'Always update an order status as soon as it ships or is delivered. This keeps the dashboard accurate.' },
    { icon: Shield, text: 'Never share your staff login credentials with anyone. Each person should have their own account.' },
    { icon: Star, text: 'Keep the Best Picks section fresh. Rotate featured products regularly to highlight seasonal or popular items.' },
    { icon: HeartHandshake, text: 'Register every walk-in customer. Even a name and phone number helps build long-term relationships.' },
];

const CAN_DO = [
    'View dashboard stats and live activity',
    'View, update, and create orders',
    'Change order status (Confirmed to Delivered)',
    'Add walk-in and WhatsApp customers',
    'Set or update product prices',
    'Hide or show products on the website',
    'Set same-day, delivery time and pre-order per product',
    'Manage the 12-slot Best Picks section',
    'View analytics and reports',
    'View the full activity log',
];

const ISSUES = [
    { q: 'The page shows a loading spinner and does not load', a: 'Try refreshing the page. If it persists, log out and log back in. This usually happens if your session has expired.' },
    { q: 'An order status will not save', a: 'Check your internet connection. If the connection is fine, try refreshing and updating the status again. If it still fails, note down the order number and contact the developer.' },
    { q: 'A product price update is not reflecting on the website', a: 'Wait up to 60 seconds as the website caches data briefly. If it still has not updated after a minute, try saving the price again.' },
    { q: 'The Best Picks section is not showing my changes', a: 'Changes apply as soon as you pick a product for a slot. Refresh the page to confirm. If the slot still appears wrong, contact the developer.' },
    { q: 'I cannot log in to the Staff Portal', a: 'Double-check your username and password as they are case-sensitive. If you have forgotten your password, ask the Admin or the developer to reset it.' },
];

const WHITE = { color: '#ffffff' } as const;

export default function StaffGuidePage() {
    const [expanded, setExpanded] = useState<string | null>('dashboard');
    const [openIssue, setOpenIssue] = useState<number | null>(null);

    const toggle = (id: string) => setExpanded(prev => (prev === id ? null : id));

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-16">
            {/* Header */}
            <div className="text-center pt-2">
                <div className="mx-auto w-14 h-14 rounded-full bg-white ring-1 ring-black/10 shadow-sm overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/favicon_io/android-chrome-192x192.png" alt="New Eco Roses" className="w-full h-full object-cover" />
                </div>
                <p className="text-[10px] uppercase tracking-[0.28em] font-bold text-zinc-400 mt-5">Staff Portal</p>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1c1917] mt-1.5">User Guide</h1>
                <div className="mx-auto mt-4 flex items-center justify-center gap-2">
                    <span className="h-px w-10 bg-[#d9cfae]" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#bfa81f]" />
                    <span className="h-px w-10 bg-[#d9cfae]" />
                </div>

                <div className="mt-7 flex flex-wrap justify-center gap-2">
                    {SECTIONS.map(s => (
                        <button
                            key={s.id}
                            onClick={() => {
                                setExpanded(s.id);
                                setTimeout(() => document.getElementById(`section-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
                            }}
                            className="inline-flex items-center gap-2 px-4 h-9 rounded-full bg-white border border-black/10 hover:border-[#1c1917] text-xs text-zinc-600 hover:text-[#1c1917] font-semibold transition-all cursor-pointer"
                        >
                            <s.icon size={13} strokeWidth={1.7} />
                            {s.title}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tips */}
            <div className="grid sm:grid-cols-2 gap-3">
                {TIPS.map((tip, i) => (
                    <div key={i} className="flex items-start gap-4 p-5 rounded-3xl bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
                        <span className="w-9 h-9 rounded-full bg-[#1c1917] flex items-center justify-center flex-shrink-0">
                            <tip.icon size={15} strokeWidth={1.7} style={WHITE} />
                        </span>
                        <p className="text-[12.5px] text-zinc-600 leading-relaxed pt-1">{tip.text}</p>
                    </div>
                ))}
            </div>

            {/* Sections */}
            <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400 px-2">Sections</p>

                {SECTIONS.map(section => {
                    const isOpen = expanded === section.id;
                    const Icon = section.icon;
                    return (
                        <div
                            key={section.id}
                            id={`section-${section.id}`}
                            className={`rounded-3xl bg-white border transition-all duration-300 overflow-hidden scroll-mt-24 ${isOpen ? 'border-black/[0.12] shadow-[0_18px_40px_-24px_rgba(28,25,23,0.35)]' : 'border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)]'}`}
                        >
                            <button
                                onClick={() => toggle(section.id)}
                                className="w-full flex items-center gap-4 p-5 text-left cursor-pointer"
                                aria-expanded={isOpen}
                            >
                                <span className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${section.tone}`}>
                                    <Icon size={18} strokeWidth={1.7} />
                                </span>
                                <span className="flex-1 min-w-0">
                                    <span className="block text-[15px] font-semibold text-[#1c1917] tracking-tight">{section.title}</span>
                                    {!isOpen && <span className="block text-[12px] text-zinc-400 mt-0.5 line-clamp-1">{section.summary}</span>}
                                </span>
                                <span className={`w-8 h-8 rounded-full border border-black/10 flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45 bg-[#1c1917] border-[#1c1917]' : ''}`}>
                                    <Plus size={15} style={isOpen ? WHITE : undefined} className={isOpen ? '' : 'text-zinc-500'} />
                                </span>
                            </button>

                            {isOpen && (
                                <div className="px-5 sm:px-7 pb-7 pt-1 space-y-6">
                                    <p className="text-[13px] text-zinc-600 leading-relaxed pl-0 sm:pl-[60px]">{section.summary}</p>

                                    <div className="sm:pl-[60px]">
                                        {section.steps.map((step, idx) => (
                                            <div key={idx} className="flex gap-4">
                                                <div className="flex flex-col items-center">
                                                    <span className="w-7 h-7 rounded-full bg-[#faf7f2] border border-black/10 text-[#1c1917] flex items-center justify-center text-[11px] font-semibold flex-shrink-0 tabular-nums">
                                                        {idx + 1}
                                                    </span>
                                                    {idx < section.steps.length - 1 && <span className="w-px flex-1 bg-black/[0.08] mt-1.5" />}
                                                </div>
                                                <div className="pb-6">
                                                    <p className="text-[13px] font-semibold text-[#1c1917] mb-1">{step.heading}</p>
                                                    <p className="text-[12.5px] text-zinc-500 leading-relaxed">{step.body}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Permissions */}
            <div className="rounded-3xl bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] p-6 sm:p-7">
                <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Permissions</p>
                <h2 className="text-lg font-semibold text-[#1c1917] tracking-tight mt-1 mb-5">What You Can Do</h2>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3.5">
                    {CAN_DO.map((item, i) => (
                        <div key={i} className="flex items-start gap-3">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-px">
                                <Check size={11} strokeWidth={3} className="text-emerald-700" />
                            </span>
                            <span className="text-[12.5px] text-zinc-600 leading-relaxed">{item}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Troubleshooting */}
            <div className="rounded-3xl bg-white border border-black/[0.06] shadow-[0_1px_2px_rgba(28,25,23,0.04)] p-6 sm:p-7">
                <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-zinc-400">Troubleshooting</p>
                <h2 className="text-lg font-semibold text-[#1c1917] tracking-tight mt-1 mb-3">Common Issues</h2>
                <div className="divide-y divide-black/[0.06]">
                    {ISSUES.map((item, i) => {
                        const open = openIssue === i;
                        return (
                            <div key={i}>
                                <button
                                    onClick={() => setOpenIssue(open ? null : i)}
                                    className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer"
                                    aria-expanded={open}
                                >
                                    <span className="text-[13px] font-medium text-[#1c1917]">{item.q}</span>
                                    <Plus size={15} className={`text-zinc-400 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} />
                                </button>
                                {open && <p className="text-[12.5px] text-zinc-500 leading-relaxed pb-4 pr-8">{item.a}</p>}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Developer */}
            <div className="relative rounded-3xl overflow-hidden bg-[#1c1917] p-7 sm:p-9 shadow-[0_30px_60px_-30px_rgba(28,25,23,0.7)]">
                <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-white/[0.04]" />
                <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
                    <div className="w-16 h-16 rounded-full bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
                        <span className="text-xl font-semibold font-serif tracking-wide" style={WHITE}>AC</span>
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] uppercase tracking-[0.26em] font-bold" style={{ color: 'rgba(255,255,255,0.55)' }}>Lead Developer</p>
                        <h3 className="text-xl font-semibold mt-1" style={WHITE}>Aditya Choudhury</h3>
                        <p className="text-[12.5px] leading-relaxed mt-2 max-w-lg" style={{ color: 'rgba(255,255,255,0.65)' }}>
                            Built the New Eco Roses storefront and this staff portal. Found a bug or need something new? Reach out directly.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <a
                                href="https://mail.google.com/mail/?view=cm&to=syncwithadi@gmail.com&su=Staff%20Portal%20Support%20Request&body=Hi%20Aditya%2C%0A%0AI%20am%20reaching%20out%20regarding%20an%20issue%20with%20the%20New%20Eco%20Roses%20Staff%20Portal.%0A%0ADetails%3A"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ner-keep inline-flex items-center gap-2 px-5 h-10 rounded-full bg-white hover:bg-zinc-100 text-xs font-semibold transition-colors cursor-pointer"
                                style={{ color: '#1c1917' }}
                            >
                                <Mail size={14} style={{ color: '#1c1917' }} />
                                <span style={{ color: '#1c1917' }}>Email the Developer</span>
                            </a>
                            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>syncwithadi@gmail.com</span>
                        </div>
                    </div>
                </div>
                <div className="relative mt-7 pt-5 border-t border-white/10 flex items-start gap-3 text-[11.5px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
                    <LifeBuoy size={14} className="mt-0.5 flex-shrink-0" />
                    <span>When reporting an issue, include your name, the date and time, the page, and a short description of what happened.</span>
                </div>
            </div>
        </div>
    );
}
