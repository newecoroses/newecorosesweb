'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, Lock, X } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { formatDeliveryDateDisplay, getDeliveryBounds, parseISODate, toISODate } from '@/lib/delivery-schedule';

interface PreorderCalendarButtonProps {
    selectedDateISO: string;
    minDateISO: string;
    maxDateISO: string;
    onSelectDateISO: (dateISO: string) => void;
    buttonLabel?: string;
    className?: string;
}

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

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const selectedDate = React.useMemo(() => parseISODate(selectedDateISO), [selectedDateISO]);
    const minDate = React.useMemo(() => parseISODate(minDateISO), [minDateISO]);
    const maxDate = React.useMemo(() => parseISODate(maxDateISO), [maxDateISO]);
    const display = React.useMemo(() => formatDeliveryDateDisplay(selectedDateISO), [selectedDateISO]);
    const maxDisplay = React.useMemo(() => formatDeliveryDateDisplay(maxDateISO), [maxDateISO]);
    const bounds = React.useMemo(() => getDeliveryBounds(), []);

    React.useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    const isDateDisabled = React.useCallback(
        (d: Date) => {
            const iso = toISODate(d);
            return iso < minDateISO || iso > maxDateISO;
        },
        [minDateISO, maxDateISO]
    );

    const handlePick = (iso: string) => {
        if (iso >= minDateISO && iso <= maxDateISO) {
            onSelectDateISO(iso);
            setOpen(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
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
                        className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-[3px] animate-in fade-in duration-150"
                        onClick={() => setOpen(false)}
                    >
                        <div
                            className="w-full max-w-[356px] rounded-3xl bg-[#faf7f2] border border-[#e7e0d2] shadow-[0_24px_60px_rgba(0,0,0,0.28)] overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Luxury Modal Header */}
                            <div className="px-4 py-3.5 bg-white border-b border-[#ece5d8] flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-[#fefce8] border border-[#bfa81f]/35 flex items-center justify-center text-[#8a7510]">
                                        <CalendarIcon size={15} />
                                    </div>
                                    <div>
                                        <h3 className="text-[13.5px] font-bold text-[#1c1917] leading-tight">
                                            Schedule Delivery Date
                                        </h3>
                                        <p className="text-[11px] text-[#78716c] font-medium leading-tight mt-0.5">
                                            Pre-order up to 3 months ahead
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    aria-label="Close calendar"
                                    onClick={() => setOpen(false)}
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#78716c] hover:text-[#1c1917] hover:bg-[#faf7f2] transition-colors cursor-pointer"
                                >
                                    <X size={15} />
                                </button>
                            </div>

                            {/* Quick Today / Tomorrow Pills */}
                            <div className="px-4 pt-3 pb-2 flex items-center gap-2">
                                {!bounds.isPastCutoff && (
                                    <button
                                        type="button"
                                        onClick={() => handlePick(bounds.todayISO)}
                                        className={`flex-1 py-1.5 px-3 rounded-xl text-[11.5px] font-bold border transition-all cursor-pointer ${
                                            selectedDateISO === bounds.todayISO
                                                ? 'bg-[#1c1917] text-white border-[#1c1917]'
                                                : 'bg-white text-[#1c1917] border-[#e7e2d8] hover:border-[#bfa81f]'
                                        }`}
                                    >
                                        Today
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => handlePick(bounds.tomorrowISO)}
                                    className={`flex-1 py-1.5 px-3 rounded-xl text-[11.5px] font-bold border transition-all cursor-pointer ${
                                        selectedDateISO === bounds.tomorrowISO
                                            ? 'bg-[#1c1917] text-white border-[#1c1917]'
                                            : 'bg-white text-[#1c1917] border-[#e7e2d8] hover:border-[#bfa81f]'
                                    }`}
                                >
                                    Tomorrow
                                </button>
                            </div>

                            {/* Calendar Body (never cropped) */}
                            <div className="px-3 pb-3 flex justify-center">
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    defaultMonth={selectedDate}
                                    minDate={minDate}
                                    maxDate={maxDate}
                                    hidePastDates={true}
                                    disabled={isDateDisabled}
                                    onSelect={(date) => {
                                        if (!date) return;
                                        handlePick(toISODate(date));
                                    }}
                                />
                            </div>

                            {/* Footer Status */}
                            <div className="px-4 py-2.5 bg-white border-t border-[#ece5d8] flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-semibold text-[#1c1917]">
                                    Selected: <span className="text-[#8a7510] font-bold">{display.fullFormatted}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#78716c] font-medium">
                                    <Lock size={10} className="text-[#8a7510]" />
                                    Until {maxDisplay.formattedDate}
                                </span>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
