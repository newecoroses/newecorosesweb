'use client';

/**
 * Customer sign-in with Google (Supabase Auth, PKCE flow).
 *
 * - Uses the PUBLIC anon key only. No secret ever reaches the browser; the Google client secret
 *   lives in the Supabase dashboard.
 * - A dedicated Supabase client with its own storage key keeps the customer session separate
 *   from the admin panel's Supabase session on the same browser.
 * - The signed-in customer is mirrored into the existing `ner_verified_user` record so the cart,
 *   checkout and wishlist keep working unchanged.
 */

import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabase';

export const VERIFIED_KEY = 'ner_verified_user';
export const AUTH_STORAGE_KEY = 'ner-customer-auth';
const RETURN_KEY = 'ner_auth_return';
const RESUME_KEY = 'ner_auth_resume';
const NOTICE_KEY = 'ner_auth_notice';

export interface CustomerUser {
    email: string;
    name: string;
    phone: string;
    picture?: string;
    verified: true;
    verifiedAt: number;
    provider: 'google' | 'otp';
}

export type AuthNotice = { type: 'success' | 'error' | 'info'; text: string };

let client: SupabaseClient | null = null;
export function getAuthClient(): SupabaseClient {
    if (!client) {
        client = createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                flowType: 'pkce',
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: false, // the /auth/callback page exchanges the code itself
                storageKey: AUTH_STORAGE_KEY,
            },
        });
    }
    return client;
}

/** Indian mobile: 10 digits starting 6-9 (also accepts +91 / 91 / 0 prefixes). */
export function normalizePhone(input: string): string | null {
    const digits = (input || '').replace(/\D/g, '');
    const ten = digits.length > 10 ? digits.slice(-10) : digits;
    return /^[6-9]\d{9}$/.test(ten) ? ten : null;
}

export function readStoredCustomer(): CustomerUser | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(VERIFIED_KEY);
        if (!raw) return null;
        const p = JSON.parse(raw);
        if (!p?.email) return null;
        return { ...p, provider: p.provider === 'google' ? 'google' : 'otp' } as CustomerUser;
    } catch {
        return null;
    }
}

export function persistCustomer(u: CustomerUser) {
    try {
        localStorage.setItem(VERIFIED_KEY, JSON.stringify(u));
        localStorage.setItem('ner_user_email', u.email);
        localStorage.setItem('ner_user_name', u.name);
        if (u.phone) localStorage.setItem('ner_user_phone', u.phone);
    } catch {
        /* storage unavailable */
    }
    window.dispatchEvent(new Event('ner:auth-changed'));
}

function clearStoredCustomer() {
    try {
        localStorage.removeItem(VERIFIED_KEY);
        localStorage.removeItem('ner_user_email');
        localStorage.removeItem('ner_user_name');
        localStorage.removeItem('ner_user_phone');
        localStorage.removeItem('ner_cust_token');
    } catch {
        /* ignore */
    }
    window.dispatchEvent(new Event('ner:auth-changed'));
}

/** Build our customer record from a Supabase (Google) user. */
export function customerFromSupabase(user: User): CustomerUser {
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const email = String(user.email || meta.email || '').trim().toLowerCase();
    const name =
        String(meta.full_name || meta.name || '').trim() ||
        (email.split('@')[0] || 'Customer').replace(/[._-]+/g, ' ');
    const picture = String(meta.custom_avatar || meta.avatar_url || meta.picture || '') || undefined;

    // Mobile number: saved on the account (works on any device) or earlier on this device.
    let phone = normalizePhone(String(meta.mobile || '')) || '';
    if (!phone) {
        const prev = readStoredCustomer();
        if (prev && prev.email === email) phone = normalizePhone(prev.phone) || '';
    }
    return { email, name, phone, picture, verified: true, verifiedAt: Date.now(), provider: 'google' };
}

/** Only same-site relative paths are accepted as a return target (no open redirects). */
function safePath(p: string | null | undefined): string {
    if (!p || !p.startsWith('/') || p.startsWith('//') || p.startsWith('/auth/callback')) return '/';
    return p;
}

export function setAuthNotice(n: AuthNotice) {
    try { sessionStorage.setItem(NOTICE_KEY, JSON.stringify(n)); } catch { /* ignore */ }
}
export function consumeAuthNotice(): AuthNotice | null {
    try {
        const raw = sessionStorage.getItem(NOTICE_KEY);
        if (!raw) return null;
        sessionStorage.removeItem(NOTICE_KEY);
        return JSON.parse(raw) as AuthNotice;
    } catch {
        return null;
    }
}

