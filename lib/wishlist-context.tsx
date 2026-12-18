'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { signOutCustomer } from '@/lib/customer-auth';

export interface WishlistItem {
    id: string;
    name: string;
    slug: string;
    price: number;
    original_price?: number | null;
    image_url: string;
    tag?: string;
    addedAt?: number;
}

export interface VerifiedAccountUser {
    email: string;
    name: string;
    phone?: string;
}

interface WishlistContextValue {
    items: WishlistItem[];
    count: number;
    user: VerifiedAccountUser | null;
    isWishlisted: (id: string) => boolean;
    toggleWishlist: (item: WishlistItem) => void;
    removeFromWishlist: (id: string) => void;
    clearWishlist: () => void;
    isDrawerOpen: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
    refreshUser: () => void;
    signOutUser: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readVerifiedUser(): VerifiedAccountUser | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem('ner_verified_user');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) {
            return {
                email: String(parsed.email).trim().toLowerCase(),
                name: String(parsed.name || 'Valued Customer').trim(),
                phone: parsed.phone ? String(parsed.phone) : undefined,
            };
        }
    } catch {}
    return null;
}

function getStorageKey(user: VerifiedAccountUser | null): string {
    return user?.email
        ? `newecoroses_wishlist:${user.email.toLowerCase().trim()}`
        : 'newecoroses_wishlist:guest';
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<VerifiedAccountUser | null>(null);
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const loadWishlistForUser = useCallback((currentUser: VerifiedAccountUser | null) => {
        if (typeof window === 'undefined') return;
        const key = getStorageKey(currentUser);
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    setItems(parsed);
                    return;
                }
            }
            setItems([]);
        } catch {
            setItems([]);
        }
    }, []);

    const refreshUser = useCallback(() => {
        const current = readVerifiedUser();
        setUser(current);
        loadWishlistForUser(current);
    }, [loadWishlistForUser]);

    useEffect(() => {
        refreshUser();

        const onStorage = (e: StorageEvent) => {
            if (!e.key || e.key === 'ner_verified_user' || e.key.startsWith('newecoroses_wishlist')) {
                refreshUser();
            }
        };
        const onAuthChanged = () => refreshUser();

        window.addEventListener('storage', onStorage);
        window.addEventListener('ner:auth-changed', onAuthChanged);
        return () => {
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('ner:auth-changed', onAuthChanged);
        };
    }, [refreshUser]);

    const persistItems = useCallback((next: WishlistItem[], currentUser: VerifiedAccountUser | null) => {
        setItems(next);
        try {
            const key = getStorageKey(currentUser);
            localStorage.setItem(key, JSON.stringify(next));
            // Keep legacy ID list in sync for backward compatibility
            localStorage.setItem('newecoroses_wishlist', JSON.stringify(next.map(i => i.id)));
        } catch {}
    }, []);

    const wishlistIds = useMemo(() => new Set(items.map((i) => i.id)), [items]);

    const isWishlisted = useCallback(
        (id: string) => wishlistIds.has(id),
        [wishlistIds]
    );

    const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

    const toggleWishlist = useCallback(
        (item: WishlistItem) => {
            const currentUser = readVerifiedUser();
            const exists = items.some((i) => i.id === item.id);
            const next = exists
                ? items.filter((i) => i.id !== item.id)
                : [{ ...item, addedAt: Date.now() }, ...items];
            persistItems(next, currentUser);
        },
        [items, persistItems]
    );

    const removeFromWishlist = useCallback(
        (id: string) => {
            const currentUser = readVerifiedUser();
            persistItems(items.filter((i) => i.id !== id), currentUser);
        },
        [items, persistItems]
    );

    const clearWishlist = useCallback(() => {
        const currentUser = readVerifiedUser();
        persistItems([], currentUser);
    }, [persistItems]);

    const signOutUser = useCallback(() => {
        try {
            localStorage.removeItem('ner_verified_user');
        } catch {}
        void signOutCustomer(); // also ends the Google session, if any
        window.dispatchEvent(new Event('ner:auth-changed'));
        refreshUser();
    }, [refreshUser]);

    const value = useMemo(
        () => ({
            items,
            count: items.length,
            user,
            isWishlisted,
            toggleWishlist,
            removeFromWishlist,
            clearWishlist,
            isDrawerOpen,
            openDrawer,
            closeDrawer,
            refreshUser,
            signOutUser,
        }),
        [
            items,
            user,
            isWishlisted,
            toggleWishlist,
            removeFromWishlist,
            clearWishlist,
            isDrawerOpen,
            openDrawer,
            closeDrawer,
            refreshUser,
            signOutUser,
        ]
    );

    return (
        <WishlistContext.Provider value={value}>
            {children}
        </WishlistContext.Provider>
    );
}

const NOOP_WISHLIST: WishlistContextValue = {
    items: [],
    count: 0,
    user: null,
    isWishlisted: () => false,
    toggleWishlist: () => {},
    removeFromWishlist: () => {},
    clearWishlist: () => {},
    isDrawerOpen: false,
    openDrawer: () => {},
    closeDrawer: () => {},
    refreshUser: () => {},
    signOutUser: () => {},
};

export function useWishlist() {
    const ctx = useContext(WishlistContext);
    // Return no-op stubs when rendered outside WishlistProvider (e.g. admin pages)
    // so product cards don't throw during server-render or admin portal use.
    return ctx ?? NOOP_WISHLIST;
}
