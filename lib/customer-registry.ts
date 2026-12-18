/**
 * Persistent customer registry (Supabase table `ner_customers`) — SERVER SIDE ONLY.
 * Every sign-in, profile update, online order and in-store check-in is saved here so the admin
 * and staff panels always show real, durable customers. Failures never break login or checkout.
 */
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import type { CustomerRecord } from '@/lib/customer-store';

const TABLE = 'ner_customers';

export interface RegistryInput {
    email?: string;
    phone?: string;
    name?: string;
    picture?: string;
    provider?: string;
    source: 'account' | 'online' | 'reception' | 'in-store';
    authUserId?: string;
    login?: boolean;
    data?: Record<string, unknown>;
}

interface Row {
    key: string;
    email: string | null;
    phone: string | null;
    name: string | null;
    picture: string | null;
    provider: string | null;
    source: string;
    auth_user_id: string | null;
    data: Record<string, unknown> | null;
    login_count: number;
    last_login_at: string | null;
    created_at: string;
    updated_at: string;
}

const last10 = (p?: string) => (p || '').replace(/\D/g, '').slice(-10);
const clean = (v?: string) => (v || '').trim();

/** Merge data objects, ignoring empty values so a partial update never wipes saved details. */
function mergeData(old: Record<string, unknown>, next: Record<string, unknown>) {
    const out = { ...old };
    for (const [k, v] of Object.entries(next)) {
        if (v === undefined || v === null || v === '') continue;
        if (Array.isArray(v) && v.length === 0 && k !== 'dates') continue;
        out[k] = v;
    }
    // dates: an explicit empty list means the customer removed them all
    if (Array.isArray(next.dates)) out.dates = next.dates;
    return out;
}

export async function upsertCustomer(input: RegistryInput): Promise<boolean> {
    try {
        const email = clean(input.email).toLowerCase();
        const phone = last10(input.phone);
        if (!email && phone.length < 10) return false;

        const db = getSupabaseAdmin();
        let existing: Row | null = null;
        if (email) {
            const { data } = await db.from(TABLE).select('*').eq('email', email).limit(1);
            existing = ((data || [])[0] as Row) || null;
        }
        if (!existing && phone.length === 10) {
            const { data } = await db.from(TABLE).select('*').eq('phone', phone).limit(1);
            existing = ((data || [])[0] as Row) || null;
        }

        const now = new Date().toISOString();
        const row = {
            key: existing?.key || email || `p${phone}`,
            email: email || existing?.email || null,
            phone: phone.length === 10 ? phone : existing?.phone || null,
            name: clean(input.name) || existing?.name || null,
            picture: clean(input.picture) || existing?.picture || null,
            provider: input.provider || existing?.provider || null,
            // an account/profile always outranks a plain order record
            source: existing && existing.source !== 'online' && input.source === 'online' ? existing.source : input.source,
            auth_user_id: input.authUserId || existing?.auth_user_id || null,
            data: mergeData(existing?.data || {}, input.data || {}),
            login_count: (existing?.login_count || 0) + (input.login ? 1 : 0),
            last_login_at: input.login ? now : existing?.last_login_at || null,
            created_at: existing?.created_at || now,
            updated_at: now,
        };
        const { error } = await db.from(TABLE).upsert(row as never, { onConflict: 'key' });
        if (error) {
            console.error('[customer-registry] upsert failed:', error.message);
            return false;
        }
        return true;
    } catch (e) {
        console.error('[customer-registry] unavailable:', e instanceof Error ? e.message : e);
        return false;
    }
}

export async function getRegistryPicture(email: string): Promise<string> {
    try {
        const { data } = await getSupabaseAdmin().from(TABLE).select('picture').eq('email', email.trim().toLowerCase()).limit(1);
        return String(((data || [])[0] as { picture?: string } | undefined)?.picture || '');
    } catch {
        return '';
    }
}

export async function listRegistryRows(): Promise<Row[]> {
    try {
        const { data, error } = await getSupabaseAdmin().from(TABLE).select('*').order('updated_at', { ascending: false }).limit(5000);
        if (error) {
            console.error('[customer-registry] list failed:', error.message);
            return [];
        }
        return (data || []) as Row[];
    } catch (e) {
        console.error('[customer-registry] unavailable:', e instanceof Error ? e.message : e);
        return [];
    }
}

const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');

function rowToRecord(r: Row): CustomerRecord {
    const d = (r.data || {}) as Record<string, unknown>;
    const addr = (d.address || {}) as Record<string, string>;
    const dates = Array.isArray(d.dates) ? (d.dates as { label: string; date: string }[]) : [];
    const addrText = [addr.line1, addr.line2, addr.landmark, addr.city, addr.pincode].filter(Boolean).join(', ');
    const notes = [
        r.provider === 'google' ? 'Signed in with Google' : '',
        r.login_count ? `${r.login_count} sign-in${r.login_count > 1 ? 's' : ''}` : '',
        r.last_login_at ? `last ${fmt(r.last_login_at)}` : '',
        d.gender ? `Gender: ${d.gender}` : '',
        addrText ? `Address: ${addrText}` : '',
        dates.length ? `Dates: ${dates.map(x => `${x.label} (${x.date})`).join(', ')}` : '',
        d.offersOptIn ? 'Opted in to offers' : '',
    ].filter(Boolean).join(' · ');
    return {
        id: `reg_${r.key}`,
        name: r.name || (r.email ? r.email.split('@')[0] : 'Customer'),
        phone: r.phone || '',
        email: r.email || undefined,
        dob: typeof d.birthday === 'string' ? d.birthday : undefined,
        specialDay: typeof d.anniversary === 'string' ? d.anniversary : undefined,
        specialDayType: typeof d.anniversary === 'string' && d.anniversary ? 'Marriage Anniversary' : undefined,
        amountSpent: 0,
        purchasedItems: [],
        source: r.source === 'reception' || r.source === 'in-store' ? (r.source as 'reception' | 'in-store') : 'online',
        notes: notes || undefined,
        createdAt: r.created_at,
    };
}

/** Merge saved registry customers with the order-derived list (one person = one row). */
export async function mergeWithRegistry(base: CustomerRecord[]): Promise<CustomerRecord[]> {
    const rows = await listRegistryRows();
    if (!rows.length) return base;
    const idOf = (c: { phone?: string; email?: string }) => ({ p: last10(c.phone), e: (c.email || '').trim().toLowerCase() });
    const out: CustomerRecord[] = [...base];
    for (const row of rows) {
        const rec = rowToRecord(row);
        const k = idOf(rec);
        const i = out.findIndex(c => { const x = idOf(c); return (k.p.length === 10 && x.p === k.p) || (k.e && x.e === k.e); });
        if (i === -1) { out.push(rec); continue; }
        const cur = out[i];
        out[i] = {
            ...cur,
            name: rec.name || cur.name,
            phone: cur.phone || rec.phone,
            email: cur.email || rec.email,
            dob: rec.dob || cur.dob,
            specialDay: rec.specialDay || cur.specialDay,
            specialDayType: rec.specialDayType || cur.specialDayType,
            notes: [cur.notes, rec.notes].filter(Boolean).join(' · ') || undefined,
            createdAt: new Date(rec.createdAt) < new Date(cur.createdAt) ? rec.createdAt : cur.createdAt,
        };
    }
    return out.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
