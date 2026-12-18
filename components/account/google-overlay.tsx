'use client';

import { useEffect, useRef, useState } from 'react';
import {
    GOOGLE_CLIENT_ID,
    clearCredentialHandler,
    loadGoogleIdentity,
    renderGoogleButton,
    setCredentialHandler,
    type CredentialHandler,
} from '@/lib/google-identity';

/**
 * Wraps an existing "Continue with Google" button. When Google's popup sign-in is available, Google's own
 * button is laid invisibly over it (so the click opens the popup, which shows our site name).
 * When it is not available, nothing is added and the wrapped button keeps its redirect behaviour.
 */
export default function GoogleOverlay({ children, onCredential }: { children: React.ReactNode; onCredential: CredentialHandler }) {
    const boxRef = useRef<HTMLDivElement>(null);
    const hostRef = useRef<HTMLDivElement>(null);
    const cbRef = useRef(onCredential);
    const [live, setLive] = useState(false);

    useEffect(() => { cbRef.current = onCredential; }, [onCredential]);

    useEffect(() => {
        if (!GOOGLE_CLIENT_ID) return;
        let cancelled = false;
        const handler: CredentialHandler = (c, n) => cbRef.current(c, n);
        loadGoogleIdentity().then(ok => {
            const box = boxRef.current;
            const host = hostRef.current;
            if (cancelled || !ok || !box || !host) return;
            const w = box.offsetWidth;
            const h = box.offsetHeight;
            if (w < 120 || h < 20) return;
            const rw = Math.max(200, Math.min(400, w));
            host.innerHTML = '';
            host.style.width = `${rw}px`;
            // Google's button is 40px tall: stretch it so it covers our whole button
            host.style.transform = `scale(${w / rw}, ${h / 40})`;
            setCredentialHandler(handler);
            renderGoogleButton(host, rw);
            setLive(true);
        });
        return () => {
            cancelled = true;
            clearCredentialHandler(handler);
            if (hostRef.current) hostRef.current.innerHTML = '';
        };
    }, []);

    return (
        <div ref={boxRef} className="relative">
            {children}
            {GOOGLE_CLIENT_ID && (
                <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ opacity: 0.01, zIndex: 5, pointerEvents: live ? 'auto' : 'none' }}
                    aria-hidden="true"
                >
                    <div ref={hostRef} style={{ transformOrigin: 'top left' }} />
                </div>
            )}
        </div>
    );
}
