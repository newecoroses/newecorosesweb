'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Truck, ShieldCheck, MessageCircle, Phone, Mail, MapPin, Clock, ChevronUp, ArrowUpRight } from 'lucide-react';

// Brand palette
const INK = '#1c1917';
const CREAM = '#faf9f6';
const GOLD = '#bfa81f';
const TEXT = 'rgba(255,255,255,0.88)';
const BAND = 'rgba(0,0,0,0.12)';
const HAIRLINE = 'rgba(255,255,255,0.28)';
const WHITE = '#ffffff';

const SHOP_LINKS = [
    { href: '/shop', label: 'All Collections' },
    { href: '/shop?cat=fresh-flower', label: 'Fresh Flower' },
    { href: '/shop?cat=chocolate-bouquet', label: 'Chocolate Bouquet' },
    { href: '/shop?cat=personalized', label: 'Personalized' },
    { href: '/shop?cat=hamper', label: 'Hamper' },
    { href: '/shop?cat=balloon-bouquet', label: 'Balloon Bouquet' },
];

const CARE_LINKS = [
    { href: '/track-order', label: 'Track Your Order' },
    { href: '/contact', label: 'Contact Us' },
    { href: '/shipping-refund', label: 'Shipping & Refunds' },
    { href: '/socials', label: 'Socials & Media' },
];

const POLICY_LINKS = [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/disclaimer', label: 'Disclaimer' },
    { href: '/shipping-refund', label: 'Refund Policy' },
];

const OUTLETS = [
    {
        name: 'Regent Park',
        address: '140/1/306, Netaji Subhash Chandra Bose Rd, Regent Park, Kolkata 700040',
        map: 'https://maps.app.goo.gl/RbKpGWan1p9qDxhr6',
    },
    {
        name: 'New Alipore',
        address: '92/C/1, BL-J, Sahapur, New Alipore, Kolkata 700053',
        map: 'https://maps.app.goo.gl/iGyTCXfQG8oEZmv57',
    },
];

const TRUST = [
    { icon: Truck, title: 'Same-Day Delivery', sub: 'Fresh roses and gifts, delivered with care' },
    { icon: ShieldCheck, title: '100% Secure Payments', sub: 'UPI, cards and net banking via Razorpay' },
    { icon: MessageCircle, title: 'Dedicated Help Desk', sub: 'Chat with us on WhatsApp', href: 'https://wa.me/919936911611', cta: 'Chat With Us' },
];

const PAYMENTS = ['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net Banking'];

function ColumnHeading({ children }: { children: React.ReactNode }) {
    return (
        <h4 className="mb-5 text-[11px] font-semibold uppercase" style={{ color: WHITE, letterSpacing: '0.22em' }}>
            <span className="inline-block w-4 h-px align-middle mr-2.5" style={{ backgroundColor: 'rgba(255,255,255,0.7)' }} />
            {children}
        </h4>
    );
}

