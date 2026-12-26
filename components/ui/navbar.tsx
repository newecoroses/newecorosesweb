'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ShoppingCart, MapPin, Heart, User, ChevronDown, CalendarHeart } from 'lucide-react';
import AdiFinderModal, { ExactFinderIcon } from '@/components/ui/adi-finder-modal';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import AnnouncementBar from '@/components/ui/announcement-bar';
import MegaMenu from '@/components/ui/mega-menu';
import DeliveryLocationModal from '@/components/ui/delivery-location-modal';
import RemindersModal from '@/components/ui/reminders-modal';
import NavSearch from '@/components/ui/nav-search';
import AccountMenu from '@/components/account/account-menu';
import MoreMenu from '@/components/ui/more-menu';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [hasScrolled, setHasScrolled] = useState(false);
    const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
    const [isRemindersOpen, setIsRemindersOpen] = useState(false);
    const [isFinderOpen, setIsFinderOpen] = useState(false);
    const [deliveryLoc, setDeliveryLoc] = useState('');
    const pathname = usePathname();
    const isHomePage = pathname === '/';
    const isScrolled = hasScrolled;
    const navRef = useRef<HTMLElement>(null);
    const { itemCount, openDrawer } = useCart();
    const { count: wishlistCount, openDrawer: openWishlistDrawer } = useWishlist();

    useEffect(() => {
        const handleScroll = () => {
            const scrolled = window.scrollY > 20;
            setHasScrolled((prev) => (prev === scrolled ? prev : scrolled));
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const saved = localStorage.getItem('newecoroses_delivery_loc');
        if (saved) setDeliveryLoc(saved);
    }, []);

    // iOS-safe scroll lock when mobile menu is open
    useEffect(() => {
        if (isOpen) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.style.overflowY = 'scroll';
        } else {
            const top = document.body.style.top;
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflowY = '';
            if (top) window.scrollTo(0, parseInt(top || '0', 10) * -1);
        }
        return () => {
            document.body.style.position = '';
            document.body.style.top = '';
            document.body.style.width = '';
            document.body.style.overflowY = '';
        };
    }, [isOpen]);

    // Calculate mega menu dropdown top position from nav bottom
    useEffect(() => {
        const updatePosition = () => {
            if (navRef.current) {
                const rect = navRef.current.getBoundingClientRect();
                document.documentElement.style.setProperty(
                    '--mega-menu-top',
                    `${rect.bottom}px`
                );
            }
        };
        updatePosition();
        window.addEventListener('resize', updatePosition, { passive: true });
        return () => {
            window.removeEventListener('resize', updatePosition);
        };
    }, [isHomePage]);

    return (
        <>
            <header className="fixed w-full z-50 top-0 left-0 flex flex-col">
                {/* Vertically Slim Marquee Banner — Only on Landing Page */}
                {isHomePage && <AnnouncementBar />}

                {/* Main Single-Row Navbar (Matches Exact Reference Image) */}
                <nav
                    ref={navRef}
                    className={`w-full transition-all duration-200 bg-white border-b border-black/[0.06] font-dm-sans ${
                        isScrolled ? 'shadow-sm' : 'shadow-2xs'
                    }`}
                >
                    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
                        <div className="flex items-center justify-between h-[58px] sm:h-[62px] lg:h-[70px] gap-2 lg:gap-4 xl:gap-5">
                            
                            {/* ── 1. LEFT: Logo ── */}
                            <div className="flex items-center flex-shrink-0">
                                <Link
                                    href="/"
                                    className="group flex items-center flex-shrink-0 gap-2 select-none"
                                    aria-label="New Eco Roses – Home"
                                    onClick={(e) => {
                                        // Clear saved scroll for homepage so ScrollRestorer goes to top
                                        sessionStorage.removeItem('__scroll__/');
                                        if (pathname === '/') {
                                            e.preventDefault();
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }
                                    }}
                                >
                                    <Image
                                        src="/favicon_io/android-chrome-512x512.png"
                                        alt="New Eco Roses Logo"
                                        width={34}
                                        height={34}
                                        priority
                                        className="rounded-full transition-transform duration-300 group-hover:scale-105 drop-shadow-xs flex-shrink-0"
                                    />
                                    <div className="flex items-center gap-2 self-center">
                                        <span className="font-sans text-[20px] lg:text-[22px] font-extrabold text-[#1c1917] group-hover:text-black transition-colors leading-none tracking-tight -translate-y-[1px] inline-flex items-center">
                                            ner
                                        </span>
                                        <div className="h-5 w-[1.5px] bg-[#1c1917]/25 flex-shrink-0 self-center" />
                                        <div className="flex flex-col justify-center leading-none text-[#1c1917] tracking-[0.16em] uppercase font-extrabold text-[7.5px] lg:text-[8px] self-center">
                                            <span>NEW</span>
                                            <span className="my-[1px]">ECO</span>
                                            <span>ROSES</span>
                                        </div>
                                    </div>
                                </Link>
                            </div>

                            {/* ── Where to deliver? (lg+) ── */}
                            <button
                                type="button"
                                onClick={() => setIsDeliveryModalOpen(true)}
                                className="hidden lg:flex items-center gap-4 flex-shrink-0 cursor-pointer select-none text-left"
                                title="Check / change delivery pincode"
                            >
                                <span className="h-10 w-px bg-black/[0.10]" />
                                <span className="flex flex-col leading-tight">
                                    <span className="text-[15px] xl:text-[16px] font-semibold text-[#1c1917] whitespace-nowrap">Where to deliver?</span>
                                    <span className="text-[13px] font-medium flex items-center gap-1 whitespace-nowrap max-w-[170px]" style={{ color: '#bfa81f' }}>
                                        <span className="truncate">{deliveryLoc ? deliveryLoc : 'Select location'}</span>
                                        <ChevronDown size={14} strokeWidth={2.4} className="flex-shrink-0" />
                                    </span>
                                </span>
                            </button>

                            {/* ── Search box (xl+) / search icon + panel (smaller) ── */}
                            <NavSearch />

                            {/* ── Finder (xl+) ── */}
                            <div className="hidden xl:block p-[2px] rounded-[14px] animate-moving-border flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setIsFinderOpen(true)}
                                    className="bg-white hover:bg-[#faf6ef] h-[42px] px-4 rounded-[12px] flex items-center gap-2.5 transition-colors cursor-pointer"
                                >
                                    <ExactFinderIcon className="w-6 h-6 flex-shrink-0" />
                                    <span className="font-sans text-[16px] font-semibold tracking-tight text-[#1a1a1a]">Finder</span>
                                </button>
                            </div>

                            {/* ── Right: labelled icons (lg+) ── */}
                            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-shrink-0 ml-auto">
                                <button type="button" onClick={() => setIsRemindersOpen(true)} className="flex flex-col items-center justify-center gap-1 px-2.5 py-1 text-[#1c1917] hover:text-[#bfa81f] transition-colors cursor-pointer select-none relative" aria-label="My Reminders">
                                    <CalendarHeart size={23} className="stroke-[1.6]" />
                                    <span className="text-[12px] leading-none whitespace-nowrap">My Reminders</span>
                                </button>
                                <button type="button" onClick={() => openWishlistDrawer()} className="flex flex-col items-center justify-center gap-1 px-2.5 py-1 text-[#1c1917] hover:text-[#bfa81f] transition-colors cursor-pointer select-none relative" aria-label="Your Wishlist">
                                    <Heart size={23} className={wishlistCount > 0 ? 'stroke-[1.8] fill-rose-500 text-rose-500' : 'stroke-[1.6]'} />
                                    <span className="text-[12px] leading-none whitespace-nowrap">Wishlist</span>
                                    {wishlistCount > 0 && (
                                        <span className="absolute top-0 right-1.5 min-w-[16px] h-[16px] bg-rose-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center px-0.5 pointer-events-none">
                                            {wishlistCount > 9 ? '9+' : wishlistCount}
                                        </span>
                                    )}
                                </button>
                                <AccountMenu labeled />
                                <Link href="/cart" className="flex flex-col items-center justify-center gap-1 px-2.5 py-1 text-[#1c1917] hover:text-[#bfa81f] transition-colors cursor-pointer select-none relative" aria-label="Shopping Cart">
                                    <ShoppingCart size={23} className="stroke-[1.6]" />
                                    <span className="text-[12px] leading-none whitespace-nowrap">Cart</span>
                                    {itemCount > 0 && (
                                        <span className="absolute top-0 right-1 min-w-[16px] h-[16px] bg-[#bfa81f] text-white text-[9px] font-extrabold rounded-full flex items-center justify-center px-0.5 pointer-events-none">
                                            {itemCount > 9 ? '9+' : itemCount}
                                        </span>
                                    )}
                                </Link>
                                <MoreMenu />
                            </div>

                            {/* ── Mobile Controls (Below LG) ── */}
                            <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden flex-shrink-0">
                                {/* Mobile Deliver to / Pincode box */}
                                <button
                                    type="button"
                                    onClick={() => setIsDeliveryModalOpen(true)}
                                    className="flex items-center gap-1.5 bg-[#f7f7f7] border border-black/[0.09] rounded-[9px] px-2.5 h-[34px] text-left cursor-pointer select-none flex-shrink-0"
                                >
                                    <MapPin size={12} className="text-[#bfa81f] stroke-[2.4] flex-shrink-0" />
                                    <span className="text-[10.5px] font-extrabold text-[#111] truncate max-w-[85px]">
                                        {deliveryLoc ? deliveryLoc : 'Kolkata'}
                                    </span>
                                    <ChevronDown size={10} className="stroke-[2.2] text-gray-500" />
                                </button>

                                {/* Mobile Cart */}
                                <Link
                                    href="/cart"
                                    className="relative w-[34px] h-[34px] rounded-full flex items-center justify-center text-[#1c1917] cursor-pointer flex-shrink-0"
                                    aria-label="Shopping Cart"
                                >
                                    <ShoppingCart size={19} className="stroke-[1.9]" />
                                    {itemCount > 0 && (
                                        <span className="absolute top-0 right-0 min-w-[15px] h-[15px] bg-[#bfa81f] text-white text-[8.5px] font-bold rounded-full flex items-center justify-center px-0.5 shadow-2xs pointer-events-none">
                                            {itemCount > 9 ? '9+' : itemCount}
                                        </span>
                                    )}
                                </Link>

                                {/* Hamburger Menu Toggle */}
                                <button
                                    onClick={() => setIsOpen(!isOpen)}
                                    className="w-[34px] h-[34px] flex items-center justify-center text-[#1c1917] focus:outline-none cursor-pointer flex-shrink-0"
                                    aria-label={isOpen ? 'Close menu' : 'Open menu'}
                                >
                                    {isOpen ? <X size={22} /> : <Menu size={22} />}
                                </button>
                            </div>
                        </div>
                    </div>
                    {/* ── Row 2: category menu (lg+) ── */}
                    <div className="hidden lg:block border-t border-black/[0.06]">
                        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 h-[46px] flex items-center">
                            <div className="w-full"><MegaMenu /></div>
                        </div>
                    </div>
                </nav>
            </header>

            {/* Mobile Menu — Full Screen Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: '100vh' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="fixed inset-0 top-[60px] z-40 bg-white/98 backdrop-blur-xl lg:hidden overflow-y-auto"
                    >
                        <div className="flex flex-col items-center justify-start pt-6 pb-20 px-6 space-y-5">
                            {/* Navigation links */}
                            <Link
                                href="/"
                                onClick={() => setIsOpen(false)}
                                className="font-sans text-lg font-bold text-[#111] hover:text-[#bfa81f] transition-colors"
                            >
                                Home
                            </Link>
                            <Link
                                href="/shop"
                                onClick={() => setIsOpen(false)}
                                className="font-sans text-lg font-bold text-[#111] hover:text-[#bfa81f] transition-colors"
                            >
                                Shop All
                            </Link>
                            <Link
                                href="/track-order"
                                onClick={() => setIsOpen(false)}
                                className="font-sans text-lg font-bold text-[#111] hover:text-[#bfa81f] transition-colors"
                            >
                                Track Order
                            </Link>
                            <Link
                                href="/account"
                                onClick={() => setIsOpen(false)}
                                className="font-sans text-lg font-bold text-[#111] hover:text-[#bfa81f] transition-colors"
                            >
                                My Profile
                            </Link>
                            <Link
                                href="/contact"
                                onClick={() => setIsOpen(false)}
                                className="font-sans text-lg font-bold text-[#111] hover:text-[#bfa81f] transition-colors"
                            >
                                Contact
                            </Link>

                            {/* Wishlist & Reminders */}
                            <div className="flex items-center gap-2 flex-wrap justify-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        openWishlistDrawer();
                                    }}
                                    className="flex items-center gap-2 h-11 px-5 rounded-full text-[11.5px] uppercase tracking-[0.14em] font-semibold border border-black/[0.14] text-[#1c1917] hover:border-[#1c1917] transition-colors"
                                >
                                    <Heart size={15} strokeWidth={1.5} />
                                    Wishlist ({wishlistCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setIsRemindersOpen(true);
                                    }}
                                    className="flex items-center gap-2 h-11 px-5 rounded-full text-[11.5px] uppercase tracking-[0.14em] font-semibold border border-black/[0.14] text-[#1c1917] hover:border-[#1c1917] transition-colors"
                                >
                                    <CalendarHeart size={15} strokeWidth={1.5} />
                                    Special Dates
                                </button>
                            </div>

                            {/* Mobile Mega Menu Accordion */}
                            <div className="w-full max-w-sm">
                                <MegaMenu
                                    isMobile={true}
                                    onMobileClose={() => setIsOpen(false)}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Where to deliver? Location Modal */}
            <DeliveryLocationModal
                isOpen={isDeliveryModalOpen}
                onClose={() => setIsDeliveryModalOpen(false)}
                onLocationSet={(locationName) => {
                    setDeliveryLoc(locationName);
                }}
            />

            {/* Adi AI Finder Modal */}
            <AdiFinderModal isOpen={isFinderOpen} onClose={() => setIsFinderOpen(false)} />

            {/* My Reminders Modal */}
            <RemindersModal
                isOpen={isRemindersOpen}
                onClose={() => setIsRemindersOpen(false)}
            />
        </>
    );
}
