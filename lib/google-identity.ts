'use client';

/**
 * Google Identity Services (the "Sign in with Google" popup).
 * Google shows OUR site name instead of the Supabase address, and no page redirect is needed.
 * The Google Client ID is public (it is visible in any Google button), so it is safe in the browser.
 * If it is not configured, or Google's script cannot load, callers fall back to the redirect login.
 */

type GsiId = {
    initialize: (cfg: Record<string, unknown>) => void;
    renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
};
declare global {
    interface Window { google?: { accounts?: { id?: GsiId } } }
}

export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();

export type CredentialHandler = (credential: string, nonce: string) => void;

let handler: CredentialHandler | null = null;
let ready: Promise<boolean> | null = null;
let rawNonce = '';

export function setCredentialHandler(h: CredentialHandler) { handler = h; }
export function clearCredentialHandler(h: CredentialHandler) { if (handler === h) handler = null; }

const hex = (buf: ArrayBuffer | Uint8Array) =>
    Array.from(buf instanceof Uint8Array ? buf : new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');

/** Loads Google's script once and sets it up. Resolves false when Google sign-in cannot be used here. */
export function loadGoogleIdentity(): Promise<boolean> {
    if (!GOOGLE_CLIENT_ID || typeof window === 'undefined') return Promise.resolve(false);
    if (ready) return ready;
    ready = (async () => {
        try {
            if (!window.crypto?.subtle) return false;
            if (!window.google?.accounts?.id) {
                await new Promise<void>((resolve, reject) => {
                    const s = document.createElement('script');
                    s.src = 'https://accounts.google.com/gsi/client';
                    s.async = true;
                    s.defer = true;
                    s.onload = () => resolve();
                    s.onerror = () => reject(new Error('gsi'));
                    document.head.appendChild(s);
                });
            }
            const gsi = window.google?.accounts?.id;
            if (!gsi) return false;
            // Supabase checks this one-time value: Google gets the hash, Supabase gets the original.
            rawNonce = hex(crypto.getRandomValues(new Uint8Array(24)));
            const hashed = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawNonce)));
            gsi.initialize({
                client_id: GOOGLE_CLIENT_ID,
                nonce: hashed,
                ux_mode: 'popup',
                auto_select: false,
                itp_support: true,
                callback: (r: { credential?: string }) => {
                    if (r?.credential) handler?.(r.credential, rawNonce);
                },
            });
            return true;
        } catch {
            ready = null; // allow a later retry (e.g. after the network comes back)
            return false;
        }
    })();
    return ready;
}

/** Renders Google's own (invisible) button into `host`; clicks on it open the Google popup. */
export function renderGoogleButton(host: HTMLElement, width: number) {
    window.google?.accounts?.id?.renderButton(host, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        logo_alignment: 'left',
        width,
    });
}
