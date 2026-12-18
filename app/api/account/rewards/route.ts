import { NextResponse } from 'next/server';
import { REWARD_MIN_SUBTOTAL, REWARD_PERCENT, getRewardStatus, unlockFromProfile, verifyCustomer } from '@/lib/rewards';

export const dynamic = 'force-dynamic';

const meta = { percent: REWARD_PERCENT, minSubtotal: REWARD_MIN_SUBTOTAL };

/** Current reward status for the signed-in (Google-verified) customer. */
export async function GET(request: Request) {
    const user = await verifyCustomer(request);
    if (!user) return NextResponse.json({ success: false, error: 'Please sign in.' }, { status: 401 });
    return NextResponse.json({ success: true, ...meta, rewards: await getRewardStatus(user) });
}

/** Called after the customer saves their profile: unlocks rewards for birthday / anniversary now on file. */
export async function POST(request: Request) {
    const user = await verifyCustomer(request);
    if (!user) return NextResponse.json({ success: false, error: 'Please sign in.' }, { status: 401 });
    try {
        const unlocked = await unlockFromProfile(user);
        // re-read so the response reflects what was just written
        const fresh = unlocked.length ? { ...user, app_metadata: { ...(user.app_metadata || {}), rewards: { ...((user.app_metadata as any)?.rewards || {}), ...Object.fromEntries(unlocked.map(k => [k, { unlockedAt: new Date().toISOString() }])) } } } : user;
        return NextResponse.json({ success: true, ...meta, unlocked, rewards: await getRewardStatus(fresh as typeof user) });
    } catch {
        return NextResponse.json({ success: false, error: 'Could not update rewards.' }, { status: 500 });
    }
}
