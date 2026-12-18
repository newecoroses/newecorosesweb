/**
 * Proof-of-email token for customers who verified by email code (no Supabase login) — SERVER SIDE ONLY.
 * Issued right after the email code is verified; lets that customer do small account actions
 * (like changing their profile photo) without being able to act as anyone else.
 */
import crypto from 'crypto';
import type { User } from '@supabase/supabase-js';
import { verifyCustomer } from '@/lib/rewards';

const TTL_MS = 60 * 24 * 60 * 60 * 1000; // 60 days

function secret(): string {
    return process.env.CUSTOMER_TOKEN_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

const sign = (payload: string) => crypto.createHmac('sha256', secret()).update(payload).digest('base64url');

export function signCustomerToken(email: string): string | null {
    if (!secret()) return null;
    const payload = Buffer.from(JSON.stringify({ e: email.trim().toLowerCase(), x: Date.now() + TTL_MS })).toString('base64url');
    return `${payload}.${sign(payload)}`;
}

function verifyCustomerToken(token: string): string | null {
    if (!secret() || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    const expected = sign(payload);
    const a = Buffer.from(sig || '');
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
        const { e, x } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        return typeof e === 'string' && typeof x === 'number' && x > Date.now() ? e : null;
    } catch {
        return null;
    }
}

/** The verified email of whoever is calling: a Google/Supabase session, or an email-code token. */
export async function verifiedEmail(request: Request): Promise<{ email: string; user: User | null } | null> {
    const user = await verifyCustomer(request);
    if (user?.email) return { email: user.email.toLowerCase(), user };
    const token = request.headers.get('x-customer-token') || '';
    const email = token ? verifyCustomerToken(token) : null;
    return email ? { email, user: null } : null;
}
