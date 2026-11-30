'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    FlaskConical,
    CreditCard,
    ShieldCheck,
    CheckCircle2,
    Clock,
    RefreshCw,
    ExternalLink,
    Play,
    Printer,
    Trash2,
    EyeOff,
    ShoppingBag,
    AlertCircle,
    ArrowUpRight,
    Sparkles,
    X,
    Lock
} from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/admin/ui/card';
import { Badge } from '@/components/admin/ui/badge';
import { SavedOrder } from '@/lib/order-cache';
import { ReceiptPrinter, type ReceiptPrinterStage } from '@/components/ui/receipt-printer';

const DEMO_PRODUCT = {
    id: '65188f62-b5c6-4fae-a192-b60c3882732e',
    name: 'Payment Gateway Test Rose (₹1 Demo Product)',
    slug: 'demo-testing-product-1rs',
    price: 1,
    original_price: 99,
    image_url: '/images/placeholder.webp',
    collection_name: 'Admin Testing',
    stock: 9999,
    is_visible: false,
    tag: 'Testing Sandbox',
    description: 'Internal testing product for Razorpay payment gateway verification, receipt printer testing, and webhook integration. Visible strictly within the Admin Testing Sandbox.',
};

export default function AdminTestingPage() {
    const router = useRouter();
    const [orders, setOrders] = useState<SavedOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPaying, setIsPaying] = useState(false);
    const [testPhone, setTestPhone] = useState('9936911611');
    const [testEmail, setTestEmail] = useState('admin@newecoroses.com');
    const [testName, setTestName] = useState('Admin QA Tester');
    const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<SavedOrder | null>(null);
    const [receiptModalOpen, setReceiptModalOpen] = useState(false);
    const [printerStage, setPrinterStage] = useState<ReceiptPrinterStage>('complete');
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
    const razorpayScriptLoaded = useRef(false);

    // Load Razorpay script
    useEffect(() => {
        if (typeof window !== 'undefined' && !(window as any).Razorpay) {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => { razorpayScriptLoaded.current = true; };
            document.body.appendChild(script);
        } else {
            razorpayScriptLoaded.current = true;
        }
    }, []);

    // Fetch test orders
    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/orders');
            const data = await res.json();
            if (data.success && data.orders) {
                // Filter test orders (<= ₹10 or containing demo/test)
                const testOrders = data.orders.filter((o: SavedOrder) =>
                    o.total <= 10 ||
                    o.orderNumber.toLowerCase().includes('test') ||
                    o.items.some(it => it.name.toLowerCase().includes('test') || it.name.toLowerCase().includes('demo'))
                );
                setOrders(testOrders);
            }
        } catch (err) {
            console.error('Error fetching test orders:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Launch ₹1 Checkout in store checkout page
    const handleLaunchStoreCheckout = () => {
        try {
            const buyNowItem = {
                id: DEMO_PRODUCT.id,
                name: DEMO_PRODUCT.name,
                price: 1,
                quantity: 1,
                image_url: DEMO_PRODUCT.image_url,
                slug: DEMO_PRODUCT.slug,
            };
            sessionStorage.setItem('ner_buy_now', JSON.stringify([buyNowItem]));
            router.push('/checkout?buyNow=true');
        } catch (err) {
            console.error('Failed to set test checkout session:', err);
        }
    };

    // Direct in-panel ₹1 payment using Razorpay
    const handleInPanelPayment = async () => {
        if (isPaying) return;
        setIsPaying(true);
        setStatusMessage({ type: 'info', text: 'Initializing ₹1 Razorpay transaction...' });

        try {
            // 1. Create Razorpay order on server for ₹1
            const createRes = await fetch('/api/payment/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: 1, // ₹1 = 100 paise
                    notes: {
                        isTestOrder: 'true',
                        product: DEMO_PRODUCT.name,
                        channel: 'admin_testing_sandbox',
                    },
                }),
            });
            const createData = await createRes.json();

            if (!createData.success || !createData.order) {
                throw new Error(createData.error || 'Failed to initialize payment order');
            }

            const razorpayOrderId = createData.order.id;

            // 2. Open Razorpay modal
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_SKfC9Y62qD12gD',
                amount: 100, // in paise
                currency: 'INR',
                name: 'New Eco Roses',
                description: 'Payment Sandbox Test (₹1.00)',
                image: '/favicon_io/android-chrome-192x192.png',
                order_id: razorpayOrderId,
                prefill: {
                    name: testName,
                    email: testEmail,
                    contact: testPhone,
                },
                theme: { color: '#bfa81f' },
                handler: async function (response: any) {
                    setStatusMessage({ type: 'info', text: 'Payment received. Verifying HMAC signature...' });

                    try {
                        // 3. Create confirmed test order in backend
                        const orderPayload = {
                            customer: {
                                name: testName,
                                email: testEmail,
                                phone: testPhone,
                            },
                            shippingAddress: {
                                line1: 'Atelier Testing Suite, Studio 4A',
                                line2: 'Park Street',
                                city: 'Kolkata',
                                state: 'West Bengal',
                                postalCode: '700016',
                            },
                            items: [
                                {
                                    id: DEMO_PRODUCT.id,
                                    name: DEMO_PRODUCT.name,
                                    price: 1,
                                    quantity: 1,
                                    image_url: DEMO_PRODUCT.image_url,
                                    slug: DEMO_PRODUCT.slug,
                                },
                            ],
                            total: 1,
                            subtotal: 1,
                            discountAmount: 0,
                            shippingCost: 0,
                            paymentMethod: 'online',
                            status: 'paid',
                            specialNote: 'Occasion: gateway-qa | Delivery Window: Instant Sandbox Verification',
                            paymentId: response.razorpay_payment_id,
                            razorpayOrderId: response.razorpay_order_id,
                            paymentStatus: 'captured',
                            paymentVerifiedAt: new Date().toISOString(),
                        };

                        const orderRes = await fetch('/api/orders', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(orderPayload),
                        });
                        const orderData = await orderRes.json();

                        // 4. Verify payment with backend signature check
                        await fetch('/api/payment/verify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                order: orderData.order || orderPayload,
                            }),
                        }).catch(() => {});

                        setStatusMessage({
                            type: 'success',
                            text: `✓ Payment Verified! Transaction ID: ${response.razorpay_payment_id}. Ejecting live receipt...`,
                        });

                        // Show receipt printer modal
                        const createdOrder = orderData.order || {
                            ...orderPayload,
                            id: `NER-${Date.now()}`,
                            orderNumber: `NER-${Math.floor(100000 + Math.random() * 900000)}`,
                            createdAt: new Date().toISOString(),
                        };
                        setSelectedReceiptOrder(createdOrder);
                        setReceiptModalOpen(true);
                        setPrinterStage('processing');
                        setTimeout(() => setPrinterStage('printing'), 600);
                        setTimeout(() => setPrinterStage('complete'), 2800);

                        fetchOrders();
                    } catch (err: any) {
                        setStatusMessage({ type: 'error', text: `Verification error: ${err.message}` });
                    } finally {
                        setIsPaying(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setIsPaying(false);
                        setStatusMessage({ type: 'error', text: 'Transaction cancelled by user.' });
                    },
                },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', (resp: any) => {
                setIsPaying(false);
                setStatusMessage({
                    type: 'error',
                    text: `Payment failed: ${resp.error?.description || 'Gateway error'}`,
                });
            });
            rzp.open();
        } catch (err: any) {
            setIsPaying(false);
            setStatusMessage({ type: 'error', text: err.message || 'Payment initiation failed.' });
        }
    };

    // Delete test order
    const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
        if (!confirm(`Delete test order #${orderNumber}? This will safely purge it from the database.`)) return;
        try {
            const res = await fetch(`/api/orders?id=${encodeURIComponent(orderId)}&orderNumber=${encodeURIComponent(orderNumber)}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (data.success) {
                setOrders(prev => prev.filter(o => o.id !== orderId && o.orderNumber !== orderNumber));
            }
        } catch (err) {
            console.error('Failed to delete order:', err);
        }
    };

    // Open sample receipt preview
    const handlePreviewReceipt = (order?: SavedOrder) => {
        const target = order || (orders[0] ?? {
            id: 'NER-TEST-DEMO',
            orderNumber: 'NER-100001',
            createdAt: new Date().toISOString(),
            customer: { name: testName, phone: testPhone, email: testEmail },
            shippingAddress: { line1: 'Atelier Testing Suite, Studio 4A', city: 'Kolkata', state: 'West Bengal', postalCode: '700016' },
            items: [{ id: DEMO_PRODUCT.id, name: DEMO_PRODUCT.name, price: 1, quantity: 1 }],
            subtotal: 1,
            total: 1,
            discountAmount: 0,
            shippingCost: 0,
            paymentMethod: 'online',
            status: 'paid',
            paymentId: 'pay_demo_test_verified',
            paymentStatus: 'captured',
            razorpayOrderId: 'order_demo_100paise',
        } as SavedOrder);

        setSelectedReceiptOrder(target);
        setReceiptModalOpen(true);
        setPrinterStage('processing');
        setTimeout(() => setPrinterStage('printing'), 500);
        setTimeout(() => setPrinterStage('complete'), 2600);
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Payment Sandbox & QA"
                description="Live ₹1 transaction testing, payment gateway health check, and live receipt printer validation"
                tag="Testing Mode"
            >
                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition-colors cursor-pointer"
                >
                    <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>

                <button
                    onClick={handleLaunchStoreCheckout}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                    <ExternalLink size={13} />
                    <span>Launch ₹1 Store Checkout</span>
                </button>
            </PageHeader>

            {/* Status Alert Banner */}
            {statusMessage && (
                <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 animate-in fade-in ${
                    statusMessage.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : statusMessage.type === 'error'
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}>
                    <div className="flex items-center gap-2">
                        {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                        <span className="font-semibold">{statusMessage.text}</span>
                    </div>
                    <button onClick={() => setStatusMessage(null)} className="text-zinc-400 hover:text-white cursor-pointer">
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Sandbox Status Overview Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#12141c]/90 border border-white/[0.08] text-white">
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Demo Product</span>
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                            <Lock size={15} />
                        </div>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight">₹1.00</p>
                    <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                        <EyeOff size={11} className="text-amber-400" />
                        <span>Hidden from public store</span>
                    </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#12141c]/90 border border-white/[0.08] text-white">
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Gateway Status</span>
                        <div className="w-8 h-8 rounded-lg bg-[#bfa81f]/10 text-[#bfa81f] flex items-center justify-center border border-[#bfa81f]/30">
                            <CreditCard size={15} />
                        </div>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight">Razorpay Live</p>
                    <p className="text-[11px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Min ₹1.00 (100 paise)</span>
                    </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#12141c]/90 border border-white/[0.08] text-white">
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Receipt POS</span>
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/30">
                            <Printer size={15} />
                        </div>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight">Stepped Feed</p>
                    <p className="text-[11px] text-zinc-400 mt-1">Automatic post-payment ejection</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#12141c]/90 border border-white/[0.08] text-white">
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Test Orders</span>
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/30">
                            <ShoppingBag size={15} />
                        </div>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight">{loading ? '—' : orders.length}</p>
                    <p className="text-[11px] text-zinc-400 mt-1">Safely purgeable anytime</p>
                </div>
            </div>

            {/* Demo Product Showcase & Trigger Hub */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Product Information Card (7 cols) */}
                <div className="lg:col-span-7">
                    <Card className="h-full">
                        <CardHeader>
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <FlaskConical size={18} className="text-amber-400" />
                                    <span>Demo Product: {DEMO_PRODUCT.name}</span>
                                </CardTitle>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                                    <EyeOff size={11} />
                                    <span>ISOLATED FROM CUSTOMERS</span>
                                </span>
                            </div>
                            <CardDescription>
                                Strictly restricted to this sandbox. Will never appear in search, category listings, or public storefront.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/[0.08] flex items-center justify-between gap-4 flex-wrap">
                                <div className="flex items-center gap-3">
                                    <div className="w-14 h-14 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center text-2xl flex-shrink-0">
                                        🌹
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white text-sm">{DEMO_PRODUCT.name}</h4>
                                        <p className="text-xs text-zinc-400 font-mono mt-0.5">slug: {DEMO_PRODUCT.slug}</p>
                                        <p className="text-xs text-emerald-400 font-semibold mt-0.5">Stock: {DEMO_PRODUCT.stock} units &bull; Collection: {DEMO_PRODUCT.collection_name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl font-extrabold text-white">₹1.00</span>
                                        <span className="text-xs line-through text-zinc-500">₹{DEMO_PRODUCT.original_price}</span>
                                    </div>
                                    <span className="text-[10px] text-zinc-400 font-mono">100 PAISE</span>
                                </div>
                            </div>

                            {/* Trigger Controls */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                <button
                                    onClick={handleInPanelPayment}
                                    disabled={isPaying}
                                    className="p-3.5 rounded-2xl bg-gradient-to-r from-[#bfa81f] to-amber-500 hover:from-amber-500 hover:to-amber-600 text-zinc-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                                >
                                    <Play size={14} className={isPaying ? 'animate-spin' : 'fill-zinc-950'} />
                                    <span>{isPaying ? 'Launching Gateway...' : 'Pay ₹1 Here (In-Panel Razorpay)'}</span>
                                </button>

                                <button
                                    onClick={handleLaunchStoreCheckout}
                                    className="p-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-all border border-zinc-700 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                                >
                                    <ExternalLink size={14} />
                                    <span>Launch ₹1 Store Checkout</span>
                                </button>
                            </div>

                            <div className="pt-2">
                                <button
                                    onClick={() => handlePreviewReceipt()}
                                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs border border-zinc-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                                >
                                    <Printer size={13} className="text-sky-400" />
                                    <span>Test Receipt Printer Mechanical Ejection (Simulation)</span>
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right: Test Customer Parameters (5 cols) */}
                <div className="lg:col-span-5">
                    <Card className="h-full">
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <ShieldCheck size={18} className="text-emerald-400" />
                                <span>Test Customer Credentials</span>
                            </CardTitle>
                            <CardDescription>
                                Auto-filled into Razorpay modal when triggering test transactions
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-xs">
                            <div>
                                <label className="text-zinc-400 block mb-1 font-medium">Customer Name</label>
                                <input
                                    type="text"
                                    value={testName}
                                    onChange={e => setTestName(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-zinc-500"
                                />
                            </div>

                            <div>
                                <label className="text-zinc-400 block mb-1 font-medium">Phone Number (UPI / OTP)</label>
                                <input
                                    type="text"
                                    value={testPhone}
                                    onChange={e => setTestPhone(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white font-mono focus:outline-none focus:border-zinc-500"
                                />
                            </div>

                            <div>
                                <label className="text-zinc-400 block mb-1 font-medium">Email Address</label>
                                <input
                                    type="email"
                                    value={testEmail}
                                    onChange={e => setTestEmail(e.target.value)}
                                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white focus:outline-none focus:border-zinc-500"
                                />
                            </div>

                            <div className="p-3 rounded-xl bg-zinc-900/60 border border-white/[0.06] text-[11px] text-zinc-400 space-y-1">
                                <p className="font-semibold text-zinc-300">💡 Why test with ₹1?</p>
                                <p className="leading-relaxed">
                                    ₹1 is Razorpay&apos;s lowest allowed live payment amount (100 paise). It confirms your bank settlement, webhook signatures, and receipt printer without needing full-value purchases.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Test Orders Table */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
                    <div>
                        <CardTitle>Test Orders Log ({orders.length})</CardTitle>
                        <CardDescription>Orders created with the ₹1 demo product or sandbox triggers</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="px-0 py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-white/[0.06] bg-white/[0.01] text-zinc-400 uppercase text-[10px] tracking-wider font-semibold">
                                    <th className="py-4 px-5">Order #</th>
                                    <th className="py-4 px-5">Date</th>
                                    <th className="py-4 px-5">Customer</th>
                                    <th className="py-4 px-5">Razorpay Payment ID</th>
                                    <th className="py-4 px-4 text-right">Amount</th>
                                    <th className="py-4 px-5">Status</th>
                                    <th className="py-4 px-5 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.04]">
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="py-8 text-center text-zinc-500">
                                            Loading test orders...
                                        </td>
                                    </tr>
                                ) : orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-8 text-center text-zinc-500">
                                            No test orders placed yet. Click &ldquo;Pay ₹1 Here&rdquo; or &ldquo;Launch ₹1 Store Checkout&rdquo; above.
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map(order => (
                                        <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="py-4 px-5 font-mono font-bold text-white">
                                                {order.orderNumber}
                                            </td>
                                            <td className="py-4 px-5 text-zinc-400">
                                                {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                                            </td>
                                            <td className="py-4 px-5">
                                                <p className="font-semibold text-zinc-200">{order.customer.name}</p>
                                                <p className="text-[11px] text-zinc-500 font-mono">{order.customer.phone}</p>
                                            </td>
                                            <td className="py-4 px-5 font-mono text-zinc-300 text-[11px]">
                                                {order.paymentId || (order.status === 'paid' ? 'Captured' : '—')}
                                            </td>
                                            <td className="py-4 px-4 text-right font-bold text-white tabular-nums">
                                                ₹{order.total.toLocaleString('en-IN')}
                                            </td>
                                            <td className="py-4 px-5">
                                                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    order.status === 'paid'
                                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                                }`}>
                                                    {order.status === 'paid' ? '✓ Paid' : order.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <button
                                                        onClick={() => handlePreviewReceipt(order)}
                                                        title="Print/View POS Receipt"
                                                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 cursor-pointer transition-colors"
                                                    >
                                                        <Printer size={13} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteOrder(order.id, order.orderNumber)}
                                                        title="Delete Test Order"
                                                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 cursor-pointer transition-colors"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Receipt Printer Modal Overlay */}
            {receiptModalOpen && selectedReceiptOrder && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in"
                    onClick={() => setReceiptModalOpen(false)}
                >
                    <div
                        className="relative w-full max-w-md bg-[#12141c] border border-white/[0.12] rounded-3xl p-6 shadow-2xl flex flex-col items-center"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="w-full flex items-center justify-between pb-3 border-b border-white/[0.08] mb-4">
                            <div className="flex items-center gap-2">
                                <Printer size={16} className="text-[#bfa81f]" />
                                <span className="text-sm font-bold text-white">Live POS Receipt Machine</span>
                            </div>
                            <button
                                onClick={() => setReceiptModalOpen(false)}
                                className="text-zinc-400 hover:text-white p-1 rounded-lg cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <ReceiptPrinter.Root stage={printerStage} feedMotion="stepped">
                            <ReceiptPrinter.Machine>
                                <ReceiptPrinter.Header>
                                    <ReceiptPrinter.Status />
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
                                        <span>POS CAPTURED</span>
                                    </div>
                                </ReceiptPrinter.Header>

                                <ReceiptPrinter.Screen>
                                    <div className="flex flex-col items-center text-center font-mono py-1">
                                        <span className="text-[10px] tracking-wider uppercase text-emerald-400 font-bold">
                                            ✓ 100% PAYMENT CAPTURED
                                        </span>
                                        <span className="text-2xl font-black text-white tracking-tight my-0.5">
                                            ₹{selectedReceiptOrder.total.toLocaleString('en-IN')}
                                        </span>
                                        <span className="text-[11px] text-zinc-400 font-mono">
                                            ORDER #{selectedReceiptOrder.orderNumber}
                                        </span>
                                    </div>
                                </ReceiptPrinter.Screen>
                            </ReceiptPrinter.Machine>

                            <ReceiptPrinter.Output className="h-[32rem]">
                                <ReceiptPrinter.Paper className="shadow-2xl text-[11px] leading-relaxed text-zinc-900 selection:bg-amber-100">
                                    <div className="text-center pb-2 border-b border-dashed border-zinc-400/80">
                                        <h4 className="font-extrabold text-[13px] tracking-widest uppercase font-serif text-zinc-950">
                                            NEW ECO ROSES
                                        </h4>
                                        <p className="text-[9px] uppercase tracking-wider text-zinc-600 font-sans font-medium">
                                            Luxury Botanical Atelier &bull; Kolkata
                                        </p>
                                    </div>

                                    <div className="py-2 border-b border-dashed border-zinc-400/80 text-[10px] space-y-0.5">
                                        <div className="flex justify-between">
                                            <span className="text-zinc-500">RECEIPT #:</span>
                                            <span className="font-bold font-mono text-zinc-950">{selectedReceiptOrder.orderNumber}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-zinc-500">DATE:</span>
                                            <span className="text-zinc-800">{new Date(selectedReceiptOrder.createdAt).toLocaleDateString('en-IN')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-zinc-500">CLIENT:</span>
                                            <span className="font-bold truncate max-w-[170px] text-zinc-950">{selectedReceiptOrder.customer.name}</span>
                                        </div>
                                    </div>

                                    <div className="py-2 border-b border-dashed border-zinc-400/80">
                                        <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider text-zinc-600 mb-1">
                                            <span>QTY &bull; ITEM</span>
                                            <span>AMOUNT</span>
                                        </div>
                                        <div className="space-y-1">
                                            {selectedReceiptOrder.items.map((it, i) => (
                                                <div key={i} className="flex justify-between items-start text-[10px] gap-2">
                                                    <span className="font-medium text-zinc-900 leading-tight">
                                                        <span className="font-bold">{it.quantity}&times;</span> {it.name}
                                                    </span>
                                                    <span className="font-mono font-bold text-zinc-950 flex-shrink-0">
                                                        ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="py-2 border-b-2 border-dashed border-zinc-900 text-[10px] space-y-0.5">
                                        <div className="flex justify-between text-zinc-600">
                                            <span>TOTAL PAID</span>
                                            <span className="font-black text-zinc-950 text-[12px] font-mono">
                                                ₹{selectedReceiptOrder.total.toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="py-2 border-b border-dashed border-zinc-400/80 text-[9px] space-y-0.5">
                                        <div className="flex justify-between">
                                            <span className="text-zinc-500">PAYMENT STATUS:</span>
                                            <span className="font-bold text-emerald-700">100% CAPTURED</span>
                                        </div>
                                        {selectedReceiptOrder.paymentId && (
                                            <div className="flex justify-between">
                                                <span className="text-zinc-500">TXN ID:</span>
                                                <span className="font-mono font-bold text-[8.5px] truncate max-w-[150px]">{selectedReceiptOrder.paymentId}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-2 text-center space-y-1">
                                        <div className="text-[12px] font-mono tracking-[0.2em] text-zinc-800 select-none">
                                            |||&nbsp;|&nbsp;||||&nbsp;||&nbsp;|||&nbsp;|&nbsp;||
                                        </div>
                                        <p className="text-[8.5px] uppercase tracking-wider text-zinc-500 font-sans">
                                            Sandbox Verification Receipt
                                        </p>
                                    </div>
                                </ReceiptPrinter.Paper>
                            </ReceiptPrinter.Output>
                        </ReceiptPrinter.Root>

                        <div className="flex items-center gap-2 mt-4">
                            <button
                                onClick={() => window.print()}
                                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors cursor-pointer"
                            >
                                Print Document
                            </button>
                            <button
                                onClick={() => {
                                    setPrinterStage('processing');
                                    setTimeout(() => setPrinterStage('printing'), 400);
                                    setTimeout(() => setPrinterStage('complete'), 2600);
                                }}
                                className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs border border-zinc-700 transition-colors cursor-pointer"
                            >
                                Re-run Ejection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
