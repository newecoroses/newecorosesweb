'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_BANNERS } from '@/components/home/hero-slider';

import 'swiper/css';

/*
 * Centre-mode banner carousel.
 * Desktop slide: 1110 × 368 px (3:1) with 30 px gap, previous/next slides peek in at both sides.
 * Mobile slide: 86% of the screen width with 12 px gap.
 */
export default function HeroCarousel() {
    const swiperRef = useRef<SwiperType | null>(null);
    const banners = ALL_BANNERS.filter(b => b.evergreen);
    const arrow = 'hidden md:flex absolute top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white items-center justify-center shadow-[0_2px_14px_rgba(0,0,0,0.22)] hover:scale-105 transition-transform cursor-pointer';

    return (
        <section className="relative w-full max-w-full overflow-hidden pt-2 pb-6 md:pb-10" aria-label="Featured offers">
            <Swiper
                modules={[Autoplay]}
                onSwiper={s => { swiperRef.current = s; }}
                centeredSlides
                loop
                loopAdditionalSlides={3}
                slidesPerView="auto"
                spaceBetween={12}
                breakpoints={{ 768: { spaceBetween: 30 } }}
                autoplay={{ delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                speed={600}
                className="!overflow-visible"
            >
                {banners.map((b, i) => (
                    <SwiperSlide key={b.id} className="!w-[86vw] md:!w-[min(1110px,77vw)]">
                        <Link href={b.link} className="block relative w-full aspect-[1110/368] rounded-[16px] md:rounded-[24px] overflow-hidden bg-[#faf7f2]">
                            <Image
                                src={b.src}
                                alt={b.alt}
                                fill
                                sizes="(max-width: 768px) 86vw, 1110px"
                                className="object-cover"
                                priority={i < 2}
                            />
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
            <button type="button" aria-label="Previous banner" onClick={() => swiperRef.current?.slidePrev()} className={`${arrow} left-5`}><ChevronLeft size={22} style={{ color: '#1c1917' }} /></button>
            <button type="button" aria-label="Next banner" onClick={() => swiperRef.current?.slideNext()} className={`${arrow} right-5`}><ChevronRight size={22} style={{ color: '#1c1917' }} /></button>
        </section>
    );
}
