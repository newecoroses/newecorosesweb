'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const KEY = 'ner_coupon_code';

/**
 * Shared coupon logic for the cart and the checkout.
 * The browser only remembers the CODE; the rupee amount always comes from the server,
 * and the server checks the code again when the order is created.
 */
export function useCoupon(subtotal: number) {
    const [code, setCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const stored = useRef(false);

    const validate = useCallback(async (c: string, sub: number) => {
        const res = await fetch('/api/coupon/validate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: c, subtotal: sub }),
        });
        return (await res.json()) as { valid: boolean; discountAmount: number; message: string; code?: string };
    }, []);

    const clear = useCallback(() => {
        setCode('');
        setDiscount(0);
        try { sessionStorage.removeItem(KEY); } catch {}
    }, []);

    // Re-check a saved code whenever the cart total changes (and once when the page opens).
    useEffect(() => {
        let cancelled = false;
        (async () => {
            let saved = '';
            try { saved = sessionStorage.getItem(KEY) || ''; } catch {}
            if (!saved || subtotal <= 0) { stored.current = true; return; }
            try {
                const r = await validate(saved, subtotal);
                if (cancelled) return;
                if (r.valid) { setCode(r.code || saved); setDiscount(r.discountAmount); }
                else { clear(); setMessage({ ok: false, text: r.message }); }
            } catch { /* keep the code, try again next time */ }
            stored.current = true;
        })();
        return () => { cancelled = true; };
    }, [subtotal, validate, clear]);

    const apply = useCallback(async (input: string): Promise<boolean> => {
        const c = input.trim();
        if (!c) { setMessage({ ok: false, text: 'Enter a coupon code.' }); return false; }
        setBusy(true);
        setMessage(null);
        try {
            const r = await validate(c, subtotal);
            if (r.valid) {
                setCode(r.code || c.toUpperCase());
                setDiscount(r.discountAmount);
                try { sessionStorage.setItem(KEY, r.code || c.toUpperCase()); } catch {}
                setMessage({ ok: true, text: r.message });
                return true;
            }
            setMessage({ ok: false, text: r.message });
            return false;
        } catch {
            setMessage({ ok: false, text: 'Could not check the code. Please try again.' });
            return false;
        } finally {
            setBusy(false);
        }
    }, [subtotal, validate]);

    const remove = useCallback(() => { clear(); setMessage(null); }, [clear]);

    return { code, discount, busy, message, apply, remove, applied: !!code && discount > 0 };
}
