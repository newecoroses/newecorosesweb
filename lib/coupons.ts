export interface Coupon {
    code: string;
    description: string;
    type: 'percent' | 'fixed';
    value: number;
    maxDiscount?: number;
    minOrder?: number;
}

// All promo / discount codes have been removed per store policy.
export const AVAILABLE_COUPONS: Coupon[] = [];

// Storewide automatic discount: 10% off up to ₹120 max
export const AUTO_DISCOUNT_PERCENT = 10;
export const AUTO_DISCOUNT_MAX = 120;

export function calculateAutoDiscount(subtotal: number): number {
    if (!subtotal || subtotal <= 0) return 0;
    return Math.min(Math.round(subtotal * (AUTO_DISCOUNT_PERCENT / 100)), AUTO_DISCOUNT_MAX);
}

export function calculateDiscount(
    _coupon: Coupon,
    subtotal: number
): { valid: boolean; discountAmount: number; message: string } {
    const discountAmount = calculateAutoDiscount(subtotal);
    return {
        valid: false,
        discountAmount,
        message: 'Discount codes are disabled. A flat 10% discount (up to ₹120) is automatically applied.',
    };
}
