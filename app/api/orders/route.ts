import { NextRequest, NextResponse } from 'next/server';
import { SavedOrder, getAllOrders, saveOrder, findOrder, updateOrderStatus, assignOrderToStore, acknowledgeOrderAtStore, deleteOrder } from '@/lib/order-cache';
import { calculateAutoDiscount } from '@/lib/coupons';
import { checkCoupon } from '@/lib/coupon-server';
import { logStaffActivity } from '@/lib/staff-activity';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { guardAdmin, isAdminRequest, isStaffRequest } from '@/lib/admin-session';
import { upsertCustomer } from '@/lib/customer-registry';
import { consumeRewards, getRewardStatus, rewardDiscount, verifyCustomer, type RewardKind } from '@/lib/rewards';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { items, customer, shippingAddress, specialNote, paymentMethod, applyDiscount, couponCode } = body;
        // Only signed-in staff/admin may choose an order status or record a staff name.
        // Public checkout can never create an order that is already "paid" or "confirmed".
        const privileged = isAdminRequest(request) || isStaffRequest(request);
        const status = privileged ? body.status : undefined;
        const staffName = privileged ? body.staffName : undefined;

        if (!items || items.length === 0) {
            return NextResponse.json({ success: false, error: 'No items in order' }, { status: 400 });
        }
        if (!customer?.name || !customer?.phone) {
            return NextResponse.json({ success: false, error: 'Customer name and phone number are required' }, { status: 400 });
        }

        const resolvedEmail = customer.email?.trim() || '';
        const resolvedAddress = {
            line1: shippingAddress?.line1 || 'In-Store Pickup / Walk-in Counter',
            line2: shippingAddress?.line2 || '',
            city: shippingAddress?.city || 'Kolkata',
            state: shippingAddress?.state || 'West Bengal',
            postalCode: shippingAddress?.postalCode || '700001',
            country: shippingAddress?.country || 'India',
        };

        // Calculate subtotal
        const subtotal = items.reduce((sum: number, item: any) => {
            const price = Number(item.price) || 0;
            const qty = Number(item.quantity) || 1;
            return sum + (price * qty);
        }, 0);

        // 10% discount up to ₹120 ONLY when explicitly applied by customer (never auto-applied)
        // A typed coupon code is checked again here (the server is the final authority).
        // It replaces the 10% offer: the two never stack.
        let couponAmount = 0;
        let couponLabel = '';
        if (typeof couponCode === 'string' && couponCode.trim()) {
            const c = await checkCoupon(couponCode, subtotal);
            if (!c.valid) {
                return NextResponse.json({ success: false, error: c.message }, { status: 400 });
            }
            couponAmount = c.discountAmount;
            couponLabel = `COUPON ${c.code}`;
        }
        const discountAmount = couponAmount > 0 ? 0 : (applyDiscount === true ? calculateAutoDiscount(subtotal) : 0);

        // Birthday / anniversary rewards: 5% each, once, orders above ₹999, verified Google customers only
        let rewardAmount = 0;
        let rewardKinds: RewardKind[] = [];
        let rewardUser: Awaited<ReturnType<typeof verifyCustomer>> = null;
        if (body.applyRewards === true) {
            try {
                rewardUser = await verifyCustomer(request);
                if (rewardUser) {
                    rewardKinds = (await getRewardStatus(rewardUser)).filter(r => r.available).map(r => r.kind);
                    rewardAmount = rewardDiscount(subtotal, rewardKinds.length);
                    if (rewardAmount <= 0) rewardKinds = [];
                }
            } catch (e) {
                console.error('Reward check failed:', e);
            }
        }

        const shippingCost = 0; // Free delivery in Kolkata & West Bengal
        const totalDiscount = discountAmount + couponAmount + rewardAmount;
        const total = Math.max(0, subtotal - totalDiscount + shippingCost);

        const orderNumber = `NER-${Math.floor(100000 + Math.random() * 900000)}`;
        const orderId = 'ord_' + Date.now();

        const initialStatus: SavedOrder['status'] = status
            ? (status as SavedOrder['status'])
            : (paymentMethod === 'online' ? 'payment_pending' : 'confirmed');

        const newOrder: SavedOrder = {
            id: orderId,
            orderNumber,
            items: items.map((i: any) => ({
                id: i.id || i.productId || 'item',
                name: i.name,
                slug: i.slug || '',
                price: Number(i.price) || 0,
                quantity: Number(i.quantity) || 1,
                image_url: i.image_url || i.image || '',
            })),
            customer: {
                name: customer.name.trim(),
                email: resolvedEmail,
                phone: customer.phone.trim(),
            },
            shippingAddress: resolvedAddress,
            specialNote: specialNote || '',
            paymentMethod: paymentMethod || 'In-Store Cash',
            subtotal,
            discountAmount: totalDiscount,
            discountCode: totalDiscount > 0
                ? [couponAmount > 0 ? couponLabel : '', discountAmount > 0 ? '10% OFF (UP TO ₹120)' : '', rewardKinds.length ? `${rewardKinds.length * 5}% ${rewardKinds.join(' + ').toUpperCase()} REWARD` : ''].filter(Boolean).join(' + ')
                : undefined,
            shippingCost,
            total,
            status: initialStatus,
            paymentStatus: paymentMethod === 'online' ? 'pending' : 'captured',
            createdAt: new Date().toISOString(),
        };

        // Persist order both in memory and to Supabase DB
        await saveOrder(newOrder);

        // Save / refresh this customer in the customer database (never blocks the order)
        void upsertCustomer({
            email: newOrder.customer.email,
            phone: newOrder.customer.phone,
            name: newOrder.customer.name,
            source: staffName ? 'in-store' : 'online',
            data: { address: { line1: resolvedAddress.line1, line2: resolvedAddress.line2, city: resolvedAddress.city, state: resolvedAddress.state, pincode: resolvedAddress.postalCode } },
        });

        if (rewardUser && rewardKinds.length) {
            await consumeRewards(rewardUser, orderNumber, rewardKinds).catch(e => console.error('Reward consume failed:', e));
        }

        // Log staff activity if staff member created the order
        if (staffName) {
            await logStaffActivity({
                staffId: 'staff_' + Date.now(),
                staffName: staffName,
                action: 'Created Manual Order',
                productId: orderNumber,
                productName: `${items.length} item(s) for ${customer.name}`,
                details: `Order #${orderNumber} created manually (Total ₹${total}, Method: ${paymentMethod || 'Cash'})`,
            });
        }

        // Await order confirmation email BEFORE returning so Vercel Serverless does not terminate early
        if (newOrder.customer.email && (newOrder.status === 'confirmed' || newOrder.status === 'paid')) {
            await sendOrderConfirmationEmail({
                customerName: newOrder.customer.name,
                customerEmail: newOrder.customer.email,
                customerPhone: newOrder.customer.phone,
                orderNumber: newOrder.orderNumber,
                items: newOrder.items,
                subtotal: newOrder.subtotal,
                discountAmount: newOrder.discountAmount,
                discountCode: newOrder.discountCode,
                shippingCost: newOrder.shippingCost,
                total: newOrder.total,
                paymentMethod: newOrder.paymentMethod,
                shippingAddress: newOrder.shippingAddress,
                specialNote: newOrder.specialNote,
                createdAt: newOrder.createdAt,
            }).catch(e => console.error('Error sending order confirmation email:', e));
        }

        return NextResponse.json({
            success: true,
            order: newOrder,
        });
    } catch (err: any) {
        console.error('Order creation error:', err);
        return NextResponse.json({ success: false, error: err.message || 'Failed to create order' }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const orderNumber = searchParams.get('orderNumber');

        // If no orderNumber specified, return all orders — admin / staff only (contains customer details)
        if (!orderNumber) {
            const denied = guardAdmin(request, { allowStaff: true });
            if (denied) return denied;
            const orders = await getAllOrders();
            return NextResponse.json({
                success: true,
                orders,
                total: orders.length,
            });
        }

        const order = await findOrder(orderNumber);
        if (!order) {
            return NextResponse.json({
                success: false,
                error: 'Order not found',
            }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            order,
        });
    } catch (err: any) {
        console.error('Fetch order error:', err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { orderIdentifier, status, assignedStore, storeAcknowledged, orderId } = body;

        // Only the checkout page (a customer closing / failing the payment window) may call this
        // without signing in, and only to mark its own unpaid order as failed.
        const privileged = isAdminRequest(request) || isStaffRequest(request);
        if (!privileged) {
            const id = orderIdentifier || orderId;
            const isCustomerFail =
                status === 'payment_failed' && typeof assignedStore === 'undefined' && storeAcknowledged !== true && !!id;
            if (!isCustomerFail) {
                return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
            }
            const existing = await findOrder(String(id));
            if (!existing || existing.status !== 'payment_pending') {
                return NextResponse.json({ success: true, ignored: true });
            }
        }

        // Handle store assignment
        if (typeof assignedStore !== 'undefined') {
            const id = orderIdentifier || orderId;
            if (!id) return NextResponse.json({ success: false, error: 'orderIdentifier required' }, { status: 400 });
            const order = await assignOrderToStore(id, assignedStore);
            if (!order) return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
            return NextResponse.json({ success: true, order });
        }

        // Handle store acknowledgement
        if (storeAcknowledged === true) {
            const id = orderIdentifier || orderId;
            if (!id) return NextResponse.json({ success: false, error: 'orderIdentifier required' }, { status: 400 });
            const order = await acknowledgeOrderAtStore(id);
            if (!order) return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
            return NextResponse.json({ success: true, order });
        }

        // Handle orderId (from orders page) or orderIdentifier
        const resolvedId = orderIdentifier || orderId;
        if (!resolvedId || !status) {
            return NextResponse.json({ success: false, error: 'orderIdentifier and status are required' }, { status: 400 });
        }

        const validStatuses = ['confirmed', 'processing', 'delivered', 'cancelled', 'paid', 'payment_pending', 'payment_failed'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
        }

        const order = await updateOrderStatus(resolvedId, status);
        if (!order) {
            return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
        }

        if (status === 'payment_failed') {
            order.paymentStatus = 'failed';
            await saveOrder(order);
        }

        // Await email update when status changes so Vercel Serverless completes delivery
        if (order.customer?.email && status !== 'confirmed' && status !== 'payment_pending' && status !== 'payment_failed') {
            const { sendStatusUpdateEmail } = await import('@/lib/email');
            await sendStatusUpdateEmail({
                customerName: order.customer.name,
                customerEmail: order.customer.email,
                orderNumber: order.orderNumber,
                newStatus: status,
                total: order.total,
                items: order.items,
                shippingAddress: order.shippingAddress,
            }).catch(e => console.error('Error sending status update email:', e));
        }

        return NextResponse.json({
            success: true,
            order,
        });
    } catch (err: any) {
        console.error('Update order error:', err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const denied = guardAdmin(request, { allowStaff: true });
    if (denied) return denied;
    try {
        const { searchParams } = new URL(request.url);
        const orderNumber = searchParams.get('orderNumber') || searchParams.get('orderId');
        if (!orderNumber) {
            return NextResponse.json({ success: false, error: 'orderNumber or orderId is required' }, { status: 400 });
        }

        await deleteOrder(orderNumber);
        return NextResponse.json({
            success: true,
            message: `Order ${orderNumber} permanently removed from database`
        });
    } catch (err: any) {
        console.error('Delete order error:', err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
