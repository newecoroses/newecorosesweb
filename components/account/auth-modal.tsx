'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import InlineSignIn from '@/components/account/inline-signin';

/** Login / register popup. Open it from anywhere with openAuthModal() (lib/customer-auth). */
export default function AuthModalHost() {
    const [open, setOpen] = useState(false);
    const dismiss = () => { setOpen(false); window.dispatchEvent(new Event('ner:auth-dismissed')); };

    useEffect(() => {
        const show = () => setOpen(true);
        window.addEventListener('ner:open-auth', show);
        return () => window.removeEventListener('ner:open-auth', show);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
        document.addEventListener('keydown', onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Login or register">
            <div className="absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={dismiss} />
            <div className="relative w-full max-w-[880px] max-h-[94vh] overflow-y-auto rounded-[28px] bg-[#1c1917] md:grid md:grid-cols-[1fr_1fr] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7)]">
                {/* Brand panel */}
                <div className="relative hidden md:block min-h-[560px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/landing-page/slide-1.webp" alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(20,17,13,0.55) 0%, rgba(20,17,13,0.15) 40%, rgba(20,17,13,0.85) 100%)' }} />
                    <div className="relative h-full flex flex-col justify-between p-9">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/logo.png" alt="New Eco Roses" className="h-10 w-auto self-start object-contain" style={{ filter: 'brightness(0) invert(1)' }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                        <div>
                            <p className="font-serif text-[30px] leading-tight tracking-tight" style={{ color: '#ffffff' }}>Fresh blooms,<br />delivered the same day.</p>
                            <p className="text-[13px] mt-3 leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>Sign in for faster checkout, saved addresses and a little extra on your special days.</p>
                        </div>
                    </div>
                </div>

                {/* Form panel */}
                <div className="relative bg-white p-7 sm:p-10 md:rounded-none rounded-[28px]">
                    <button
                        type="button" onClick={dismiss} aria-label="Close"
                        className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#6b665c] hover:text-[#1c1917] hover:bg-black/[0.06] transition-colors cursor-pointer"
                    >
                        <X size={18} strokeWidth={1.6} />
                    </button>
                    <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#1c1917] leading-tight pr-8 mt-2">Login or Sign Up</h2>
                    <p className="text-[13.5px] text-[#8a857b] mt-2 mb-8 leading-relaxed">Enjoy a seamless gifting experience and faster checkout.</p>
                    <InlineSignIn onSuccess={() => setOpen(false)} returnTo={typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/account'} />
                </div>
            </div>
        </div>
    );
}
