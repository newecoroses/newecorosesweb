'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';
import { completeGoogleIdToken, normalizePhone, persistCustomer, setAuthNotice, startGoogleSignIn, type CustomerUser } from '@/lib/customer-auth';
import GoogleOverlay from '@/components/account/google-overlay';

type Step = 'start' | 'details' | 'otp';

const field =
    'w-full h-[52px] rounded-full bg-white border border-black/[0.12] hover:border-black/25 focus:border-[#1c1917] px-5 text-[14px] text-[#1c1917] outline-none transition-colors placeholder:text-[#a8a398]';

function GoogleG() {
    return (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
        </svg>
    );
}

export default function InlineSignIn({ onSuccess, returnTo = '/account' }: { onSuccess: () => void; returnTo?: string }) {
    const [step, setStep] = useState<Step>('start');
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [googleBusy, setGoogleBusy] = useState(false);
    const [error, setError] = useState('');
    const [wait, setWait] = useState(0);
    const codeRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (wait <= 0) return;
        const t = setTimeout(() => setWait(w => w - 1), 1000);
        return () => clearTimeout(t);
    }, [wait]);

    useEffect(() => { if (step === 'otp') codeRef.current?.focus(); }, [step]);

    const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    const google = async () => {
        if (googleBusy) return;
        setError('');
        setGoogleBusy(true);
        const err = await startGoogleSignIn({ returnTo });
        if (err) {
            setGoogleBusy(false);
            setError('Could not start Google sign-in. Please try again or continue with email.');
        }
    };

    // Google's own popup (shows our site name). Falls back to the redirect login above if unavailable.
    const onGoogleCredential = async (credential: string, nonce: string) => {
        setError('');
        setGoogleBusy(true);
        const res = await completeGoogleIdToken(credential, nonce);
        if (!res.user) {
            setGoogleBusy(false);
            setError('Google sign-in did not complete. Please try again or continue with email.');
            return;
        }
        setAuthNotice({ type: 'success', text: `Signed in as ${res.user.name}` });
        setGoogleBusy(false);
        onSuccess();
    };

    const toDetails = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const v = email.trim().toLowerCase();
        if (!emailOk(v)) { setError('Please enter a valid email address.'); return; }
        setEmail(v);
        setStep('details');
    };

    const sendCode = async (e?: React.FormEvent) => {
        e?.preventDefault();
        setError('');
        const p = normalizePhone(phone);
        if (name.trim().length < 2) { setError('Please enter your name.'); return; }
        if (!p) { setError('Please enter a valid 10-digit mobile number.'); return; }
        setBusy(true);
        try {
            const res = await fetch('/api/auth/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name: name.trim() }) });
            const data = await res.json().catch(() => null);
            if (res.ok && data?.success) { setCode(''); setWait(30); setStep('otp'); }
            else if (res.status === 429) setError('Too many attempts. Please wait a few minutes and try again.');
            else setError(data?.error || 'We could not send the code. Please try again.');
        } catch {
            setError('Network error. Please check your connection.');
        } finally {
            setBusy(false);
        }
    };

    const verify = async (e?: React.FormEvent) => {
        e?.preventDefault();
        setError('');
        if (code.length !== 6) { setError('Enter the 6-digit code from your email.'); return; }
        setBusy(true);
        try {
            const p = normalizePhone(phone) || '';
            const res = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, otp: code, name: name.trim(), phone: p }) });
            const data = await res.json().catch(() => null);
            if (res.ok && data?.success) {
                try { if (data.token) localStorage.setItem('ner_cust_token', data.token); } catch { /* storage blocked */ }
                const user: CustomerUser = { email, name: name.trim(), phone: p, picture: typeof data.picture === 'string' && data.picture ? data.picture : undefined, verified: true, verifiedAt: Date.now(), provider: 'otp' };
                persistCustomer(user);
                onSuccess();
            } else {
                setError(data?.error || 'That code is incorrect or has expired.');
            }
        } catch {
            setError('Verification failed. Please try again.');
        } finally {
            setBusy(false);
        }
    };

    const primary = 'w-full h-[52px] rounded-full bg-[#1c1917] hover:bg-black active:scale-[0.99] text-[13px] font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer';
    const back = (to: Step) => (
        <button type="button" onClick={() => { setError(''); setStep(to); }} className="inline-flex items-center gap-1.5 text-[12.5px] text-[#8a857b] hover:text-[#1c1917] transition-colors mb-5 cursor-pointer">
            <ArrowLeft size={14} /> Back
        </button>
    );

    return (
        <div>
            {step === 'start' && (
                <>
                    <form onSubmit={toDetails} className="space-y-3">
                        <input
                            type="email" autoComplete="email" inputMode="email" placeholder="Email address"
                            value={email} onChange={e => { setEmail(e.target.value); setError(''); }} className={field}
                        />
                        <button type="submit" className={primary} style={{ color: '#ffffff' }}>
                            <Mail size={15} style={{ color: '#ffffff' }} /> Continue with email
                        </button>
                    </form>

                    <div className="flex items-center gap-4 my-5">
                        <span className="h-px flex-1 bg-black/[0.1]" />
                        <span className="text-[11px] uppercase tracking-[0.2em] text-[#a8a398]">or</span>
                        <span className="h-px flex-1 bg-black/[0.1]" />
                    </div>

                    <GoogleOverlay onCredential={onGoogleCredential}>
                        <button
                            type="button" onClick={google} disabled={googleBusy}
                            className="w-full h-[52px] rounded-full bg-white border border-black/[0.14] hover:border-black/30 hover:bg-[#fcfbf9] active:scale-[0.99] text-[14px] font-semibold text-[#1c1917] flex items-center justify-center gap-3 transition-all disabled:opacity-60 cursor-pointer"
                        >
                            {googleBusy ? <Loader2 size={18} className="animate-spin text-[#555]" /> : <GoogleG />}
                            {googleBusy ? 'Opening Google…' : 'Sign in with Google'}
                        </button>
                    </GoogleOverlay>
                </>
            )}

            {step === 'details' && (
                <form onSubmit={sendCode} className="space-y-3">
                    {back('start')}
                    <p className="text-[13px] text-[#8a857b] pb-1">Signing in as <b className="text-[#1c1917] font-semibold">{email}</b></p>
                    <input type="text" autoComplete="name" placeholder="Full name" value={name} onChange={e => { setName(e.target.value); setError(''); }} className={field} maxLength={80} autoFocus />
                    <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[14px] text-[#8a857b]">+91</span>
                        <input type="tel" autoComplete="tel-national" inputMode="numeric" placeholder="Mobile number" value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setError(''); }} className={`${field} pl-14`} />
                    </div>
                    <button type="submit" disabled={busy} className={primary} style={{ color: '#ffffff' }}>
                        {busy ? <Loader2 size={16} className="animate-spin" style={{ color: '#ffffff' }} /> : null} Send verification code
                    </button>
                </form>
            )}

            {step === 'otp' && (
                <form onSubmit={verify} className="space-y-3">
                    {back('details')}
                    <p className="text-[13px] text-[#8a857b] leading-relaxed pb-1">We sent a 6-digit code to <b className="text-[#1c1917] font-semibold">{email}</b></p>
                    <input
                        ref={codeRef} type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" maxLength={6}
                        value={code} onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                        className={`${field} text-center text-[22px] tracking-[0.5em] font-medium`}
                    />
                    <button type="submit" disabled={busy} className={primary} style={{ color: '#ffffff' }}>
                        {busy ? <Loader2 size={16} className="animate-spin" style={{ color: '#ffffff' }} /> : null} Verify &amp; continue
                    </button>
                    <button type="button" onClick={() => sendCode()} disabled={wait > 0 || busy} className="w-full text-center text-[12.5px] text-[#8a857b] hover:text-[#1c1917] disabled:opacity-60 disabled:hover:text-[#8a857b] transition-colors cursor-pointer">
                        {wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
                    </button>
                </form>
            )}

            {error && <p role="alert" className="mt-4 text-[12.5px] text-rose-600 text-center leading-relaxed">{error}</p>}

            <p className="mt-6 text-[11px] text-[#a8a398] text-center leading-relaxed">
                By continuing you agree to our{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1c1917]">Terms</a>,{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1c1917]">Privacy Policy</a> &amp;{' '}
                <a href="/disclaimer" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1c1917]">Disclaimer</a>
            </p>
        </div>
    );
}
