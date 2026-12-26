import { NextResponse } from 'next/server';
import { guardAdmin } from '@/lib/admin-session';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { COUPONS_KEY, readCoupons, sanitizeCoupons } from '@/lib/coupon-server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const denied = guardAdmin(request);
    if (denied) return denied;
    try {
        return NextResponse.json({ coupons: await readCoupons() });
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Could not load' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const denied = guardAdmin(request);
    if (denied) return denied;
    try {
        const body = await request.json();
        const coupons = sanitizeCoupons(body?.coupons);
        const { error }: any = await (supabaseAdmin as any)
            .from('site_settings')
            .upsert({ key: COUPONS_KEY, value: JSON.stringify(coupons) }, { onConflict: 'key' });
        if (error) return NextResponse.json({ error: `Save failed: ${error.message}` }, { status: 500 });
        return NextResponse.json({ ok: true, coupons });
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}
