/**
 * Birthday & anniversary rewards — SERVER SIDE ONLY.
 *
 * A customer who adds their birthday (and/or anniversary) to a verified Google account unlocks a
 * one-time 5% discount for each, usable on a later order whose subtotal is above ₹999.
 * State lives in Supabase `app_metadata.rewards`, which only the server (service role) can write,
 * so it cannot be edited from the browser.
 */
import { createClient, type User } from '@supabase/supabase-js';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { findOrder } from '@/lib/order-cache';

export const REWARD_PERCENT = 5;
export const REWARD_MIN_SUBTOTAL = 999; // subtotal must be ABOVE this

export type RewardKind = 'birthday' | 'anniversary';

interface RewardEntry { unlockedAt?: string; usedOrder?: string; usedAt?: string }
type RewardsMeta = Partial<Record<RewardKind, RewardEntry>>;

export interface RewardStatus {
    kind: RewardKind;
    unlocked: boolean;
    available: boolean;   // unlocked and not used on a live order
    used: boolean;
}

const isDate = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(+new Date(v));

export async function verifyCustomer(request: Request): Promise<User | null> {
    const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!token || !url || !anon) return null;
    const { data, error } = await createClient(url, anon, { auth: { persistSession: false } }).auth.getUser(token);
    if (error || !data.user?.email || !data.user.email_confirmed_at) return null;
    return data.user;
}

const readMeta = (user: User): RewardsMeta => ((user.app_metadata as Record<string, unknown> | undefined)?.rewards as RewardsMeta) || {};

async function entryIsLive(entry: RewardEntry | undefined): Promise<boolean> {
    // an entry counts as "used" unless the order it was spent on failed payment or was cancelled
    if (!entry?.usedOrder) return false;
    try {
        const o = await findOrder(entry.usedOrder);
        if (!o) return false;
        return !(o.status === 'payment_failed' || o.status === 'cancelled');
    } catch {
        return true;
    }
}

export async function getRewardStatus(user: User): Promise<RewardStatus[]> {
    const meta = readMeta(user);
    const out: RewardStatus[] = [];
    for (const kind of ['birthday', 'anniversary'] as RewardKind[]) {
        const e = meta[kind];
        const unlocked = !!e?.unlockedAt;
        const used = unlocked ? await entryIsLive(e) : false;
        out.push({ kind, unlocked, used, available: unlocked && !used });
    }
    return out;
}

/** Unlock rewards for details the customer has saved on their account. Returns kinds newly unlocked. */
export async function unlockFromProfile(user: User): Promise<RewardKind[]> {
    const profile = ((user.user_metadata as Record<string, unknown> | undefined)?.profile || {}) as Record<string, unknown>;
    const meta = readMeta(user);
    const fresh: RewardKind[] = [];
    const next: RewardsMeta = { ...meta };
    for (const kind of ['birthday', 'anniversary'] as RewardKind[]) {
        if (!meta[kind]?.unlockedAt && isDate(profile[kind])) {
            next[kind] = { ...(meta[kind] || {}), unlockedAt: new Date().toISOString() };
            fresh.push(kind);
        }
    }
    if (fresh.length) {
        const admin = getSupabaseAdmin();
        await admin.auth.admin.updateUserById(user.id, {
            app_metadata: { ...(user.app_metadata || {}), rewards: next },
        });
    }
    return fresh;
}

export function rewardDiscount(subtotal: number, count: number): number {
    if (!(subtotal > REWARD_MIN_SUBTOTAL) || count <= 0) return 0;
    return Math.round(subtotal * (REWARD_PERCENT / 100) * count);
}

/** Mark the available rewards as spent on an order. */
export async function consumeRewards(user: User, orderNumber: string, kinds: RewardKind[]): Promise<void> {
    if (!kinds.length) return;
    const meta = { ...readMeta(user) };
    for (const k of kinds) meta[k] = { ...(meta[k] || {}), usedOrder: orderNumber, usedAt: new Date().toISOString() };
    await getSupabaseAdmin().auth.admin.updateUserById(user.id, {
        app_metadata: { ...(user.app_metadata || {}), rewards: meta },
    });
}
