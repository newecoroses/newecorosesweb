/**
 * /api/admin/auth
 *   GET     → { authenticated, legacyPassword }   (is the admin session valid?)
 *   POST    → { password }  verifies on the server, sets an HttpOnly signed session cookie
 *   DELETE  → logout
 */

import { NextResponse } from 'next/server';
import {
    ADMIN_COOKIE,
    SESSION_HOURS,
    checkAdminPassword,
    createAdminToken,
    isAdminRequest,
    usingLegacyPassword,
} from '@/lib/admin-session';

export const dynamic = 'force-dynamic';

// Simple in-memory throttle: 6 wrong attempts per 10 minutes per IP
const attempts = new Map<string, { n: number; first: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 6;

function ipOf(request: Request) {
    return (
        request.headers.get('cf-connecting-ip') ||
        (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
        'unknown'
    );
}

export async function GET(request: Request) {
    const authenticated = isAdminRequest(request);
    return NextResponse.json({ authenticated, legacyPassword: authenticated ? usingLegacyPassword() : false });
}

export async function POST(request: Request) {
    const ip = ipOf(request);
    const now = Date.now();
    const rec = attempts.get(ip);
    if (rec && now - rec.first < WINDOW_MS && rec.n >= MAX_FAILS) {
        return NextResponse.json({ error: 'Too many attempts. Please wait 10 minutes and try again.' }, { status: 429 });
    }

    let password = '';
    try {
        const body = await request.json();
        password = typeof body?.password === 'string' ? body.password : '';
    } catch {
        /* ignore */
    }

    if (!password || !checkAdminPassword(password)) {
        const fresh = rec && now - rec.first < WINDOW_MS ? rec : { n: 0, first: now };
        fresh.n += 1;
        attempts.set(ip, fresh);
        if (attempts.size > 500) attempts.clear();
        return NextResponse.json({ error: 'Incorrect password. Please try again.' }, { status: 401 });
    }

    attempts.delete(ip);
    const res = NextResponse.json({ ok: true, legacyPassword: usingLegacyPassword() });
    res.cookies.set({
        name: ADMIN_COOKIE,
        value: createAdminToken(),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_HOURS * 3600,
    });
    // remove the old, forgeable cookie if the browser still has it
    res.cookies.set({ name: 'admin_auth', value: '', path: '/', maxAge: 0 });
    return res;
}

export async function DELETE() {
    const res = NextResponse.json({ ok: true });
    res.cookies.set({ name: ADMIN_COOKIE, value: '', httpOnly: true, path: '/', maxAge: 0 });
    res.cookies.set({ name: 'admin_auth', value: '', path: '/', maxAge: 0 });
    return res;
}
