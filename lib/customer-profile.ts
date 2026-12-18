'use client';

import { getAuthClient, normalizePhone, persistCustomer, readStoredCustomer, syncCustomerToServer, type CustomerUser } from '@/lib/customer-auth';

export interface ImportantDate {
    id: string;
    label: string; // e.g. Mom's birthday
    date: string;  // YYYY-MM-DD
}

export interface CustomerProfile {
    fullName: string;
    phone: string;
    birthday: string;
    anniversary: string;
    gender: '' | 'female' | 'male' | 'other';
    address: { line1: string; line2: string; landmark: string; city: string; state: string; pincode: string };
    dates: ImportantDate[];
    offersOptIn: boolean;
}

export const EMPTY_PROFILE: CustomerProfile = {
    fullName: '',
    phone: '',
    birthday: '',
    anniversary: '',
    gender: '',
    address: { line1: '', line2: '', landmark: '', city: 'Kolkata', state: 'West Bengal', pincode: '' },
    dates: [],
    offersOptIn: false,
};

const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(+new Date(v));

/** Clean anything that comes from storage / the account before it reaches the UI. */
export function sanitizeProfile(raw: unknown, user: CustomerUser): CustomerProfile {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const a = (r.address && typeof r.address === 'object' ? r.address : {}) as Record<string, unknown>;
    const dates = Array.isArray(r.dates) ? r.dates : [];
    const birthday = str(r.birthday, 10);
    const anniversary = str(r.anniversary, 10);
    return {
        fullName: str(r.fullName, 80) || user.name,
        phone: normalizePhone(str(r.phone, 20)) || user.phone || '',
        birthday: isDate(birthday) ? birthday : '',
        anniversary: isDate(anniversary) ? anniversary : '',
        gender: r.gender === 'female' || r.gender === 'male' || r.gender === 'other' ? r.gender : '',
        address: {
            line1: str(a.line1, 160),
            line2: str(a.line2, 160),
            landmark: str(a.landmark, 100),
            city: str(a.city, 60) || 'Kolkata',
            state: str(a.state, 60) || 'West Bengal',
            pincode: str(a.pincode, 6).replace(/\D/g, ''),
        },
        dates: dates
            .slice(0, 12)
            .map((d: unknown, i: number) => {
                const x = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>;
                return { id: str(x.id, 30) || `d${i}`, label: str(x.label, 60), date: str(x.date, 10) };
            })
            .filter(d => d.label && isDate(d.date)),
        offersOptIn: r.offersOptIn === true,
    };
}

const localKey = (email: string) => `ner_profile:${email.toLowerCase()}`;

function readLocal(user: CustomerUser): unknown {
    try {
        const raw = localStorage.getItem(localKey(user.email));
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

/** Google customers: details live on their account (any device). Others: this device only. */
export async function loadProfile(user: CustomerUser): Promise<CustomerProfile> {
    let source: unknown = readLocal(user);
    if (user.provider === 'google') {
        try {
            const { data } = await getAuthClient().auth.getUser();
            const remote = (data.user?.user_metadata as Record<string, unknown> | undefined)?.profile;
            if (remote) source = remote;
        } catch {
            /* offline: fall back to the local copy */
        }
    }
    return sanitizeProfile(source, user);
}

export async function saveProfile(user: CustomerUser, profile: CustomerProfile): Promise<{ error?: string }> {
    const clean = sanitizeProfile(profile, user);
    if (profile.phone && !normalizePhone(profile.phone)) return { error: 'Please enter a valid 10-digit mobile number.' };
    if (clean.address.pincode && clean.address.pincode.length !== 6) return { error: 'Pincode must be 6 digits.' };
    if (clean.birthday && new Date(clean.birthday) > new Date()) return { error: 'Birthday cannot be in the future.' };
    if (!clean.fullName || clean.fullName.length < 2) return { error: 'Please enter your name.' };

    try {
        localStorage.setItem(localKey(user.email), JSON.stringify(clean));
    } catch {
        /* storage blocked */
    }

    if (user.provider === 'google') {
        const { error } = await getAuthClient().auth.updateUser({
            data: { profile: clean, full_name: clean.fullName, mobile: clean.phone || undefined },
        });
        if (error) return { error: 'Saved on this device, but could not update your account. Please try again.' };
    }

    if (user.provider === 'google') await syncCustomerToServer('profile');

    // keep cart / checkout prefill in step with the profile
    const current = readStoredCustomer() || user;
    persistCustomer({ ...current, name: clean.fullName, phone: clean.phone || current.phone });
    return {};
}

export function profileCompletion(p: CustomerProfile): number {
    const checks = [
        !!p.fullName, !!p.phone, !!p.birthday, !!p.anniversary, !!p.gender,
        !!p.address.line1 && p.address.pincode.length === 6, p.dates.length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** Days until the next yearly occurrence of a date (0 = today). */
export function daysUntilYearly(date: string): number | null {
    if (!isDate(date)) return null;
    const d = new Date(date);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), d.getMonth(), d.getDate());
    if (next < today) next = new Date(now.getFullYear() + 1, d.getMonth(), d.getDate());
    return Math.round((+next - +today) / 86400000);
}
