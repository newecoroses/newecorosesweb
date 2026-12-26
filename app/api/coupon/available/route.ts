import { NextResponse } from 'next/server';
import { readCoupons } from '@/lib/coupon-server';

export const dynamic = 'force-dynamic';

/** Only coupons the admin ticked "show in View available coupons" are listed. Others stay private codes. */
export async function GET() {
    try {
        const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10); // today in India
        const coupons = (await readCoupons())
            .filter(c => c.active && c.listed && (!c.expiresAt || c.expiresAt >= today))
            .map(({ code, description, type, value, maxDiscount, minOrder, expiresAt }) => ({ code, description, type, value, maxDiscount, minOrder, expiresAt }));
        return NextResponse.json({ coupons });
    } catch (err) {
        console.error('Available coupons error:', err);
        return NextResponse.json({ coupons: [] });
    }
}
