/** Client-safe Cloudinary delivery URL helpers (no Node crypto). */

export const CLOUDINARY_CLOUD_NAME =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'wwl37dea';

export const REVIEW_PHOTO_IDS = [
    'photo-review-1',
    'photo-review-2',
    'photo-review-3',
    'photo-review-4',
    'photo-review-5',
    'photo-review-6',
    'photo-review-7',
    'photo-review-8',
    'photo-review-9',
] as const;

export const REVIEW_VIDEO_IDS = [
    'review1',
    'review2',
    'review3',
    'review4',
    'review5',
    'review6',
    'review7',
] as const;

/** Small, fast delivery URLs (auto format + quality) so the page never loads originals. */
export function cldImage(cloud: string, publicId: string, width = 600) {
    return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,w_${width},c_limit/${publicId}`;
}

export function cldVideo(cloud: string, publicId: string) {
    return `https://res.cloudinary.com/${cloud}/video/upload/f_auto,q_auto,w_720,c_limit/${publicId}.mp4`;
}

export function cldVideoPoster(cloud: string, publicId: string, width = 480) {
    return `https://res.cloudinary.com/${cloud}/video/upload/so_1,f_jpg,q_auto,w_${width},c_limit/${publicId}.jpg`;
}

/** Resolve legacy local review paths (/review%20videos/reviewN.mp4 or /reviews/videos/reviewN.mp4) to Cloudinary URLs. */
export function resolveReviewVideoUrl(url: string, fallbackIndex = 0): string {
    const trimmed = (url || '').trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const match = trimmed.match(/review(\d+)\.mp4/i);
    if (match) {
        return cldVideo(CLOUDINARY_CLOUD_NAME, `review${match[1]}`);
    }
    const id = REVIEW_VIDEO_IDS[fallbackIndex % REVIEW_VIDEO_IDS.length];
    return cldVideo(CLOUDINARY_CLOUD_NAME, id);
}
