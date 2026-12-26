import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { guardAdmin } from '@/lib/admin-session';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { readSeoContent, SEO_SETTINGS_KEY } from '@/lib/seo-content';
import { sanitizeSeoContent } from '@/lib/seo-types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const denied = guardAdmin(request);
    if (denied) return denied;
    try {
        return NextResponse.json(await readSeoContent());
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Could not load' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const denied = guardAdmin(request);
    if (denied) return denied;
    try {
        const body = await request.json();
        const content = sanitizeSeoContent(body);
        const { error }: any = await (supabaseAdmin as any)
            .from('site_settings')
            .upsert({ key: SEO_SETTINGS_KEY, value: JSON.stringify(content) }, { onConflict: 'key' });
        if (error) {
            return NextResponse.json({ error: `Save failed: ${error.message}` }, { status: 500 });
        }
        try { revalidatePath('/', 'layout'); } catch { /* cache refreshes itself within 5 minutes */ }
        return NextResponse.json({ ok: true, content });
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}
