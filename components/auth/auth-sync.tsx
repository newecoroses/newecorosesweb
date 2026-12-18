'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import {
    AUTH_STORAGE_KEY,
    consumeAuthNotice,
    customerFromSupabase,
    getAuthClient,
    persistCustomer,
    readStoredCustomer,
    syncCustomerToServer,
    type AuthNotice,
} from '@/lib/customer-auth';

/**
 * Mounted once in the storefront layout.
 * 1. Shows the result of a Google sign-in (success / cancelled / failed) after the redirect back.
 * 2. Keeps the saved customer in step with the real Supabase session (refresh, expiry, sign-out elsewhere).
 * Guests pay nothing: the Supabase client is only touched if a customer session exists.
 */
export default function AuthSync() {
    const [notice, setNotice] = useState<AuthNotice | null>(null);

    useEffect(() => {
        // read after mount (sessionStorage), then auto-hide
        const show = setTimeout(() => {
            const n = consumeAuthNotice();
            if (n) setNotice(n);
        }, 0);
        const hide = setTimeout(() => setNotice(null), 4800);
        return () => {
            clearTimeout(show);
            clearTimeout(hide);
        };
    }, []);

    useEffect(() => {
        let unsub: (() => void) | null = null;
        let cancelled = false;
        try {
            const stored = readStoredCustomer();
            const hasSession = !!localStorage.getItem(AUTH_STORAGE_KEY);
            if (!hasSession && stored?.provider !== 'google') return;

            const auth = getAuthClient().auth;
            auth.getSession().then(({ data }) => {
                if (cancelled) return;
                if (data.session?.user) {
                    const fresh = customerFromSupabase(data.session.user);
                    const cur = readStoredCustomer();
                    // refresh name/photo but never drop a phone the customer already gave
                    persistCustomer({ ...fresh, phone: fresh.phone || (cur?.email === fresh.email ? cur.phone : '') || '' });
                    // save this sign-in to the customer database once per browser session
                    try {
                        const k = 'ner_login_synced';
                        if (sessionStorage.getItem(k) !== data.session.user.id) {
                            sessionStorage.setItem(k, data.session.user.id);
                            void syncCustomerToServer('login');
                        }
                    } catch { /* storage blocked */ }
                } else if (stored?.provider === 'google') {
                    // session expired or was revoked: sign the customer out cleanly (cart is kept)
                    try {
                        localStorage.removeItem('ner_verified_user');
                        window.dispatchEvent(new Event('ner:auth-changed'));
                    } catch { /* ignore */ }
                }
            });
            const { data } = auth.onAuthStateChange((event) => {
                if (event === 'SIGNED_OUT' && readStoredCustomer()?.provider === 'google') {
                    try {
                        localStorage.removeItem('ner_verified_user');
                        window.dispatchEvent(new Event('ner:auth-changed'));
                    } catch { /* ignore */ }
                }
            });
            unsub = () => data.subscription.unsubscribe();
        } catch { /* storage blocked */ }
        return () => {
            cancelled = true;
            unsub?.();
        };
    }, []);

    if (!notice) return null;
    const Icon = notice.type === 'success' ? CheckCircle2 : notice.type === 'error' ? AlertCircle : Info;
    const tone =
        notice.type === 'success' ? 'bg-[#16a34a]' : notice.type === 'error' ? 'bg-rose-600' : 'bg-[#333]';
    return (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[1200] px-4 w-full max-w-md pointer-events-none">
            <div role="status" className={`${tone} rounded-full px-5 h-12 flex items-center gap-2.5 shadow-xl`} style={{ color: '#ffffff' }}>
                <Icon size={17} />
                <span className="text-[13px] font-semibold" style={{ color: '#ffffff' }}>{notice.text}</span>
            </div>
        </div>
    );
}
