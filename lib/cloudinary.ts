import crypto from 'crypto';
export { cldImage, cldVideo, cldVideoPoster } from './cloudinary-urls';

/** Cloudinary config comes only from environment variables (never hard-code the secret). */
export function cloudinaryConfig() {
    let cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
    let apiKey = process.env.CLOUDINARY_API_KEY || '';
    let apiSecret = process.env.CLOUDINARY_API_SECRET || '';
    // Also accept the single-variable form: cloudinary://<key>:<secret>@<cloud-name>
    const url = process.env.CLOUDINARY_URL || '';
    const m = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
    if (m) { apiKey = apiKey || m[1]; apiSecret = apiSecret || m[2]; cloudName = cloudName || m[3]; }
    return { cloudName, apiKey, apiSecret, ready: !!(cloudName && apiKey && apiSecret) };
}

/** Cloudinary signature: sha1 of the sorted "k=v&k=v" string + api secret. */
export function signParams(params: Record<string, string | number>, apiSecret: string) {
    const toSign = Object.keys(params)
        .filter(k => params[k] !== '' && params[k] !== undefined)
        .sort()
        .map(k => `${k}=${params[k]}`)
        .join('&');
    return crypto.createHash('sha1').update(toSign + apiSecret).digest('hex');
}
