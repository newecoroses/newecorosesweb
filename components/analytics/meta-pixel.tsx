'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView } from '@/lib/meta-pixel';

/**
 * MetaPixelRouteTracker — invisible client component
 *
 * Listens to SPA route changes via Next.js App Router navigation hooks.
 * Skips the very first render because the base script in layout.tsx already fires the initial PageView.
 */
export default function MetaPixelRouteTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const isFirstRender = useRef(true);

    useEffect(() => {
        // Skip on initial page load because the base script already fired PageView
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        // Fire PageView on subsequent SPA route changes
        trackPageView();
    }, [pathname, searchParams]);

    return null;
}
