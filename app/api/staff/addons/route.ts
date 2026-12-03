import { NextResponse } from 'next/server';
import { ADDON_ITEMS, ADDON_CATEGORIES, addonHasImage } from '@/lib/addons';
import { applyAddonOverrides, getAddonOverrides, setAddonOverride } from '@/lib/addon-overrides';
import { getStaffSession } from '@/lib/staff-session';
import { logStaffActivity } from '@/lib/staff-activity';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const session = await getStaffSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const overrides = await getAddonOverrides();
        const imageReadyAddons = ADDON_ITEMS.filter(addonHasImage);
        const addons = applyAddonOverrides(imageReadyAddons, overrides);

        return NextResponse.json(
            {
                success: true,
                addons,
                categories: ADDON_CATEGORIES,
            },
            {
                headers: {
                    'Cache-Control': 'no-store, must-revalidate',
                },
            }
        );
    } catch (err: any) {
        console.error('Staff addons GET error:', err);
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const session = await getStaffSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { addonId, name, price, originalPrice, isActive } = body;

        if (!addonId || typeof addonId !== 'string') {
            return NextResponse.json({ error: 'addonId is required' }, { status: 400 });
        }

        const baseAddon = ADDON_ITEMS.find(a => a.id === addonId);
        if (!baseAddon) {
            return NextResponse.json({ error: 'Add-on item not found' }, { status: 404 });
        }

        const isDirector =
            session.role === 'director' ||
            session.role === 'supervisor' ||
            session.username === 'atanu' ||
            session.storeId === 'director';

        if (name !== undefined && !isDirector && !session.permissions?.canEditDetails) {
            return NextResponse.json({ error: 'Permission denied: Cannot edit add-on details' }, { status: 403 });
        }

        if (isActive !== undefined && !isDirector && !session.permissions?.canEditVisibility) {
            return NextResponse.json({ error: 'Permission denied: Cannot toggle add-on visibility' }, { status: 403 });
        }

        const patch: { name?: string; price?: number; originalPrice?: number; isActive?: boolean } = {};
        const changesList: string[] = [];

        if (name !== undefined) {
            const trimmed = String(name).trim();
            if (!trimmed) {
                return NextResponse.json({ error: 'Add-on name cannot be empty' }, { status: 400 });
            }
            patch.name = trimmed;
            changesList.push(`Name updated to "${trimmed}"`);
        }

        if (price !== undefined) {
            const numPrice = Number(price);
            if (Number.isNaN(numPrice) || numPrice <= 0) {
                return NextResponse.json({ error: 'Add-on price must be greater than 0' }, { status: 400 });
            }
            patch.price = numPrice;
            changesList.push(`Price updated to ₹${numPrice}`);
        }

        if (originalPrice !== undefined) {
            const numOrig = Number(originalPrice);
            if (!Number.isNaN(numOrig) && numOrig > 0) {
                patch.originalPrice = numOrig;
            }
        }

        if (isActive !== undefined) {
            patch.isActive = Boolean(isActive);
            changesList.push(`Visibility set to ${patch.isActive ? 'Live' : 'Hidden'}`);
        }

        const result = await setAddonOverride(addonId, patch, session.name);
        if (!result.success) {
            return NextResponse.json({ error: 'Failed to save add-on override' }, { status: 500 });
        }

        await logStaffActivity({
            staffId: session.id,
            staffName: session.name,
            action: isActive !== undefined && name === undefined && price === undefined
                ? 'Toggled Add-On Visibility'
                : price !== undefined && name === undefined && isActive === undefined
                    ? 'Updated Add-On Price'
                    : 'Updated Add-On',
            productId: addonId,
            productName: patch.name || baseAddon.name,
            details: changesList.join('; '),
        });

        return NextResponse.json({
            success: true,
            addonId,
            override: result.override,
            changes: changesList,
        });
    } catch (err: any) {
        console.error('Staff addons PATCH error:', err);
        return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
    }
}
