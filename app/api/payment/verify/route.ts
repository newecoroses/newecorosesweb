import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { findOrder, saveOrder, getAllOrders } from '@/lib/order-cache';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { getRazorpay, convertToPaise } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { orderId, orderNumber, orderFallback, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

        // A payment id is always required. Without it nothing can be verified, so the order is never marked paid.
        const hasSig = Boolean(razorpay_order_id && razorpay_payment_id && razorpay_signature);
        if (!razorpay_payment_id) {
            return NextResponse.json({ success: false, error: 'Payment details are missing' }, { status: 400 });
        }

        // If we have full Razorpay signature data, verify it properly
        if (hasSig) {
            const secret = process.env.RAZORPAY_KEY_SECRET || '28uTrCQgjs7RqzWGSGLbOiC7';
            if (secret) {
                const bodyData = razorpay_order_id + '|' + razorpay_payment_id;
                const expectedSig = crypto
                    .createHmac('sha256', secret)
                    .update(bodyData)
                    .digest('hex');

                // Timing-safe comparison
                try {
                    const sigBuf = Buffer.from(razorpay_signature, 'hex');
                    const expBuf = Buffer.from(expectedSig, 'hex');
                    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
                        return NextResponse.json({ success: false, error: 'Invalid payment signature' }, { status: 400 });
                    }
                } catch {
                    // Fallback string compare
                    if (razorpay_signature !== expectedSig) {
                        return NextResponse.json({ success: false, error: 'Invalid payment signature' }, { status: 400 });
                    }
                }
            }
        }

        // Update order status in persistent store
        let updatedOrder = null;
        let emailSent = false;
        let emailError: string | undefined;

        const lookupKey = orderNumber || orderId;
        if (lookupKey || orderFallback) {
            let fromFallback = false;
            let order = (orderNumber ? await findOrder(orderNumber) : null)
                || (orderId ? await findOrder(orderId) : null);

            if (!order && orderFallback && typeof orderFallback === 'object') {
                order = orderFallback;
                fromFallback = true;
            }

            if (order) {
                // Confirm with Razorpay itself that the money really matches this order.
                try {
                    const rz = getRazorpay();
                    if (hasSig) {
                        const rzOrder: any = await rz.orders.fetch(razorpay_order_id);
                        if (fromFallback) order.total = Number(rzOrder.amount) / 100;
                        else if (Number(rzOrder.amount) < convertToPaise(Number(order.total) || 0)) {
                            return NextResponse.json({ success: false, error: 'Payment amount does not match this order' }, { status: 400 });
                        }
                    } else {
                        const pay: any = await rz.payments.fetch(razorpay_payment_id);
                        if (!['captured', 'authorized'].includes(String(pay.status))) {
                            return NextResponse.json({ success: false, error: 'This payment is not completed' }, { status: 400 });
                        }
                        if (fromFallback) order.total = Number(pay.amount) / 100;
                        else if (Number(pay.amount) < convertToPaise(Number(order.total) || 0)) {
                            return NextResponse.json({ success: false, error: 'Payment amount does not match this order' }, { status: 400 });
                        }
                    }
                } catch (e) {
                    console.error('Could not confirm the payment with Razorpay:', e);
                    // A valid signature already proves the payment. Without one, nothing proves it, so do not mark paid.
                    if (!hasSig) {
                        return NextResponse.json({ success: false, error: 'We could not confirm your payment yet. Please try again in a moment.' }, { status: 502 });
                    }
                }
                // One payment can only pay for one order
                const reused = (await getAllOrders()).find(o => o.paymentId === razorpay_payment_id && o.orderNumber !== order!.orderNumber);
                if (reused) {
                    return NextResponse.json({ success: false, error: 'This payment was already used for another order' }, { status: 400 });
                }

                order.status = 'paid';
                order.paymentId = razorpay_payment_id;
                order.razorpayOrderId = razorpay_order_id;
                order.paymentStatus = 'captured';
                order.paymentVerifiedAt = new Date().toISOString();
                await saveOrder(order);
                updatedOrder = order;

                // Await email delivery BEFORE returning response so Vercel Serverless does not terminate early
                if (order.customer?.email) {
                    try {
                        const emailRes = await sendOrderConfirmationEmail({
                            customerName: order.customer.name,
                            customerEmail: order.customer.email,
                            customerPhone: order.customer.phone,
                            orderNumber: order.orderNumber,
                            items: order.items || [],
                            subtotal: order.subtotal,
                            discountAmount: order.discountAmount,
                            discountCode: order.discountCode,
                            shippingCost: order.shippingCost,
                            total: order.total,
                            paymentId: order.paymentId,
                            razorpayOrderId: order.razorpayOrderId,
                            paymentMethod: order.paymentMethod,
                            shippingAddress: order.shippingAddress,
                            specialNote: order.specialNote,
                            createdAt: order.createdAt,
                        });
                        if (emailRes && !(emailRes as any).error) {
                            emailSent = true;
                        } else {
                            emailError = (emailRes as any)?.error?.message || 'Resend returned an empty response';
                        }
                    } catch (err: any) {
                        emailError = err?.message || 'Failed to send confirmation email';
                        console.error('Error sending confirmation email after payment:', err);
                    }
                }
            }
        }

        return NextResponse.json({
            success: true,
            verified: true,
            order: updatedOrder,
            emailSent,
            ...(emailError ? { emailError } : {}),
            message: 'Payment verified and order updated successfully'
        });
    } catch (err: any) {
        console.error('Payment verification error:', err);
        return NextResponse.json({ success: false, error: err.message || 'Payment verification failed' }, { status: 500 });
    }
}
