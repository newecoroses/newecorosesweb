/**
 * POST /api/analytics/track
 *
 * Public endpoint — receives events from the website (anonymous users).
 * Uses the Supabase service role key (server-side only) so it bypasses RLS.
 *
 * Designed for sendBeacon: returns 204 No Content as quickly as possible.
 * All writes happen after the response is sent via Promise chain.
 *
 * Performance:
 * - Single INSERT into analytics_events
 * - RPC call to upsert analytics_daily (pre-aggregated counters)
 * - RPC call to upsert analytics_product_stats (product-level tracking)
 * All three run in parallel via Promise.all.
 */

import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Visitor location.
 * 1. Use the host's geo headers when present (Vercel / Cloudflare).
 * 2. Otherwise (e.g. Render) look the city up from the visitor's IP address with a
 *    free IP-geolocation service. The IP itself is never stored — only city / state / country.
 * Results are cached in memory per IP so repeat page views don't trigger new lookups.
 */
type Loc = { city: string | null; region: string | null; country: string | null };
const EMPTY_LOC: Loc = { city: null, region: null, country: null };
const ipCache = new Map<string, { loc: Loc; at: number }>();
const IP_TTL_MS = 6 * 60 * 60 * 1000;

function clientIp(request: Request): string | null {
    const h = request.headers;
    const raw =
        h.get('cf-connecting-ip') ||
        h.get('true-client-ip') ||
        h.get('x-real-ip') ||
        (h.get('x-forwarded-for') || '').split(',')[0] ||
        '';
    const ip = raw.trim();
    if (!ip) return null;
    // skip local / private addresses
    if (/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fc|fd|169\.254\.)/i.test(ip)) return null;
    return ip;
}

async function readLocation(request: Request): Promise<Loc> {
    const h = request.headers;
    const dec = (v: string | null) => {
        if (!v) return null;
        try {
            return decodeURIComponent(v).trim().slice(0, 80) || null;
        } catch {
            return v.trim().slice(0, 80) || null;
        }
    };
    const city = dec(h.get('x-vercel-ip-city')) ?? dec(h.get('cf-ipcity'));
    if (city) {
        return {
            city,
            region: dec(h.get('x-vercel-ip-country-region')) ?? dec(h.get('cf-region-code')) ?? dec(h.get('cf-region')),
            country: dec(h.get('x-vercel-ip-country')) ?? dec(h.get('cf-ipcountry')),
        };
    }

    const ip = clientIp(request);
    if (!ip) return EMPTY_LOC;

    const hit = ipCache.get(ip);
    if (hit && Date.now() - hit.at < IP_TTL_MS) return hit.loc;

    try {
        const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,city,region,country_code`, {
            signal: AbortSignal.timeout(2500),
            cache: 'no-store',
        });
        if (!res.ok) return EMPTY_LOC;
        const j = await res.json();
        if (!j?.success) return EMPTY_LOC;
        const loc: Loc = {
            city: j.city ? String(j.city).slice(0, 80) : null,
            region: j.region ? String(j.region).slice(0, 80) : null,
            country: j.country_code ? String(j.country_code).slice(0, 8) : null,
        };
        if (ipCache.size > 5000) ipCache.clear();
        ipCache.set(ip, { loc, at: Date.now() });
        return loc;
    } catch {
        return EMPTY_LOC;
    }
}

interface TrackPayload {
    event_type: 'pageview' | 'enquiry';
    page_url?: string;
    product_id?: string;
    product_name?: string;
    session_id?: string;
    device_type?: string;
    browser?: string;
    referrer?: string;
    hour?: number;
}

export async function POST(request: Request) {
    try {
        const body: TrackPayload = await request.json();

        // Validate event type
        if (!body.event_type || !['pageview', 'enquiry'].includes(body.event_type)) {
            return new NextResponse(null, { status: 204 });
        }

        // Cast to any to bypass strict Supabase generated types
        // (new tables are not yet in the auto-generated schema)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const db = getSupabaseAdmin() as any;
        const today = new Date().toISOString().split('T')[0];
        const hour = body.hour ?? new Date().getHours();

        // ── Insert raw event ───────────────────────────────────────────────
        const baseRow = {
            event_type: body.event_type,
            page_url: body.page_url?.slice(0, 2000) ?? null,
            product_id: body.product_id || null,
            product_name: body.product_name?.slice(0, 200) || null,
            session_id: body.session_id?.slice(0, 100) || null,
            device_type: body.device_type || null,
            browser: body.browser?.slice(0, 50) || null,
            referrer: body.referrer?.slice(0, 500) || null,
            hour,
        };
        // Try with location first; if the location columns have not been added to the
        // table yet, fall back to the plain row so tracking never breaks.
        const eventInsert: Promise<unknown> = (async () => {
            const location = await readLocation(request);
            if (location.city || location.country) {
                const { error } = await db.from('analytics_events').insert({ ...baseRow, ...location });
                if (!error) return;
            }
            await db.from('analytics_events').insert(baseRow);
        })();

        // ── Upsert daily aggregates via RPC ────────────────────────────────
        const isPageview = body.event_type === 'pageview';
        const dailyUpsert = db.rpc('upsert_analytics_daily', {
            p_date: today,
            p_pageviews: isPageview ? 1 : 0,
            p_enquiries: isPageview ? 0 : 1,
        });

        // ── Upsert product stats ───────────────────────────────────────────
        const promises: Promise<unknown>[] = [
            eventInsert,
            dailyUpsert.then ? dailyUpsert : Promise.resolve(),
        ];

        if (body.event_type === 'enquiry' && body.product_id) {
            const rpc = db.rpc('upsert_product_stat_enquiry', {
                p_product_id: body.product_id,
                p_product_name: body.product_name || '',
            });
            if (rpc.then) promises.push(rpc);
        } else if (body.event_type === 'pageview' && body.product_id) {
            const rpc = db.rpc('upsert_product_stat_view', {
                p_product_id: body.product_id,
                p_product_name: body.product_name || '',
            });
            if (rpc.then) promises.push(rpc);
        }

        // Fire all writes in parallel without awaiting — respond immediately
        Promise.all(promises).catch(() => {});

        return new NextResponse(null, { status: 204 });
    } catch {
        return new NextResponse(null, { status: 204 });
    }
}