export function consumeReturnTarget(): { returnTo: string } {
    let returnTo = '/';
    try {
        returnTo = safePath(sessionStorage.getItem(RETURN_KEY));
        sessionStorage.removeItem(RETURN_KEY);
    } catch { /* ignore */ }
    return { returnTo };
}

/** Returns (and clears) the "continue to checkout after login" flag. */
export function consumeResume(): 'checkout' | null {
    try {
        const v = sessionStorage.getItem(RESUME_KEY);
        sessionStorage.removeItem(RESUME_KEY);
        return v === 'checkout' ? 'checkout' : null;
    } catch {
        return null;
    }
}

/** Remembers where to return to (and whether to resume checkout) after Google sign-in. */
export function prepareGoogleReturn(opts: { returnTo?: string; resume?: 'checkout' } = {}) {
    try {
        sessionStorage.setItem(RETURN_KEY, safePath(opts.returnTo || window.location.pathname + window.location.search));
        if (opts.resume) sessionStorage.setItem(RESUME_KEY, opts.resume);
        else sessionStorage.removeItem(RESUME_KEY);
    } catch { /* private mode: we will fall back to "/" */ }
}

/** Sends the customer to Google. Resolves only if it could NOT start (returns the error text). */
export async function startGoogleSignIn(opts: { returnTo?: string; resume?: 'checkout' } = {}): Promise<string | null> {
    prepareGoogleReturn(opts);

    const { error } = await getAuthClient().auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${window.location.origin}/auth/callback`,
            queryParams: { prompt: 'select_account' },
        },
    });
    return error ? error.message || 'Could not start Google sign-in.' : null;
}

/** Finishes the Google popup sign-in: swaps Google's ID token for a Supabase session. */
export async function completeGoogleIdToken(credential: string, nonce: string): Promise<{ user?: CustomerUser; error?: string }> {
    const { data, error } = await getAuthClient().auth.signInWithIdToken({ provider: 'google', token: credential, nonce });
    if (error || !data?.session?.user) {
        return { error: error?.message || 'Sign-in could not be completed.' };
    }
    const user = customerFromSupabase(data.session.user);
    if (!user.email) return { error: 'Your Google account did not share an email address.' };
    persistCustomer(user);
    void syncCustomerToServer('login');
    return { user };
}

/** Called by /auth/callback with the ?code= from Google/Supabase. */
export async function completeGoogleSignIn(code: string): Promise<{ user?: CustomerUser; error?: string }> {
    const { data, error } = await getAuthClient().auth.exchangeCodeForSession(code);
    if (error || !data?.session?.user) {
        return { error: error?.message || 'Sign-in could not be completed.' };
    }
    const user = customerFromSupabase(data.session.user);
    if (!user.email) return { error: 'Your Google account did not share an email address.' };
    persistCustomer(user);
    return { user };
}

/** Saves the delivery mobile number (no SMS OTP). Stored on the account when signed in. */
/** Ask the server to save this signed-in customer in the customer database (admin & staff can see it). */
export async function syncCustomerToServer(event: 'login' | 'profile'): Promise<void> {
    try {
        const { data } = await getAuthClient().auth.getSession();
        const token = data.session?.access_token;
        if (!token) return;
        await fetch('/api/account/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ event }),
        });
    } catch { /* never block the customer */ }
}

export async function saveCustomerPhone(rawPhone: string): Promise<{ user?: CustomerUser; error?: string }> {
    const phone = normalizePhone(rawPhone);
    if (!phone) return { error: 'Please enter a valid 10-digit mobile number.' };
    const current = readStoredCustomer();
    if (!current) return { error: 'Please sign in first.' };
    const next: CustomerUser = { ...current, phone };
    persistCustomer(next);
    if (current.provider === 'google') {
        try { await getAuthClient().auth.updateUser({ data: { mobile: phone } }); } catch { /* local copy is enough */ }
        void syncCustomerToServer('profile');
    }
    return { user: next };
}

/** Open the login / register popup from anywhere in the storefront. */
export function openAuthModal(): void {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('ner:open-auth'));
}

export async function signOutCustomer(): Promise<void> {
    try { await getAuthClient().auth.signOut(); } catch { /* ignore */ }
    clearStoredCustomer();
}
