import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cloudinaryConfig } from '@/lib/cloudinary';
import { upsertCustomer } from '@/lib/customer-registry';
import { verifiedEmail } from '@/lib/customer-token';

export const dynamic = 'force-dynamic';

/** Saves the customer's profile photo URL in the customer database (after a successful Cloudinary upload). */
export async function POST(request: Request) {
    const who = await verifiedEmail(request);
    if (!who) return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });

    const cfg = cloudinaryConfig();
    let url = '';
    try { url = String((await request.json())?.url || ''); } catch { /* invalid */ }

    // Only accept a photo that lives in this customer's own slot on our Cloudinary account.
    const id = `avatar_${crypto.createHash('sha1').update(`avatar:${who.email}`).digest('hex').slice(0, 20)}`;
    const ok = cfg.cloudName && url.startsWith(`https://res.cloudinary.com/${cfg.cloudName}/`) && url.includes(`/new-eco-roses/avatars/${id}`);
    if (!ok) return NextResponse.json({ success: false, error: 'Invalid photo.' }, { status: 400 });

    const saved = await upsertCustomer({ email: who.email, picture: url, source: 'account', provider: who.user ? 'google' : 'email' });
    return NextResponse.json({ success: true, saved });
}
