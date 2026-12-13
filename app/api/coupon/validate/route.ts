import { NextRequest, NextResponse } from 'next/server';
import { calculateAutoDiscount } from '@/lib/coupons';

export async function POST(request: NextRequest) {
    try {
        const { subtotal } = await request.json().catch(() => ({ subtotal: 0 }));
        const discountAmount = calculateAutoDiscount(Number(subtotal) || 0);
        return NextResponse.json({
            valid: false,
            discountAmount,
            message: 'Discount codes have been removed. A 10% discount (up to ₹120) is automatically applied at checkout.',
        });
    } catch (err) {
        console.error('Coupon validate error:', err);
        return NextResponse.json({ valid: false, message: 'Discount codes are no longer active.' }, { status: 500 });
    }
}
