import { supabaseAdmin } from './supabase-admin';
import type { AddonItem } from './addons';

export interface AddonOverrideRecord {
    name?: string;
    price?: number;
    originalPrice?: number;
    isActive?: boolean;
    updated_at?: string;
    updated_by?: string;
}

const SETTINGS_KEY = 'addon_overrides';

// Serialize writes so rapid concurrent staff updates never clobber earlier keys
let addonWriteQueue: Promise<any> = Promise.resolve();

export function applyAddonOverrides(
    items: AddonItem[],
    overrides: Record<string, AddonOverrideRecord>
): AddonItem[] {
    return items.map(item => {
        const ov = overrides[item.id];
        if (!ov) {
            return {
                ...item,
                isActive: item.isActive !== false,
            };
        }
        return {
            ...item,
            name: typeof ov.name === 'string' && ov.name.trim() ? ov.name.trim() : item.name,
            price: typeof ov.price === 'number' && !Number.isNaN(ov.price) && ov.price > 0 ? ov.price : item.price,
            originalPrice:
                typeof ov.originalPrice === 'number' && !Number.isNaN(ov.originalPrice) && ov.originalPrice > 0
                    ? ov.originalPrice
                    : item.originalPrice,
            isActive: ov.isActive !== undefined ? Boolean(ov.isActive) : item.isActive !== false,
        };
    });
}

export async function getAddonOverrides(): Promise<Record<string, AddonOverrideRecord>> {
    try {
        const { data, error }: any = await (supabaseAdmin as any)
            .from('site_settings')
            .select('value')
            .eq('key', SETTINGS_KEY)
            .single();

        if (error || !data?.value) {
            return {};
        }

        const parsed = JSON.parse(data.value);
        return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch (err) {
        console.error('Error fetching addon overrides:', err);
        return {};
    }
}

export function setAddonOverride(
    addonId: string,
    patch: Partial<AddonOverrideRecord>,
    updatedBy?: string
): Promise<{ success: boolean; override?: AddonOverrideRecord }> {
    const run = async () => {
        try {
            const current = await getAddonOverrides();
            const existing = current[addonId] || {};
            const nextRecord: AddonOverrideRecord = {
                ...existing,
                updated_at: new Date().toISOString(),
                updated_by: updatedBy,
            };

            if (patch.name !== undefined) {
                nextRecord.name = patch.name.trim();
            }
            if (patch.price !== undefined) {
                nextRecord.price = Number(patch.price);
            }
            if (patch.originalPrice !== undefined) {
                nextRecord.originalPrice = Number(patch.originalPrice);
            }
            if (patch.isActive !== undefined) {
                nextRecord.isActive = Boolean(patch.isActive);
            }

            const updated: Record<string, AddonOverrideRecord> = {
                ...current,
                [addonId]: nextRecord,
            };

            const { error }: any = await (supabaseAdmin as any)
                .from('site_settings')
                .upsert({
                    key: SETTINGS_KEY,
                    value: JSON.stringify(updated),
                    label: 'Add-Ons Overrides',
                    type: 'json',
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'key' });

            if (error) {
                console.error('Error saving addon overrides:', error);
                return { success: false };
            }

            return { success: true, override: nextRecord };
        } catch (err) {
            console.error('Exception saving addon overrides:', err);
            return { success: false };
        }
    };

    const next = addonWriteQueue.then(run, run);
    addonWriteQueue = next.catch(() => {});
    return next;
}
