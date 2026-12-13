import type { DBProduct } from './supabase';

const LUXE_EXCLUDED_NAME_REGEX =
    /\b(garland|varmala|jaimala|mala|decor|decoration|arch|mandap|entrance|balloon|newspaper|paper packing|4 piece|6 piece)\b/i;

const LUXE_EXCLUDED_COLLECTIONS = new Set([
    'decorations',
    'decor',
    'balloon-bouquet',
    'plants',
]);

const LUXE_GENERIC_NAMES = new Set([
    'sunflower',
    'lily',
    'mix flower bouquet',
    'birthday hamper',
    'big flower bouquet',
    'big sunflower bouquet',
    'happy birthday big mix flower hamper',
    'sunflower beautiful bouquet',
    'lily beautiful bouquet',
]);

const LUXE_POSITIVE_CUE_REGEX =
    /\b(luxe|luxury|luxurious|dome|heart|ferrero|cadbury|vase|hatbox|hamper|royal|peacock|ivory|pastel|crimson|velvet|emerald|polka-dot|vivid|lush|deluxe|elegance|elegant|romantic|celebration|gold|golden|satin|premium|roses?|lil(y|ies)|orchids?|cake)\b/i;

export function isLuxeProduct(product: Pick<DBProduct, 'name' | 'collection_slug' | 'price' | 'original_price'>): boolean {
    const price = Number(product.price ?? 0);
    if (!Number.isFinite(price) || price < 1250) {
        return false;
    }

    const name = (product.name ?? '').trim();
    const lowerName = name.toLowerCase();
    const colSlug = (product.collection_slug ?? '').trim().toLowerCase();

    if (LUXE_EXCLUDED_NAME_REGEX.test(name)) {
        return false;
    }

    if (LUXE_EXCLUDED_COLLECTIONS.has(colSlug)) {
        return false;
    }

    if (LUXE_GENERIC_NAMES.has(lowerName)) {
        return false;
    }

    return price >= 2000 || LUXE_POSITIVE_CUE_REGEX.test(name);
}
