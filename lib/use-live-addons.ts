'use client';

import { useState, useEffect } from 'react';
import { ADDON_ITEMS, type AddonItem } from './addons';

const CACHE_KEY = 'ner_live_addons_overrides_v1';
let memoryOverrides: Record<string, Partial<AddonItem>> | null = null;
let inflightPromise: Promise<Record<string, Partial<AddonItem>>> | null = null;

function mergeOverrides(overrides: Record<string, Partial<AddonItem>> | null): AddonItem[] {
    if (!overrides) {
        return ADDON_ITEMS.map(item => ({
            ...item,
            isActive: item.isActive !== false,
        }));
    }
    return ADDON_ITEMS.map(item => {
        const ov = overrides[item.id];
        if (!ov) {
            return {
                ...item,
                isActive: item.isActive !== false,
            };
        }
        return {
            ...item,
            name: typeof ov.name === 'string' && ov.name.trim() ? ov.name.trim() : item.name,
            price: typeof ov.price === 'number' && !Number.isNaN(ov.price) && ov.price > 0 ? ov.price : item.price,
            originalPrice:
                typeof ov.originalPrice === 'number' && !Number.isNaN(ov.originalPrice) && ov.originalPrice > 0
                    ? ov.originalPrice
                    : item.originalPrice,
            isActive: ov.isActive !== undefined ? Boolean(ov.isActive) : item.isActive !== false,
        };
    });
}

function readCachedOverrides(): Record<string, Partial<AddonItem>> | null {
    if (memoryOverrides) return memoryOverrides;
    if (typeof window !== 'undefined') {
        try {
            const raw = window.sessionStorage.getItem(CACHE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    memoryOverrides = parsed;
                    return parsed;
                }
            }
        } catch {
            // ignore
        }
    }
    return null;
}

export function writeCachedAddonOverride(addonId: string, patch: Partial<AddonItem>) {
    const current = readCachedOverrides() || {};
    const updated = {
        ...current,
        [addonId]: {
            ...(current[addonId] || {}),
            ...patch,
        },
    };
    memoryOverrides = updated;
    if (typeof window !== 'undefined') {
        try {
            window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(updated));
        } catch {
            // ignore
        }
    }
}

async function fetchLiveAddonOverrides(): Promise<Record<string, Partial<AddonItem>>> {
    if (inflightPromise) return inflightPromise;
    inflightPromise = fetch('/api/addons', { cache: 'no-store' })
        .then(async res => {
            if (!res.ok) return readCachedOverrides() || {};
            const data = await res.json();
            const overrides = (data?.overrides || {}) as Record<string, Partial<AddonItem>>;
            memoryOverrides = overrides;
            if (typeof window !== 'undefined') {
                try {
                    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(overrides));
                } catch {
                    // ignore
                }
            }
            return overrides;
        })
        .catch(() => readCachedOverrides() || {})
        .finally(() => {
            inflightPromise = null;
        });
    return inflightPromise;
}

export function useLiveAddons(refreshTrigger?: unknown): AddonItem[] {
    const [addons, setAddons] = useState<AddonItem[]>(() => mergeOverrides(readCachedOverrides()));

    useEffect(() => {
        let mounted = true;
        fetchLiveAddonOverrides().then(overrides => {
            if (mounted) {
                setAddons(mergeOverrides(overrides));
            }
        });
        return () => {
            mounted = false;
        };
    }, [refreshTrigger]);

    return addons;
}
