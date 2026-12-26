/**
 * Mixes a product list so look-alike items are not shown one after another
 * (for example "Red Rose Bouquet" next to "Yellow Rose Bouquet").
 *
 * - Deterministic: the same input always gives the same order (no randomness),
 *   so the server and the browser render the same thing.
 * - Keeps the original order as much as possible: it only moves an item down
 *   when it looks like one of the last few items already placed.
 */

type Mixable = { name?: string; collection_slug?: string };

const FILLER = new Set([
    'red', 'yellow', 'pink', 'white', 'blue', 'purple', 'orange', 'black', 'green', 'peach', 'lavender',
    'golden', 'gold', 'silver', 'cream', 'maroon', 'mixed', 'multi', 'premium', 'classic', 'luxury',
    'luxe', 'small', 'medium', 'large', 'mini', 'grand', 'big', 'special', 'combo', 'and', 'of', 'with',
    'in', 'the', 'a', 'for', 'new', 'fresh', 'beautiful', 'lovely', 'elegant', 'royal',
]);

/** A rough "kind" of product: the name without colours / size words, e.g. "rose bouquet". */
function kindOf(p: Mixable): string {
    const words = (p.name || '')
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w && !FILLER.has(w))
        .map(w => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));
    return words.slice(-2).join(' ') || (p.name || '').toLowerCase();
}

export function mixProducts<T extends Mixable>(items: T[], window = 3): T[] {
    if (items.length < 3) return items;
    const rest = items.map(p => ({ p, kind: kindOf(p), col: p.collection_slug || '' }));
    const out: typeof rest = [];

    while (rest.length) {
        const recent = out.slice(-window);
        const last = out[out.length - 1];
        const kinds = new Set(recent.map(r => r.kind));
        const cols = new Set(recent.slice(-2).map(r => r.col));

        // Strictest first, then relax until something fits.
        const tests: ((r: (typeof rest)[number]) => boolean)[] = [
            r => !kinds.has(r.kind) && !cols.has(r.col),
            r => !kinds.has(r.kind) && (!last || r.col !== last.col),
            r => !kinds.has(r.kind),
            r => !last || r.kind !== last.kind,
        ];
        let idx = -1;
        for (const t of tests) {
            idx = rest.findIndex(t);
            if (idx !== -1) break;
        }
        if (idx === -1) idx = 0;
        out.push(rest.splice(idx, 1)[0]);
    }
    return out.map(o => o.p);
}
