import { NextResponse } from 'next/server';
import { ADDON_ITEMS, ADDON_CATEGORIES, addonHasImage } from '@/lib/addons';
import { applyAddonOverrides, getAddonOverrides } from '@/lib/addon-overrides';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const overrides = await getAddonOverrides();
        const imageReadyAddons = ADDON_ITEMS.filter(addonHasImage);
        const addons = applyAddonOverrides(imageReadyAddons, overrides);

        return NextResponse.json(
            {
                success: true,
                addons,
                categories: ADDON_CATEGORIES,
                overrides,
            },
            {
                headers: {
                    'Cache-Control': 'no-store, must-revalidate',
                },
            }
        );
    } catch (err: any) {
        console.error('Public addons GET error:', err);
        return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
    }
}
