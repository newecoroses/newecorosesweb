'use client';

// Instant dual-layer client cache (memory + sessionStorage) and serialized background mutation queue
// so the Staff Portal UI responds in 0ms even when the server takes a few seconds.

const memoryCache = new Map<string, any>();
const mutationQueues = new Map<string, Promise<any>>();
const PREFIX = 'ner_staff_cache_v1_';

export function getStaffCache<T>(key: string): T | null {
    if (memoryCache.has(key)) {
        return memoryCache.get(key) as T;
    }
    if (typeof window !== 'undefined') {
        try {
            const raw = window.sessionStorage.getItem(PREFIX + key);
            if (raw) {
                const parsed = JSON.parse(raw) as T;
                memoryCache.set(key, parsed);
                return parsed;
            }
        } catch {
            // ignore storage errors
        }
    }
    return null;
}

export function setStaffCache<T>(key: string, value: T): void {
    memoryCache.set(key, value);
    if (typeof window !== 'undefined') {
        try {
            window.sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
        } catch {
            // ignore storage quota errors
        }
    }
}

export function clearStaffCache(): void {
    memoryCache.clear();
    if (typeof window !== 'undefined') {
        try {
            const keysToRemove: string[] = [];
            for (let i = 0; i < window.sessionStorage.length; i++) {
                const k = window.sessionStorage.key(i);
                if (k && k.startsWith(PREFIX)) {
                    keysToRemove.push(k);
                }
            }
            keysToRemove.forEach(k => window.sessionStorage.removeItem(k));
        } catch {
            // ignore storage errors
        }
    }
}

export function enqueueStaffMutation<T>(queueKey: string, task: () => Promise<T>): Promise<T> {
    const previous = mutationQueues.get(queueKey) || Promise.resolve();
    const next = previous.then(task, task);
    mutationQueues.set(queueKey, next.catch(() => {}));
    return next;
}
