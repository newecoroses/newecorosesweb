"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ─── Types ─────────────────────────────────────────────────── */

export type CalendarMode = "single" | "range" | "multiple";

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface CalendarEvent {
  date: Date;
  label?: string;
}

interface CalendarSharedProps {
  /** Month currently displayed (controlled). */
  month?: Date;
  /** Initial displayed month (uncontrolled). Defaults to today's month. */
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** 0 = Sunday, 1 = Monday. Default 0. */
  weekStartsOn?: 0 | 1;
  /** Earliest selectable date (locks navigation & dates before this). */
  minDate?: Date;
  /** Latest selectable date (locks navigation & dates after this). */
  maxDate?: Date;
  /** When true, dates earlier than minDate are hidden instead of shown muted. */
  hidePastDates?: boolean;
  /** Return true to disable a date from selection. */
  disabled?: (date: Date) => boolean;
  /** Dates that are unavailable/reserved, shown struck-through and disabled. */
  bookedDates?: Date[];
  /** Dates with a scheduled-event indicator dot. */
  events?: CalendarEvent[];
  /** Enables the fast month/year jump view when clicking the header label. Default true. */
  quickNav?: boolean;
  className?: string;
}

interface CalendarSingleProps extends CalendarSharedProps {
  mode?: "single";
  selected?: Date;
  defaultSelected?: Date;
  onSelect?: (date: Date | undefined) => void;
}

interface CalendarMultipleProps extends CalendarSharedProps {
  mode: "multiple";
  selected?: Date[];
  defaultSelected?: Date[];
  onSelect?: (dates: Date[]) => void;
}

interface CalendarRangeProps extends CalendarSharedProps {
  mode: "range";
  selected?: DateRange;
  defaultSelected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
}

export type CalendarProps = CalendarSingleProps | CalendarMultipleProps | CalendarRangeProps;

/* ─── Easing ────────────────────────────────────────────────── */

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/* ─── Date Helpers ──────────────────────────────────────────── */

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS_SUN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEKDAY_LABELS_MON = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function isSameDay(a?: Date, b?: Date): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function isAfter(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

function isWithinRange(date: Date, range: DateRange): boolean {
  if (!range.from || !range.to) return false;
  const t = startOfDay(date).getTime();
  const from = startOfDay(range.from).getTime();
  const to = startOfDay(range.to).getTime();
  return t > Math.min(from, to) && t < Math.max(from, to);
}

function buildMonthGrid(month: Date, weekStartsOn: 0 | 1): Date[] {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const firstWeekday = firstOfMonth.getDay();
  const leading = weekStartsOn === 1 ? (firstWeekday + 6) % 7 : firstWeekday;
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - leading);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
  });
}

/* ─── Quick-Nav Tooltip ─────────────────────────────────────── */

function QuickNavTooltip({
  label,
  disabled,
  children,
}: {
  label: string;
  disabled?: boolean;
  children: React.ReactElement;
}) {
  if (disabled) return children;

  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap",
          "rounded-[var(--primitive-radius-control-sm,0.625rem)] bg-[var(--foreground)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--background)]",
          "origin-top scale-95 opacity-0 transition-[opacity,transform] delay-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "group-hover/tip:scale-100 group-hover/tip:opacity-100 group-hover/tip:delay-300",
          "group-active/tip:!opacity-0 group-active/tip:!delay-0 group-active/tip:!duration-0",
        )}
      >
        {label}
      </span>
    </span>
  );
}