export default function Footer() {
    const scrollToTop = () => {
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer style={{ backgroundColor: GOLD, color: TEXT }}>
            <style>{`
                .nf-link { color: ${TEXT}; transition: color .25s ease, transform .25s ease; display: inline-block; }
                .nf-link:hover { color: ${WHITE}; transform: translateX(3px); }
                .nf-icon { border: 1px solid rgba(255,255,255,.5); color: ${WHITE}; transition: all .3s ease; }
                .nf-icon:hover { background: ${WHITE}; border-color: ${WHITE}; color: ${INK}; transform: translateY(-2px); }
                .nf-pill { border: 1px solid rgba(255,255,255,.5); color: ${WHITE}; transition: all .3s ease; }
                .nf-pill:hover { border-color: ${WHITE}; background: rgba(255,255,255,.16); }
            `}</style>

            {/* ═══ Trust strip ═══ */}
            <div style={{ backgroundColor: GOLD, borderBottom: '1px solid rgba(255,255,255,0.28)' }}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3">
                    {TRUST.map((t, i) => {
                        const Icon = t.icon;
                        return (
                            <div
                                key={t.title}
                                className="flex items-center justify-center md:justify-start gap-4 py-6 md:py-8 md:px-8"
                                style={{ borderLeft: i === 0 ? 'none' : undefined, borderTop: undefined }}
                            >
                                <span
                                    className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center"
                                    style={{ border: '1px solid rgba(255,255,255,0.7)', color: WHITE }}
                                >
                                    <Icon size={20} strokeWidth={1.4} />
                                </span>
                                <div>
                                    <p className="text-[15px] font-semibold" style={{ color: WHITE, fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 20 }}>{t.title}</p>
                                    <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.88)' }}>{t.sub}</p>
                                    {t.href && (
                                        <a href={t.href} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 text-xs underline underline-offset-4" style={{ color: WHITE, textDecorationColor: WHITE }}>
                                            {t.cta}
                                        </a>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ═══ Link grid ═══ */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-14 lg:pt-16 pb-10">
                <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 lg:gap-x-8">

                    {/* Brand */}
                    <div className="col-span-2 lg:col-span-3">
                        <Link href="/" className="inline-flex items-center gap-3" aria-label="New Eco Roses — Home">
                            <Image
                                src="/favicon_io/android-chrome-512x512.png"
                                alt="New Eco Roses Logo"
                                width={48}
                                height={48}
                                className="rounded-full"
                                style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.7)' }}
                            />
                            <span style={{ color: WHITE, fontFamily: 'var(--font-cormorant), Georgia, serif', fontSize: 22, letterSpacing: '0.12em', fontWeight: 600 }}>
                                NEW ECO ROSES
                            </span>
                        </Link>
                        <p className="mt-5 text-[13px] leading-relaxed max-w-xs" style={{ color: TEXT }}>
                            India&apos;s luxury floral &amp; gifting boutique. Hand-curated roses and bespoke gifts, delivered with love.
                        </p>
                        <div className="mt-6 flex items-center gap-2.5">
                            <a href="https://www.instagram.com/newecoroses___kolkata/" target="_blank" rel="noopener noreferrer" className="nf-icon w-10 h-10 rounded-full flex items-center justify-center" aria-label="Instagram" title="Instagram">
                                <img src="/social%20svgs/instagram-logo-facebook-2-svgrepo-com%20%281%29.svg" alt="" className="w-[18px] h-[18px]"  />
                            </a>
                            <a href="https://wa.me/919936911611" target="_blank" rel="noopener noreferrer" className="nf-icon w-10 h-10 rounded-full flex items-center justify-center" aria-label="WhatsApp" title="WhatsApp">
                                <img src="/social%20svgs/whatsapp-svgrepo-com.svg" alt="" className="w-[18px] h-[18px]"  />
                            </a>
                            <Link href="/socials" className="nf-icon w-10 h-10 rounded-full flex items-center justify-center" aria-label="Google reviews and maps" title="Reviews & Maps">
                                <MapPin size={17} strokeWidth={1.5} />
                            </Link>
                        </div>
                        <Link href="/socials" className="nf-pill mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] uppercase" style={{ letterSpacing: '0.16em' }}>
                            All socials <ArrowUpRight size={12} />
                        </Link>
                    </div>

                    {/* Shop */}
                    <div className="col-span-1 lg:col-span-2">
                        <ColumnHeading>Shop</ColumnHeading>
                        <ul className="space-y-3 text-[13px]">
                            {SHOP_LINKS.map(l => <li key={l.label}><Link href={l.href} className="nf-link">{l.label}</Link></li>)}
                        </ul>
                    </div>

                    {/* Customer care */}
                    <div className="col-span-1 lg:col-span-2">
                        <ColumnHeading>Customer Care</ColumnHeading>
                        <ul className="space-y-3 text-[13px]">
                            {CARE_LINKS.map(l => <li key={l.label}><Link href={l.href} className="nf-link">{l.label}</Link></li>)}
                        </ul>
                    </div>

                    {/* Policies */}
                    <div className="col-span-1 lg:col-span-2">
                        <ColumnHeading>Policy Info</ColumnHeading>
                        <ul className="space-y-3 text-[13px]">
                            {POLICY_LINKS.map(l => <li key={l.label}><Link href={l.href} className="nf-link">{l.label}</Link></li>)}
                        </ul>
                    </div>

                    {/* Outlets */}
                    <div className="col-span-2 lg:col-span-3">
                        <ColumnHeading>Visit Our Outlets</ColumnHeading>
                        <div className="space-y-5">
                            {OUTLETS.map(o => (
                                <div key={o.name} className="pl-4" style={{ borderLeft: '1px solid rgba(255,255,255,0.6)' }}>
                                    <p className="text-[13px] font-semibold" style={{ color: WHITE }}>{o.name}</p>
                                    <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: TEXT }}>{o.address}</p>
                                    <a href={o.map} target="_blank" rel="noopener noreferrer" className="nf-link mt-1.5 text-[12px] underline underline-offset-4" style={{ textDecorationColor: 'rgba(255,255,255,0.6)' }}>
                                        View on map ↗
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ Contact line (like a company info strip) ═══ */}
            <div style={{ borderTop: `1px solid ${HAIRLINE}` }}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-7 flex flex-col md:flex-row items-center justify-center gap-x-8 gap-y-3 text-[12.5px]">
                    <span className="inline-flex items-center gap-2"><Clock size={14} style={{ color: WHITE }} /> Open daily, 8 AM – 10 PM</span>
                    <a href="tel:+919936911611" className="nf-link inline-flex items-center gap-2"><Phone size={14} style={{ color: WHITE }} /> +91 99369 11611</a>
                    <a href="tel:+919199501655" className="nf-link inline-flex items-center gap-2"><Phone size={14} style={{ color: WHITE }} /> +91 91995 01655</a>
                    <a href="mailto:support@newecoroses.com" className="nf-link inline-flex items-center gap-2"><Mail size={14} style={{ color: WHITE }} /> support@newecoroses.com</a>
                </div>
            </div>

            {/* ═══ Giant wordmark ═══ */}
            <div className="relative overflow-hidden" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
                <div className="px-2 pt-6 text-center select-none" aria-hidden="true">
                    <span
                        className="block whitespace-nowrap leading-none"
                        style={{
                            fontFamily: 'var(--font-montserrat), "Montserrat", sans-serif',
                            fontWeight: 900,
                            fontSize: 'clamp(28px, 9.4vw, 160px)',
                            letterSpacing: '0.1em',
                            color: WHITE,
                        }}
                    >
                        NEW ECO ROSES
                    </span>
                </div>
                <button
                    type="button"
                    onClick={scrollToTop}
                    className="nf-icon absolute right-4 sm:right-6 bottom-4 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: WHITE, color: INK, borderColor: WHITE }}
                    title="Back to top"
                    aria-label="Scroll back to top"
                >
                    <ChevronUp size={18} />
                </button>
            </div>

            {/* ═══ Bottom bar ═══ */}
            <div style={{ backgroundColor: BAND, borderTop: `1px solid ${HAIRLINE}` }}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-center">
                    <div className="flex items-center justify-center md:justify-start gap-3 text-[11px]">
                        <span>Made by</span>
                        <a href="https://oryxen.co.in" target="_blank" rel="noopener noreferrer"
                            className="font-semibold tracking-[0.2em] bg-gradient-to-r from-white via-[#fff6c8] to-white bg-[length:200%_100%] bg-clip-text text-transparent animate-gold-shimmer">
                            ORYXEN
                        </a>
                        <Link href="/developer" className="nf-pill inline-flex items-center gap-2 h-7 pl-1 pr-3 rounded-full text-[11px]" aria-label="About the developer">
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold" style={{ backgroundColor: INK, color: '#ffffff' }}>AC</span>
                            Aditya Choudhury
                        </Link>
                    </div>

                    <p className="text-[11.5px]">&copy; 2026 New Eco Roses. All rights reserved.</p>

                    <div className="flex items-center justify-center md:justify-end gap-2">
                        {PAYMENTS.map(p => (
                            <span key={p} className="px-2.5 py-1 rounded-md text-[10px] font-medium" style={{ border: '1px solid rgba(255,255,255,0.5)', color: WHITE }}>
                                {p}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
