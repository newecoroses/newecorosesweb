import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAllOrders } from '@/lib/order-cache';

export const dynamic = 'force-dynamic';

/**
 * Returns the signed-in customer's own orders.
 * The browser sends its Supabase access token; we verify it with Supabase and only ever return
 * orders placed with that verified email address. Payment details are never included.
 */
export async function GET(request: Request) {
    const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!token || !url || !anon) return NextResponse.json({ success: false, error: 'Please sign in.' }, { status: 401 });

    const { data, error } = await createClient(url, anon, { auth: { persistSession: false } }).auth.getUser(token);
    const user = data?.user;
    const email = (user?.email || '').trim().toLowerCase();
    if (error || !user || !email || !user.email_confirmed_at) {
        return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });
    }

    try {
        const all = await getAllOrders();
        const mine = all
            .filter(o => (o.customer?.email || '').trim().toLowerCase() === email)
            .filter(o => o.status !== 'payment_pending' && o.status !== 'payment_failed')
            .slice(0, 50)
            .map(o => ({
                orderNumber: o.orderNumber,
                createdAt: o.createdAt,
                status: o.status,
                total: o.total,
                city: o.shippingAddress?.city || '',
                items: (o.items || []).map(i => ({ name: i.name, quantity: i.quantity, slug: i.slug, image_url: i.image_url })),
            }));
        return NextResponse.json({ success: true, orders: mine });
    } catch {
        return NextResponse.json({ success: false, error: 'Could not load your orders.' }, { status: 500 });
    }
}
