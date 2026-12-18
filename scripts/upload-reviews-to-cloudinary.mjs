// One-time: uploads the review photos/videos in /public/reviews to Cloudinary.
// Run with the three CLOUDINARY_* variables set in your shell (never commit them):
//   PowerShell:  $env:CLOUDINARY_CLOUD_NAME="..."; $env:CLOUDINARY_API_KEY="..."; $env:CLOUDINARY_API_SECRET="..."; node scripts/upload-reviews-to-cloudinary.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

let cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
const m = (process.env.CLOUDINARY_URL || '').match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
if (m) { key = key || m[1]; secret = secret || m[2]; cloud = cloud || m[3]; }
if (!cloud || !key || !secret) { console.error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET first.'); process.exit(1); }

const root = path.resolve('public/reviews');
const out = { cloudName: cloud, photos: [], videos: [] };

async function upload(file, type, folder) {
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { folder, timestamp, ...(type === 'video' ? { eager: 'so_1,f_jpg' } : {}) };
    const toSign = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&');
    const signature = crypto.createHash('sha1').update(toSign + secret).digest('hex');
    const form = new FormData();
    form.append('file', new Blob([fs.readFileSync(file)]), path.basename(file));
    for (const [k, v] of Object.entries(params)) form.append(k, String(v));
    form.append('api_key', key); form.append('signature', signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${type}/upload`, { method: 'POST', body: form });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message || res.statusText);
    return json.public_id;
}

for (const [dir, type, list] of [['photos', 'image', out.photos], ['videos', 'video', out.videos]]) {
    const files = fs.readdirSync(path.join(root, dir)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const f of files) {
        process.stdout.write(`Uploading ${dir}/${f} … `);
        const id = await upload(path.join(root, dir, f), type, `new-eco-roses/reviews/${dir}`);
        list.push(id); console.log('ok');
    }
}
fs.writeFileSync('lib/review-media.generated.json', JSON.stringify(out, null, 2));
console.log('\nSaved lib/review-media.generated.json — tell Claude it is ready.');
