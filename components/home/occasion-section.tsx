'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const INK = '#1c1917';

/* Set to false if your new card pictures already have the name written on them. */
const SHOW_CARD_LABELS = true;

/* ───────── Category icons (top strip) ─────────
   Replace the pictures by overwriting the files in  public/images/home/icons/<slug>.webp
   Picture size: 180 × 180 px or larger, square (shown at up to 90 × 90).   */
const CATEGORIES = [
    { name: 'New Year', slug: 'new-year', link: '/shop?celebration=new%20year' },
    { name: 'Same Day', slug: 'same-day', link: '/shop?search=same%20day' },
    { name: 'Flowers', slug: 'flowers', link: '/shop?cat=fresh-flower' },
    { name: 'Cakes', slug: 'cakes', link: '/shop?cat=cake' },
    { name: 'Personalised', slug: 'personalised', link: '/shop?cat=personalized' },
    { name: 'Global', slug: 'global', link: '/shop' },
    { name: 'Christmas', slug: 'christmas', link: '/shop?celebration=christmas' },
    { name: 'Just Launched', slug: 'just-launched', link: '/shop?tag=new+arrival' },
    { name: 'Plants', slug: 'plants', link: '/shop?cat=plants' },
    { name: 'Chocolates', slug: 'chocolates', link: '/shop?cat=chocolate-bouquet' },
    { name: 'Trendy Gifts', slug: 'trendy-gifts', link: '/shop?tag=trending' },
    { name: 'LUXE Gifts', slug: 'luxe-gifts', link: '/shop?luxe=true' },
];

/* ───────── Gifts For Every Occasion cards ─────────
   Replace the pictures by overwriting the files in  public/images/home/occasions/
     <slug>.webp     desktop picture, 502 × 334 px  (shown at 251 × 167)
     <slug>-m.webp   mobile picture,  216 × 324 px  (shown at 108 × 162)
   `light: true` writes the name in white (for dark pictures).                                */
const OCCASIONS: { name: string; label?: string; small?: boolean; slug: string; q: string; light: boolean }[] = [
    { name: 'New Year', slug: 'new-year', q: 'new year', light: true },
    { name: 'Birthday', slug: 'birthday', q: 'birthday', light: false },
    { name: 'Anniversary', slug: 'anniversary', q: 'anniversary', light: true },
    { name: 'Housewarming', label: 'House\nwarming', slug: 'housewarming', q: 'housewarming', light: false },
    { name: 'Congratulations', label: 'Congratulations', small: true, slug: 'congratulations', q: 'congratulations', light: false },
    { name: 'Retirement', slug: 'retirement', q: 'retirement', light: false },
    { name: 'Best Wishes', slug: 'best-wishes', q: 'best wishes', light: false },
    { name: 'Baby Shower', slug: 'baby-shower', q: 'baby shower', light: false },
];

