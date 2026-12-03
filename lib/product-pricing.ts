import { supabaseAdmin } from './supabase-admin';
import { computeOriginalPrice } from './pricing-utils';

export interface ProductPriceRecord {
    price: number;
    original_price?: number;
    updated_at: string;
    updated_by?: string;
}

const SETTINGS_KEY = 'product_prices';

// Serialize writes so rapid concurrent staff updates never clobber earlier keys
let priceWriteQueue: Promise<any> = Promise.resolve();

export async function getProductPriceOverrides(): Promise<Record<string, ProductPriceRecord>> {
    try {
        const { data, error }: any = await (supabaseAdmin as any)
            .from('site_settings')
            .select('value')
            .eq('key', SETTINGS_KEY)
            .single();

        if (error || !data?.value) {
            return {};
        }

        const map = JSON.parse(data.value);
        return typeof map === 'object' && map !== null ? map : {};
    } catch (err) {
        console.error('Error fetching product prices:', err);
        return {};
    }
}

export function setProductPriceOverride(
    productKey: string | string[],
    price: number,
    original_price?: number,
    updated_by?: string
): Promise<boolean> {
    const run = async (): Promise<boolean> => {
        try {
            const current = await getProductPriceOverrides();
            const keys = (Array.isArray(productKey) ? productKey : [productKey]).filter(Boolean);
            const updated: Record<string, ProductPriceRecord> = { ...current };

            for (const key of keys) {
                if (!price || price <= 0) {
                    delete updated[key];
                } else {
                    updated[key] = {
                        price,
                        original_price: original_price || computeOriginalPrice(price, key).originalPrice,
                        updated_at: new Date().toISOString(),
                        updated_by,
                    };
                }
            }

            const { error }: any = await (supabaseAdmin as any)
                .from('site_settings')
                .upsert({
                    key: SETTINGS_KEY,
                    value: JSON.stringify(updated),
                    label: 'Product Prices Override',
                    type: 'json',
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'key' });

            if (error) {
                console.error('Error saving product price override:', error);
                return false;
            }
            return true;
        } catch (err) {
            console.error('Exception saving product price override:', err);
            return false;
        }
    };

    const next = priceWriteQueue.then(run, run);
    priceWriteQueue = next.catch(() => false);
    return next;
}
