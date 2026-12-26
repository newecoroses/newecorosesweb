/**
 * Occasion → related products.
 *
 * The homepage icons and "Gifts For Every Occasion" cards link to /shop?celebration=<occasion>.
 * Not every occasion exists as a tag on the products (for example there is no "Christmas" or
 * "Retirement" tag), so a plain text search would show an empty shop. This file says which
 * product tags, collections and name words are related to each occasion, so each card always
 * opens products that make sense. To tune a card, just edit its list below.
 */

interface OccasionRule {
    /** product.celebrations values that count (case-insensitive, partial match) */
    celebrations?: string[];
    /** product.collection_slug values that count */
    collections?: string[];
    /** words in the product name / description that count */
    words?: string[];
    /** product.relationships values that count */
    relationships?: string[];
}

const OCCASIONS: Record<string, OccasionRule> = {
    'new year': {
        celebrations: ['new year'],
        collections: ['hamper', 'chocolate-bouquet'],
        words: ['new year', 'champagne', 'party'],
    },
    'christmas': {
        celebrations: ['christmas'],
        collections: ['hamper'],
        words: ['christmas', 'xmas', 'santa', 'wreath'],
    },
    'birthday': {
        celebrations: ['birthday'],
    },
    'anniversary': {
        celebrations: ['anniversary'],
        relationships: ['couple'],
    },
    'housewarming': {
        celebrations: ['housewarming'],
        collections: ['plants'],
        words: ['housewarming', 'plant', 'bamboo', 'orchid', 'basket'],
    },
    'congratulations': {
        celebrations: ['congratulations'],
    },
    'retirement': {
        celebrations: ['retirement', 'thank you'],
        collections: ['plants'],
        words: ['retire', 'plant', 'bamboo'],
    },
    'best wishes': {
        celebrations: ['best wishes', 'thank you'],
        words: ['best wishes', 'wishes'],
    },
    'baby shower': {
        celebrations: ['baby shower'],
        collections: ['teddy-and-bouquet'],
        words: ['baby shower', 'newborn', 'teddy', 'kids'],
        relationships: ['kids'],
    },
};

type ProductLike = {
    name?: string;
    description?: string;
    collection_slug?: string;
    celebrations?: string[] | null;
    relationships?: string[] | null;
};

/** true / false when `query` is a known occasion, or null when it is just an ordinary search. */
export function matchesOccasion(query: string, p: ProductLike): boolean | null {
    const key = query.trim().toLowerCase();
    const rule = OCCASIONS[key];
    if (!rule) return null;

    const cel = (p.celebrations ?? []).map(c => c.toLowerCase());
    if (rule.celebrations?.some(r => cel.some(c => c.includes(r)))) return true;
    if (rule.collections?.includes(p.collection_slug ?? '')) return true;
    const rel = (p.relationships ?? []).map(r => r.toLowerCase());
    if (rule.relationships?.some(r => rel.includes(r))) return true;
    const text = `${p.name ?? ''} ${p.description ?? ''}`.toLowerCase();
    if (rule.words?.some(w => text.includes(w))) return true;
    return false;
}
