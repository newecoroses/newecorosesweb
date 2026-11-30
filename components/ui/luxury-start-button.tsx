'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/helpers/classname-helper';

export interface LuxuryStartButtonProps {
    children?: React.ReactNode;
    text?: string;
    icon?: React.ReactNode;
    onClick?: (e: React.MouseEvent) => void;
    href?: string;
    type?: 'button' | 'submit' | 'reset';
    variant?: 'default' | 'emerald' | 'amber';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    className?: string;
    style?: React.CSSProperties;
    target?: string;
}

export function LuxuryChevronSvg({ className = "svg" }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 1024 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M779.180132 473.232045 322.354755 16.406668c-21.413706-21.413706-56.121182-21.413706-77.534887 0-21.413706 21.413706-21.413706 56.122205 0 77.534887l418.057421 418.057421L244.819868 930.057421c-21.413706 21.413706-21.413706 56.122205 0 77.534887 10.706853 10.706853 24.759917 16.059767 38.767955 16.059767s28.061103-5.353938 38.767955-16.059767L779.180132 550.767955C800.593837 529.35425 800.593837 494.64575 779.180132 473.232045z"
            />
        </svg>
    );
}

export function LuxuryStartButton({
    children,
    text = 'Get started',
    icon,
    onClick,
    href,
    type = 'button',
    variant = 'default',
    size = 'md',
    disabled = false,
    className,
    style,
    target,
}: LuxuryStartButtonProps) {
    const displayText = children || text;

    const variantClass = variant === 'emerald'
        ? 'btn-emerald'
        : variant === 'amber'
        ? 'btn-amber'
        : '';

    const sizeClass = size === 'sm'
        ? 'text-xs [--h:34px] px-3 py-1'
        : size === 'lg'
        ? 'text-sm [--h:52px] px-6 py-2.5'
        : 'text-xs [--h:42px] px-4 py-2';

    const content = (
        <>
            <span className="text btn-text">{displayText}</span>
            <div className="btn-icon">
                {icon ? icon : <LuxuryChevronSvg className="svg" />}
            </div>
            <div className="circle-overlay" />
        </>
    );

    const baseClassName = cn(
        'box start-btn luxury-action-btn group',
        variantClass,
        sizeClass,
        disabled && 'opacity-50 pointer-events-none',
        className
    );

    if (href) {
        return (
            <Link
                href={href}
                target={target}
                className={baseClassName}
                style={style}
                onClick={onClick}
            >
                {content}
            </Link>
        );
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={baseClassName}
            style={style}
        >
            {content}
        </button>
    );
}

export default LuxuryStartButton;
