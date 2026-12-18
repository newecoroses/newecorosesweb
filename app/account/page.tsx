'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    User, Cake, Heart, MapPin, Package, Phone, Mail, LogOut, Check, Plus, Trash2, Gift,
    Loader2, Camera, ShieldCheck, ChevronRight, Lock, Sparkles, CalendarHeart, MessageCircle, Truck, AlertCircle,
} from 'lucide-react';
import { lookupPincode } from '@/lib/pincode-lookup';
import { changeAvatar } from '@/lib/avatar';
import DatePicker from '@/components/ui/date-picker';
import { useWishlist } from '@/lib/wishlist-context';
import { getAuthClient, openAuthModal, readStoredCustomer, signOutCustomer, type CustomerUser } from '@/lib/customer-auth';
import {
    EMPTY_PROFILE, daysUntilYearly, loadProfile, profileCompletion, saveProfile, type CustomerProfile,
} from '@/lib/customer-profile';

type Tab = 'details' | 'dates' | 'address' | 'orders';

interface RewardRow { kind: 'birthday' | 'anniversary'; unlocked: boolean; available: boolean; used: boolean }

interface OrderRow {
    orderNumber: string;
    createdAt: string;
    status: string;
    total: number;
    city: string;
    items: { name: string; quantity: number; slug: string; image_url: string }[];
}

const STATUS: Record<string, { label: string; cls: string }> = {
    confirmed: { label: 'Confirmed', cls: 'bg-sky-50 text-sky-700' },
    paid: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700' },
    processing: { label: 'Out for delivery', cls: 'bg-violet-50 text-violet-700' },
    delivered: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700' },
    cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700' },
};

const inr = (n: number) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const inputCls =
    'w-full h-[52px] rounded-xl border border-black/[0.14] bg-white hover:border-black/30 focus:border-[#1c1917] px-4 text-[14px] text-[#1c1917] outline-none transition-colors placeholder:text-[#b3aea5]';

function Group({ label }: { label: string }) {
    return (
        <h3 className="sm:col-span-2 text-[17px] font-semibold text-[#1c1917] tracking-[-0.01em] [&:not(:first-child)]:border-t [&:not(:first-child)]:border-black/[0.07] [&:not(:first-child)]:pt-8 [&:not(:first-child)]:mt-2">
            {label}
        </h3>
    );
}

/** Outlined field with the label sitting on the border. */
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <label className="relative block">
            <span className="absolute -top-[9px] left-3 z-10 px-1.5 bg-white text-[11.5px] font-medium text-[#8a857b] leading-none">{label}</span>
            {children}
            {hint && <span className="block text-[11.5px] text-[#a09b91] mt-1.5 ml-1">{hint}</span>}
        </label>
    );
}

