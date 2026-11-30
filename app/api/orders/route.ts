import { NextRequest, NextResponse } from 'next/server';
import { SavedOrder, getAllOrders, saveOrder, findOrder, updateOrderStatus, assignOrderToStore, acknowledgeOrderAtStore, deleteOrder } from '@/lib/order-cache';
import { AVAILABLE_COUPONS, calculateDiscount } from '@/lib/coupons';
import { logStaffActivity } from '@/lib/staff-activity';
import { sendOrderConfirmationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { items, customer, shippingAddress, specialNote, paymentMethod, discountCode, status, staffName } = body;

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

        // Calculate discount
        let discountAmount = 0;
        if (discountCode) {
            const code = discountCode.toUpperCase().trim();
            const coupon = AVAILABLE_COUPONS.find(c => c.code === code);
            if (coupon) {
                const result = calculateDiscount(coupon, subtotal);
                if (result.valid) {
                    discountAmount = result.discountAmount;
                }
            }
        }

        const shippingCost = 0; // Free delivery in Kolkata & West Bengal
        const total = Math.max(0, subtotal - discountAmount + shippingCost);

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
            discountAmount,
            discountCode: discountCode ? discountCode.toUpperCase() : undefined,
            shippingCost,
            total,
            status: initialStatus,
            paymentStatus: paymentMethod === 'online' ? 'pending' : 'captured',
            createdAt: new Date().toISOString(),
        };

        // Persist order both in memory and to Supabase DB
        await saveOrder(newOrder);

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

        // Send order confirmation email via Resend ONLY if payment is confirmed/paid (never for pending online payments)
        if (newOrder.customer.email && (newOrder.status === 'confirmed' || newOrder.status === 'paid')) {
            sendOrderConfirmationEmail({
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

        // If no orderNumber specified, return all orders for the admin panel
        if (!orderNumber) {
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

        // Send email update when status changes (skip for payment failures or pending payments)
        if (order.customer?.email && status !== 'confirmed' && status !== 'payment_pending' && status !== 'payment_failed') {
            const { sendStatusUpdateEmail } = await import('@/lib/email');
            sendStatusUpdateEmail({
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
