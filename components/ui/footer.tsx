'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Phone, Clock, MapPin, Heart, ChevronUp } from 'lucide-react';

export default function Footer() {

    const scrollToTop = () => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <footer className="bg-[#bfa81f] text-white relative overflow-hidden" style={{ backgroundColor: '#bfa81f' }}>

            {/* ═══ GIANT LUXURY BRAND STATEMENT BANNER ═══ */}
            <div className="w-full max-w-full bg-[#bfa81f] py-8 sm:py-12 md:py-16 border-b border-white/20 relative overflow-hidden select-none group">
                <div className="w-full max-w-full overflow-hidden px-2 text-center relative z-10 flex items-center justify-center">
                    <h2
                        className="font-montserrat text-[6.2vw] min-[400px]:text-[6.8vw] sm:text-[7.5vw] md:text-[8vw] lg:text-[8.5vw] font-black uppercase tracking-[0.04em] min-[400px]:tracking-[0.06em] sm:tracking-[0.14em] md:tracking-[0.18em] leading-none transition-all duration-500 cursor-default select-none whitespace-nowrap max-w-full drop-shadow-sm"
                        style={{
                            fontFamily: 'var(--font-montserrat), "Montserrat", sans-serif',
                            fontWeight: 900,
                            color: '#ffffff',
                        }}
                    >
                        NEW ECO ROSES
                    </h2>
                </div>

                {/* Scroll To Top Button */}
                <button
                    type="button"
                    onClick={scrollToTop}
                    className="absolute bottom-3 sm:bottom-5 right-3 sm:right-6 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 text-white border border-white/30 hover:bg-white hover:text-[#bfa81f] transition-all duration-300 flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 cursor-pointer group/top"
                    title="Back to Top"
                    aria-label="Scroll back to top"
                >
                    <ChevronUp size={18} className="group-hover/top:-translate-y-0.5 transition-transform" />
                </button>
            </div>

            {/* Top Shimmer Accent */}
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />

            {/* Main Footer */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-18 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
                    
                    {/* Brand Column (4 cols) */}
                    <div className="lg:col-span-4 space-y-4">
                        <Link href="/" className="inline-flex items-center gap-3 group" aria-label="New Eco Roses — Home">
                            <Image
                                src="/favicon_io/android-chrome-512x512.png"
                                alt="New Eco Roses Logo"
                                width={52}
                                height={52}
                                className="rounded-full ring-2 ring-white/40 group-hover:ring-white transition-all duration-300 drop-shadow-md"
                            />
                            <span className="font-serif text-base font-extrabold tracking-[0.08em] text-white group-hover:text-white/80 transition-colors">
                                NEW ECO ROSES
                            </span>
                        </Link>

                        <p className="text-white/90 text-sm leading-relaxed max-w-sm font-light">
                            Kolkata&apos;s finest luxury floral &amp; gifting boutique. Hand-curated roses and bespoke gifts, delivered with love to your doorstep.
                        </p>

                        {/* Social Icons & Hub */}
                        <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-3">
                                <a
                                    href="https://www.instagram.com/newecoroses___kolkata/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-all duration-300 group shadow-sm"
                                    aria-label="Instagram"
                                    title="Follow us on Instagram"
                                >
                                    <img src="/social%20svgs/instagram-logo-facebook-2-svgrepo-com%20%281%29.svg" alt="Instagram" className="w-5 h-5 filter invert group-hover:scale-110 transition-transform" />
                                </a>
                                <a
                                    href="https://wa.me/919936911611"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-all duration-300 group shadow-sm"
                                    aria-label="WhatsApp"
                                    title="Message on WhatsApp"
                                >
                                    <img src="/social%20svgs/whatsapp-svgrepo-com.svg" alt="WhatsApp" className="w-5 h-5 filter invert group-hover:scale-110 transition-transform" />
                                </a>
                                <a
                                    href="/socials"
                                    className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-all duration-300 group shadow-sm"
                                    aria-label="Google Reviews & Maps"
                                    title="Google Reviews & Store Locations"
                                >
                                    <img src="/social%20svgs/google-maps-svgrepo-com.svg" alt="Google Maps" className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                </a>
                            </div>

                            <div>
                                <Link
                                    href="/socials"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-all duration-300 hover:scale-[1.02]"
                                >
                                    <span>Explore All Socials</span>
                                    <span className="text-[10px]">↗</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links Column (2 cols) */}
                    <div className="lg:col-span-2">
                        <h4 className="font-serif text-base text-white font-semibold mb-4 tracking-wide flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            Shop
                        </h4>
                        <ul className="space-y-2.5">
                            {[
                                { href: '/shop', label: 'All Collections' },
                                { href: '/track-order', label: 'Track Your Order' },
                                { href: '/shop?cat=fresh-flower', label: 'Fresh Flower' },
                                { href: '/shop?cat=chocolate-bouquet', label: 'Chocolate Bouquet' },
                                { href: '/shop?cat=personalized', label: 'Personalized' },
                                { href: '/shop?cat=hamper', label: 'Hamper' },
                                { href: '/shop?cat=balloon-bouquet', label: 'Balloon Bouquet' },
                                { href: '/socials', label: 'Socials & Media' }
                            ].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-xs md:text-sm text-white/85 hover:text-white transition-colors duration-300 font-light inline-block hover:translate-x-1 transform"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Delivery & Support Column (2 cols) */}
                    <div className="lg:col-span-2">
                        <h4 className="font-serif text-base text-white font-semibold mb-4 tracking-wide flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            Delivery
                        </h4>
                        <ul className="space-y-3.5">
                            <li className="flex items-start gap-2.5">
                                <Clock size={16} className="text-white mt-0.5 flex-shrink-0" />
                                <span className="text-xs md:text-sm text-white/85 font-light leading-relaxed">
                                    Mon – Sun: 8 AM – 10 PM
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <MapPin size={16} className="text-white mt-0.5 flex-shrink-0" />
                                <span className="text-xs md:text-sm text-white/85 font-light leading-relaxed">
                                    Same-day delivery
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <Heart size={16} className="text-rose-200 mt-0.5 flex-shrink-0" />
                                <span className="text-xs md:text-sm text-white/85 font-light leading-relaxed">
                                    Signature luxury packaging included
                                </span>
                            </li>
                        </ul>
                    </div>

                    {/* Visit Our Outlets Column (4 cols) */}
                    <div className="lg:col-span-4 space-y-3.5">
                        <h4 className="font-serif text-base text-white font-semibold mb-4 tracking-wide flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            Visit Our Outlets
                        </h4>

                        {/* Outlet 1 Card */}
                        <div className="bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl p-3.5 transition-all duration-300 space-y-2 group shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full border border-white/20">
                                    Outlet 1 — Regent Park
                                </span>
                            </div>
                            <p className="text-xs text-white/95 leading-relaxed font-normal">
                                140/1/306, Netaji Subhash Chandra Bose Rd, Regent Park, Kolkata 700040
                            </p>
                            <div>
                                <a
                                    href="https://maps.app.goo.gl/RbKpGWan1p9qDxhr6"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-white/20 hover:bg-white text-white hover:text-black text-xs font-semibold px-3 py-1.5 rounded-xl border border-white/30 transition-all duration-300 group/btn"
                                >
                                    <img src="/social%20svgs/google-maps-svgrepo-com.svg" alt="Google Maps" className="w-4 h-4 object-contain group-hover/btn:scale-110 transition-transform" />
                                    <span>View Map ↗</span>
                                </a>
                            </div>
                        </div>

                        {/* Outlet 2 Card */}
                        <div className="bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl p-3.5 transition-all duration-300 space-y-2 group shadow-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full border border-white/20">
                                    Outlet 2 — New Alipore
                                </span>
                            </div>
                            <p className="text-xs text-white/95 leading-relaxed font-normal">
                                92/C/1, BL-J, Sahapur, New Alipore, Kolkata 700053
                            </p>
                            <div>
                                <a
                                    href="https://maps.app.goo.gl/iGyTCXfQG8oEZmv57"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-white/20 hover:bg-white text-white hover:text-black text-xs font-semibold px-3 py-1.5 rounded-xl border border-white/30 transition-all duration-300 group/btn"
                                >
                                    <img src="/social%20svgs/google-maps-svgrepo-com.svg" alt="Google Maps" className="w-4 h-4 object-contain group-hover/btn:scale-110 transition-transform" />
                                    <span>View Map ↗</span>
                                </a>
                            </div>
                        </div>

                        {/* Contact Info Badges */}
                        <div className="space-y-2 pt-1">
                            <a
                                href="tel:+919936911611"
                                className="flex items-center gap-2 text-xs text-white hover:text-white/80 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl border border-white/15 transition-all group"
                                title="Call +91 99369 11611"
                            >
                                <Phone size={14} className="text-white flex-shrink-0 group-hover:scale-110 transition-transform" />
                                <span className="font-medium">+91 99369 11611</span>
                            </a>
                            <a
                                href="tel:+919199501655"
                                className="flex items-center gap-2 text-xs text-white hover:text-white/80 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl border border-white/15 transition-all group"
                                title="Call +91 91995 01655"
                            >
                                <Phone size={14} className="text-white flex-shrink-0 group-hover:scale-110 transition-transform" />
                                <span className="font-medium">+91 91995 01655</span>
                            </a>
                            <a
                                href="https://mail.google.com/mail/?view=cm&fs=1&to=newecoroses@gmail.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-xs text-white hover:text-white/80 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl border border-white/15 transition-all group"
                                title="Open Gmail to send email"
                            >
                                <span className="text-xs">✉️</span>
                                <span className="font-medium underline underline-offset-2 decoration-white/40">newecoroses@gmail.com</span>
                            </a>
                        </div>
                    </div>

                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/15 bg-black/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left text-white">
                    <p className="text-xs text-white/90 font-light">
                        &copy; 2026 New Eco Roses. All rights reserved — Crafted with <span className="inline-block text-rose-300 animate-pulse mx-0.5">❤️</span> in Kolkata.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                        <Link href="/socials" className="text-xs text-white/85 hover:text-white transition-colors">
                            Socials &amp; Media
                        </Link>
                        <Link href="/privacy" className="text-xs text-white/85 hover:text-white transition-colors">
                            Privacy Policy
                        </Link>
                        <Link href="/terms" className="text-xs text-white/85 hover:text-white transition-colors">
                            Terms of Service
                        </Link>
                        <Link href="/disclaimer" className="text-xs text-white/85 hover:text-white transition-colors">
                            Disclaimer
                        </Link>
                        <Link href="/shipping-refund" className="text-xs text-white/85 hover:text-white transition-colors">
                            Shipping &amp; Refunds
                        </Link>
                    </div>
                </div>
            </div>

            {/* Made by Oryxen & Compact Developer Trigger Bar */}
            <div className="border-t border-white/10 bg-black/20 py-3">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">
                    <p className="text-[11px] text-white/70 tracking-widest uppercase font-light">
                        Made by{' '}
                        <a
                            href="https://oryxen.co.in"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block font-semibold tracking-[0.2em] bg-gradient-to-r from-amber-200 via-yellow-50 to-amber-200 bg-[length:200%_100%] bg-clip-text text-transparent animate-gold-shimmer hover:brightness-150 transition-all duration-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.3)]"
                        >
                            ORYXEN
                        </a>
                    </p>

                    {/* Developer credit */}
                    <Link
                        href="/developer"
                        className="group inline-flex items-center gap-2.5 h-8 pl-1 pr-3.5 rounded-full border border-white/25 hover:border-white/60 bg-black/15 hover:bg-black/30 transition-all duration-300 cursor-pointer"
                        aria-label="About the developer"
                    >
                        <span className="w-6 h-6 rounded-full bg-white/90 text-[#1c1917] flex items-center justify-center text-[9px] font-bold tracking-wide">AC</span>
                        <span className="text-[11px] text-white/70 group-hover:text-white transition-colors">
                            Crafted by <span className="font-semibold text-white">Aditya Choudhury</span>
                        </span>
                        <svg className="w-2.5 h-2.5 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
                        </svg>
                    </Link>
                </div>
            </div>



        </footer>
    );
}
