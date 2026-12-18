'use client';

import { getAuthClient, persistCustomer, readStoredCustomer, syncCustomerToServer } from '@/lib/customer-auth';

export const AVATAR_MAX_INPUT = 2 * 1024 * 1024; // 2 MB, as chosen by the customer
const SIZE = 480;                                  // stored size (square). Shown at 28–96 px, so this is crisp on retina.
const TARGET_BYTES = 90 * 1024;                    // aim well under 100 KB after compression

const loadBitmap = async (file: File): Promise<ImageBitmap | HTMLImageElement> => {
    if (typeof createImageBitmap === 'function') {
        try { return await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions); } catch { /* fall back */ }
    }
    return await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('We could not read that image.')); };
        img.src = url;
    });
};

const toBlob = (canvas: HTMLCanvasElement, type: string, q: number) =>
    new Promise<Blob | null>(res => canvas.toBlob(res, type, q));

/** Centre-crops to a square, shrinks to 480 px and re-encodes (WebP, else JPEG) until it is small and sharp. */
export async function compressAvatar(file: File): Promise<Blob> {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
        throw new Error('Please choose a JPG, PNG or WebP image.');
    }
    if (file.size > AVATAR_MAX_INPUT) throw new Error('That photo is larger than 2 MB. Please choose a smaller one.');

    const src = await loadBitmap(file);
    const w = 'naturalWidth' in src ? src.naturalWidth : src.width;
    const h = 'naturalHeight' in src ? src.naturalHeight : src.height;
    if (!w || !h) throw new Error('We could not read that image.');

    const side = Math.min(w, h);
    const out = Math.min(SIZE, side);
    const canvas = document.createElement('canvas');
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser could not process the image.');
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out, out);
    ctx.drawImage(src as CanvasImageSource, (w - side) / 2, (h - side) / 2, side, side, 0, 0, out, out);
    if ('close' in src) (src as ImageBitmap).close();

    let blob: Blob | null = null;
    for (const q of [0.88, 0.8, 0.72, 0.64, 0.56]) {
        blob = (await toBlob(canvas, 'image/webp', q)) || (await toBlob(canvas, 'image/jpeg', q));
        if (blob && blob.size <= TARGET_BYTES) break;
    }
    if (!blob) throw new Error('Your browser could not process the image.');
    return blob;
}

/** Adds Cloudinary delivery transforms (face-aware crop, auto format and quality) to an uploaded photo URL. */
export function optimizedAvatarUrl(url: string, size = 192): string {
    return url.includes('/image/upload/') && !url.includes('/upload/c_')
        ? url.replace('/image/upload/', `/image/upload/c_fill,g_face,w_${size},h_${size},f_auto,q_auto/`)
        : url;
}

/** Full flow: compress -> signed upload to Cloudinary -> save on the account -> update the stored customer. Returns the new photo URL. */
export async function changeAvatar(file: File): Promise<string> {
    const blob = await compressAvatar(file);
    const auth = getAuthClient().auth;
    const { data } = await auth.getSession();
    const token = data.session?.access_token;
    // Google customers prove themselves with their session, email-code customers with the token they got on verification
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    else {
        let t = '';
        try { t = localStorage.getItem('ner_cust_token') || ''; } catch { /* storage blocked */ }
        if (!t) throw new Error('Please log in again to change your photo.');
        headers['x-customer-token'] = t;
    }

    const sigRes = await fetch('/api/account/avatar-signature', { method: 'POST', headers });
    const sig = await sigRes.json().catch(() => null);
    if (!sigRes.ok || !sig?.success) throw new Error(sig?.error || 'Photo uploads are not available right now.');

    const form = new FormData();
    form.append('file', blob, 'avatar.webp');
    form.append('api_key', sig.apiKey);
    form.append('signature', sig.signature);
    Object.entries(sig.params as Record<string, string | number>).forEach(([k, v]) => form.append(k, String(v)));
    const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: 'POST', body: form });
    const res = await up.json().catch(() => null);
    if (!up.ok || !res?.secure_url) throw new Error('The upload did not go through. Please try again.');

    const url = optimizedAvatarUrl(String(res.secure_url));
    if (token) await auth.updateUser({ data: { custom_avatar: url } });
    const saveRes = await fetch('/api/account/avatar', { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
    if (!saveRes.ok) throw new Error('Your photo uploaded but could not be saved. Please try again.');
    const current = readStoredCustomer();
    if (current) persistCustomer({ ...current, picture: url });
    if (token) void syncCustomerToServer('profile');
    return url;
}
