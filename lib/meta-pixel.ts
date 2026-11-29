/**
 * lib/meta-pixel.ts — Meta (Facebook) Pixel helper for New Eco Roses
 *
 * Dataset ID: 29169685619352428
 *
 * Standard Events:
 * - PageView (global & SPA route changes)
 * - ViewContent (Product detail page views)
 * - AddToCart (Cart additions)
 * - InitiateCheckout (Checkout page load with items)
 * - Purchase (Successful payment completion with deduplication)
 */

export const FB_PIXEL_ID = '29169685619352428';

declare global {
    interface Window {
        fbq?: (...args: any[]) => void;
        _fbq?: any;
    }
}

/**
 * Safe wrapper around window.fbq that never throws in SSR or if blocked by ad blockers.
 */
export function fbq(...args: any[]): void {
    if (typeof window === 'undefined') return;
    try {
        if (typeof window.fbq === 'function') {
            window.fbq(...args);
        }
    } catch {
        // Silently swallow errors to avoid impacting UX
    }
}

/**
 * Track PageView event.
 */
export function trackPageView(): void {
    fbq('track', 'PageView');
}

/**
 * Track ViewContent event on product detail page views.
 */
export interface ViewContentParams {
    id: string;
    name: string;
    price: number;
    currency?: string;
    category?: string;
}

export function trackViewContent(params: ViewContentParams): void {
    if (!params.id && !params.name) return;
    fbq('track', 'ViewContent', {
        content_name: params.name,
        content_ids: [params.id],
        content_type: 'product',
        value: typeof params.price === 'number' && params.price > 0 ? params.price : 0,
        currency: params.currency || 'INR',
        content_category: params.category || 'Flowers & Gifts',
    });
}

/**
 * Track AddToCart event when a product or addon is added to cart.
 */
export interface AddToCartParams {
    id: string;
    name: string;
    price: number | null;
    quantity?: number;
    currency?: string;
}

export function trackAddToCart(params: AddToCartParams): void {
    if (!params.id && !params.name) return;
    const price = typeof params.price === 'number' && params.price > 0 ? params.price : 0;
    const quantity = params.quantity && params.quantity > 0 ? params.quantity : 1;
    fbq('track', 'AddToCart', {
        content_name: params.name,
        content_ids: [params.id],
        content_type: 'product',
        value: price * quantity,
        currency: params.currency || 'INR',
        contents: [{
            id: params.id,
            quantity: quantity,
            item_price: price,
        }],
    });
}

/**
 * Track InitiateCheckout event when customer lands on checkout with items.
 */
export interface InitiateCheckoutParams {
    items: Array<{
        id: string;
        name?: string;
        price: number | null;
        quantity: number;
    }>;
    value: number;
    currency?: string;
}

export function trackInitiateCheckout(params: InitiateCheckoutParams): void {
    if (!params.items || params.items.length === 0) return;
    const contentIds = params.items.map(i => i.id);
    const contents = params.items.map(i => ({
        id: i.id,
        quantity: i.quantity || 1,
        item_price: typeof i.price === 'number' && i.price > 0 ? i.price : 0,
    }));
    const numItems = params.items.reduce((sum, i) => sum + (i.quantity || 1), 0);

    fbq('track', 'InitiateCheckout', {
        content_ids: contentIds,
        contents: contents,
        num_items: numItems,
        value: typeof params.value === 'number' && params.value > 0 ? params.value : 0,
        currency: params.currency || 'INR',
    });
}

/**
 * Track Purchase event after a successfully completed order/payment.
 * Features strict deduplication via sessionStorage and localStorage using orderNumber.
 */
export interface PurchaseParams {
    orderNumber: string;
    value: number;
    currency?: string;
    items?: Array<{
        id: string;
        name?: string;
        price?: number | null;
        quantity?: number;
    }>;
}

export function trackPurchase(params: PurchaseParams): boolean {
    if (!params.orderNumber) return false;

    // Strict deduplication guard across page reloads and multiple triggers
    const dedupeKey = `ner_fb_purchased_${params.orderNumber}`;
    try {
        if (typeof window !== 'undefined') {
            if (sessionStorage.getItem(dedupeKey) || localStorage.getItem(dedupeKey)) {
                // Event already fired for this orderNumber — skip duplicate
                return false;
            }
            sessionStorage.setItem(dedupeKey, 'true');
            localStorage.setItem(dedupeKey, 'true');
        }
    } catch {}

    const items = params.items || [];
    const contentIds = items.map(i => i.id);
    const contents = items.map(i => ({
        id: i.id,
        quantity: i.quantity || 1,
        item_price: typeof i.price === 'number' && i.price > 0 ? i.price : 0,
    }));
    const numItems = items.reduce((sum, i) => sum + (i.quantity || 1), 0) || 1;
    const value = typeof params.value === 'number' && params.value > 0 ? params.value : 0;

    fbq('track', 'Purchase', {
        content_type: 'product',
        content_ids: contentIds.length > 0 ? contentIds : undefined,
        contents: contents.length > 0 ? contents : undefined,
        num_items: numItems,
        value: value,
        currency: params.currency || 'INR',
    }, { eventID: params.orderNumber });

    return true;
}
