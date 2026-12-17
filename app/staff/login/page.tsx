'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowRight, AlertCircle, Loader2, Eye, EyeOff, ArrowUpRight } from 'lucide-react';

const OUTLETS = [
    { id: 'atanu', label: 'Atanu', short: 'Atanu', sublabel: 'Boutique Director', ring: '#bfa81f' },
    { id: 'tollygunge', label: 'Tollygunge Store', short: 'Tollygunge', sublabel: 'Tollygunge outlet staff', ring: '#34d399' },
    { id: 'alipore', label: 'Alipore Store', short: 'Alipore', sublabel: 'Alipore outlet staff', ring: '#38bdf8' },
];

const WHITE = { color: '#ffffff' };
const MUTED = { color: 'rgba(255,255,255,0.55)' };

export default function StaffLoginPage() {
    const router = useRouter();
    const [selectedOutlet, setSelectedOutlet] = useState(OUTLETS[0]);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Login screen is dark; the staff panel itself sets its own light theme.
        const root = document.documentElement;
        root.classList.remove('light');
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/staff/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: selectedOutlet.id, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to sign in. Please verify your credentials.');
                setLoading(false);
                return;
            }

            router.push('/staff');
            router.refresh();
        } catch (err: any) {
            setError(err.message || 'Network error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex flex-col items-center justify-between px-5 py-10 relative overflow-hidden font-sans select-none"
            style={{ background: 'radial-gradient(70% 55% at 50% 0%, #1b1d2a 0%, #0b0c12 55%, #06070b 100%)' }}
        >
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400&display=swap');`}</style>
            {/* soft glow */}
            <div className="pointer-events-none absolute top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full blur-3xl" style={{ background: 'rgba(191,168,31,0.07)' }} />

            <div className="flex-1 w-full max-w-[400px] relative z-10 flex flex-col justify-center">
                {/* Brand */}
                <div className="text-center mb-8">
                    <div
                        className="w-[72px] h-[72px] rounded-full mx-auto mb-5 flex items-center justify-center p-2"
                        style={{ background: '#ffffff', boxShadow: '0 0 0 6px rgba(255,255,255,0.06), 0 18px 40px -12px rgba(0,0,0,0.7)' }}
                    >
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
                    <div className="font-dm-sans text-[10px] font-medium tracking-[0.42em] uppercase" style={{ color: '#bfa81f' }}>
                        New Eco Roses
                    </div>
                    <div className="text-[22px] sm:text-[26px] font-light leading-none mt-4 tracking-[0.32em] uppercase pl-[0.32em]" style={{ ...WHITE, fontFamily: "'Montserrat', 'DM Sans', sans-serif" }}>
                        Staff Portal
                    </div>
                </div>

                {/* Card */}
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

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Profiles */}
                        <div>
                            <div className="grid grid-cols-3 gap-2.5">
                                {OUTLETS.map((o) => {
                                    const active = selectedOutlet.id === o.id;
                                    return (
                                        <button
                                            key={o.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedOutlet(o);
                                                setPassword('');
                                                setError(null);
                                            }}
                                            className="flex flex-col items-center gap-2 rounded-2xl py-3.5 px-1 transition-all duration-200 cursor-pointer active:scale-[0.98]"
                                            style={{
                                                background: active ? 'rgba(255,255,255,0.09)' : 'transparent',
                                                border: `1px solid ${active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.06)'}`,
                                                opacity: active ? 1 : 0.6,
                                            }}
                                            aria-pressed={active}
                                        >
                                            <span
                                                className="w-11 h-11 rounded-full bg-white p-[5px] flex items-center justify-center"
                                                style={{ boxShadow: `0 0 0 2px ${active ? o.ring : 'rgba(255,255,255,0.15)'}` }}
                                            >
                                                <img
                                                    src="/favicon_io/android-chrome-192x192.png"
                                                    alt=""
                                                    className="w-full h-full object-contain rounded-full"
                                                    draggable={false}
                                                />
                                            </span>
                                            <span className="text-[12px] font-semibold leading-none" style={WHITE}>{o.short}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="text-center text-[11px] mt-3" style={MUTED}>{selectedOutlet.sublabel}</p>
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.4)' }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                autoFocus
                                placeholder="Password"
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
                                    <span style={{ color: '#14110f' }}>Signing in...</span>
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
                    <Link
                        href="/admin/login"
                        className="inline-flex items-center gap-1 text-xs transition-colors hover:text-white"
                        style={MUTED}
                    >
                        <span>Admin console</span>
                        <ArrowUpRight size={12} />
                    </Link>
                </div>
            </div>

            <div className="relative z-10 text-[10px] pt-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Designed by Aditya Choudhury
            </div>
        </div>
    );
}
