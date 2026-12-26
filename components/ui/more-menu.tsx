'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MoreVertical, PackageSearch, Phone, Store, Truck, ShieldCheck, FileText, Info, MessageCircle } from 'lucide-react';

const INK = '#1c1917';
const GOLD = '#bfa81f';

const ITEMS: { label: string; href: string; icon: React.ReactNode; external?: boolean }[] = [
    { label: 'Track Order', href: '/track-order', icon: <PackageSearch size={17} /> },
    { label: 'Contact Us', href: '/contact', icon: <Phone size={17} /> },
    { label: 'Chat on WhatsApp', href: 'https://wa.me/919936911611', icon: <MessageCircle size={17} />, external: true },
    { label: 'Our Stores & Socials', href: '/socials', icon: <Store size={17} /> },
    { label: 'Shipping & Refunds', href: '/shipping-refund', icon: <Truck size={17} /> },
    { label: 'Privacy Policy', href: '/privacy', icon: <ShieldCheck size={17} /> },
    { label: 'Terms & Conditions', href: '/terms', icon: <FileText size={17} /> },
    { label: 'Disclaimer', href: '/disclaimer', icon: <Info size={17} /> },
];

export default function MoreMenu() {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useEffect(() => { setOpen(false); }, [pathname]);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-label="More options"
                aria-expanded={open}
                className="flex flex-col items-center justify-center gap-1 px-2.5 py-1 hover:text-[#bfa81f] transition-colors cursor-pointer select-none"
                style={{ color: open ? GOLD : INK }}
            >
                <MoreVertical size={23} className="stroke-[1.8]" />
                <span className="text-[12px] leading-none whitespace-nowrap">More</span>
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 top-[58px] w-[250px] bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.16)] border border-black/[0.06] py-2 z-[60]"
                >
                    {ITEMS.map((it, i) => {
                        const cls = 'flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium hover:bg-[#faf7f2] transition-colors';
                        const content = (
                            <>
                                <span style={{ color: GOLD }}>{it.icon}</span>
                                <span style={{ color: INK }}>{it.label}</span>
                            </>
                        );
                        return (
                            <div key={it.href}>
                                {i === 3 && <div className="my-1.5 h-px bg-black/[0.07]" />}
                                {it.external ? (
                                    <a href={it.href} target="_blank" rel="noopener noreferrer" role="menuitem" className={cls}>{content}</a>
                                ) : (
                                    <Link href={it.href} role="menuitem" className={cls}>{content}</Link>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