function Scroller({ children, padClass }: { children: React.ReactNode; padClass: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(false);

    const update = useCallback(() => {
        const el = ref.current;
        if (!el) return;
        setCanLeft(el.scrollLeft > 4);
        setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        update();
        const el = ref.current;
        el?.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            el?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [update]);

    const by = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
    const arrow = 'hidden md:flex absolute top-1/2 -translate-y-1/2 z-10 w-[46px] h-[46px] rounded-full bg-white items-center justify-center shadow-[0_2px_12px_rgba(0,0,0,0.18)] border border-black/5 hover:scale-105 transition-transform cursor-pointer';

    return (
        <div className="relative w-full">
            <div
                ref={ref}
                className={`flex overflow-x-auto scroll-smooth snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${padClass}`}
            >
                {children}
            </div>
            {canLeft && <button type="button" onClick={() => by(-1)} aria-label="Scroll left" className={`${arrow} left-3`}><ChevronLeft size={22} style={{ color: INK }} /></button>}
            {canRight && <button type="button" onClick={() => by(1)} aria-label="Scroll right" className={`${arrow} right-3`}><ChevronRight size={22} style={{ color: INK }} /></button>}
        </div>
    );
}

export default function OccasionSection() {
    return (
        <section className="bg-white pt-4 md:pt-6 pb-6 md:pb-10 w-full max-w-full overflow-hidden" aria-label="Shop by category and occasion">
            {/* Category icons — no sliding: all 12 fit the screen (6 per row (2 rows) on phones and tablets, 12 on desktop) */}
            <div className="mx-auto max-w-[1440px] px-2 md:px-9">
                <div className="grid grid-cols-6 lg:grid-cols-12 gap-x-1 gap-y-3 sm:gap-y-4 md:gap-y-5">
                    {CATEGORIES.map(c => (
                        <Link key={c.slug} href={c.link} className="group flex flex-col items-center gap-1.5 md:gap-3 min-w-0">
                            <span className="relative block w-full max-w-[60px] sm:max-w-[72px] md:max-w-[90px] aspect-square rounded-xl overflow-hidden bg-[#faf7f2] transition-transform duration-300 group-hover:-translate-y-1">
                                <Image
                                    src={`/images/home/icons/${c.slug}.webp`}
                                    alt={c.name}
                                    width={360}
                                    height={360}
                                    sizes="(max-width: 768px) 64px, 90px"
                                    className="w-full h-full object-cover"
                                />
                            </span>
                            <span className="text-[10px] sm:text-[12px] md:text-[14px] xl:text-[16px] font-semibold text-center leading-tight" style={{ color: INK }}>{c.name}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Heading — 32 px on desktop */}
            <div className="mx-auto max-w-[1440px] px-4 md:px-[50px] mt-6 md:mt-9 mb-4 md:mb-6">
                <h2 className="text-[20px] md:text-[32px] font-semibold tracking-tight leading-tight" style={{ color: INK }}>Gifts For Every Occasion</h2>
            </div>

            {/* Cards — desktop 251 × 167 (23 px gap), mobile 108 × 162 (10 px gap) */}
            <Scroller padClass="pl-4 pr-4 md:pl-[max(50px,calc((100%-1440px)/2+50px))] md:pr-[50px] scroll-pl-4 md:scroll-pl-[max(50px,calc((100%-1440px)/2+50px))]">
                <div className="flex gap-2.5 md:gap-[23px] pb-3">
                    {OCCASIONS.map(o => (
                        <Link
                            key={o.slug}
                            href={`/shop?celebration=${encodeURIComponent(o.q)}`}
                            className="group relative snap-start shrink-0 overflow-hidden rounded-[14px] md:rounded-[16px] w-[108px] h-[162px] md:w-[251px] md:h-[167px] bg-[#f3efe6] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >
                            <Image
                                src={`/images/home/occasions/${o.slug}.webp`}
                                alt={`${o.name} gifts`}
                                width={502}
                                height={334}
                                sizes="251px"
                                className="hidden md:block absolute inset-0 w-full h-full object-cover"
                            />
                            <Image
                                src={`/images/home/occasions/${o.slug}-m.webp`}
                                alt={`${o.name} gifts`}
                                width={216}
                                height={324}
                                sizes="108px"
                                className="md:hidden absolute inset-0 w-full h-full object-cover"
                            />
                            {SHOW_CARD_LABELS && (
                                <span
                                    className={`absolute z-10 left-2.5 top-3 md:left-3 md:top-3 max-w-[calc(100%-20px)] md:max-w-[calc(40%-12px)] ${o.small ? 'text-[10.5px] md:text-[10.5px] whitespace-nowrap' : 'text-[12px] md:text-[13px] whitespace-pre-line'} font-semibold leading-[1.2] tracking-tight`}
                                    style={{ color: o.light ? '#ffffff' : INK }}
                                >
                                    {o.label ?? o.name} <span aria-hidden="true">›</span>
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            </Scroller>
        </section>
    );
}
