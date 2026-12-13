'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { formatDeliveryDateDisplay, parseISODate, toISODate } from '@/lib/delivery-schedule';

interface PreorderCalendarButtonProps {
    selectedDateISO: string;
    minDateISO: string;
    maxDateISO: string;
    onSelectDateISO: (dateISO: string) => void;
    buttonLabel?: string;
    className?: string;
}

const CALENDAR_WIDTH = 312;
const CALENDAR_APPROX_HEIGHT = 330;

export default function PreorderCalendarButton({
    selectedDateISO,
    minDateISO,
    maxDateISO,
    onSelectDateISO,
    buttonLabel = 'Pre-Order',
    className = '',
}: PreorderCalendarButtonProps) {
    const [open, setOpen] = React.useState(false);
    const [mounted, setMounted] = React.useState(false);
    const [coords, setCoords] = React.useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const btnRef = React.useRef<HTMLButtonElement>(null);
    const calWrapRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const selectedDate = React.useMemo(() => parseISODate(selectedDateISO), [selectedDateISO]);
    const minDate = React.useMemo(() => parseISODate(minDateISO), [minDateISO]);
    const maxDate = React.useMemo(() => parseISODate(maxDateISO), [maxDateISO]);
    const display = React.useMemo(() => formatDeliveryDateDisplay(selectedDateISO), [selectedDateISO]);

    const updatePosition = React.useCallback(() => {
        if (!btnRef.current) return;
        const rect = btnRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const width = Math.min(CALENDAR_WIDTH, vw - 24);
        const left = Math.min(Math.max(12, rect.left), vw - width - 12);

        let top = rect.bottom + 8;
        if (top + CALENDAR_APPROX_HEIGHT > vh - 12) {
            const above = rect.top - CALENDAR_APPROX_HEIGHT - 8;
            top = above >= 12 ? above : Math.max(12, vh - CALENDAR_APPROX_HEIGHT - 12);
        }
        setCoords({ top, left });
    }, []);

    React.useEffect(() => {
        if (!open) return;
        updatePosition();

        const onDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                calWrapRef.current &&
                !calWrapRef.current.contains(target) &&
                btnRef.current &&
                !btnRef.current.contains(target)
            ) {
                setOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const onScrollOrResize = () => updatePosition();

        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', onScrollOrResize);
        window.addEventListener('scroll', onScrollOrResize, true);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onScrollOrResize);
            window.removeEventListener('scroll', onScrollOrResize, true);
        };
    }, [open, updatePosition]);

    const isDateDisabled = React.useCallback(
        (d: Date) => {
            const iso = toISODate(d);
            return iso < minDateISO || iso > maxDateISO;
        },
        [minDateISO, maxDateISO]
    );

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                onClick={() => setOpen(v => !v)}
                className={
                    className ||
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        display.isPreOrder || open
                            ? 'bg-[#fefce8] text-[#854d0e] border-[#bfa81f] shadow-2xs'
                            : 'bg-white text-[#1c1917] border-black/[0.15] hover:border-[#bfa81f]'
                    }`
                }
            >
                <CalendarIcon size={12} className="text-[#8a7510] flex-shrink-0" />
                <span>{buttonLabel}:</span>
                <span>{display.isPreOrder ? display.formattedDate : 'Pick Date'}</span>
            </button>

            {mounted && open &&
                createPortal(
                    <div
                        ref={calWrapRef}
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: coords.left,
                            width: Math.min(CALENDAR_WIDTH, typeof window !== 'undefined' ? window.innerWidth - 24 : CALENDAR_WIDTH),
                            zIndex: 140,
                        }}
                    >
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            defaultMonth={selectedDate}
                            minDate={minDate}
                            maxDate={maxDate}
                            hidePastDates={true}
                            disabled={isDateDisabled}
                            className="w-full max-w-none shadow-[0_18px_45px_rgba(0,0,0,0.16)] border-[#e2dacb]"
                            onSelect={(date) => {
                                if (!date) return;
                                const iso = toISODate(date);
                                if (iso >= minDateISO && iso <= maxDateISO) {
                                    onSelectDateISO(iso);
                                    setOpen(false);
                                }
                            }}
                        />
                    </div>,
                    document.body
                )}
        </>
    );
}
