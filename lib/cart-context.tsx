'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { trackAddToCart } from '@/lib/meta-pixel';

/* ── Types ──────────────────────────────────────────────────────────────── */
export interface CartItem {
    id: string;
    name: string;
    slug: string;
    image_url: string;
    price: number | null;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (id: string) => void;
    updateQuantity: (id: string, quantity: number) => void;
    getItemQuantity: (id: string) => number;
    clearCart: () => void;
    itemCount: number;
    isDrawerOpen: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
    toggleDrawer: () => void;
    isAddonModalOpen: boolean;
    addonModalTargetItem: CartItem | null;
    isBuyNowMode: boolean;
    openAddonModal: (itemToAdd?: Omit<CartItem, 'quantity'>, isBuyNow?: boolean) => void;
    closeAddonModal: () => void;
}

const STORAGE_KEY = 'ner_cart';

const CartContext = createContext<CartContextType | null>(null);

/* ── Hook ───────────────────────────────────────────────────────────────── */
export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within <CartProvider>');
    return ctx;
}

/* ── Provider ───────────────────────────────────────────────────────────── */
export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [hydrated, setHydrated] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isAddonModalOpen, setIsAddonModalOpen] = useState(false);
    const [addonModalTargetItem, setAddonModalTargetItem] = useState<CartItem | null>(null);
    const [isBuyNowMode, setIsBuyNowMode] = useState(false);

    // Hydrate from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) setItems(JSON.parse(stored));
        } catch {}
        setHydrated(true);
    }, []);

    // Persist to localStorage on change (after hydration)
    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {}
    }, [items, hydrated]);

    const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
        setItems(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
        trackAddToCart({
            id: item.id,
            name: item.name,
            price: item.price ?? 0,
            quantity: 1,
            currency: 'INR',
        });
    }, []);

    const removeItem = useCallback((id: string) => {
        setItems(prev => prev.filter(i => i.id !== id));
    }, []);

    const updateQuantity = useCallback((id: string, quantity: number) => {
        if (quantity < 1) {
            setItems(prev => prev.filter(i => i.id !== id));
            return;
        }
        setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
    }, []);

    const getItemQuantity = useCallback((id: string) => {
        const item = items.find(i => i.id === id);
        return item ? item.quantity : 0;
    }, [items]);

    const clearCart = useCallback(() => setItems([]), []);

    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

    const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
    const toggleDrawer = useCallback(() => setIsDrawerOpen(p => !p), []);

    const openAddonModal = useCallback((itemToAdd?: Omit<CartItem, 'quantity'>, isBuyNow = false) => {
        setIsBuyNowMode(Boolean(isBuyNow));
        if (itemToAdd) {
            setAddonModalTargetItem({ ...itemToAdd, quantity: 1 });
            if (!isBuyNow) {
                addItem(itemToAdd);
            }
        } else {
            setAddonModalTargetItem(null);
        }
        setIsDrawerOpen(false);
        setIsAddonModalOpen(true);
    }, [addItem]);

    const closeAddonModal = useCallback(() => {
        setIsAddonModalOpen(false);
        setAddonModalTargetItem(null);
        setIsBuyNowMode(false);
    }, []);

    const value = useMemo(() => ({
        items, addItem, removeItem, updateQuantity, getItemQuantity, clearCart,
        itemCount, isDrawerOpen, openDrawer, closeDrawer, toggleDrawer,
        isAddonModalOpen, addonModalTargetItem, isBuyNowMode, openAddonModal, closeAddonModal,
    }), [
        items, addItem, removeItem, updateQuantity, getItemQuantity, clearCart,
        itemCount, isDrawerOpen, openDrawer, closeDrawer, toggleDrawer,
        isAddonModalOpen, addonModalTargetItem, isBuyNowMode, openAddonModal, closeAddonModal,
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}
