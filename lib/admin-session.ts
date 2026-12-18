/**
 * Admin session — server-side, HMAC-signed, HttpOnly cookie.
 *
 * Replaces the old client-side `admin_auth=true` cookie (which anyone could create by hand).
 * Set these on your host (Render → Environment) — see ADMIN_SETUP.md:
 *   ADMIN_PASSWORD        the admin password (checked on the server only)
 *   ADMIN_SESSION_SECRET  any long random string (optional; falls back to the service-role key)
 */

import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { verifyStaffToken } from '@/lib/staff-auth';

export const ADMIN_COOKIE = 'admin_session';
export const SESSION_HOURS = 24 * 7;

// Used only until ADMIN_PASSWORD is set on the server, so nobody gets locked out on deploy.
// It was previously shipped in the browser bundle, so treat it as public and replace it.
const LEGACY_PASSWORD = 'newecoroses@1209';

export function usingLegacyPassword(): boolean {
    return !process.env.ADMIN_PASSWORD;
}

function secret(): string {
    return (
        process.env.ADMIN_SESSION_SECRET ||
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.ADMIN_PASSWORD ||
        LEGACY_PASSWORD
    );
}

const sha = (v: string) => crypto.createHash('sha256').update(v).digest();

export function checkAdminPassword(input: string): boolean {
    const expected = process.env.ADMIN_PASSWORD || LEGACY_PASSWORD;
    return crypto.timingSafeEqual(sha(input), sha(expected));
}

function sign(payload: string): string {
    return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function createAdminToken(hours = SESSION_HOURS): string {
    const payload = Buffer.from(JSON.stringify({ r: 'admin', exp: Date.now() + hours * 3600 * 1000 })).toString('base64url');
    return `${payload}.${sign(payload)}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
    try {
        if (!token) return false;
        const [payload, sig] = token.split('.');
        if (!payload || !sig) return false;
        const expected = sign(payload);
        const a = Buffer.from(sig);
        const b = Buffer.from(expected);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        return data?.r === 'admin' && typeof data.exp === 'number' && Date.now() < data.exp;
    } catch {
        return false;
    }
}

export function readCookie(request: Request, name: string): string | undefined {
    const header = request.headers.get('cookie') || '';
    for (const part of header.split(';')) {
        const i = part.indexOf('=');
        if (i < 0) continue;
        if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
    }
    return undefined;
}

export function isAdminRequest(request: Request): boolean {
    return verifyAdminToken(readCookie(request, ADMIN_COOKIE));
}

export function isStaffRequest(request: Request): boolean {
    return !!verifyStaffToken(readCookie(request, 'staff_token') || '');
}

/**
 * Use at the top of an /api/admin/* handler:
 *   const denied = guardAdmin(request); if (denied) return denied;
 * allowStaff: also let a signed-in staff member through (read-only analytics, uploads).
 */
export function guardAdmin(request: Request, opts: { allowStaff?: boolean } = {}): NextResponse | null {
    if (isAdminRequest(request)) return null;
    if (opts.allowStaff && isStaffRequest(request)) return null;
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
