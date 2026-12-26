import { NextRequest, NextResponse } from 'next/server';
import { checkCoupon } from '@/lib/coupon-server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
    try {
        const { code, subtotal } = await request.json().catch(() => ({ code: '', subtotal: 0 }));
        const result = await checkCoupon(code, Number(subtotal) || 0);
        return NextResponse.json(result);
    } catch (err) {
        console.error('Coupon validate error:', err);
        return NextResponse.json({ valid: false, discountAmount: 0, message: 'Something went wrong. Please try again.' }, { status: 500 });
    }
}
