'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/helpers/classname-helper';

export interface ActionBarItem {
    id: string;
    label: string;
    href: string;
    icon: React.ReactNode;
    badge?: string;
    exact?: boolean;
}

export interface FloatingActionBarProps {
    items: ActionBarItem[];
    className?: string;
    orientation?: 'vertical' | 'horizontal';
    showOnDesktop?: boolean;
}

export function FloatingActionBar({
    items,
    className,
    orientation = 'vertical',
    showOnDesktop = true,
}: FloatingActionBarProps) {
    const pathname = usePathname();
    const containerRef = useRef<HTMLDivElement>(null);
    const [pointerStyle, setPointerStyle] = useState<{
        offset: number;
        size: number;
        opacity: number;
    }>({
        offset: 0,
        size: 42,
        opacity: 0,
    });
    const buttonsRef = useRef<(HTMLAnchorElement | null)[]>([]);

    const activeIndex = items.findIndex(item =>
        item.exact ? pathname === item.href : pathname.startsWith(item.href)
    );

    // Update active anchored pointer position
    useEffect(() => {
        const updatePointer = () => {
            if (activeIndex !== -1 && buttonsRef.current[activeIndex] && containerRef.current) {
                const btn = buttonsRef.current[activeIndex]!;
                const containerRect = containerRef.current.getBoundingClientRect();
                const btnRect = btn.getBoundingClientRect();

                if (orientation === 'vertical') {
                    setPointerStyle({
                        offset: btnRect.top - containerRect.top,
                        size: btnRect.height,
                        opacity: 1,
                    });
                } else {
                    setPointerStyle({
                        offset: btnRect.left - containerRect.left,
                        size: btnRect.width,
                        opacity: 1,
                    });
                }
            } else {
                setPointerStyle(prev => ({ ...prev, opacity: 0 }));
            }
        };

        updatePointer();
        window.addEventListener('resize', updatePointer);
        return () => window.removeEventListener('resize', updatePointer);
    }, [activeIndex, pathname, orientation]);

    const isVertical = orientation === 'vertical';

    return (
        <div className={cn(
            isVertical ? 'action-bar-vertical-wrapper' : 'action-bar-wrapper',
            !showOnDesktop && 'lg:hidden',
            className
        )}>
            {/* SVG Displacement Filter for Fluid/Liquid Pointer Morphing */}
            <svg width="0" height="0" className="absolute -z-50 pointer-events-none opacity-0">
                <defs>
                    <filter
                        id="filter"
                        colorInterpolationFilters="linearRGB"
                        filterUnits="objectBoundingBox"
                        primitiveUnits="userSpaceOnUse"
                    >
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="SourceGraphic"
                            scale="5"
                            xChannelSelector="A"
                            yChannelSelector="A"
                            x="5"
                            y="-5"
                            width="100%"
                            height="100%"
                            result="displacementMap"
                        />
                    </filter>
                </defs>
            </svg>

            {/* Main Action Bar Dock */}
            <nav
                ref={containerRef}
                className={cn(
                    'action-bar',
                    isVertical ? 'action-bar-vertical' : 'action-bar-horizontal'
                )}
                aria-label="Action Bar Navigation"
            >
                {/* Dynamic Liquid Anchored Pointer */}
                <div
                    className="anchored-pointer transition-all duration-300 ease-out"
                    style={{
                        transform: isVertical
                            ? `translateY(${pointerStyle.offset}px)`
                            : `translateX(${pointerStyle.offset}px)`,
                        [isVertical ? 'height' : 'width']: `${pointerStyle.size}px`,
                        opacity: pointerStyle.opacity,
                    }}
                />

                {items.map((item, index) => {
                    const isSelected = activeIndex === index;

                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            ref={el => { buttonsRef.current[index] = el; }}
                            className={cn('group relative', isSelected && 'selected')}
                            aria-label={item.label}
                        >
                            <span className="flex items-center justify-center w-full h-full">
                                {item.icon}
                            </span>

                            {/* Floating hint tooltip */}
                            <div className="action-bar-tooltip">
                                <span className="flex items-center gap-1.5">
                                    <span>{item.label}</span>
                                    {item.badge && (
                                        <span className="text-[9px] px-1 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-bold uppercase">
                                            {item.badge}
                                        </span>
                                    )}
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

export default FloatingActionBar;
