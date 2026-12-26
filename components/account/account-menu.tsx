'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { User, LogIn, Package, MapPin, MessageCircle, Truck, LogOut, ChevronRight, CalendarHeart } from 'lucide-react';
import { openAuthModal, readStoredCustomer, signOutCustomer, type CustomerUser } from '@/lib/customer-auth';

/** Navbar profile icon with a dropdown: Login / Register for guests, account links for customers. */
export default function AccountMenu({ labeled = false }: { labeled?: boolean }) {
    const [open, setOpen] = useState(false);
    const [customer, setCustomer] = useState<CustomerUser | null>(null);
    const [imgFailed, setImgFailed] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const sync = useCallback(() => {
        const u = readStoredCustomer();
        setCustomer(u && (u as { verified?: boolean }).verified ? u : null);
    }, []);

    useEffect(() => {
        const t = setTimeout(sync, 0);
        window.addEventListener('ner:auth-changed', sync);
        return () => { clearTimeout(t); window.removeEventListener('ner:auth-changed', sync); };
    }, [sync]);

    useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
    }, [open]);

    const first = customer?.name?.trim().split(' ')[0] || '';
    const photo = customer?.picture && !imgFailed ? customer.picture : '';
    const row = 'w-full flex items-center gap-4 h-[52px] px-5 text-left text-[14px] font-medium text-[#1c1917] hover:bg-[#faf8f4] transition-colors cursor-pointer';
    const arrow = <ChevronRight size={15} strokeWidth={1.5} className="text-[#b3aea5]" />;

    const links: { href: string; label: string; icon: React.ElementType }[] = [
        { href: '/account?tab=orders', label: 'My orders', icon: Package },
        { href: '/account', label: 'My profile', icon: User },
        { href: '/account?tab=address', label: 'Saved addresses', icon: MapPin },
        { href: '/account?tab=dates', label: 'Special dates', icon: CalendarHeart },
    ];

    return (
        <div ref={ref} className="relative flex-shrink-0">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" title="Account"
                className={labeled
                    ? 'flex flex-col items-center justify-center gap-1 px-2.5 py-1 text-[#1c1917] hover:text-[#bfa81f] transition-colors cursor-pointer select-none'
                    : 'w-[38px] h-[38px] rounded-full flex items-center justify-center text-[#1c1917] hover:text-[#bfa81f] hover:bg-black/[0.04] transition-colors cursor-pointer select-none'}
            >
                {customer && photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="w-[28px] h-[28px] rounded-full object-cover ring-1 ring-black/10" />
                ) : customer && first ? (
                    <span className="w-[26px] h-[26px] rounded-full bg-[#1c1917] flex items-center justify-center text-[12px] font-semibold" style={{ color: '#ffffff' }}>{first.charAt(0).toUpperCase()}</span>
                ) : (
                    <User size={labeled ? 23 : 19} className={labeled ? 'stroke-[1.6]' : 'stroke-[1.9]'} />
                )}
                {labeled && <span className="text-[12px] leading-none whitespace-nowrap">Hello {first || 'Guest'}</span>}
            </button>

            {open && (
                <div role="menu" className={`absolute right-0 ${labeled ? 'top-[58px]' : 'top-[46px]'} z-[60] w-[300px] rounded-3xl bg-white border border-black/[0.07] shadow-[0_30px_70px_-25px_rgba(28,25,23,0.4)] overflow-hidden`}>
                    <div className="flex items-center gap-4 px-5 py-4 bg-[#f6f3ee]">
                        {customer && photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="w-12 h-12 rounded-full object-cover ring-2 ring-white flex-shrink-0" />
                        ) : (
                            <span className="w-12 h-12 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                                {customer && first ? <span className="text-[18px] font-semibold text-[#1c1917]">{first.charAt(0).toUpperCase()}</span> : <User size={22} strokeWidth={1.5} className="text-[#1c1917]" />}
                            </span>
                        )}
                        <span className="text-[16px] font-semibold text-[#1c1917] truncate">Hello {first || 'Guest'}</span>
                    </div>

                    <div className="py-1.5">
                        {!customer && (
                            <button type="button" role="menuitem" className={row} onClick={() => { setOpen(false); openAuthModal(); }}>
                                <LogIn size={19} strokeWidth={1.5} /><span className="flex-1">Login/Register</span>{arrow}
                            </button>
                        )}
                        {links.map(l => (
                            <Link key={l.href} href={l.href} role="menuitem" onClick={() => setOpen(false)} className={row}>
                                <l.icon size={19} strokeWidth={1.5} /><span className="flex-1">{l.label}</span>{arrow}
                            </Link>
                        ))}
                    </div>

                    <div className="mx-5 h-px bg-black/[0.07]" />
                    <div className="py-1.5">
                        <Link href="/track-order" role="menuitem" onClick={() => setOpen(false)} className={row}>
                            <Truck size={19} strokeWidth={1.5} /><span className="flex-1">Track order</span>{arrow}
                        </Link>
                        <Link href="/contact" role="menuitem" onClick={() => setOpen(false)} className={row}>
                            <MessageCircle size={19} strokeWidth={1.5} /><span className="flex-1">Contact Us</span>{arrow}
                        </Link>
                        {customer && (
                            <button type="button" role="menuitem" className={row} onClick={async () => { setOpen(false); await signOutCustomer(); }}>
                                <LogOut size={19} strokeWidth={1.5} /><span className="flex-1">Log out</span>
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
