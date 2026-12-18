import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { guardAdmin } from '@/lib/admin-session';

export const dynamic = 'force-dynamic';

/**
 * Admin-only. Checks what the PUBLIC Supabase key (the one visible in the website code) can do.
 * Open /api/admin/security-check while signed in to the admin panel.
 */
export async function GET(request: Request) {
    const denied = guardAdmin(request);
    if (denied) return denied;

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !anonKey) return NextResponse.json({ success: false, error: 'Supabase env vars missing' }, { status: 500 });

    const anon = createClient(url, anonKey, { auth: { persistSession: false } });
    const admin = serviceKey ? createClient(url, serviceKey, { auth: { persistSession: false } }) : null;

    const canRead = async (filter: (q: any) => any) => {
        const { data, error } = await filter(anon.from('site_settings').select('key').limit(1));
        return !error && Array.isArray(data) && data.length > 0;
    };

    const publicCanReadOrders = (await canRead(q => q.like('key', 'order:%')))
        || !!(await anon.from('ner_orders').select('order_number').limit(1)).data?.length;
    const publicCanReadStaffAccounts = await canRead(q => q.eq('key', 'staff_accounts'));
    const publicCanReadStaffLogs = await canRead(q => q.eq('key', 'staff_activity_logs'));

    // Write probe with the public key (cleaned up afterwards with the server key)
    const probeKey = '__security_probe__';
    const { error: writeErr } = await anon.from('site_settings').insert({ key: probeKey, value: 'x', label: 'probe', type: 'probe' });
    const publicCanWrite = !writeErr;
    if (publicCanWrite) await (admin || anon).from('site_settings').delete().eq('key', probeKey);

    let privateOrdersTable: 'ok' | 'missing' | 'unknown' = 'unknown';
    if (admin) {
        const { error } = await admin.from('ner_orders').select('order_number').limit(1);
        privateOrdersTable = error ? 'missing' : 'ok';
    }

    const problems: string[] = [];
    if (!serviceKey) problems.push('SUPABASE_SERVICE_ROLE_KEY is not set on the server.');
    if (publicCanReadOrders) problems.push('Anyone can read orders with the public key. Run STEP 1 and STEP 2 of scripts/move-orders-to-private-table.sql.');
    if (publicCanReadStaffAccounts) problems.push('Anyone can read staff accounts (password hashes). Run STEP 2 of the SQL script.');
    if (publicCanReadStaffLogs) problems.push('Anyone can read the staff activity log. Run STEP 2 of the SQL script.');
    if (publicCanWrite) problems.push('Anyone can write to site_settings with the public key. Run STEP 2 of the SQL script.');
    if (privateOrdersTable === 'missing') problems.push('The private orders table (ner_orders) does not exist yet. Run STEP 1 of the SQL script.');

    return NextResponse.json({
        success: true,
        safe: problems.length === 0,
        problems,
        details: { serviceKeySet: !!serviceKey, publicCanReadOrders, publicCanReadStaffAccounts, publicCanReadStaffLogs, publicCanWrite, privateOrdersTable },
    });
}