/** Flat section inside the main panel (the panel already has the page title). */
function Card({ subtitle, children, action }: {
    title?: string; subtitle?: string; eyebrow?: string; icon?: React.ElementType; children: React.ReactNode; action?: React.ReactNode;
}) {
    return (
        <section>
            {(subtitle || action) && (
                <div className="flex items-center justify-between gap-3 mb-6">
                    <p className="text-[13.5px] text-[#8a857b]">{subtitle}</p>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

export default function AccountPage() {
    const { count: wishlistCount, openDrawer: openWishlist } = useWishlist();
    const [ready, setReady] = useState(false);
    const [customer, setCustomer] = useState<CustomerUser | null>(null);
    const [profile, setProfile] = useState<CustomerProfile>(EMPTY_PROFILE);
    const [saved, setSaved] = useState<CustomerProfile>(EMPTY_PROFILE);
    const [tab, setTab] = useState<Tab>('details');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');
    const [orders, setOrders] = useState<OrderRow[] | null>(null);
    const [ordersState, setOrdersState] = useState<'idle' | 'loading' | 'error' | 'unavailable'>('idle');
    const [rewards, setRewards] = useState<RewardRow[] | null>(null);
    const [rewardCfg, setRewardCfg] = useState({ percent: 5, minSubtotal: 999 });
    const [pinBusy, setPinBusy] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => {
            const q = new URLSearchParams(window.location.search).get('tab');
            if (q === 'orders' || q === 'dates' || q === 'address') setTab(q);
        }, 0);
        return () => clearTimeout(t);
    }, []);

    const router = useRouter();
    const [avatarBusy, setAvatarBusy] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const load = useCallback(async () => {
        const u = readStoredCustomer();
        if (!u || !(u as { verified?: boolean }).verified) {
            setCustomer(null);
            setReady(true);
            return;
        }
        setCustomer(u);
        const p = await loadProfile(u);
        setProfile(p);
        setSaved(p);
        setReady(true);
    }, []);

    useEffect(() => {
        const t = setTimeout(() => { void load(); }, 0);
        const onChange = () => { void load(); };
        window.addEventListener('ner:auth-changed', onChange);
        return () => { clearTimeout(t); window.removeEventListener('ner:auth-changed', onChange); };
    }, [load]);

    // Orders (only for Google sign-ins: we need a verified account to show someone's orders)
    useEffect(() => {
        if (tab !== 'orders' || !customer || orders !== null) return;
        if (customer.provider !== 'google') { setOrdersState('unavailable'); return; }
        const t = setTimeout(async () => {
            setOrdersState('loading');
            try {
                const { data } = await getAuthClient().auth.getSession();
                const token = data.session?.access_token;
                if (!token) { setOrdersState('unavailable'); return; }
                const res = await fetch('/api/account/orders', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
                const json = await res.json();
                if (!res.ok || !json.success) throw new Error();
                setOrders(json.orders as OrderRow[]);
                setOrdersState('idle');
            } catch {
                setOrdersState('error');
            }
        }, 0);
        return () => clearTimeout(t);
    }, [tab, customer, orders]);

    useEffect(() => {
        if (!ready || customer) return;
        const t = setTimeout(() => openAuthModal(), 250);
        return () => clearTimeout(t);
    }, [ready, customer]);

    useEffect(() => {
        if (customer) return;
        const home = () => router.replace('/');
        window.addEventListener('ner:auth-dismissed', home);
        return () => window.removeEventListener('ner:auth-dismissed', home);
    }, [customer, router]);

    const dirty = useMemo(() => JSON.stringify(profile) !== JSON.stringify(saved), [profile, saved]);
    const completion = profileCompletion(profile);

    const upcoming = useMemo(() => {
        const list: { label: string; days: number }[] = [];
        const add = (label: string, date: string) => { const d = daysUntilYearly(date); if (d !== null) list.push({ label, days: d }); };
        add('Your birthday', profile.birthday);
        add('Your anniversary', profile.anniversary);
        profile.dates.forEach(d => add(d.label, d.date));
        return list.sort((a, b) => a.days - b.days);
    }, [profile.birthday, profile.anniversary, profile.dates]);

    const say = (m: string) => {
        setToast(m);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(''), 3200);
    };

    const set = <K extends keyof CustomerProfile>(k: K, v: CustomerProfile[K]) => { setProfile(p => ({ ...p, [k]: v })); setError(''); };
    const setAddr = (k: keyof CustomerProfile['address'], v: string) => { setProfile(p => ({ ...p, address: { ...p.address, [k]: v } })); setError(''); };

    const callRewards = useCallback(async (method: 'GET' | 'POST') => {
        try {
            const { data } = await getAuthClient().auth.getSession();
            const token = data.session?.access_token;
            if (!token) return null;
            const res = await fetch('/api/account/rewards', { method, headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
            const json = await res.json();
            if (!json?.success) return null;
            setRewardCfg({ percent: json.percent, minSubtotal: json.minSubtotal });
            setRewards(json.rewards as RewardRow[]);
            return json as { unlocked?: string[] };
        } catch {
            return null;
        }
    }, []);

    useEffect(() => {
        if (!customer || customer.provider !== 'google') return;
        const t = setTimeout(() => { void callRewards('POST'); }, 0); // also unlocks rewards for details saved earlier
        return () => clearTimeout(t);
    }, [customer, callRewards]);

    const onPincode = (raw: string) => {
        const pin = raw.replace(/\D/g, '').slice(0, 6);
        setAddr('pincode', pin);
        if (pin.length !== 6) return;
        setPinBusy(true);
        void lookupPincode(pin).then(loc => {
            setPinBusy(false);
            if (!loc) return;
            setProfile(p => p.address.pincode !== pin ? p : ({ ...p, address: { ...p.address, city: loc.city || p.address.city, state: loc.state || p.address.state } }));
        });
    };

    const onPickAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file || !customer || avatarBusy) return;
        setAvatarBusy(true);
        setError('');
        try {
            const url = await changeAvatar(file);
            setCustomer(c => (c ? { ...c, picture: url } : c));
            say('Profile photo updated');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not update your photo.');
        } finally {
            setAvatarBusy(false);
        }
    };

    const onSave = async () => {
        if (!customer || saving) return;
        setSaving(true);
        setError('');
        const res = await saveProfile(customer, profile);
        setSaving(false);
        if (res.error) { setError(res.error); return; }
        setSaved(profile);
        if (customer.provider === 'google' && (profile.birthday || profile.anniversary)) {
            const r = await callRewards('POST');
            if (r?.unlocked?.length) {
                say(`Reward unlocked: ${rewardCfg.percent}% off your next order above ₹${rewardCfg.minSubtotal}`);
                return;
            }
        }
        say('Your profile has been saved');
    };

    const addDate = () => {
        if (profile.dates.length >= 12) return;
        set('dates', [...profile.dates, { id: `d${Date.now()}`, label: '', date: '' }]);
    };

    // dates with an empty label/date are kept in the form but dropped on save by sanitizeProfile
    const onSignOut = async () => { await signOutCustomer(); setCustomer(null); setProfile(EMPTY_PROFILE); setSaved(EMPTY_PROFILE); setOrders(null); };

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'details', label: 'Personal', icon: User },
        { id: 'dates', label: 'Special dates', icon: CalendarHeart },
        { id: 'address', label: 'Address', icon: MapPin },
        { id: 'orders', label: 'Orders', icon: Package },
    ];

    const wrap = 'max-w-[1080px] mx-auto px-4 sm:px-6';

    if (!ready) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center pt-24">
                <Loader2 className="animate-spin text-[#bfa81f]" size={30} />
            </div>
        );
    }

    /* ── Signed out ───────────────────────────────────────────── */
    // Signed out: the login popup opens by itself (see effect above); closing it sends the visitor home.
    if (!customer) return <div className="min-h-screen bg-white" aria-hidden="true" />;

    const first = (profile.fullName || customer.name).split(' ')[0];

    /* ── Signed in ────────────────────────────────────────────── */
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const nav: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: 'details', label: 'My profile', icon: User },
        { id: 'address', label: 'Saved address', icon: MapPin },
        { id: 'dates', label: 'Special dates', icon: CalendarHeart },
        { id: 'orders', label: 'My orders', icon: Package },
    ];
    const current = nav.find(n => n.id === tab)!;
    const itemCls = (active: boolean) =>
        `relative w-full flex items-center gap-3.5 h-[52px] px-5 text-left text-[14px] transition-colors cursor-pointer ${active ? 'bg-[#f6f3ee] text-[#1c1917] font-semibold' : 'text-[#44403c] hover:bg-[#faf8f4] font-medium'}`;

    return (
        <div className="pt-[84px] sm:pt-[104px] pb-28 bg-[#faf9f6] min-h-screen">
            <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
                <nav aria-label="Breadcrumb" className="text-[13px] text-[#8a857b] flex items-center gap-2">
                    <Link href="/" className="hover:text-[#1c1917] transition-colors">Home</Link><span>/</span>
                    <span>My Account</span><span>/</span>
                    <span className="text-[#1c1917] font-medium">{current.label}</span>
                </nav>

                <div className="mt-5 grid lg:grid-cols-[272px_1fr] gap-6 items-start">
                    {/* Sidebar */}
                    <aside className="rounded-3xl bg-white border border-black/[0.06] overflow-hidden lg:sticky lg:top-28">
                        <div className="flex items-center gap-4 px-5 py-5 border-b border-black/[0.06]">
                            {customer.picture ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={customer.picture} alt="" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full object-cover ring-1 ring-black/10" />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-[#1c1917] flex items-center justify-center text-[18px] font-semibold flex-shrink-0" style={{ color: '#ffffff' }}>
                                    {first.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="text-[11.5px] text-[#8a857b]">{greeting}</p>
                                <p className="text-[16px] font-semibold text-[#1c1917] truncate">{first}</p>
                            </div>
                        </div>
                        <div className="flex lg:block overflow-x-auto no-scrollbar divide-x lg:divide-x-0 lg:divide-y divide-black/[0.06]">
                            {nav.map(n => (
                                <button key={n.id} type="button" onClick={() => setTab(n.id)} className={`${itemCls(tab === n.id)} flex-shrink-0 lg:flex-shrink`}>
                                    {tab === n.id && <span className="hidden lg:block absolute left-0 top-0 bottom-0 w-[3px] bg-[#1c1917]" />}
                                    <n.icon size={18} strokeWidth={1.5} className="flex-shrink-0" />
                                    <span className="flex-1 whitespace-nowrap">{n.label}</span>
                                    <ChevronRight size={15} strokeWidth={1.5} className="hidden lg:block text-[#b3aea5]" />
                                </button>
                            ))}
                            <button type="button" onClick={openWishlist} className={`${itemCls(false)} hidden lg:flex`}>
                                <Heart size={18} strokeWidth={1.5} className="flex-shrink-0" />
                                <span className="flex-1">Wishlist</span>
                                <span className="text-[12px] text-[#8a857b] tabular-nums">{wishlistCount}</span>
                            </button>
                            <button type="button" onClick={onSignOut} className={`${itemCls(false)} flex-shrink-0 lg:flex-shrink`} style={{ color: '#8a857b' }}>
                                <LogOut size={18} strokeWidth={1.5} className="flex-shrink-0" />
                                <span className="flex-1 whitespace-nowrap">Log out</span>
                            </button>
                        </div>
                    </aside>

                    {/* Main panel */}
                    <div className="rounded-3xl bg-white border border-black/[0.06] p-5 sm:p-9 min-w-0">
                        <h1 className="font-sans text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] text-[#1c1917] leading-tight">{current.label}</h1>

                        <div className="mt-7 space-y-6">
                            {tab === 'details' && (
                                <>
                                    {/* Hero */}
                <div className="relative overflow-hidden rounded-2xl border border-black/[0.06] bg-gradient-to-br from-[#fffdf5] via-white to-[#f6efd2]">
                    <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full pointer-events-none" style={{ background: 'rgba(191,168,31,0.12)' }} />
                    <div className="relative p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
                        <div className="relative flex-shrink-0 w-[72px] h-[72px]">
                            {customer.picture ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={customer.picture} alt="" referrerPolicy="no-referrer" className="w-[72px] h-[72px] rounded-full object-cover ring-1 ring-black/10" />
                            ) : (
                                <div className="w-[72px] h-[72px] rounded-full bg-[#1c1917] flex items-center justify-center text-2xl font-semibold" style={{ color: '#ffffff' }}>
                                    {first.charAt(0).toUpperCase()}
                                </div>
                            )}
                            {(
                                <>
                                    <button
                                        type="button" onClick={() => fileRef.current?.click()} disabled={avatarBusy}
                                        aria-label="Change profile photo" title="Change photo (up to 2 MB)"
                                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-black/[0.12] shadow-sm flex items-center justify-center text-[#1c1917] hover:bg-[#f6f3ee] transition-colors cursor-pointer disabled:opacity-70"
                                    >
                                        {avatarBusy ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} strokeWidth={1.6} />}
                                    </button>
                                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPickAvatar} />
                                </>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                                                        <h1 className="font-sans text-[26px] sm:text-[30px] font-semibold text-[#1c1917] tracking-tight leading-tight truncate mt-0.5">{first}</h1>
                            <p className="text-[13px] text-[#8a857b] truncate">{customer.email}{customer.provider === 'google' ? ' · Google' : ''}</p>
                            <p className="text-[11.5px] text-[#a09b91] mt-1">Change photo: JPG, PNG or WebP, up to 2 MB</p>
                        </div>
                        <div className="sm:w-44">
                            <div className="flex items-center justify-between text-[11px] text-[#8a857b] mb-2">
                                <span>Profile</span><span className="font-semibold text-[#1c1917] tabular-nums">{completion}%</span>
                            </div>
                            <div className="h-[3px] rounded-full bg-black/[0.07] overflow-hidden">
                                <div className="h-full rounded-full bg-[#1c1917] transition-all duration-700" style={{ width: `${completion}%` }} />
                            </div>
                        </div>
                        
                    </div>

                    {upcoming[0] && upcoming[0].days <= 45 && (
                        <div className="relative border-t border-[#bfa81f]/20 px-6 sm:px-8 py-3.5 flex items-center gap-3">
                            <Cake size={16} strokeWidth={1.6} className="text-[#bfa81f] flex-shrink-0" />
                            <p className="text-[13px] text-[#44403c] flex-1">
                                <b className="font-semibold">{upcoming[0].label}</b> is {upcoming[0].days === 0 ? 'today' : upcoming[0].days === 1 ? 'tomorrow' : `in ${upcoming[0].days} days`}.
                            </p>
                            <Link href="/shop" className="text-[12.5px] font-semibold text-[#1c1917] hover:text-[#bfa81f] inline-flex items-center gap-0.5 transition-colors">Find a gift <ChevronRight size={14} /></Link>
                        </div>
                    )}
                </div>

                {/* Rewards */}
                <div className="mt-5 grid sm:grid-cols-2 gap-4">
                    {(['birthday', 'anniversary'] as const).map(kind => {
                        const r = rewards?.find(x => x.kind === kind);
                        const filled = kind === 'birthday' ? !!profile.birthday : !!profile.anniversary;
                        const isGoogle = customer.provider === 'google';
                        const name = kind === 'birthday' ? 'Birthday' : 'Anniversary';
                        const Icon = kind === 'birthday' ? Cake : Heart;
                        const ready = !!r?.available;
                        const used = !!r?.used;
                        let title = `${name} reward`;
                        let body = `Add your ${kind} for ${rewardCfg.percent}% off, orders above ₹${rewardCfg.minSubtotal}`;
                        let cta: React.ReactNode = <button type="button" onClick={() => setTab('details')} className="text-[12.5px] font-semibold inline-flex items-center gap-1 cursor-pointer" style={{ color: '#e6d36a' }}>Add <ChevronRight size={13} /></button>;
                        if (!isGoogle) { body = `Sign in with Google to claim ${rewardCfg.percent}% off`; cta = null; }
                        else if (ready) { title = `${rewardCfg.percent}% off is yours`; body = `Auto-applied on your next order above ₹${rewardCfg.minSubtotal}`; cta = <Link href="/shop" className="text-[12.5px] font-semibold inline-flex items-center gap-1" style={{ color: '#e6d36a' }}>Shop <ChevronRight size={13} /></Link>; }
                        else if (used) { title = `${name} reward used`; body = 'Enjoyed on a previous order'; cta = null; }
                        else if (filled) { body = 'Save your profile to unlock it.'; cta = null; }
                        return (
                            <div
                                key={kind}
                                className="relative overflow-hidden rounded-2xl px-4 py-3.5 flex items-center gap-3.5"
                                style={{
                                    background: ready ? 'linear-gradient(135deg, #2b2410 0%, #15120c 100%)' : '#1c1917',
                                    border: ready ? '1px solid rgba(230,211,106,0.5)' : '1px solid rgba(255,255,255,0.05)',
                                }}
                            >
                                <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ border: '1px solid rgba(230,211,106,0.35)', background: ready ? 'rgba(191,168,31,0.18)' : 'transparent' }}>
                                    {ready || used ? <Icon size={16} strokeWidth={1.5} style={{ color: '#e6d36a' }} /> : <Lock size={14} strokeWidth={1.5} style={{ color: 'rgba(230,211,106,0.7)' }} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-[13.5px] font-semibold leading-tight" style={{ color: '#ffffff' }}>{title}</h3>
                                    <p className="text-[11.5px] mt-0.5 leading-snug" style={{ color: 'rgba(255,255,255,0.58)' }}>{body}</p>
                                </div>
                                {cta && <div className="flex-shrink-0 [&_a]:text-[11.5px] [&_button]:text-[11.5px]">{cta}</div>}
                            </div>
                        );
                    })}
                </div>

                
                                </>
                            )}

                            {tab === 'details' && (
                            <Card eyebrow="Profile" title="Personal details" subtitle="Used to fill your checkout automatically" icon={User}>
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <Group label="Basic info" />
                                    <Field label="Full name">
                                        <input className={inputCls} value={profile.fullName} onChange={e => set('fullName', e.target.value)} placeholder="Your name" maxLength={80} />
                                    </Field>
                                    <Field label="Email" hint="From your login. It can't be changed here.">
                                        <input className={`${inputCls} bg-gray-50 text-[#777]`} value={customer.email} readOnly />
                                    </Field>
                                    <Field label="Mobile number" hint="For delivery updates. No OTP needed.">
                                        <div className="relative">
                                            <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888]" />
                                            <input
                                                className={`${inputCls} pl-10`} inputMode="numeric" value={profile.phone}
                                                onChange={e => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210"
                                            />
                                        </div>
                                    </Field>
                                    <Field label="Gender (optional)">
                                        <select className={inputCls} value={profile.gender} onChange={e => set('gender', e.target.value as CustomerProfile['gender'])}>
                                            <option value="">Prefer not to say</option>
                                            <option value="female">Female</option>
                                            <option value="male">Male</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </Field>
                                    <Group label="Additional info" />
                                    <Field label="Birthday (optional)">
                                        <DatePicker outlined value={profile.birthday} max={new Date().toISOString().slice(0, 10)} onChange={v => set('birthday', v)} placeholder="Select birthday" />
                                    </Field>
                                    <Field label="Anniversary (optional)">
                                        <DatePicker outlined value={profile.anniversary} onChange={v => set('anniversary', v)} placeholder="Select anniversary" />
                                    </Field>
                                </div>
                                <label className="mt-8 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#fcfbf9] to-[#f7f3e6] border border-[#bfa81f]/20 p-5 cursor-pointer">
                                    <span className="flex-1 text-[13px] text-[#57534e] leading-relaxed">
                                        <b className="block text-[14px] font-semibold text-[#1c1917] mb-0.5">Offers &amp; gift ideas</b>
                                        Thoughtful suggestions around your special dates. Change it any time.
                                    </span>
                                    <input type="checkbox" checked={profile.offersOptIn} onChange={e => set('offersOptIn', e.target.checked)} className="sr-only peer" />
                                    <span className="relative w-12 h-7 rounded-full bg-black/15 peer-checked:bg-[#1c1917] transition-colors flex-shrink-0 after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:w-[22px] after:h-[22px] after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
                                </label>
                            </Card>
                        )}

                        {tab === 'dates' && (
                            <Card
                                eyebrow="Remember"
                                title="Special dates"
                                subtitle="Birthdays and anniversaries of the people you love"
                                icon={CalendarHeart}
                                action={
                                    <button type="button" onClick={addDate} disabled={profile.dates.length >= 12} className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-black/15 hover:border-[#1c1917] text-[12px] font-semibold text-[#1c1917] disabled:opacity-40 transition-colors cursor-pointer">
                                        <Plus size={13} /> Add
                                    </button>
                                }
                            >
                                {profile.birthday || profile.anniversary ? (
                                    <div className="grid sm:grid-cols-2 gap-3 mb-4">
                                        {[{ l: 'Your birthday', d: profile.birthday, i: Cake }, { l: 'Your anniversary', d: profile.anniversary, i: Heart }].filter(x => x.d).map(x => {
                                            const days = daysUntilYearly(x.d);
                                            return (
                                                <div key={x.l} className="flex items-center gap-3 rounded-2xl border border-[#bfa81f]/20 bg-gradient-to-br from-[#fffdf5] to-[#f7f3e6] p-4">
                                                    <x.i size={17} strokeWidth={1.6} className="text-[#8a857b]" />
                                                    <div className="flex-1 min-w-0"><p className="text-[13px] font-bold text-[#111]">{x.l}</p><p className="text-[11.5px] text-[#777]">{new Date(x.d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</p></div>
                                                    {days !== null && <span className="text-[11px] font-bold text-[#bfa81f]">{days === 0 ? 'Today' : `${days}d`}</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : null}

                                {profile.dates.length === 0 ? (
                                    <div className="text-center py-14 border border-dashed border-[#bfa81f]/40 rounded-2xl bg-gradient-to-b from-[#fffdf7] to-white">
                                        <Gift size={22} strokeWidth={1.5} className="mx-auto text-[#a8a196]" />
                                        <p className="mt-4 text-[15px] font-semibold text-[#1c1917]">Never miss a gift moment</p>
                                        <p className="text-[12.5px] text-[#9a958b] mt-1.5">Add a birthday, an anniversary, a friend&apos;s big day.</p>
                                        <button type="button" onClick={addDate} className="mt-5 inline-flex items-center gap-1.5 h-10 px-6 rounded-full bg-[#1c1917] hover:bg-black text-[12.5px] font-semibold tracking-wide transition-colors cursor-pointer" style={{ color: '#ffffff' }}>Add a date</button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {profile.dates.map((d, i) => {
                                            const days = daysUntilYearly(d.date);
                                            return (
                                                <div key={d.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_220px_auto] gap-3 items-center rounded-2xl border border-black/[0.06] bg-gradient-to-br from-white to-[#fcfbf9] p-3 sm:p-3.5">
                                                    <input className={inputCls} placeholder="e.g. Mom's birthday" value={d.label} maxLength={60}
                                                        onChange={e => set('dates', profile.dates.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
                                                    <DatePicker outlined className="col-start-1 sm:col-start-auto" align="right" value={d.date} placeholder="Select date" onChange={v => set('dates', profile.dates.map((x, j) => j === i ? { ...x, date: v } : x))} />
                                                    <div className="flex items-center gap-2 row-start-1 col-start-2 sm:row-start-auto sm:col-start-auto">
                                                        {days !== null && <span className="hidden sm:inline text-[11px] font-bold text-[#bfa81f] w-10 text-right">{days === 0 ? 'Today' : `${days}d`}</span>}
                                                        <button type="button" onClick={() => set('dates', profile.dates.filter((_, j) => j !== i))} aria-label="Remove date" className="w-10 h-10 rounded-full flex items-center justify-center text-[#999] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"><Trash2 size={16} /></button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </Card>
                        )}

                        {tab === 'address' && (
                            <Card eyebrow="Delivery" title="Delivery address" subtitle="Your usual address in Kolkata" icon={MapPin}>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2"><Field label="Address line 1"><input className={inputCls} value={profile.address.line1} onChange={e => setAddr('line1', e.target.value)} placeholder="Flat / house no., building, street" maxLength={160} /></Field></div>
                                    <div className="sm:col-span-2"><Field label="Address line 2 (optional)"><input className={inputCls} value={profile.address.line2} onChange={e => setAddr('line2', e.target.value)} placeholder="Area, locality" maxLength={160} /></Field></div>
                                    <Field label="Landmark (optional)"><input className={inputCls} value={profile.address.landmark} onChange={e => setAddr('landmark', e.target.value)} placeholder="Near…" maxLength={100} /></Field>
                                    <Field label="Pincode" hint={pinBusy ? 'Finding your city and state…' : 'City and state fill in automatically.'}><div className="relative"><input className={inputCls} inputMode="numeric" value={profile.address.pincode} onChange={e => onPincode(e.target.value)} placeholder="700040" />{pinBusy && <Loader2 size={15} className="animate-spin absolute right-4 top-1/2 -translate-y-1/2 text-[#bfa81f]" />}</div></Field>
                                    <Field label="City"><input className={inputCls} value={profile.address.city} onChange={e => setAddr('city', e.target.value)} maxLength={60} /></Field>
                                    <Field label="State"><input className={inputCls} value={profile.address.state} onChange={e => setAddr('state', e.target.value)} maxLength={60} /></Field>
                                </div>
                            </Card>
                        )}

                        {tab === 'orders' && (
                            <Card eyebrow="History" title="My orders" subtitle="Everything you've ordered with this email" icon={Package}>
                                {ordersState === 'loading' || (orders === null && ordersState === 'idle') ? (
                                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-[#bfa81f]" /></div>
                                ) : ordersState === 'unavailable' ? (
                                    <div className="text-center py-8">
                                        <p className="text-[14px] font-bold text-[#111]">Order history needs a Google login</p>
                                        <p className="text-[12.5px] text-[#777] mt-1 max-w-sm mx-auto">You can still follow any order with its order number.</p>
                                        <Link href="/track-order" className="mt-4 inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1c1917] text-[13px] font-bold" style={{ color: '#ffffff' }}><Truck size={14} /> Track an order</Link>
                                    </div>
                                ) : ordersState === 'error' ? (
                                    <div className="text-center py-8">
                                        <AlertCircle className="mx-auto text-rose-500" />
                                        <p className="text-[13px] text-[#555] mt-2">We couldn&apos;t load your orders.</p>
                                        <button type="button" onClick={() => { setOrders(null); setOrdersState('idle'); }} className="mt-3 text-[13px] font-bold text-[#bfa81f] underline cursor-pointer">Try again</button>
                                    </div>
                                ) : orders && orders.length === 0 ? (
                                    <div className="text-center py-10">
                                        <Package size={30} className="mx-auto text-[#bfa81f]" />
                                        <p className="mt-3 text-[14px] font-bold text-[#111]">No orders yet</p>
                                        <Link href="/shop" className="mt-4 inline-flex h-10 items-center px-5 rounded-full bg-[#bfa81f] text-[13px] font-bold" style={{ color: '#ffffff' }}>Start shopping</Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {(orders || []).map(o => {
                                            const st = STATUS[o.status] || { label: o.status, cls: 'bg-gray-100 text-gray-700' };
                                            return (
                                                <div key={o.orderNumber} className="rounded-xl border border-black/[0.06] p-5">
                                                    <div className="flex items-center justify-between gap-3 flex-wrap">
                                                        <div><p className="text-[14px] font-extrabold text-[#111]">{o.orderNumber}</p><p className="text-[11.5px] text-[#777]">{fmtDate(o.createdAt)}{o.city ? ` · ${o.city}` : ''}</p></div>
                                                        <span className={`px-3 h-6 inline-flex items-center rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                                                    </div>
                                                    <div className="mt-3 flex items-center gap-2.5">
                                                        <div className="flex -space-x-2">
                                                            {o.items.slice(0, 4).map((it, i) => (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img key={i} src={it.image_url || '/placeholder.webp'} alt={it.name} loading="lazy" className="w-11 h-11 rounded-full object-cover border-2 border-white bg-gray-100"
                                                                    onError={e => { (e.currentTarget as HTMLImageElement).src = '/placeholder.webp'; }} />
                                                            ))}
                                                        </div>
                                                        <p className="text-[12.5px] text-[#555] flex-1 min-w-0 truncate">{o.items.map(i => `${i.quantity}× ${i.name}`).join(', ')}</p>
                                                    </div>
                                                    <div className="mt-3 pt-3 border-t border-black/[0.06] flex items-center justify-between">
                                                        <p className="text-[14px] font-extrabold text-[#111] tabular-nums">{inr(o.total)}</p>
                                                        <Link href={`/track-order?order=${encodeURIComponent(o.orderNumber)}`} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#bfa81f] hover:underline">Track order <ChevronRight size={14} /></Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </Card>
                        )}

                        {error && (
                            <div className="rounded-[12px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-semibold px-4 py-3 flex items-center gap-2"><AlertCircle size={15} /> {error}</div>
                        )}
                    
                        </div>
                    </div>
                </div>
            </div>

            {/* Sticky save bar */}
            {tab !== 'orders' && (
                <div className={`fixed left-0 right-0 bottom-0 z-[60] transition-transform duration-300 ${dirty ? 'translate-y-0' : 'translate-y-full'}`}>
                    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 pb-4">
                        <div className="rounded-[18px] bg-[#1c1917] shadow-[0_14px_40px_-10px_rgba(0,0,0,0.5)] px-4 sm:px-5 py-3 flex items-center gap-3">
                            <p className="flex-1 text-[13px] font-semibold" style={{ color: '#ffffff' }}>You have unsaved changes</p>
                            <button type="button" onClick={() => { setProfile(saved); setError(''); }} className="h-10 px-4 rounded-full text-[12.5px] font-bold cursor-pointer" style={{ color: 'rgba(255,255,255,0.75)' }}>Discard</button>
                            <button type="button" onClick={onSave} disabled={saving} className="h-10 px-6 rounded-full bg-[#bfa81f] hover:bg-[#a89216] text-[13px] font-bold inline-flex items-center gap-2 disabled:opacity-70 cursor-pointer" style={{ color: '#ffffff' }}>
                                {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} {saving ? 'Saving…' : 'Save changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70]">
                    <div className="rounded-full bg-[#16a34a] px-5 h-11 inline-flex items-center gap-2 shadow-xl" role="status">
                        <Check size={15} style={{ color: '#fff' }} /><span className="text-[13px] font-semibold" style={{ color: '#fff' }}>{toast}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
