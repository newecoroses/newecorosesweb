'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/ui/navbar';
import Footer from '@/components/ui/footer';
import ThemeProvider from '@/components/ui/theme-provider';
import CartDrawer from '@/components/ui/cart-drawer';
import WishlistDrawer from '@/components/ui/wishlist-drawer';
import { CartProvider, useCart } from '@/lib/cart-context';
import { WishlistProvider } from '@/lib/wishlist-context';
import ScrollRestorer from '@/components/ui/scroll-restorer';
import AddonModal from '@/components/checkout/addon-modal';
import AuthSync from '@/components/auth/auth-sync';
import AuthModalHost from '@/components/account/auth-modal';
import XmasCursor from '@/components/ui/xmas-cursor';
import Snowfall from '@/components/ui/snowfall';

function AddonModalMount() {
    const { isAddonModalOpen, closeAddonModal } = useCart();
    return <AddonModal isOpen={isAddonModalOpen} onClose={closeAddonModal} />;
}

export default function LayoutWrapper({ children, seoSlot }: { children: React.ReactNode; seoSlot?: React.ReactNode }) {
    const pathname = usePathname();
    const isBarePortal = pathname?.startsWith('/admin') || pathname?.startsWith('/staff') || pathname === '/tv-marquee' || pathname?.startsWith('/auth/callback');
    const isCheckout = pathname?.startsWith('/checkout') || pathname?.startsWith('/order-confirmation') || pathname?.startsWith('/track-order');
    const isCart = pathname === '/cart';

    if (isBarePortal) {
        return <main className="flex-grow">{children}</main>;
    }

    return (
        <CartProvider>
            <WishlistProvider>
                <ThemeProvider />
                <XmasCursor />
                {pathname === '/' && <Snowfall />}
                <ScrollRestorer />
                <AuthSync />
                <AuthModalHost />
                <AddonModalMount />
                {!isCheckout && !isCart && <Navbar />}
                <main className={`flex-grow w-full max-w-full overflow-x-clip ${!isCheckout && !isCart ? 'lg:pt-[55px]' : ''}`}>
                    {children}
                </main>
                {!isCheckout && !isCart && <Footer />}
                {!isCheckout && !isCart && seoSlot}
                {!isCheckout && !isCart && <CartDrawer />}
                <WishlistDrawer />
            </WishlistProvider>
        </CartProvider>
    );
}
