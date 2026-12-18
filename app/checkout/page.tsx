'use client';

import { useState, useEffect, useMemo, Suspense, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/lib/cart-context';
import { calculateAutoDiscount } from '@/lib/coupons';
import {
    DELIVERY_SLOTS,
    DeliverySlotOption,
    getDeliveryBounds,
    isSlotAvailableForDate,
    getFirstAvailableSlotForDate,
    getSlotById,
    formatDeliveryDateDisplay,
    loadStoredDeliverySchedule,
    saveStoredDeliverySchedule,
} from '@/lib/delivery-schedule';
import OtpModal from '@/components/checkout/otp-modal';
import { evaluatePincode, PincodeCheckResult } from '@/lib/kolkata-pincodes';
import { lookupPincode } from '@/lib/pincode-lookup';
import { getAuthClient } from '@/lib/customer-auth';
import AnimatedDeliveryScooter from '@/components/ui/animated-delivery-scooter';
import { trackInitiateCheckout, trackPurchase } from '@/lib/meta-pixel';
import CheckoutHeader from '@/components/checkout/checkout-header';
import PreorderCalendarButton from '@/components/ui/preorder-calendar-button';
import { useWishlist } from '@/lib/wishlist-context';

declare global {
    interface Window { Razorpay: any; }
}

interface FormData {
    email: string;
    emailNews: boolean;
    firstName: string;
    lastName: string;
    phone: string;
    alternatePhone: string;
    orderingForOther: boolean;
    recipientName: string;
    recipientPhone: string;
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    billingSame: boolean;
    deliveryTime: string;
    messageCard: string;
}

const INDIAN_STATES = [
    'West Bengal','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
    'Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala',
    'Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha',
    'Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
    'Uttarakhand','Chandigarh','Puducherry',
];

/* ── Shared field class (template style) ── */
const fieldCls = [
    'w-full bg-[#f7f7f7] border border-black/[0.12] rounded-[11px] px-4 py-3',
    'text-[15px] text-black placeholder:text-black/50 outline-none',
    'focus:border-[#bfa81f] focus:ring-2 focus:ring-[#bfa81f]/20 transition-all font-medium',
].join(' ');

function CheckoutContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { items: cartItems, clearCart, removeItem, addItem } = useCart();
    const { count: wishlistCount, openDrawer: openWishlistDrawer } = useWishlist();
    const razorpayLoadedRef = useRef(false);
    const hasTrackedCheckoutRef = useRef(false);

    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    /* Buy Now */
    const isBuyNow = searchParams.get('buyNow') === 'true';
    const [buyNowSessionItems, setBuyNowSessionItems] = useState<any[] | null>(null);
    useEffect(() => {
        if (isBuyNow) {
            try {
                const stored = sessionStorage.getItem('ner_buy_now');
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed) && parsed.length > 0) setBuyNowSessionItems(parsed);
                }
            } catch {}
        }
    }, [isBuyNow]);

    const buyNowItem = useMemo(() => {
        if (!isBuyNow) return null;
        const price = Number(searchParams.get('price') || 0);
        return {
            id: searchParams.get('productId') || 'buynow-' + Date.now(),
            name: searchParams.get('name') || 'Fresh Flower Arrangement',
            slug: searchParams.get('slug') || '',
            price: price > 0 ? price : 0,
            quantity: Number(searchParams.get('quantity') || 1),
            image_url: searchParams.get('image') || '',
        };
    }, [isBuyNow, searchParams]);

    const rawItems = useMemo(() => {
        if (!isBuyNow) return cartItems;
        if (buyNowSessionItems && buyNowSessionItems.length > 0) return buyNowSessionItems;
        if (buyNowItem) return [buyNowItem];
        return [];
    }, [isBuyNow, cartItems, buyNowSessionItems, buyNowItem]);

    // Products with no price set must NEVER go to online checkout
    const unpricedItems = useMemo(
        () => rawItems.filter((i) => !i.price || Number(i.price) <= 0),
        [rawItems]
    );
    const items = useMemo(
        () => rawItems.filter((i) => typeof i.price === 'number' ? i.price > 0 : Number(i.price) > 0),
        [rawItems]
    );

    const handleAddCheckoutItem = (item: { id: string; name: string; slug: string; image_url: string; price: number }) => {
        if (!item.price || item.price <= 0) return;
        if (isBuyNow) {
            const base = buyNowSessionItems && buyNowSessionItems.length > 0
                ? buyNowSessionItems
                : (buyNowItem ? [buyNowItem] : []);
            const existingIdx = base.findIndex((x) => x.id === item.id);
            const next = existingIdx >= 0
                ? base.map((x, idx) => idx === existingIdx ? { ...x, quantity: (x.quantity || 1) + 1 } : x)
                : [...base, { ...item, quantity: 1 }];
            setBuyNowSessionItems(next);
            try { sessionStorage.setItem('ner_buy_now', JSON.stringify(next)); } catch {}
        } else {
            addItem(item);
        }
    };

    /* Delivery Date (Pre-order up to 3 months) & 3 Delivery Time Slots */
    const deliveryBounds = useMemo(() => getDeliveryBounds(), []);
    const [selectedDateISO, setSelectedDateISO] = useState<string>(() => getDeliveryBounds().minDateISO);
    const [selectedSlotId, setSelectedSlotId] = useState<DeliverySlotOption['id']>(() =>
        getFirstAvailableSlotForDate(getDeliveryBounds().minDateISO)
    );

    /* 10% Discount Offer (opt-in only, never auto-applied) */
    const [isOfferApplied, setIsOfferApplied] = useState(false);
    const [rewardKinds, setRewardKinds] = useState<string[]>([]);
    const [rewardCfg, setRewardCfg] = useState({ percent: 5, minSubtotal: 999 });

    /* OTP */
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(false);

    /* Pincode */
    const [pincodeStatus, setPincodeStatus] = useState<PincodeCheckResult | null>(null);

    /* Form */
    const [formData, setFormData] = useState<FormData>({
        email: '', emailNews: false,
        firstName: '', lastName: '', phone: '',
        alternatePhone: '',
        orderingForOther: false,
        recipientName: '',
        recipientPhone: '',
        line1: '', line2: '',
        city: '', state: 'West Bengal', postalCode: '',
        country: 'India', billingSame: true,
        deliveryTime: 'Standard Delivery (9:00 AM – 9:00 PM)',
        messageCard: '',
    });

    const [cartOccasion, setCartOccasion] = useState<string>('');

    // Delivery calculation with 3 time slots & up to 3-month pre-order
    const deliveryInfo = useMemo(() => {
        const display = formatDeliveryDateDisplay(selectedDateISO);
        const slot = getSlotById(selectedSlotId);
        return {
            isSameDay: !deliveryBounds.isPastCutoff && display.isToday,
            isPastCutoff: deliveryBounds.isPastCutoff,
            isPreOrder: display.isPreOrder,
            formattedDate: display.formattedDate,
            fullFormatted: display.fullFormatted,
            deliverySlotText: slot.label,
        };
    }, [selectedDateISO, selectedSlotId, deliveryBounds.isPastCutoff]);

    const handleSelectDeliveryDate = (nextDateISO: string) => {
        if (!nextDateISO) return;
        const clamped =
            nextDateISO < deliveryBounds.minDateISO
                ? deliveryBounds.minDateISO
                : nextDateISO > deliveryBounds.maxDateISO
                ? deliveryBounds.maxDateISO
                : nextDateISO;
        const nextSlot = isSlotAvailableForDate(selectedSlotId, clamped)
            ? selectedSlotId
            : getFirstAvailableSlotForDate(clamped);
        setSelectedDateISO(clamped);
        setSelectedSlotId(nextSlot);
        saveStoredDeliverySchedule({ dateISO: clamped, slotId: nextSlot });
        setFormData(prev => ({ ...prev, deliveryTime: getSlotById(nextSlot).label }));
    };

    const handleSelectDeliverySlot = (slotId: DeliverySlotOption['id']) => {
        if (!isSlotAvailableForDate(slotId, selectedDateISO)) return;
        setSelectedSlotId(slotId);
        saveStoredDeliverySchedule({ dateISO: selectedDateISO, slotId });
        setFormData(prev => ({ ...prev, deliveryTime: getSlotById(slotId).label }));
    };

    useEffect(() => {
        setMounted(true);
        if (!razorpayLoadedRef.current && typeof window !== 'undefined' && !window.Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => { razorpayLoadedRef.current = true; };
            document.body.appendChild(script);
        }

        // Pre-fill verified user session from Cart Page auth flow
        try {
            const storedUser = localStorage.getItem('ner_verified_user');
            if (storedUser) {
                const parsed = JSON.parse(storedUser);
                if (parsed.verified && parsed.email) {
                    setIsOtpVerified(true);
                    const nameParts = (parsed.name || '').trim().split(' ');
                    const fName = nameParts[0] || '';
                    const lName = nameParts.slice(1).join(' ') || '';
                    setFormData(prev => ({
                        ...prev,
                        email: prev.email || parsed.email || '',
                        phone: prev.phone || parsed.phone || '',
                        firstName: prev.firstName || fName,
                        lastName: prev.lastName || lName,
                    }));
                }
            }
            const storedMsg = localStorage.getItem('ner_message_card');
            if (storedMsg) {
                setFormData(prev => ({ ...prev, messageCard: prev.messageCard || storedMsg }));
            }
            const storedOccasion = localStorage.getItem('ner_cart_occasion');
            if (storedOccasion) {
                setCartOccasion(storedOccasion);
            }

            const savedSchedule = loadStoredDeliverySchedule();
            setSelectedDateISO(savedSchedule.dateISO);
            setSelectedSlotId(savedSchedule.slotId);
            setFormData(prev => ({ ...prev, deliveryTime: getSlotById(savedSchedule.slotId).label }));

            const savedOffer = sessionStorage.getItem('ner_10pct_offer_applied');
            if (savedOffer === 'true') {
                setIsOfferApplied(true);
            }
        } catch {}
    }, []);

    const handleToggleOffer = (apply: boolean) => {
        setIsOfferApplied(apply);
        try {
            if (apply) sessionStorage.setItem('ner_10pct_offer_applied', 'true');
            else sessionStorage.removeItem('ner_10pct_offer_applied');
        } catch {}
    };

    const subtotal = items.reduce((sum, item) => sum + (Number(item.price) || 0) * item.quantity, 0);
    const eligibleDiscountAmount = useMemo(() => calculateAutoDiscount(subtotal), [subtotal]);
    const discountAmount = isOfferApplied ? eligibleDiscountAmount : 0;
    // Birthday / anniversary rewards (the server re-checks and is the final authority)
    const rewardAmount = subtotal > rewardCfg.minSubtotal ? Math.round(subtotal * (rewardCfg.percent / 100) * rewardKinds.length) : 0;
    const total = Math.max(0, subtotal - discountAmount - rewardAmount);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const stored = JSON.parse(localStorage.getItem('ner_verified_user') || 'null');
                if (!stored || stored.provider !== 'google') return;
                const { data } = await getAuthClient().auth.getSession();
                const token = data.session?.access_token;
                if (!token) return;
                const res = await fetch('/api/account/rewards', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
                const json = await res.json();
                if (cancelled || !json?.success) return;
                setRewardCfg({ percent: json.percent, minSubtotal: json.minSubtotal });
                setRewardKinds((json.rewards || []).filter((r: { available: boolean }) => r.available).map((r: { kind: string }) => r.kind));
            } catch { /* rewards are optional */ }
        })();
        return () => { cancelled = true; };
    }, []);
    const formatPrice = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;

    // Meta Pixel InitiateCheckout event
    useEffect(() => {
        if (mounted && items.length > 0 && !hasTrackedCheckoutRef.current) {
            hasTrackedCheckoutRef.current = true;
            trackInitiateCheckout({
                items: items.map(i => ({
                    id: i.id,
                    name: i.name,
                    price: Number(i.price) || 0,
                    quantity: i.quantity || 1,
                })),
                value: total,
                currency: 'INR',
            });
        }
    }, [mounted, items, total]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type } = target;
        if (name === 'postalCode') {
            const cleanPin = value.replace(/\D/g, '').slice(0, 6);
            const result = evaluatePincode(cleanPin);
            setPincodeStatus(cleanPin.length > 0 ? result : null);
            setFormData(prev => ({
                ...prev, postalCode: cleanPin,
                city: cleanPin.length === 6 && result.city ? result.city : prev.city,
                state: cleanPin.length === 6 && result.state ? result.state : prev.state,
            }));
            if (cleanPin.length === 6 && !result.city) {
                void lookupPincode(cleanPin).then(loc => {
                    if (!loc) return;
                    setFormData(prev => prev.postalCode !== cleanPin ? prev : ({ ...prev, city: loc.city || prev.city, state: loc.state || prev.state }));
                });
            }
            return;
        }
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? target.checked : value }));
    };

    const validateForm = (): boolean => {
        if (!formData.email.trim() || !formData.firstName.trim() || !formData.phone.trim()) {
            setError('Please fill in your name, email and primary mobile number.');
            return false;
        }
        if (!formData.line1.trim() || !formData.city.trim() || !formData.postalCode.trim()) {
            setError('Please complete your delivery address.');
            return false;
        }
        if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
            setError('Please enter a valid email address.');
            return false;
        }
        const cleanPrimary = formData.phone.replace(/\D/g, '');
        if (cleanPrimary.length < 10) {
            setError('Please enter a valid 10-digit primary mobile number.');
            return false;
        }

        // Alternate phone is mandatory for delivery
        const cleanAlt = formData.alternatePhone.replace(/\D/g, '');
        if (cleanAlt.length < 10) {
            setError('Alternate mobile number is mandatory for delivery partner coordination.');
            return false;
        }
        if (cleanAlt === cleanPrimary) {
            setError('Alternate mobile number cannot be identical to your primary phone number.');
            return false;
        }

        // Ordering for someone else validations
        if (formData.orderingForOther) {
            if (!formData.recipientName.trim()) {
                setError('Please enter the recipient’s name for delivery.');
                return false;
            }
            const cleanRecip = formData.recipientPhone.replace(/\D/g, '');
            if (cleanRecip.length < 10) {
                setError('Please enter a valid 10-digit phone number for the recipient.');
                return false;
            }
            if (cleanAlt === cleanRecip) {
                setError('Alternate number cannot be identical to the recipient’s phone number.');
                return false;
            }
        }

        const cleanPin = formData.postalCode.replace(/\D/g, '');
        if (cleanPin.length !== 6) {
            setError('Please enter a valid 6-digit PIN code.');
            return false;
        }
        const pinResult = evaluatePincode(cleanPin);
        if (!pinResult.isServiceable) {
            setError(pinResult.message);
            return false;
        }
        return true;
    };

    const loadRazorpayScript = (): Promise<boolean> => new Promise((resolve) => {
        if (typeof window === 'undefined') return resolve(false);
        if (window.Razorpay) return resolve(true);
        const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
        if (existing) { existing.addEventListener('load', () => resolve(true)); existing.addEventListener('error', () => resolve(false)); if (window.Razorpay) return resolve(true); }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

    const handlePayment = async () => {
        if (!validateForm()) return;
        setError('');
        if (!isOtpVerified) { setShowOtpModal(true); return; }
        proceedWithCheckout();
    };

    const handleOtpVerified = () => { setIsOtpVerified(true); setShowOtpModal(false); proceedWithCheckout(); };

    const proceedWithCheckout = async () => {
        setIsLoading(true); setError('');
        try {
            const isLoaded = await loadRazorpayScript();
            if (!isLoaded || !window.Razorpay) throw new Error('Unable to connect to Razorpay. Please disable ad blockers and retry.');
            const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_U0rMz0vXr8YcOo';
            const specialNotesList = [
                cartOccasion ? `Occasion: ${cartOccasion}` : '',
                `Delivery Window: ${deliveryInfo.deliverySlotText} (${deliveryInfo.fullFormatted})${deliveryInfo.isPreOrder ? ' [Pre-Order]' : ''}`,
                `Primary Mobile: +91 ${formData.phone}`,
                `Alternate Mobile (Mandatory): +91 ${formData.alternatePhone}`,
                formData.orderingForOther ? `Recipient: ${formData.recipientName} (+91 ${formData.recipientPhone})` : '',
                formData.messageCard ? `Message: "${formData.messageCard}"` : '',
            ].filter(Boolean);

            const orderHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
            if (rewardKinds.length) {
                try {
                    const { data: sess } = await getAuthClient().auth.getSession();
                    if (sess.session?.access_token) orderHeaders.Authorization = `Bearer ${sess.session.access_token}`;
                } catch { /* order still goes through without rewards */ }
            }
            const orderResponse = await fetch('/api/orders', {
                method: 'POST', headers: orderHeaders,
                body: JSON.stringify({
                    items: items.map(i => ({ id: i.id, name: i.name, slug: i.slug, price: i.price, quantity: i.quantity, image_url: i.image_url })),
                    customer: { name: `${formData.firstName} ${formData.lastName}`.trim(), email: formData.email, phone: formData.phone },
                    shippingAddress: { line1: formData.line1, line2: formData.line2, city: formData.city, state: formData.state, postalCode: formData.postalCode, country: formData.country || 'India' },
                    specialNote: specialNotesList.join(' | '),
                    paymentMethod: 'online',
                    status: 'payment_pending',
                    applyDiscount: isOfferApplied,
                    applyRewards: rewardKinds.length > 0,
                }),
            });
            const orderData = await orderResponse.json();
            if (!orderData.success) throw new Error(orderData.error || 'Failed to place order');
            const order = orderData.order;
            let razorpayOrderId: string | undefined;
            try {
                const rzpRes = await fetch('/api/payment/create-order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: order.total, currency: 'INR', receipt: order.orderNumber, notes: { orderId: order.id, orderNumber: order.orderNumber } }) });
                const rzpData = await rzpRes.json();
                if (rzpData.success && rzpData.order?.id) razorpayOrderId = rzpData.order.id;
            } catch (err) { console.warn('create-order warn:', err); }
            const rp = new window.Razorpay({
                key: razorpayKey, amount: Math.round(Number(order.total) * 100), currency: 'INR',
                name: 'New Eco Roses', description: `Order #${order.orderNumber}`,
                image: '/favicon_io/android-chrome-192x192.png',
                ...(razorpayOrderId ? { order_id: razorpayOrderId } : {}),
                handler: async (response: any) => {
                    try {
                        const verifyRes = await fetch('/api/payment/verify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                orderId: order.id,
                                orderNumber: order.orderNumber,
                                orderFallback: order,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            }),
                        });
                        const verifyData = await verifyRes.json();
                        if (verifyData.order) {
                            Object.assign(order, verifyData.order);
                        } else {
                            order.status = 'paid';
                            order.paymentId = response.razorpay_payment_id;
                            order.razorpayOrderId = response.razorpay_order_id;
                        }
                    } catch (err) {
                        console.error('Payment verify error:', err);
                    }

                    try {
                        sessionStorage.setItem('ner_last_order', JSON.stringify(order));
                        localStorage.setItem('ner_last_order', JSON.stringify(order));
                        const histRaw = localStorage.getItem('ner_order_history');
                        const hist = histRaw ? JSON.parse(histRaw) : [];
                        const filtered = Array.isArray(hist) ? hist.filter((o: any) => o.orderNumber !== order.orderNumber) : [];
                        filtered.unshift(order);
                        localStorage.setItem('ner_order_history', JSON.stringify(filtered.slice(0, 25)));
                    } catch {}
                    
                    // Meta Pixel Purchase event (fires only after confirmed successful payment)
                    trackPurchase({
                        orderNumber: order.orderNumber,
                        value: order.total || total,
                        currency: 'INR',
                        items: order.items || items,
                    });

                    if (!isBuyNow) clearCart();
                    try {
                        sessionStorage.removeItem('ner_buy_now');
                        sessionStorage.removeItem('ner_10pct_offer_applied');
                    } catch {}
                    router.push(`/order-confirmation?order=${order.orderNumber}`);
                },
                prefill: { name: `${formData.firstName} ${formData.lastName}`.trim(), email: formData.email, contact: formData.phone },
                theme: { color: '#bfa81f' },
                modal: {
                    ondismiss: () => {
                        setIsLoading(false);
                        fetch('/api/orders', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                orderId: order.id,
                                status: 'payment_failed',
                            }),
                        }).catch(() => {});
                    },
                },
            });
            rp.on('payment.failed', (resp: any) => {
                setIsLoading(false);
                setError(resp.error?.description || 'Payment failed. Please try again.');
                fetch('/api/orders', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderId: order.id,
                        status: 'payment_failed',
                    }),
                }).catch(() => {});
            });
            rp.open();
        } catch (err: any) { setError(err.message || 'Something went wrong. Please try again.'); setIsLoading(false); }
    };

    if (!mounted) {
        return (
            <div className="min-h-screen bg-white pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto font-[Inter,sans-serif]">
                <style>{`
                    @keyframes ner-shimmer {
                        0%   { background-position: -800px 0; }
                        100% { background-position:  800px 0; }
                    }
                    .ner-skel-co {
                        background: linear-gradient(90deg, #f4f4f4 25%, #eaeaea 50%, #f4f4f4 75%);
                        background-size: 800px 100%;
                        animation: ner-shimmer 1.4s ease-in-out infinite;
                        border-radius: 10px;
                    }
                `}</style>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left Column: Form area skeleton */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="ner-skel-co h-8 w-64 mb-6" />
                        <div className="space-y-3">
                            <div className="ner-skel-co h-4 w-32" />
                            <div className="ner-skel-co h-12 w-full" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <div className="ner-skel-co h-4 w-24" />
                                <div className="ner-skel-co h-12 w-full" />
                            </div>
                            <div className="space-y-2">
                                <div className="ner-skel-co h-4 w-24" />
                                <div className="ner-skel-co h-12 w-full" />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="ner-skel-co h-4 w-40" />
                            <div className="ner-skel-co h-12 w-full" />
                            <div className="ner-skel-co h-12 w-full" />
                        </div>
                        <div className="ner-skel-co h-14 w-full rounded-[14px]" />
                    </div>
                    {/* Right Column: Order summary card skeleton */}
                    <div className="lg:col-span-5 bg-[#f4f4f4] rounded-[18px] p-6 space-y-4 border border-black/[0.07]">
                        <div className="ner-skel-co h-6 w-36 mb-4" />
                        <div className="flex gap-3 items-center">
                            <div className="ner-skel-co w-16 h-20 rounded-[9px] flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="ner-skel-co h-4 w-3/4" />
                                <div className="ner-skel-co h-4 w-1/4" />
                            </div>
                        </div>
                        <div className="h-px bg-black/[0.08] my-4" />
                        <div className="space-y-2.5">
                            <div className="flex justify-between">
                                <div className="ner-skel-co h-4 w-20" />
                                <div className="ner-skel-co h-4 w-16" />
                            </div>
                            <div className="flex justify-between">
                                <div className="ner-skel-co h-4 w-24" />
                                <div className="ner-skel-co h-4 w-16" />
                            </div>
                            <div className="h-px bg-black/[0.08] my-2" />
                            <div className="flex justify-between">
                                <div className="ner-skel-co h-6 w-16" />
                                <div className="ner-skel-co h-6 w-24" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (unpricedItems.length > 0 && items.length === 0) {
        const waText = `Hi! I would like to enquire and order the following items:\n\n${unpricedItems
            .map((i, idx) => `${idx + 1}. ${i.name} (Qty: ${i.quantity || 1}) [Price on Request]`)
            .join('\n')}\n\nPlease share pricing and availability.`;
        const waHref = `https://wa.me/919936911611?text=${encodeURIComponent(waText)}`;
        return (
            <>
                <CheckoutHeader
                    wishlistCount={wishlistCount}
                    openWishlistDrawer={openWishlistDrawer}
                    router={router}
                    onAddItem={handleAddCheckoutItem}
                />
                <div style={{ '--st-brand': '#bfa81f' } as any} className="min-h-[calc(100vh-64px)] bg-white flex flex-col items-center justify-center px-6 text-center font-[Inter,sans-serif]">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-5 border border-emerald-200">
                        <svg className="w-7 h-7 fill-[#16a34a]" viewBox="0 0 24 24">
                            <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984 0 1.763.459 3.485 1.332 5.001L2 22l5.127-1.343c1.465.799 3.116 1.22 4.881 1.22.004 0 .007 0 .011 0 5.504 0 9.988-4.478 9.989-9.985 0-2.668-1.039-5.176-2.927-7.062A9.923 9.923 0 0 0 12.012 2zm5.66 14.195c-.237.667-1.376 1.272-1.9 1.346-.494.07-1.134.1-3.32-.806-2.797-1.159-4.597-4.004-4.737-4.191-.14-.187-1.136-1.514-1.136-2.887 0-1.373.719-2.05.976-2.332.257-.282.561-.353.748-.353.187 0 .374.002.537.01.173.008.406-.065.635.485.237.569.807 1.97.877 2.112.07.141.117.306.023.493-.094.187-.14.305-.281.47-.14.165-.295.369-.422.496-.14.141-.286.295-.123.575.163.28 0.725 1.196 1.558 1.938 1.07.953 1.973 1.25 2.253 1.39.28.14.444.117.608-.07.163-.187.699-.817.886-1.097.187-.28.374-.235.631-.14.257.094 1.636.77 1.916.91.28.14.468.211.538.328.07.117.07.678-.167 1.345z" />
                        </svg>
                    </div>
                    <h1 className="text-[26px] font-extrabold tracking-tight text-[#111] mb-2">Price on Request</h1>
                    <p className="text-[#555] text-[15px] mb-6 max-w-md leading-relaxed">
                        Products without a fixed price cannot go to online checkout. Connect with our florist directly on WhatsApp for pricing and instant ordering.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#16a34a] hover:bg-[#15803d] text-white px-6 py-3 rounded-[14px] text-[14px] font-bold tracking-wide transition-all">
                            Enquire on WhatsApp
                        </a>
                        <Link href="/shop" className="inline-flex items-center gap-2 bg-[#f4f4f4] hover:bg-[#eaeaea] text-[#111] px-6 py-3 rounded-[14px] text-[14px] font-bold tracking-wide transition-all">
                            Browse Priced Bouquets
                        </Link>
                    </div>
                </div>
            </>
        );
    }

    if (!isBuyNow && items.length === 0) {
        return (
            <>
                <CheckoutHeader
                    wishlistCount={wishlistCount}
                    openWishlistDrawer={openWishlistDrawer}
                    router={router}
                    onAddItem={handleAddCheckoutItem}
                />
                <div style={{ '--st-brand': '#bfa81f' } as any} className="min-h-[calc(100vh-64px)] bg-white flex flex-col items-center justify-center px-6 text-center font-[Inter,sans-serif]">
                    <div className="w-16 h-16 rounded-full bg-[#bfa81f]/10 flex items-center justify-center mb-5">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#bfa81f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                    </div>
                    <h1 className="text-[28px] font-extrabold tracking-tight text-[#111] mb-2">Your cart is empty</h1>
                    <p className="text-[#555] text-[15px] mb-6 max-w-xs leading-relaxed">Browse our fresh flower bouquets and celebratory hampers — or search above to add directly.</p>
                    <Link href="/shop" className="inline-flex items-center gap-2 bg-[#bfa81f] hover:bg-[#a89216] text-white px-6 py-3 rounded-[14px] text-[14px] font-bold tracking-wide transition-all">
                        Continue Shopping
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            {/* ── CSS Design System Variables (injected via style tag) ── */}
            <style>{`
                .ner-checkout {
                    --st-brand: #bfa81f;
                    --st-btn-text: #ffffff;
                    --st-bg: #ffffff;
                    --st-surface: #f4f4f4;
                    --st-text: #000000;
                    --st-muted: #000000;
                    --st-radius: 14;
                    --st-pad: clamp(16px, 4vw, 48px);
                    font-family: 'Inter', system-ui, sans-serif;
                    font-size: 15px;
                    line-height: 1.6;
                    color: #000000;
                    background: var(--st-bg);
                    -webkit-font-smoothing: antialiased;
                }
                .ner-checkout *:not([data-slot="calendar"]):not([data-slot="calendar"] *), .ner-checkout *::before, .ner-checkout *::after { box-sizing: border-box; color: inherit; }
                .ner-cx-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr);
                    gap: clamp(24px, 4vw, 56px);
                    align-items: start;
                }
                .ner-cx-card {
                    padding: clamp(18px, 2.5vw, 28px);
                    border-radius: calc(var(--st-radius) * 1.3px);
                    background: var(--st-surface);
                    border: 1px solid rgba(17,17,17,0.07);
                    color: #000000;
                }
                .ner-cx-sticky { position: sticky; top: 80px; }
                .ner-wc-row {
                    display: grid;
                    grid-template-columns: 68px minmax(0,1fr) auto;
                    gap: 6px 14px;
                    align-items: start;
                    padding: 14px 0;
                    border-bottom: 1px solid rgba(17,17,17,0.08);
                    color: #000000;
                }
                .ner-wc-img {
                    width: 68px; height: 86px;
                    border-radius: 9px;
                    object-fit: cover;
                    background: var(--st-surface);
                }
                .ner-wc-img-ph {
                    width: 68px; height: 86px;
                    border-radius: 9px;
                    background: var(--st-surface);
                    display: flex; align-items: center; justify-content: center;
                    font-size: 26px;
                }
                .ner-wc-sum { display: flex; flex-direction: column; gap: 9px; margin-top: 18px; color: #000000; }
                .ner-wc-sum-row { display: flex; justify-content: space-between; gap: 14px; font-size: 14.5px; color: #000000; }
                .ner-wc-sum-row span:first-child { color: #000000; }
                .ner-wc-sum-row.is-total { padding-top: 11px; margin-top: 2px; border-top: 1px solid rgba(17,17,17,0.12); font-size: 17px; color: #000000; }
                .ner-wc-sum-row.is-total span:first-child { color: #000000; font-weight: 700; }
                .ner-wc-sum-row.is-total strong { font-size: 21px; font-weight: 800; letter-spacing: -0.02em; color: #000000; }
                .ner-oc-dl { display: flex; flex-direction: column; gap: 13px; color: #000000; }
                .ner-oc-dl dt { color: #000000; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 2px; }
                .ner-oc-dl dd { font-weight: 600; font-size: 14px; word-break: break-word; color: #000000; }
                .ner-st-btn {
                    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
                    min-height: 48px; padding: 0 24px;
                    border-radius: calc(var(--st-radius) * 1px);
                    border: 2px solid var(--st-brand);
                    background: var(--st-brand); color: var(--st-btn-text) !important;
                    font: 700 15px/1 'Inter', sans-serif;
                    text-decoration: none; cursor: pointer;
                    transition: transform .15s ease, box-shadow .15s ease;
                }
                .ner-st-btn * { color: var(--st-btn-text) !important; }
                .ner-st-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(191,168,31,.35); }
                .ner-st-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; box-shadow: none; }
                .ner-st-btn--ghost { background: transparent; color: #000000; border-color: rgba(17,17,17,0.22); }
                .ner-st-btn--ghost:hover { box-shadow: none; border-color: #000000; }
                .ner-cx-section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #000000; margin-bottom: 10px; }
                .ner-cx-section-h { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; color: #000000; margin-bottom: 14px; font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; }
                .ner-pincode-ok { background: rgba(22,163,74,0.08); border: 1px solid rgba(22,163,74,0.25); border-radius: 11px; padding: 11px 14px; }
                .ner-pincode-bad { background: #fef2f2; border: 1px solid rgba(239,68,68,0.25); border-radius: 11px; padding: 11px 14px; }
                .ner-pincode-warn { background: #fefce8; border: 1px solid rgba(234,179,8,0.3); border-radius: 11px; padding: 11px 14px; }
                .ner-msg-bad { background: #fef2f2; color: #b91c1c; border-radius: 10px; padding: 10px 14px; font-size: 14px; font-weight: 600; }
                @media (max-width: 860px) {
                    .ner-cx-grid { grid-template-columns: 1fr; }
                    .ner-cx-sticky { position: static; }
                }
                @media (max-width: 520px) {
                    .ner-wc-row { grid-template-columns: 58px minmax(0,1fr); }
                    .ner-wc-img, .ner-wc-img-ph { width: 58px; height: 74px; }
                }
            `}</style>

            {/* ── Full checkout nav header ── */}
            <CheckoutHeader
                wishlistCount={wishlistCount}
                openWishlistDrawer={openWishlistDrawer}
                router={router}
                onAddItem={handleAddCheckoutItem}
            />

            {/* ── Page shell ── */}
            <div className="ner-checkout min-h-screen bg-white text-black">
                <div className="max-w-[1140px] mx-auto px-[var(--st-pad)] py-10">

                    {/* Page heading */}
                    <div className="mb-9">
                        <h1 style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontSize: 'clamp(26px,3vw,36px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, color: '#000000' }}>
                            Secure Checkout
                        </h1>
                    </div>

                    <div className="ner-cx-grid">

                        {/* ════════════════════════════════════════
                            LEFT — Form
                        ════════════════════════════════════════ */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

                            {/* ── Contact ── */}
                            <div className="ner-cx-card">
                                <p className="ner-cx-section-title">Contact &amp; Delivery Phone Numbers</p>
                                <h2 className="ner-cx-section-h">Your Details</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <input type="email" name="email" placeholder="Email address" value={formData.email} onChange={handleChange} className={fieldCls} required autoComplete="email" />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                        <input type="text" name="firstName" placeholder="First name" value={formData.firstName} onChange={handleChange} className={fieldCls} required />
                                        <input type="text" name="lastName" placeholder="Last name" value={formData.lastName} onChange={handleChange} className={fieldCls} />
                                    </div>

                                    {/* Primary Phone */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#000000', marginBottom: 5 }}>
                                            Primary Mobile Number <span style={{ color: '#dc2626' }}>*</span>
                                        </label>
                                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                            <span style={{ position: 'absolute', left: 14, fontSize: 13, fontWeight: 700, color: '#000000', pointerEvents: 'none' }}>+91</span>
                                            <input type="tel" name="phone" placeholder="10-digit mobile number" maxLength={10} value={formData.phone} onChange={handleChange} autoComplete="off" className={fieldCls} style={{ paddingLeft: 42 }} required />
                                        </div>
                                    </div>

                                    {/* Alternate Phone */}
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                                            <label style={{ fontSize: 12, fontWeight: 700, color: '#000000' }}>
                                                Alternate Mobile Number <span style={{ color: '#dc2626' }}>*</span>
                                            </label>
                                        </div>
                                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                            <span style={{ position: 'absolute', left: 14, fontSize: 13, fontWeight: 700, color: '#000000', pointerEvents: 'none' }}>+91</span>
                                            <input type="tel" name="alternatePhone" placeholder="10-digit alternate number (different from primary)" maxLength={10} value={formData.alternatePhone} onChange={handleChange} autoComplete="off" className={fieldCls} style={{ paddingLeft: 42 }} required />
                                        </div>
                                        <p style={{ margin: '4px 0 0', fontSize: 11.5, color: '#000000', fontWeight: 500 }}>
                                            ⚡ Required for delivery rider coordination. Cannot be the same as your primary number.
                                        </p>
                                    </div>

                                    {/* Ordering for someone else checkbox */}
                                    <div style={{ padding: '12px 14px', borderRadius: 12, border: formData.orderingForOther ? '1.5px solid #000000' : '1px solid rgba(17,17,17,0.1)', background: formData.orderingForOther ? '#fafafa' : '#fcfcfc', transition: 'all 0.2s' }}>
                                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                name="orderingForOther"
                                                checked={formData.orderingForOther}
                                                onChange={handleChange}
                                                style={{ accentColor: '#000000', width: 17, height: 17, marginTop: 2, flexShrink: 0 }}
                                            />
                                            <div>
                                                <span style={{ fontSize: 13.5, fontWeight: 700, color: '#000000' }}>
                                                    Ordering for someone else? (Gift Surprise)
                                                </span>
                                                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#000000', lineHeight: 1.4 }}>
                                                    Provide the recipient&apos;s details so our delivery rider can contact them upon arrival.
                                                </p>
                                            </div>
                                        </label>

                                        {formData.orderingForOther && (
                                            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#000000', marginBottom: 4 }}>
                                                        Recipient&apos;s Full Name <span style={{ color: '#dc2626' }}>*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="recipientName"
                                                        placeholder="e.g. Priya Sharma"
                                                        value={formData.recipientName}
                                                        onChange={handleChange}
                                                        className={fieldCls}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#000000', marginBottom: 4 }}>
                                                        Recipient&apos;s Mobile Number <span style={{ color: '#dc2626' }}>*</span>
                                                    </label>
                                                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                                        <span style={{ position: 'absolute', left: 14, fontSize: 13, fontWeight: 700, color: '#000000', pointerEvents: 'none' }}>+91</span>
                                                        <input
                                                            type="tel"
                                                            name="recipientPhone"
                                                            placeholder="10-digit recipient phone"
                                                            maxLength={10}
                                                            value={formData.recipientPhone}
                                                            onChange={handleChange}
                                                            autoComplete="off"
                                                            className={fieldCls}
                                                            style={{ paddingLeft: 42 }}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#000000', cursor: 'pointer', paddingTop: 2 }}>
                                        <input type="checkbox" name="emailNews" checked={formData.emailNews} onChange={handleChange} style={{ accentColor: '#000000', width: 15, height: 15 }} />
                                        Email me with new arrivals and exclusive offers
                                    </label>
                                </div>
                            </div>

                            {/* ── Delivery Address ── */}
                            <div className="ner-cx-card">
                                <p className="ner-cx-section-title">Delivery</p>
                                <h2 className="ner-cx-section-h">Shipping Address</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    <input type="text" name="line1" placeholder="Address — House / Flat, Street, Area" value={formData.line1} onChange={handleChange} className={fieldCls} required />
                                    <input type="text" name="line2" placeholder="Landmark / Apartment (optional)" value={formData.line2} onChange={handleChange} className={fieldCls} />

                                    {/* City + State + PIN */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                        <input type="text" name="city" placeholder="City (auto-fills)" value={formData.city} onChange={handleChange} className={fieldCls} readOnly={formData.city === 'Kolkata'} style={formData.city === 'Kolkata' ? { background: '#f0f0f0', color: '#000000' } : {}} required />
                                        <select name="state" value={formData.state} onChange={handleChange} className={fieldCls} style={{ color: '#000000' }}>
                                            {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                        <input type="text" name="postalCode" placeholder="PIN code" maxLength={6} value={formData.postalCode} onChange={handleChange} className={fieldCls} required />
                                    </div>

                                    {/* Pincode badge */}
                                    {pincodeStatus && formData.postalCode.length > 0 && (
                                        <div className={
                                            pincodeStatus.status === 'serviceable' ? 'ner-pincode-ok'
                                            : pincodeStatus.status === 'invalid' ? 'ner-pincode-warn'
                                            : 'ner-pincode-bad'
                                        }>
                                            {pincodeStatus.status === 'serviceable' ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <span style={{ position: 'relative', display: 'flex', width: 10, height: 10, flexShrink: 0 }}>
                                                        <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#16a34a', opacity: 0.4, animation: 'ping 1.2s cubic-bezier(0,0,0.2,1) infinite' }} />
                                                        <span style={{ position: 'relative', display: 'block', width: 10, height: 10, borderRadius: '50%', background: '#16a34a' }} />
                                                    </span>
                                                    <div style={{ flex: 1 }}>
                                                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#000000', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Delivery Available</p>
                                                        {pincodeStatus.area && <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#000000', fontWeight: 500 }}>📍 {pincodeStatus.area}, Kolkata</p>}
                                                        <div style={{ margin: '1px 0 0', fontSize: 11.5, color: '#000000', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                            <span>9 AM – 9 PM · Free delivery</span>
                                                            <AnimatedDeliveryScooter className="w-4 h-3 text-black inline" color="#000000" boxColor="#000000" speedColor="#000000" />
                                                        </div>
                                                    </div>
                                                    {pincodeStatus.distanceKm !== undefined && (
                                                        <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(0,0,0,0.08)', color: '#000000', padding: '3px 8px', borderRadius: 20, whiteSpace: 'nowrap' }}>~{pincodeStatus.distanceKm} km</span>
                                                    )}
                                                </div>
                                            ) : pincodeStatus.status === 'invalid' ? (
                                                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#000000' }}>⚠️ Enter a valid 6-digit PIN code</p>
                                            ) : (
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', flexShrink: 0, marginTop: 3 }} />
                                                    <div>
                                                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#000000', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Not Serviceable{pincodeStatus.distanceKm !== undefined ? ` · ${pincodeStatus.distanceKm} km away` : ''}</p>
                                                        {pincodeStatus.area && <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#000000', fontWeight: 500 }}>📍 {pincodeStatus.area}</p>}
                                                        <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#000000', fontWeight: 500 }}>We deliver within 15 km of Tollygunge, Kolkata only.</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <input type="text" name="messageCard" placeholder="🌸 Gift message card (e.g. Happy Birthday! Love, Rahul)" value={formData.messageCard} onChange={handleChange} className={fieldCls} />
                                </div>
                            </div>

                            {/* ── Delivery Schedule (3 Time Slots + Pre-Order up to 3 Months) ── */}
                            <div className="ner-cx-card">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                                    <p className="ner-cx-section-title" style={{ margin: 0 }}>Delivery Schedule</p>
                                    {deliveryInfo.isPreOrder ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#854d0e', background: '#fefce8', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(191,168,31,0.4)' }}>
                                            Pre-Order (Up to 3 Months)
                                        </span>
                                    ) : deliveryInfo.isSameDay ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#000000', background: 'rgba(0,0,0,0.06)', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(0,0,0,0.15)' }}>
                                            <AnimatedDeliveryScooter className="w-4 h-3.2 text-black" color="#000000" boxColor="#000000" speedColor="#000000" />
                                            Same-Day Delivery
                                        </span>
                                    ) : (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#000000', background: 'rgba(0,0,0,0.06)', padding: '3px 9px', borderRadius: 20, border: '1px solid rgba(0,0,0,0.15)' }}>
                                            <AnimatedDeliveryScooter className="w-4 h-3.2 text-black" color="#000000" boxColor="#000000" speedColor="#000000" />
                                            Next-Day Delivery
                                        </span>
                                    )}
                                </div>
                                <h2 className="ner-cx-section-h">Choose Date &amp; Time Slot</h2>

                                {/* Date & Pre-order Picker */}
                                <div style={{ marginBottom: 14 }}>
                                    <p style={{ margin: '0 0 8px', fontSize: 12.5, fontWeight: 600, color: '#000000' }}>
                                        Delivery Date (Pre-order available up to 3 months ahead)
                                    </p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                                        {!deliveryBounds.isPastCutoff && (
                                            <button
                                                type="button"
                                                onClick={() => handleSelectDeliveryDate(deliveryBounds.todayISO)}
                                                style={{
                                                    padding: '8px 14px',
                                                    borderRadius: 10,
                                                    fontSize: 12.5,
                                                    fontWeight: 700,
                                                    cursor: 'pointer',
                                                    border: selectedDateISO === deliveryBounds.todayISO ? '1.5px solid #000000' : '1px solid rgba(0,0,0,0.15)',
                                                    background: selectedDateISO === deliveryBounds.todayISO ? '#000000' : '#ffffff',
                                                    color: selectedDateISO === deliveryBounds.todayISO ? '#ffffff' : '#000000',
                                                }}
                                            >
                                                Today
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleSelectDeliveryDate(deliveryBounds.tomorrowISO)}
                                            style={{
                                                padding: '8px 14px',
                                                borderRadius: 10,
                                                fontSize: 12.5,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                border: selectedDateISO === deliveryBounds.tomorrowISO ? '1.5px solid #000000' : '1px solid rgba(0,0,0,0.15)',
                                                background: selectedDateISO === deliveryBounds.tomorrowISO ? '#000000' : '#ffffff',
                                                color: selectedDateISO === deliveryBounds.tomorrowISO ? '#ffffff' : '#000000',
                                            }}
                                        >
                                            Tomorrow
                                        </button>
                                        <PreorderCalendarButton
                                            selectedDateISO={selectedDateISO}
                                            minDateISO={deliveryBounds.minDateISO}
                                            maxDateISO={deliveryBounds.maxDateISO}
                                            onSelectDateISO={handleSelectDeliveryDate}
                                            buttonLabel="Pre-Order Date"
                                        />
                                    </div>
                                </div>

                                {/* 3 Selectable Time Slots */}
                                <p style={{ margin: '0 0 8px', fontSize: 12.5, fontWeight: 600, color: '#000000' }}>
                                    Select Delivery Slot for {deliveryInfo.fullFormatted}
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                                    {DELIVERY_SLOTS.map(slot => {
                                        const available = isSlotAvailableForDate(slot.id, selectedDateISO);
                                        const active = selectedSlotId === slot.id;
                                        return (
                                            <label
                                                key={slot.id}
                                                onClick={() => available && handleSelectDeliverySlot(slot.id)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'flex-start',
                                                    gap: 10,
                                                    padding: '12px 14px',
                                                    borderRadius: 12,
                                                    border: active ? '1.5px solid #bfa81f' : '1px solid rgba(0,0,0,0.14)',
                                                    background: !available ? '#f5f5f5' : active ? '#fefce8' : '#fcfcfc',
                                                    opacity: available ? 1 : 0.55,
                                                    cursor: available ? 'pointer' : 'not-allowed',
                                                }}
                                            >
                                                <input
                                                    type="radio"
                                                    name="deliverySlot"
                                                    checked={active}
                                                    disabled={!available}
                                                    onChange={() => available && handleSelectDeliverySlot(slot.id)}
                                                    style={{ accentColor: '#bfa81f', marginTop: 3 }}
                                                />
                                                <div>
                                                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#000000' }}>{slot.label}</p>
                                                    <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#444444' }}>
                                                        {available ? slot.subtitle : 'Slot closed for today'}
                                                    </p>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ── Payment ── */}
                            <div className="ner-cx-card">
                                <p className="ner-cx-section-title">Payment</p>
                                <h2 className="ner-cx-section-h">Pay Online</h2>
                                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 16px', borderRadius: 12, border: '1.5px solid rgba(0,0,0,0.15)', background: '#fcfcfc', cursor: 'default' }}>
                                    <input type="radio" checked readOnly className="mt-1" style={{ accentColor: '#bfa81f', width: 15, height: 15 }} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                                            <span style={{ fontSize: 14, fontWeight: 700, color: '#000000' }}>Razorpay — All UPI &amp; Cards</span>
                                            {/* Payment badges */}
                                            <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                                                {[
                                                    <svg key="visa" viewBox="0 0 38 12" height="14" xmlns="http://www.w3.org/2000/svg"><text x="1" y="10" fontFamily="Arial Black,sans-serif" fontSize="10" fontWeight="900" fontStyle="italic" fill="#1a1f71" letterSpacing="0.5">VISA</text></svg>,
                                                    <svg key="mc" viewBox="0 0 34 22" height="14" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="11" r="10" fill="#EB001B"/><circle cx="22" cy="11" r="10" fill="#F79E1B"/><path d="M17 3.8a10 10 0 0 1 0 14.4A10 10 0 0 1 17 3.8z" fill="#FF5F00"/></svg>,
                                                    <svg key="upi" viewBox="0 0 32 12" height="14" xmlns="http://www.w3.org/2000/svg"><text x="1" y="10" fontFamily="Arial,sans-serif" fontSize="9.5" fontWeight="800" fill="#6c3aab" letterSpacing="0.5">UPI</text></svg>,
                                                ].map((badge, i) => (
                                                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 5px', border: '1px solid #e5e5e5', borderRadius: 5, background: '#fff' }}>{badge}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <p style={{ margin: '5px 0 0', fontSize: 12.5, color: '#000000' }}>GPay · PhonePe · Paytm · Credit/Debit Cards · Net Banking</p>
                                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, background: 'white', border: '1px solid #eee', borderRadius: 9, padding: '8px 12px' }}>
                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                            <p style={{ margin: 0, fontSize: 12, color: '#000000' }}>Secured via Razorpay 256-bit SSL encryption</p>
                                        </div>
                                    </div>
                                </label>

                                {/* Billing address */}
                                <div style={{ marginTop: 16 }}>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: '#000000', marginBottom: 8 }}>Billing address</p>
                                    <div style={{ border: '1px solid rgba(17,17,17,0.09)', borderRadius: 11, overflow: 'hidden' }}>
                                        {[
                                            { label: 'Same as shipping address', val: true },
                                            { label: 'Use a different billing address', val: false },
                                        ].map(({ label, val }) => (
                                            <label key={String(val)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer', background: formData.billingSame === val ? 'rgba(0,0,0,0.05)' : 'transparent', borderBottom: val ? '1px solid rgba(17,17,17,0.07)' : 'none' }}>
                                                <input type="radio" name="billing" checked={formData.billingSame === val} onChange={() => setFormData(p => ({ ...p, billingSame: val }))} style={{ accentColor: '#000000' }} />
                                                <span style={{ fontSize: 14, fontWeight: 500, color: '#000000' }}>{label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* ── Error ── */}
                            {error && <div className="ner-msg-bad">⚠️ {error}</div>}

                            {/* ── Pay Button ── */}
                            <button type="button" onClick={handlePayment} disabled={isLoading} className="ner-st-btn" style={{ width: '100%', fontSize: 15, minHeight: 54, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                                {isLoading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: 'spin 0.8s linear infinite' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                                        Securing Order…
                                    </span>
                                ) : (
                                    <span>Pay {formatPrice(total)} &amp; Confirm Order</span>
                                )}
                            </button>

                            {/* Footer links */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', paddingBottom: 16 }}>
                                {[['Refund policy', '/shipping-refund'], ['Shipping policy', '/shipping-refund'], ['Privacy policy', '/privacy'], ['Terms of service', '/terms'], ['Disclaimer', '/disclaimer']].map(([label, href]) => (
                                    <Link key={label} href={href} style={{ fontSize: 12, color: '#000000', textDecoration: 'underline', textUnderlineOffset: 3 }} className="hover:opacity-75 transition-opacity font-medium">{label}</Link>
                                ))}
                            </div>
                        </div>

                        {/* ════════════════════════════════════════
                            RIGHT — Order Summary (sticky)
                        ════════════════════════════════════════ */}
                        <div className="ner-cx-sticky">
                            <div className="ner-cx-card">
                                <p className="ner-cx-section-title">Summary</p>
                                <h2 className="ner-cx-section-h">Your Bouquet Order</h2>

                                {/* Items */}
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {items.map(item => (
                                        <li key={item.id} className="ner-wc-row">
                                            {/* Image */}
                                            <div style={{ position: 'relative' }}>
                                                {item.image_url
                                                    ? <img src={item.image_url} alt={item.name} className="ner-wc-img" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                                                    : <div className="ner-wc-img-ph">🌸</div>
                                                }
                                                {/* Qty badge */}
                                                <span style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, background: '#000000', color: '#fff', fontSize: 10, fontWeight: 800, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }}>
                                                    {item.quantity}
                                                </span>
                                                {/* Remove */}
                                                {!isBuyNow && (
                                                    <button type="button" onClick={() => removeItem(item.id)} title="Remove" style={{ position: 'absolute', top: -6, left: -6, width: 18, height: 18, background: '#000000', color: '#fff', border: 'none', borderRadius: '50%', fontSize: 9, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity .15s' }}
                                                        onMouseOver={e => (e.currentTarget.style.opacity = '1')} onMouseOut={e => (e.currentTarget.style.opacity = '0')} aria-label={`Remove ${item.name}`}>✕</button>
                                                )}
                                            </div>
                                            {/* Info */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                                                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.35, color: '#000000' }}>{item.name}</p>
                                                <p style={{ margin: 0, fontSize: 12.5, color: '#000000', fontWeight: 500 }}>Fresh Handpicked Bloom</p>
                                                <p style={{ margin: 0, fontSize: 12.5, color: '#000000', fontWeight: 500 }}>Qty {item.quantity}</p>
                                            </div>
                                            {/* Price */}
                                            <div style={{ textAlign: 'right' }}>
                                                <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#000000', letterSpacing: '-0.02em' }}>
                                                    {item.price && item.price > 0 ? formatPrice(item.price * item.quantity) : 'Included'}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                {/* 10% Discount Offer (Up to ₹120 — click Apply, never auto-applied) */}
                                {eligibleDiscountAmount > 0 && (
                                    <div style={{
                                        marginTop: 14,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 10,
                                        background: isOfferApplied ? '#ecfdf5' : '#fafafa',
                                        border: isOfferApplied ? '1px solid #a7f3d0' : '1px solid rgba(0,0,0,0.12)',
                                        borderRadius: 10,
                                        padding: '10px 14px',
                                    }}>
                                        <div>
                                            <p style={{ margin: 0, fontSize: 11.5, fontWeight: 800, color: isOfferApplied ? '#065f46' : '#111111', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                                {isOfferApplied ? '10% Discount Applied' : '10% Off (Up to ₹120)'}
                                            </p>
                                            <p style={{ margin: '1px 0 0', fontSize: 11, color: isOfferApplied ? '#047857' : '#555555' }}>
                                                {isOfferApplied
                                                    ? `Saving ${formatPrice(eligibleDiscountAmount)} on this order`
                                                    : `Save ${formatPrice(eligibleDiscountAmount)} — click Apply`}
                                            </p>
                                        </div>
                                        {isOfferApplied ? (
                                            <button
                                                type="button"
                                                onClick={() => handleToggleOffer(false)}
                                                style={{ fontSize: 11, fontWeight: 700, color: '#dc2626', background: '#ffffff', border: '1px solid #fecaca', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                            >
                                                Remove
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleToggleOffer(true)}
                                                style={{ fontSize: 11, fontWeight: 700, color: '#ffffff', background: '#bfa81f', border: 'none', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em' }}
                                            >
                                                Apply
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Totals */}
                                <div className="ner-wc-sum">
                                    <div className="ner-wc-sum-row"><span>Subtotal</span><strong style={{ color: '#000000' }}>{formatPrice(subtotal)}</strong></div>
                                    {discountAmount > 0 && (
                                        <div className="ner-wc-sum-row"><span>10% Discount (Max ₹120)</span><strong style={{ color: '#047857' }}>−{formatPrice(discountAmount)}</strong></div>
                                    )}
                                    {rewardAmount > 0 && (
                                        <div className="ner-wc-sum-row"><span>{rewardKinds.includes('birthday') && rewardKinds.includes('anniversary') ? 'Birthday + Anniversary reward' : rewardKinds[0] === 'birthday' ? 'Birthday reward' : 'Anniversary reward'} ({rewardCfg.percent * rewardKinds.length}%)</span><strong style={{ color: '#047857' }}>−{formatPrice(rewardAmount)}</strong></div>
                                    )}
                                    <div className="ner-wc-sum-row"><span>Shipping</span><strong style={{ color: '#000000' }}>Free</strong></div>
                                    <div className="ner-wc-sum-row is-total"><span>Total</span><strong style={{ color: '#000000' }}>{formatPrice(total)}</strong></div>
                                    {discountAmount + rewardAmount > 0 && (
                                        <p style={{ margin: '4px 0 0', fontSize: 11.5, color: '#000000', fontWeight: 700, textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.07em' }}>You save {formatPrice(discountAmount + rewardAmount)} 🎉</p>
                                    )}
                                </div>

                                {/* Order details summary */}
                                <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(17,17,17,0.08)' }}>
                                    <dl className="ner-oc-dl">
                                        <div>
                                            <dt>Delivery schedule</dt>
                                            <dd>{deliveryInfo.fullFormatted} ({deliveryInfo.deliverySlotText})</dd>
                                        </div>
                                        {cartOccasion && (
                                            <div>
                                                <dt>Occasion</dt>
                                                <dd style={{ textTransform: 'capitalize' }}>{cartOccasion}</dd>
                                            </div>
                                        )}
                                        {formData.orderingForOther && formData.recipientName && (
                                            <div>
                                                <dt>Recipient</dt>
                                                <dd>{formData.recipientName} {formData.recipientPhone ? `(+91 ${formData.recipientPhone})` : ''}</dd>
                                            </div>
                                        )}
                                        {formData.alternatePhone && (
                                            <div>
                                                <dt>Alternate Contact</dt>
                                                <dd>+91 {formData.alternatePhone}</dd>
                                            </div>
                                        )}
                                        <div>
                                            <dt>Delivery area</dt>
                                            <dd>{pincodeStatus?.status === 'serviceable' ? `${pincodeStatus.area || ''}, Kolkata` : 'Within 15 km of Tollygunge, Kolkata'}</dd>
                                        </div>
                                        <div>
                                            <dt>Payment</dt>
                                            <dd>Online via Razorpay (UPI / Cards)</dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`@keyframes ping{75%,100%{transform:scale(2);opacity:0}} @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

            {/* OTP Modal */}
            <OtpModal isOpen={showOtpModal} email={formData.email} name={`${formData.firstName} ${formData.lastName}`.trim()} onClose={() => setShowOtpModal(false)} onVerified={handleOtpVerified} />
        </>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div style={{ width: 32, height: 32, border: '2.5px solid #bfa81f', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            </div>
        }>
            <CheckoutContent />
        </Suspense>
    );
}
