'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle, Loader2, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const WHITE = { color: '#ffffff' };

export default function AdminLogin() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Already signed in? go straight to the dashboard
    useEffect(() => {
        let cancelled = false;
        fetch('/api/admin/auth', { cache: 'no-store' })
            .then(r => r.json())
            .then(d => {
                if (!cancelled && d?.authenticated) router.replace('/admin');
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // 1) The password is verified on the server; the browser only receives a signed, HttpOnly session cookie.
            const res = await fetch('/api/admin/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.error || 'Incorrect password. Please try again.');
                setLoading(false);
                return;
            }

            // 2) Link the Supabase session used by the admin pages for saving data.
            //    If this fails the admin can still look around, but saving may be blocked by database rules.
            try {
                const { supabase } = await import('@/lib/supabase');
                await supabase.auth.signInWithPassword({ email: 'admin@newecoroses.com', password });
            } catch {
                /* non-fatal */
            }

            router.push('/admin');
            router.refresh();
        } catch {
            setError('Network error. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-between px-5 py-10 relative overflow-hidden font-sans"
            style={{ background: 'radial-gradient(70% 55% at 50% 0%, #1b1d2a 0%, #0b0c12 55%, #06070b 100%)' }}
        >
            <div className="pointer-events-none absolute top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full blur-3xl" style={{ background: 'rgba(124,58,237,0.08)' }} />

            <div className="flex-1 w-full max-w-[400px] relative z-10 flex flex-col justify-center">
                <div className="text-center mb-8">
                    <div
                        className="w-[72px] h-[72px] rounded-full mx-auto mb-5 flex items-center justify-center p-2"
                        style={{ background: '#ffffff', boxShadow: '0 0 0 6px rgba(255,255,255,0.06), 0 18px 40px -12px rgba(0,0,0,0.7)' }}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/favicon_io/android-chrome-512x512.png"
                            alt="New Eco Roses"
                            className="w-full h-full object-contain rounded-full"
                            draggable={false}
                            onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/favicon_io/android-chrome-192x192.png';
                            }}
                        />
                    </div>
                    <div className="font-dm-sans text-[10px] font-medium tracking-[0.42em] uppercase" style={{ color: '#a78bfa' }}>
                        New Eco Roses
                    </div>
                    <div
                        className="text-[22px] sm:text-[26px] font-light leading-none mt-4 tracking-[0.32em] uppercase pl-[0.32em]"
                        style={{ ...WHITE, fontFamily: "'Montserrat', 'DM Sans', sans-serif" }}
                    >
                        Admin
                    </div>
                </div>

                <style>{`@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400&display=swap');`}</style>

                <div
                    className="rounded-[28px] p-5 sm:p-6 backdrop-blur-xl"
                    style={{ background: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.09)', boxShadow: '0 30px 80px -30px rgba(0,0,0,0.8)' }}
                >
                    {error && (
                        <div
                            className="mb-4 px-3.5 py-3 text-xs rounded-2xl flex items-start gap-2.5"
                            style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)', color: '#fda4af' }}
                        >
                            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
                            <span className="leading-relaxed">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="relative">
                            <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.4)' }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                autoFocus
                                autoComplete="current-password"
                                placeholder="Admin password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full h-12 rounded-full pl-11 pr-12 text-sm focus:outline-none transition-all placeholder:text-white/35 focus:border-white/40"
                                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#ffffff' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
                                style={{ color: 'rgba(255,255,255,0.5)' }}
                                title={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] hover:brightness-95 disabled:opacity-60 cursor-pointer"
                            style={{ background: '#ffffff', color: '#14110f', boxShadow: '0 12px 30px -12px rgba(255,255,255,0.35)' }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#14110f' }} />
                                    <span style={{ color: '#14110f' }}>Verifying...</span>
                                </>
                            ) : (
                                <>
                                    <span style={{ color: '#14110f' }}>Sign in</span>
                                    <ArrowRight className="w-4 h-4" style={{ color: '#14110f' }} />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="text-center mt-6">
                    <Link href="/staff/login" className="inline-flex items-center gap-1 text-xs transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.55)' }}>
                        <span>Staff portal</span>
                        <ArrowUpRight size={12} />
                    </Link>
                </div>
            </div>

            <div className="relative z-10 text-[10px] pt-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Authorized access only
            </div>
        </div>
    );
}
