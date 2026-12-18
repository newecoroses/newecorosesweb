'use client';

export interface PincodeLocation {
    city: string;
    state: string;
}

const cache = new Map<string, PincodeLocation | null>();

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).trim();

/** Offline fallback: all 70xxxx–74xxxx pincodes are West Bengal, 700xxx is Kolkata. */
function offline(pin: string): PincodeLocation | null {
    if (/^700\d{3}$/.test(pin)) return { city: 'Kolkata', state: 'West Bengal' };
    if (/^7[0-4]\d{4}$/.test(pin)) return { city: '', state: 'West Bengal' };
    return null;
}

/** Looks up city (district) and state for a 6-digit Indian pincode. Never throws. */
export async function lookupPincode(pin: string): Promise<PincodeLocation | null> {
    if (!/^\d{6}$/.test(pin)) return null;
    if (cache.has(pin)) return cache.get(pin) ?? null;

    const local = /^700\d{3}$/.test(pin) ? offline(pin) : null;
    if (local) { cache.set(pin, local); return local; }

    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: ctrl.signal });
        clearTimeout(timer);
        const json = await res.json();
        const office = json?.[0]?.PostOffice?.[0];
        if (json?.[0]?.Status === 'Success' && office) {
            const loc = { city: titleCase(String(office.District || office.Block || '')), state: titleCase(String(office.State || '')) };
            if (loc.city || loc.state) { cache.set(pin, loc); return loc; }
        }
    } catch {
        /* offline / blocked: use the fallback */
    }
    const fb = offline(pin);
    if (fb) cache.set(pin, fb);
    return fb;
}
