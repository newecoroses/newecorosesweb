import { NextResponse } from 'next/server';
import { cloudinaryConfig, signParams } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

// Simple in-memory throttle: 10 signatures per 10 minutes per IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
    const now = Date.now();
    const list = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
    list.push(now);
    hits.set(ip, list);
    return list.length > 10;
}

/**
 * Returns a signed upload ticket. The browser uploads straight to Cloudinary,
 * so photos/videos never pass through this server. The secret never leaves it.
 * Uploads land in a "pending" folder; nothing shows on the site until approved.
 */
export async function POST(request: Request) {
    const cfg = cloudinaryConfig();
    if (!cfg.ready) {
        return NextResponse.json({ success: false, error: 'Media uploads are not configured yet.' }, { status: 503 });
    }
    const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    if (limited(ip)) return NextResponse.json({ success: false, error: 'Too many uploads. Try again later.' }, { status: 429 });

    let kind: 'image' | 'video' = 'image';
    try {
        const body = await request.json();
        if (body?.kind === 'video') kind = 'video';
    } catch { /* default image */ }

    const timestamp = Math.floor(Date.now() / 1000);
    const params: Record<string, string | number> = {
        timestamp,
        folder: 'new-eco-roses/reviews-pending',
        allowed_formats: kind === 'video' ? 'mp4,mov,webm' : 'jpg,jpeg,png,webp,heic',
    };
    const signature = signParams(params, cfg.apiSecret);

    return NextResponse.json({
        success: true,
        cloudName: cfg.cloudName,
        apiKey: cfg.apiKey,
        resourceType: kind,
        maxBytes: kind === 'video' ? 25 * 1024 * 1024 : 5 * 1024 * 1024,
        params,
        signature,
    });
}