/* ─── <Calendar> ────────────────────────────────────────────── */

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>((props, ref) => {
  const {
    mode = "single",
    month: controlledMonth,
    defaultMonth,
    onMonthChange,
    weekStartsOn = 0,
    minDate,
    maxDate,
    hidePastDates = false,
    disabled,
    bookedDates,
    events,
    quickNav = true,
    className,
    selected,
    defaultSelected,
    onSelect,
  } = props as CalendarSharedProps & {
    mode?: CalendarMode;
    selected?: Date | Date[] | DateRange;
    defaultSelected?: Date | Date[] | DateRange;
    onSelect?: (value: Date | undefined | Date[] | DateRange | undefined) => void;
  };

  const prefersReducedMotion = useReducedMotion();
  const today = React.useMemo(() => startOfDay(new Date()), []);

  const minMonth = React.useMemo(() => (minDate ? startOfMonth(minDate) : undefined), [minDate]);
  const maxMonth = React.useMemo(() => (maxDate ? startOfMonth(maxDate) : undefined), [maxDate]);

  const [internalMonth, setInternalMonth] = React.useState(() =>
    startOfMonth(defaultMonth ?? controlledMonth ?? minDate ?? new Date()),
  );
  const isMonthControlled = controlledMonth !== undefined;
  const displayedMonth = startOfMonth(isMonthControlled ? controlledMonth : internalMonth);

  const canGoPrev = !minMonth || isAfter(displayedMonth, minMonth);
  const canGoNext = !maxMonth || isBefore(displayedMonth, maxMonth);

  const [navView, setNavView] = React.useState<"days" | "months" | "years">("days");
  const [direction, setDirection] = React.useState(1);
  const [yearAnchor, setYearAnchor] = React.useState(() => displayedMonth.getFullYear());

  function openYearsView() {
    setYearAnchor(displayedMonth.getFullYear());
    setNavView("years");
  }

  const dayGridRef = React.useRef<HTMLDivElement | null>(null);
  const pendingFocusDateRef = React.useRef<Date | null>(null);

  React.useEffect(() => {
    if (!pendingFocusDateRef.current) return;
    const iso = pendingFocusDateRef.current.toDateString();
    pendingFocusDateRef.current = null;
    (dayGridRef.current?.querySelector(`[data-date-key="${iso}"]`) as HTMLElement | null)?.focus();
  }, [displayedMonth]);

  const setMonth = React.useCallback(
    (next: Date, dir: number) => {
      const target = startOfMonth(next);
      if (minMonth && isBefore(target, minMonth)) return;
      if (maxMonth && isAfter(target, maxMonth)) return;
      setDirection(dir);
      if (!isMonthControlled) setInternalMonth(target);
      onMonthChange?.(target);
    },
    [isMonthControlled, onMonthChange, minMonth, maxMonth],
  );

  // Internal selection state, used when the caller does not control `selected`.
  const [internalSingle, setInternalSingle] = React.useState<Date | undefined>(
    mode === "single" ? (defaultSelected as Date | undefined) : undefined,
  );
  const [internalMultiple, setInternalMultiple] = React.useState<Date[]>(
    mode === "multiple" ? ((defaultSelected as Date[] | undefined) ?? []) : [],
  );
  const [internalRange, setInternalRange] = React.useState<DateRange | undefined>(
    mode === "range" ? (defaultSelected as DateRange | undefined) : undefined,
  );

  const isSelectedControlled = selected !== undefined;

  const currentSingle = mode === "single" ? ((isSelectedControlled ? selected : internalSingle) as Date | undefined) : undefined;
  const currentMultiple = mode === "multiple" ? ((isSelectedControlled ? selected : internalMultiple) as Date[]) : [];
  const currentRange = mode === "range" ? ((isSelectedControlled ? selected : internalRange) as DateRange | undefined) : undefined;

  function isBeforeMin(date: Date): boolean {
    return minDate ? isBefore(date, minDate) : false;
  }

  function isAfterMax(date: Date): boolean {
    return maxDate ? isAfter(date, maxDate) : false;
  }

  function isDisabled(date: Date): boolean {
    if (isBeforeMin(date)) return true;
    if (isAfterMax(date)) return true;
    if (bookedDates?.some((b) => isSameDay(b, date))) return true;
    return disabled?.(date) ?? false;
  }

  function isBooked(date: Date): boolean {
    return bookedDates?.some((b) => isSameDay(b, date)) ?? false;
  }

  function eventFor(date: Date): CalendarEvent | undefined {
    return events?.find((e) => isSameDay(e.date, date));
  }

  function handleSelectDay(date: Date) {
    if (isDisabled(date)) return;

    if (mode === "single") {
      const next = isSameDay(currentSingle, date) ? undefined : date;
      if (!isSelectedControlled) setInternalSingle(next);
      (onSelect as CalendarSingleProps["onSelect"])?.(next);
      return;
    }

    if (mode === "multiple") {
      const exists = currentMultiple.some((d) => isSameDay(d, date));
      const next = exists ? currentMultiple.filter((d) => !isSameDay(d, date)) : [...currentMultiple, date];
      if (!isSelectedControlled) setInternalMultiple(next);
      (onSelect as CalendarMultipleProps["onSelect"])?.(next);
      return;
    }

    // range
    const from = currentRange?.from;
    const to = currentRange?.to;
    let next: DateRange;
    if (!from || (from && to)) {
      next = { from: date, to: undefined };
    } else if (isBefore(date, from)) {
      next = { from: date, to: from };
    } else {
      next = { from, to: date };
    }
    if (!isSelectedControlled) setInternalRange(next);
    (onSelect as CalendarRangeProps["onSelect"])?.(next);
  }

  function goToMonth(offset: number) {
    if (offset < 0 && !canGoPrev) return;
    if (offset > 0 && !canGoNext) return;
    setMonth(addMonths(displayedMonth, offset), offset >= 0 ? 1 : -1);
  }

  const weekdayLabels = weekStartsOn === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const grid = React.useMemo(
    () => buildMonthGrid(displayedMonth, weekStartsOn),
    [displayedMonth, weekStartsOn],
  );

  // Roving tabindex target
  const focusableDate = React.useMemo(() => {
    if (mode === "single" && currentSingle && isSameMonth(currentSingle, displayedMonth)) return currentSingle;
    if (isSameMonth(today, displayedMonth) && !(minDate && isBefore(today, minDate))) return today;
    if (minDate && isSameMonth(minDate, displayedMonth)) return minDate;
    return new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1);
  }, [mode, currentSingle, displayedMonth, today, minDate]);

  function cellState(date: Date) {
    const outsideMonth = !isSameMonth(date, displayedMonth);
    const isToday = isSameDay(date, today);
    const isBookedDay = isBooked(date);
    const event = eventFor(date);
    const pastHidden = hidePastDates && isBeforeMin(date);
    const afterMax = isAfterMax(date);
    const isDayDisabled = isDisabled(date);

    let isSelected = false;
    let isRangeStart = false;
    let isRangeEnd = false;
    let isInRange = false;

    if (mode === "single") {
      isSelected = isSameDay(currentSingle, date);
    } else if (mode === "multiple") {
      isSelected = currentMultiple.some((d) => isSameDay(d, date));
    } else if (mode === "range" && currentRange) {
      isRangeStart = isSameDay(currentRange.from, date);
      isRangeEnd = isSameDay(currentRange.to, date);
      isInRange = isWithinRange(date, currentRange);
      isSelected = isRangeStart || isRangeEnd;
    }

    return { outsideMonth, isToday, isBookedDay, event, pastHidden, afterMax, isDayDisabled, isSelected, isRangeStart, isRangeEnd, isInRange };
  }

  const monthLabel = `${MONTH_NAMES[displayedMonth.getMonth()]} ${displayedMonth.getFullYear()}`;
  const weeks = React.useMemo(() => {
    const rows: Date[][] = [];
    for (let i = 0; i < grid.length; i += 7) {
      const slice = grid.slice(i, i + 7);
      // If hidePastDates is enabled and an entire leading week is before minDate, skip it cleanly
      if (hidePastDates && minDate && slice.every(d => isBefore(d, minDate))) {
        continue;
      }
      // If maxDate is set and an entire trailing week is strictly outside displayedMonth or after maxDate when trailing, keep visible only if it has current month days
      if (slice.every(d => !isSameMonth(d, displayedMonth))) {
        continue;
      }
      rows.push(slice);
    }
    return rows;
  }, [grid, hidePastDates, minDate, displayedMonth]);

  return (
    <div
      data-wensity-primitive=""
      ref={ref}
      data-slot="calendar"
      data-mode={mode}
      className={cn(
        "w-full min-w-[280px] max-w-[330px] select-none rounded-2xl border border-[#e7e2d8] bg-white p-3.5 shadow-sm",
        className,
      )}
    >
      {/* Screen-reader announcement when the displayed month changes. */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {monthLabel}
      </div>

      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canGoPrev}
          onClick={() => goToMonth(-1)}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl text-[#78716c]",
            "outline-none transition-colors duration-150",
            canGoPrev
              ? "cursor-pointer hover:bg-[#faf7f2] hover:text-[#1c1917]"
              : "cursor-not-allowed opacity-25",
            "focus-visible:ring-2 focus-visible:ring-[#bfa81f]/50",
          )}
        >
          <IconChevronLeft className="size-4" stroke={2} />
        </button>

        <div className="flex items-center gap-0.5">
          <QuickNavTooltip label="Jump to month" disabled={!quickNav}>
            <button
              type="button"
              disabled={!quickNav}
              aria-label="Show month picker"
              onClick={() => setNavView(v => (v === "months" ? "days" : "months"))}
              className={cn(
                "rounded-lg px-2 py-1 text-[13.5px] font-bold tracking-[-0.01em] text-[#1c1917]",
                "outline-none transition-colors duration-150",
                quickNav && "cursor-pointer hover:bg-[#faf7f2]",
                "focus-visible:ring-2 focus-visible:ring-[#bfa81f]/50",
                navView === "months" && "bg-[#fefce8] text-[#8a7510]",
              )}
            >
              {MONTH_NAMES[displayedMonth.getMonth()]}
            </button>
          </QuickNavTooltip>

          <span className="px-0.5 text-[13px] font-medium text-[#d6cfc2]">|</span>

          <QuickNavTooltip label="Jump to year" disabled={!quickNav}>
            <button
              type="button"
              disabled={!quickNav}
              aria-label="Show year picker"
              onClick={() => (navView === "years" ? setNavView("days") : openYearsView())}
              className={cn(
                "rounded-lg px-2 py-1 text-[13.5px] font-bold tracking-[-0.01em] text-[#1c1917]",
                "outline-none transition-colors duration-150",
                quickNav && "cursor-pointer hover:bg-[#faf7f2]",
                "focus-visible:ring-2 focus-visible:ring-[#bfa81f]/50",
                navView === "years" && "bg-[#fefce8] text-[#8a7510]",
              )}
            >
              {displayedMonth.getFullYear()}
            </button>
          </QuickNavTooltip>
        </div>

        <button
          type="button"
          aria-label="Next month"
          disabled={!canGoNext}
          onClick={() => goToMonth(1)}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl text-[#78716c]",
            "outline-none transition-colors duration-150",
            canGoNext
              ? "cursor-pointer hover:bg-[#faf7f2] hover:text-[#1c1917]"
              : "cursor-not-allowed opacity-25",
            "focus-visible:ring-2 focus-visible:ring-[#bfa81f]/50",
          )}
        >
          <IconChevronRight className="size-4" stroke={2} />
        </button>
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          {navView === "days" && (
            <motion.div
              key={`${displayedMonth.getFullYear()}-${displayedMonth.getMonth()}`}
              custom={direction}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -12 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.18, ease: EASE_OUT }}
            >
              {/* Weekday row */}
              <div className="mb-1.5 grid grid-cols-7">
                {weekdayLabels.map((label, i) => (
                  <div
                    key={`${label}-${i}`}
                    className="flex h-7 items-center justify-center text-[11px] font-semibold uppercase tracking-wider text-[#8a8077]"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Day grid */}
              <div
                ref={dayGridRef}
                role="grid"
                aria-label={monthLabel}
                className="grid grid-cols-7 gap-y-1"
                onKeyDown={(e) => {
                  const deltas: Record<string, number> = {
                    ArrowLeft: -1,
                    ArrowRight: 1,
                    ArrowUp: -7,
                    ArrowDown: 7,
                  };
                  let targetDate: Date | undefined;
                  if (e.key in deltas) {
                    const current = new Date((e.target as HTMLElement).dataset.date ?? "");
                    current.setDate(current.getDate() + deltas[e.key]!);
                    targetDate = current;
                  } else if (e.key === "Home" || e.key === "End") {
                    const current = new Date((e.target as HTMLElement).dataset.date ?? "");
                    const weekday = weekStartsOn === 1 ? (current.getDay() + 6) % 7 : current.getDay();
                    current.setDate(current.getDate() + (e.key === "Home" ? -weekday : 6 - weekday));
                    targetDate = current;
                  } else if (e.key === "PageUp" || e.key === "PageDown") {
                    e.preventDefault();
                    const current = new Date((e.target as HTMLElement).dataset.date ?? "");
                    targetDate = addMonths(current, e.key === "PageUp" ? -1 : 1);
                    const daysInTargetMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
                    targetDate.setDate(Math.min(current.getDate(), daysInTargetMonth));
                  }
                  if (!targetDate) return;
                  if (minDate && isBefore(targetDate, minDate)) return;
                  if (maxDate && isAfter(targetDate, maxDate)) return;
                  e.preventDefault();
                  if (!isSameMonth(targetDate, displayedMonth)) {
                    pendingFocusDateRef.current = targetDate;
                    setMonth(new Date(targetDate.getFullYear(), targetDate.getMonth(), 1), isBefore(targetDate, displayedMonth) ? -1 : 1);
                    return;
                  }
                  const iso = targetDate.toDateString();
                  (dayGridRef.current?.querySelector(`[data-date-key="${iso}"]`) as HTMLElement | null)?.focus();
                }}
              >
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} role="row" className="contents">
                    {week.map((date) => {
                      const state = cellState(date);

                      // Completely hide past dates when hidePastDates is active (keep empty cell to preserve weekday alignment)
                      if (state.pastHidden || (hidePastDates && state.outsideMonth && isBefore(date, displayedMonth))) {
                        return (
                          <div
                            key={date.toISOString()}
                            role="gridcell"
                            aria-hidden="true"
                            className="h-9"
                          />
                        );
                      }

                      return (
                        <div
                          key={date.toISOString()}
                          role="gridcell"
                          aria-selected={state.isSelected || undefined}
                          className="relative flex h-9 items-center justify-center"
                        >
                          {mode === "range" &&
                            currentRange?.from &&
                            currentRange?.to &&
                            !isSameDay(currentRange.from, currentRange.to) &&
                            (state.isInRange || state.isRangeStart || state.isRangeEnd) && (
                              <div
                                className={cn(
                                  "absolute inset-y-0 bg-[#fefce8]",
                                  state.isRangeStart ? "left-1/2 right-0" : state.isRangeEnd ? "left-0 right-1/2" : "inset-x-0",
                                )}
                              />
                            )}
                          <button
                            type="button"
                            disabled={state.isDayDisabled}
                            aria-label={date.toDateString()}
                            data-date={date.toISOString()}
                            data-date-key={date.toDateString()}
                            tabIndex={isSameDay(date, focusableDate) ? 0 : -1}
                            onClick={() => handleSelectDay(date)}
                            className={cn(
                              "relative z-10 flex size-8 items-center justify-center rounded-full text-[13px] font-medium tabular-nums",
                              "outline-none transition-all duration-150",
                              "focus-visible:ring-2 focus-visible:ring-[#bfa81f]",
                              state.outsideMonth ? "text-[#a8a29e]/50" : "text-[#1c1917]",
                              !state.isSelected &&
                                !state.isDayDisabled &&
                                "cursor-pointer hover:bg-[#faf7f2] hover:text-[#1c1917]",
                              state.isSelected &&
                                "cursor-pointer bg-[#bfa81f] text-white font-bold shadow-sm hover:bg-[#a89216]",
                              state.isToday &&
                                !state.isSelected &&
                                "border border-[#bfa81f]/70 font-bold text-[#8a7510]",
                              state.isDayDisabled &&
                                !state.isBookedDay &&
                                "pointer-events-none cursor-not-allowed text-[#a8a29e] opacity-35",
                              state.isBookedDay &&
                                "pointer-events-none cursor-not-allowed text-[#a8a29e]/50 line-through",
                            )}
                          >
                            {date.getDate()}
                            {state.event && !state.isSelected && (
                              <span className="absolute bottom-0.5 size-1 rounded-full bg-[#bfa81f]" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {navView === "months" && (
            <motion.div
              key="months"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.15, ease: EASE_OUT }}
              className="grid grid-cols-3 gap-1.5 py-1"
            >
              {MONTH_NAMES.map((name, i) => {
                const targetMonth = new Date(displayedMonth.getFullYear(), i, 1);
                const monthLocked =
                  (minMonth && isBefore(targetMonth, minMonth)) ||
                  (maxMonth && isAfter(targetMonth, maxMonth));
                return (
                  <button
                    key={name}
                    type="button"
                    disabled={Boolean(monthLocked)}
                    onClick={() => {
                      setMonth(targetMonth, 1);
                      setNavView("days");
                    }}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-xl text-[13px] font-medium text-[#1c1917]",
                      "outline-none transition-colors duration-150",
                      monthLocked
                        ? "cursor-not-allowed opacity-30"
                        : "cursor-pointer hover:bg-[#faf7f2]",
                      i === displayedMonth.getMonth() &&
                        "bg-[#bfa81f] font-bold text-white shadow-xs hover:bg-[#a89216]",
                    )}
                  >
                    {name.slice(0, 3)}
                  </button>
                );
              })}
            </motion.div>
          )}

          {navView === "years" && (
            <motion.div
              key="years"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.15, ease: EASE_OUT }}
            >
              <div className="mb-1.5 flex items-center justify-between px-0.5">
                <button
                  type="button"
                  aria-label="Previous years"
                  onClick={() => setYearAnchor((y) => y - 12)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[#78716c] hover:bg-[#faf7f2] hover:text-[#1c1917] cursor-pointer"
                >
                  <IconChevronLeft className="size-4" stroke={1.9} />
                </button>
                <span className="text-[11px] font-semibold text-[#78716c]">
                  {yearAnchor - 5}-{yearAnchor + 6}
                </span>
                <button
                  type="button"
                  aria-label="Next years"
                  onClick={() => setYearAnchor((y) => y + 12)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[#78716c] hover:bg-[#faf7f2] hover:text-[#1c1917] cursor-pointer"
                >
                  <IconChevronRight className="size-4" stroke={1.9} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 py-1">
                {Array.from({ length: 12 }, (_, i) => yearAnchor - 5 + i).map((year) => {
                  const yearLocked =
                    (minMonth && year < minMonth.getFullYear()) ||
                    (maxMonth && year > maxMonth.getFullYear());
                  return (
                    <button
                      key={year}
                      type="button"
                      disabled={Boolean(yearLocked)}
                      onClick={() => {
                        const clampedMonth = (() => {
                          let candidate = new Date(year, displayedMonth.getMonth(), 1);
                          if (minMonth && isBefore(candidate, minMonth)) candidate = minMonth;
                          if (maxMonth && isAfter(candidate, maxMonth)) candidate = maxMonth;
                          return candidate;
                        })();
                        setMonth(clampedMonth, 1);
                        setNavView("months");
                      }}
                      className={cn(
                        "flex h-10 items-center justify-center rounded-xl text-[13px] font-medium tabular-nums text-[#1c1917]",
                        "outline-none transition-colors duration-150",
                        yearLocked
                          ? "cursor-not-allowed opacity-30"
                          : "cursor-pointer hover:bg-[#faf7f2]",
                        year === displayedMonth.getFullYear() &&
                          "bg-[#bfa81f] font-bold text-white shadow-xs hover:bg-[#a89216]",
                      )}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
Calendar.displayName = "Calendar";
