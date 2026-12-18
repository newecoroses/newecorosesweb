import { NextResponse } from 'next/server';
import { upsertCustomer } from '@/lib/customer-registry';
import { verifyCustomer } from '@/lib/rewards';

export const dynamic = 'force-dynamic';

/**
 * Saves the signed-in customer to the customer registry.
 * Identity and details come from the verified Supabase session, never from the request body,
 * so nobody can write someone else's record.
 */
export async function POST(request: Request) {
    const user = await verifyCustomer(request);
    if (!user) return NextResponse.json({ success: false, error: 'Please sign in.' }, { status: 401 });

    let event: 'login' | 'profile' = 'profile';
    try { event = (await request.json())?.event === 'login' ? 'login' : 'profile'; } catch { /* default */ }

    const um = (user.user_metadata || {}) as Record<string, unknown>;
    const profile = (um.profile && typeof um.profile === 'object' ? um.profile : {}) as Record<string, unknown>;
    const s = (v: unknown) => (typeof v === 'string' ? v : '');

    const saved = await upsertCustomer({
        email: user.email,
        name: s(profile.fullName) || s(um.full_name) || s(um.name),
        phone: s(profile.phone) || s(um.mobile),
        picture: s(um.custom_avatar) || s(um.avatar_url) || s(um.picture),
        provider: 'google',
        source: 'account',
        authUserId: user.id,
        login: event === 'login',
        data: {
            birthday: s(profile.birthday),
            anniversary: s(profile.anniversary),
            gender: s(profile.gender),
            address: profile.address,
            dates: profile.dates,
            offersOptIn: profile.offersOptIn === true,
        },
    });
    return NextResponse.json({ success: true, saved });
}
