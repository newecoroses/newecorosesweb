import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cloudinaryConfig, signParams } from '@/lib/cloudinary';
import { verifiedEmail } from '@/lib/customer-token';

export const dynamic = 'force-dynamic';

/**
 * Signed upload ticket for a customer's profile photo.
 * Only a verified customer (Google sign-in or verified email code) can ask for one, and the photo always lands on a fixed
 * id derived from their email, so each customer has exactly one photo and can only replace their own.
 */
export async function POST(request: Request) {
    const cfg = cloudinaryConfig();
    if (!cfg.ready) return NextResponse.json({ success: false, error: 'Photo uploads are not available yet.' }, { status: 503 });

    const who = await verifiedEmail(request);
    if (!who) return NextResponse.json({ success: false, error: 'Please sign in again.' }, { status: 401 });

    const params: Record<string, string | number> = {
        timestamp: Math.floor(Date.now() / 1000),
        folder: 'new-eco-roses/avatars',
        public_id: `avatar_${crypto.createHash('sha1').update(`avatar:${who.email}`).digest('hex').slice(0, 20)}`,
        overwrite: 'true',
        invalidate: 'true',
        allowed_formats: 'jpg,jpeg,png,webp',
    };
    return NextResponse.json({
        success: true,
        cloudName: cfg.cloudName,
        apiKey: cfg.apiKey,
        params,
        signature: signParams(params, cfg.apiSecret),
    });
}
