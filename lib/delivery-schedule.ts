export interface DeliverySlotOption {
    id: '9am-3pm' | '3pm-9pm' | '9am-9pm';
    label: string;
    shortLabel: string;
    subtitle: string;
    sameDayCutoffHour: number;
}

export const DELIVERY_SLOTS: DeliverySlotOption[] = [
    {
        id: '9am-3pm',
        label: '9:00 AM – 3:00 PM',
        shortLabel: '9 AM – 3 PM',
        subtitle: 'Morning & Afternoon',
        sameDayCutoffHour: 14,
    },
    {
        id: '3pm-9pm',
        label: '3:00 PM – 9:00 PM',
        shortLabel: '3 PM – 9 PM',
        subtitle: 'Afternoon & Evening',
        sameDayCutoffHour: 20,
    },
    {
        id: '9am-9pm',
        label: '9:00 AM – 9:00 PM',
        shortLabel: '9 AM – 9 PM',
        subtitle: 'Full Day / Anytime',
        sameDayCutoffHour: 20,
    },
];

export const DELIVERY_STORAGE_KEY = 'ner_delivery_schedule';

export interface StoredDeliverySchedule {
    dateISO: string;
    slotId: DeliverySlotOption['id'];
}

export function getISTNow(): Date {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utcMs + 3600000 * 5.5);
}

export function toISODate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

export function getDeliveryBounds() {
    const ist = getISTNow();
    const hour = ist.getHours();
    const isPastCutoff = hour >= 20;

    const today = new Date(ist.getFullYear(), ist.getMonth(), ist.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const minDate = isPastCutoff ? tomorrow : today;
    const maxDate = new Date(today);
    maxDate.setMonth(maxDate.getMonth() + 3); // Pre-order up to 3 months ahead

    return {
        istHour: hour,
        isPastCutoff,
        todayISO: toISODate(today),
        tomorrowISO: toISODate(tomorrow),
        minDateISO: toISODate(minDate),
        maxDateISO: toISODate(maxDate),
    };
}

export function isSlotAvailableForDate(
    slotId: DeliverySlotOption['id'],
    dateISO: string
): boolean {
    const { todayISO, istHour, minDateISO, maxDateISO } = getDeliveryBounds();
    if (dateISO < minDateISO || dateISO > maxDateISO) return false;
    if (dateISO !== todayISO) return true;
    const slot = DELIVERY_SLOTS.find(s => s.id === slotId);
    if (!slot) return false;
    return istHour < slot.sameDayCutoffHour;
}

export function getFirstAvailableSlotForDate(dateISO: string): DeliverySlotOption['id'] {
    for (const s of DELIVERY_SLOTS) {
        if (isSlotAvailableForDate(s.id, dateISO)) return s.id;
    }
    return '9am-9pm';
}

export function getSlotById(slotId?: string | null): DeliverySlotOption {
    return DELIVERY_SLOTS.find(s => s.id === slotId) || DELIVERY_SLOTS[2];
}

function daySuffix(d: number): string {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
}

export function formatDeliveryDateDisplay(dateISO: string): {
    formattedDate: string;
    fullFormatted: string;
    isToday: boolean;
    isTomorrow: boolean;
    isPreOrder: boolean;
} {
    const { todayISO, tomorrowISO } = getDeliveryBounds();
    const d = parseISODate(dateISO);
    const dayNum = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' });
    const weekday = d.toLocaleString('en-US', { weekday: 'short' });
    const formattedDate = `${dayNum}${daySuffix(dayNum)} ${month}`;

    const isToday = dateISO === todayISO;
    const isTomorrow = dateISO === tomorrowISO;
    const isPreOrder = dateISO > tomorrowISO;

    const prefix = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : weekday;
    return {
        formattedDate,
        fullFormatted: `${prefix}, ${formattedDate}`,
        isToday,
        isTomorrow,
        isPreOrder,
    };
}

export function loadStoredDeliverySchedule(): StoredDeliverySchedule {
    const { minDateISO, maxDateISO } = getDeliveryBounds();
    const fallbackSlot = getFirstAvailableSlotForDate(minDateISO);
    if (typeof window === 'undefined') {
        return { dateISO: minDateISO, slotId: fallbackSlot };
    }
    try {
        const raw = localStorage.getItem(DELIVERY_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as Partial<StoredDeliverySchedule>;
            const validDate =
                parsed.dateISO && parsed.dateISO >= minDateISO && parsed.dateISO <= maxDateISO
                    ? parsed.dateISO
                    : minDateISO;
            const validSlot =
                parsed.slotId && isSlotAvailableForDate(parsed.slotId, validDate)
                    ? parsed.slotId
                    : getFirstAvailableSlotForDate(validDate);
            return { dateISO: validDate, slotId: validSlot };
        }
    } catch {}
    return { dateISO: minDateISO, slotId: fallbackSlot };
}

export function saveStoredDeliverySchedule(schedule: StoredDeliverySchedule): void {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(DELIVERY_STORAGE_KEY, JSON.stringify(schedule));
    } catch {}
}
