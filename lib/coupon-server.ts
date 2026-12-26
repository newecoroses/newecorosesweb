import { supabaseAdmin } from '@/lib/supabase-admin';

/** Server-only: promo codes created in Admin → Discounts. Stored as JSON in site_settings (no new table). */
export const COUPONS_KEY = 'promo_coupons';

export interface PromoCoupon {
    code: string;
    description: string;
    type: 'percent' | 'fixed';
    value: number;
    maxDiscount?: number;   // percent coupons only: the most rupees it may take off
    minOrder?: number;      // smallest cart total (₹) the code works for
    expiresAt?: string;     // YYYY-MM-DD, last valid day (inclusive)
    active: boolean;
    listed: boolean;        // true = shown in the customer's "View available coupons" list
}

export function normalizeCode(code: unknown): string {
    return String(code ?? '').trim().toUpperCase().replace(/\s+/g, '');
}

export function sanitizeCoupons(input: unknown): PromoCoupon[] {
    const list = Array.isArray(input) ? input : [];
    const seen = new Set<string>();
    const out: PromoCoupon[] = [];
    for (const raw of list) {
        const code = normalizeCode((raw as any)?.code).replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
        if (!code || seen.has(code)) continue;
        const type = (raw as any)?.type === 'fixed' ? 'fixed' : 'percent';
        let value = Number((raw as any)?.value);
        if (!isFinite(value) || value <= 0) continue;
        if (type === 'percent') value = Math.min(value, 100);
        const num = (v: unknown) => {
            const n = Number(v);
            return isFinite(n) && n > 0 ? Math.round(n) : undefined;
        };
        const exp = String((raw as any)?.expiresAt ?? '').trim();
        seen.add(code);
        out.push({
            code,
            description: String((raw as any)?.description ?? '').slice(0, 120),
            type,
            value: Math.round(value * 100) / 100,
            maxDiscount: type === 'percent' ? num((raw as any)?.maxDiscount) : undefined,
            minOrder: num((raw as any)?.minOrder),
            expiresAt: /^\d{4}-\d{2}-\d{2}$/.test(exp) ? exp : undefined,
            active: (raw as any)?.active !== false,
            listed: (raw as any)?.listed === true,
        });
    }
    return out;
}

export async function readCoupons(): Promise<PromoCoupon[]> {
    const { data, error }: any = await (supabaseAdmin as any)
        .from('site_settings')
        .select('value')
        .eq('key', COUPONS_KEY)
        .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data?.value) return [];
    try {
        return sanitizeCoupons(typeof data.value === 'string' ? JSON.parse(data.value) : data.value);
    } catch {
        return [];
    }
}

export interface CouponResult {
    valid: boolean;
    discountAmount: number;
    message: string;
    code?: string;
    description?: string;
}

/** Checks one code against a cart subtotal. Used by the validate API and again when the order is created. */
export async function checkCoupon(codeInput: unknown, subtotal: number): Promise<CouponResult> {
    const code = normalizeCode(codeInput);
    if (!code) return { valid: false, discountAmount: 0, message: 'Enter a coupon code.' };
    if (!subtotal || subtotal <= 0) return { valid: false, discountAmount: 0, message: 'Add items to your cart first.' };

    let coupons: PromoCoupon[] = [];
    try {
        coupons = await readCoupons();
    } catch {
        return { valid: false, discountAmount: 0, message: 'Could not check the code right now. Please try again.' };
    }
    const c = coupons.find(x => x.code === code);
    if (!c || !c.active) return { valid: false, discountAmount: 0, message: 'This coupon code is not valid.' };

    if (c.expiresAt) {
        const end = new Date(`${c.expiresAt}T23:59:59+05:30`).getTime();
        if (Date.now() > end) return { valid: false, discountAmount: 0, message: 'This coupon has expired.' };
    }
    if (c.minOrder && subtotal < c.minOrder) {
        return { valid: false, discountAmount: 0, message: `Add items worth ₹${c.minOrder.toLocaleString('en-IN')} or more to use this coupon.` };
    }

    let amount = c.type === 'percent' ? Math.round(subtotal * (c.value / 100)) : Math.round(c.value);
    if (c.type === 'percent' && c.maxDiscount) amount = Math.min(amount, c.maxDiscount);
    amount = Math.max(0, Math.min(amount, subtotal));
    if (amount <= 0) return { valid: false, discountAmount: 0, message: 'This coupon does not apply to your cart.' };

    return {
        valid: true,
        discountAmount: amount,
        code: c.code,
        description: c.description,
        message: `Coupon ${c.code} applied. You save ₹${amount.toLocaleString('en-IN')}.`,
    };
}
