'use client';

import { useEffect, useRef } from 'react';

// Set to false to switch the snowfall off everywhere.
const SNOWFALL_ENABLED = true;

// How many flakes: one per this many square pixels of screen (bigger number = fewer flakes).
const PIXELS_PER_FLAKE = 52000;
const MAX_FLAKES = 42;
const MIN_FLAKES = 14;

type Flake = {
    x: number; y: number; size: number; vy: number; drift: number; phase: number;
    sway: number; alpha: number; rot: number; spin: number; sprite: number;
};

const ICE = '#8fc3f0';
const ICE_SOFT = 'rgba(143,195,240,0.9)';

/** A six-armed crystal snowflake, drawn once and reused. `variant` changes the branch pattern. */
function makeSprite(variant: number): HTMLCanvasElement {
    const size = 96;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d')!;
    const mid = size / 2;
    g.translate(mid, mid);
    g.lineCap = 'round';

    const arm = (len: number) => {
        // main arm
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -len);
        g.stroke();
        const branches = variant === 0 ? [0.38, 0.62] : variant === 1 ? [0.3, 0.55, 0.78] : [0.5];
        for (const b of branches) {
            const bl = len * (variant === 2 ? 0.34 : 0.26) * (1.15 - b * 0.5);
            const y = -len * b;
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(-bl * 0.8, y - bl);
            g.moveTo(0, y);
            g.lineTo(bl * 0.8, y - bl);
            g.stroke();
        }
        if (variant === 2) {
            g.beginPath();
            g.arc(0, -len, 2.2, 0, Math.PI * 2);
            g.stroke();
        }
    };

    // soft white outline first so the flake also shows on white pages, then the ice-blue crystal
    for (const pass of [0, 1]) {
        g.strokeStyle = pass === 0 ? 'rgba(255,255,255,0.95)' : ICE;
        g.lineWidth = pass === 0 ? 7 : 3.2;
        for (let i = 0; i < 6; i++) {
            g.save();
            g.rotate((i * Math.PI) / 3);
            arm(mid - 7);
            g.restore();
        }
    }
    g.fillStyle = ICE_SOFT;
    g.beginPath();
    g.arc(0, 0, 4.2, 0, Math.PI * 2);
    g.fill();
    return c;
}

/** Gentle falling crystal snowflakes on one transparent canvas over the page (also over the navbar). Never blocks clicks. */
export default function Snowfall() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!SNOWFALL_ENABLED) return;
        const canvas = ref.current;
        if (!canvas) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const sprites = [makeSprite(0), makeSprite(1), makeSprite(2)];
        let w = 0;
        let h = 0;
        let flakes: Flake[] = [];
        let raf = 0;
        let last = 0;

        const spawn = (startAnywhere: boolean): Flake => {
            const depth = Math.random(); // 0 = far (small, slow), 1 = near (big, faster)
            return {
                x: Math.random() * w,
                y: startAnywhere ? Math.random() * h : -40 - Math.random() * 60,
                size: 13 + depth * depth * 26,
                vy: 24 + depth * 36,
                drift: (Math.random() - 0.5) * 12,
                phase: Math.random() * Math.PI * 2,
                sway: 10 + Math.random() * 20,
                alpha: 0.5 + depth * 0.4,
                rot: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.9,
                sprite: Math.floor(Math.random() * sprites.length),
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const target = Math.max(MIN_FLAKES, Math.min(MAX_FLAKES, Math.round((w * h) / PIXELS_PER_FLAKE)));
            if (flakes.length > target) flakes.length = target;
            while (flakes.length < target) flakes.push(spawn(true));
        };

        const frame = (t: number) => {
            raf = requestAnimationFrame(frame);
            const dt = Math.min((t - (last || t)) / 1000, 0.05);
            last = t;
            ctx.clearRect(0, 0, w, h);
            const time = t / 1000;
            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                f.y += f.vy * dt;
                f.x += (f.drift + Math.sin(time * 0.8 + f.phase) * f.sway) * dt;
                f.rot += f.spin * dt;
                if (f.y - f.size > h || f.x < -50 || f.x > w + 50) {
                    const fresh = spawn(false);
                    if (f.x < -50 || f.x > w + 50) fresh.x = Math.random() * w;
                    flakes[i] = fresh;
                    continue;
                }
                ctx.globalAlpha = f.alpha;
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(f.rot);
                ctx.drawImage(sprites[f.sprite], -f.size / 2, -f.size / 2, f.size, f.size);
                ctx.restore();
            }
            ctx.globalAlpha = 1;
        };

        const onVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(raf);
            } else {
                last = 0;
                raf = requestAnimationFrame(frame);
            }
        };

        resize();
        raf = requestAnimationFrame(frame);
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    if (!SNOWFALL_ENABLED) return null;
    return (
        <canvas
            ref={ref}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 60 }}
        />
    );
}
