'use client';

import { useEffect } from 'react';

// Set to false to switch the Christmas tree cursor off everywhere.
const XMAS_CURSOR_ENABLED = true;

/** Adds a class to <html> while a storefront page is open; the cursor itself is pure CSS (see globals.css). */
export default function XmasCursor() {
    useEffect(() => {
        if (!XMAS_CURSOR_ENABLED) return;
        const root = document.documentElement;
        root.classList.add('xmas-cursor');
        return () => root.classList.remove('xmas-cursor');
    }, []);
    return null;
}
