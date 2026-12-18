'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import {
    completeGoogleSignIn,
    consumeReturnTarget,
    customerFromSupabase,
    getAuthClient,
    persistCustomer,
    setAuthNotice,
} from '@/lib/customer-auth';

function CallbackInner() {
    const router = useRouter();
    const params = useSearchParams();
    const ran = useRef(false);
    const [failed, setFailed] = useState('');
    const [back, setBack] = useState('/');

    useEffect(() => {
        if (ran.current) return; // the one-time code must only be exchanged once
        ran.current = true;

        const finish = (notice: { type: 'success' | 'error' | 'info'; text: string }, resumeKept: boolean) => {
            const { returnTo } = consumeReturnTarget();
            setAuthNotice(notice);
            if (!resumeKept) {
                try { sessionStorage.removeItem('ner_auth_resume'); } catch { /* ignore */ }
            }
            router.replace(returnTo);
        };

        (async () => {
            const providerError = params.get('error');
            const code = params.get('code');

            // The customer pressed "Cancel" / denied access on Google
            if (providerError) {
                const cancelled = providerError === 'access_denied';
                finish(
                    cancelled
                        ? { type: 'info', text: 'Google sign-in was cancelled. You can try again or use your email.' }
                        : { type: 'error', text: 'Google sign-in failed. Please try again or use your email.' },
                    false
                );
                return;
            }

            if (code) {
                const res = await completeGoogleSignIn(code);
                if (res.user) {
                    finish({ type: 'success', text: `Signed in as ${res.user.name}` }, true);
                    return;
                }
                setBack(consumeReturnTarget().returnTo);
                setFailed(res.error || 'Sign-in could not be completed.');
                setAuthNotice({ type: 'error', text: 'Google sign-in failed. Please try again.' });
                return;
            }

            // No code: maybe the page was refreshed after a successful sign-in
            const { data } = await getAuthClient().auth.getSession();
            if (data.session?.user) {
                const user = customerFromSupabase(data.session.user);
                persistCustomer(user);
                finish({ type: 'success', text: `Signed in as ${user.name}` }, true);
                return;
            }
            setBack(consumeReturnTarget().returnTo);
            setFailed('We could not complete your sign-in.');
        })().catch(() => {
            setBack(consumeReturnTarget().returnTo);
            setFailed('Something went wrong while signing you in.');
        });
    }, [params, router]);

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-6">
            <div className="text-center max-w-sm">
                {failed ? (
                    <>
                        <h1 className="text-xl font-bold text-[#111]">Sign-in didn&apos;t work</h1>
                        <p className="mt-2 text-sm text-[#666]">{failed}</p>
                        <button
                            type="button"
                            onClick={() => router.replace(back)}
                            className="mt-6 h-11 px-6 rounded-[10px] bg-[#bfa81f] hover:bg-[#a89216] text-white font-bold text-sm transition-colors cursor-pointer"
                        >
                            Go back
                        </button>
                    </>
                ) : (
                    <>
                        <Loader2 className="mx-auto animate-spin text-[#bfa81f]" size={34} />
                        <h1 className="mt-4 text-lg font-bold text-[#111]">Signing you in…</h1>
                        <p className="mt-1 text-sm text-[#666]">Please wait, we&apos;re taking you back to your cart.</p>
                    </>
                )}
            </div>
        </div>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={null}>
            <CallbackInner />
        </Suspense>
    );
}
