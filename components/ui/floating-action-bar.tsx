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
    exact?: boolean;
}

export interface FloatingActionBarProps {
    items: ActionBarItem[];
    className?: string;
    showOnDesktop?: boolean;
}

export function FloatingActionBar({
    items,
    className,
    showOnDesktop = true,
}: FloatingActionBarProps) {
    const pathname = usePathname();
    const containerRef = useRef<HTMLDivElement>(null);
    const [pointerStyle, setPointerStyle] = useState<{ left: number; width: number; opacity: number }>({
        left: 0,
        width: 40,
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
                setPointerStyle({
                    left: btnRect.left - containerRect.left,
                    width: btnRect.width,
                    opacity: 1,
                });
            } else {
                setPointerStyle(prev => ({ ...prev, opacity: 0 }));
            }
        };

        updatePointer();
        window.addEventListener('resize', updatePointer);
        return () => window.removeEventListener('resize', updatePointer);
    }, [activeIndex, pathname]);

    return (
        <div className={cn('action-bar-wrapper', !showOnDesktop && 'lg:hidden', className)}>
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
                className="action-bar"
                aria-label="Quick Action Navigation"
            >
                {/* Dynamic Liquid Anchored Pointer */}
                <div
                    className="anchored-pointer transition-all duration-300 ease-out"
                    style={{
                        transform: `translateX(${pointerStyle.left}px)`,
                        width: `${pointerStyle.width}px`,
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
                                {item.label}
                            </div>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

export default FloatingActionBar;
