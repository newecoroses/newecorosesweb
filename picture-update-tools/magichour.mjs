// Tiny Magic Hour client used by Picture Studio and generate.mjs (AI Image Editor API).
// Docs: https://docs.magichour.ai  (upload -> create editor job -> poll -> download)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const BASE = process.env.MAGIC_HOUR_BASE || 'https://api.magichour.ai';

async function mh(key, method, url, body, extra = {}) {
    const res = await fetch(BASE + url, {
        method,
        headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...extra },
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        let msg = `${data?.code ? data.code + ': ' : ''}${data?.message || 'HTTP ' + res.status}`;
        if (res.status === 402 && data?.credits_required) msg += ` (needs ${data.credits_required} credits, you have ${data.credits_available ?? 0})`;
        const e = new Error(msg); e.status = res.status; throw e;
    }
    return data;
}

/** Edits one picture with a text instruction. Returns the result image bytes. */
export async function editImage({ key, file, prompt, model = 'default', resolution = '1k', onStatus = () => {} }) {
    const ext = path.extname(file).slice(1).toLowerCase();
    const up = await mh(key, 'POST', '/v1/files/upload-urls', { items: [{ type: 'image', extension: ext }] });
    const slot = up?.items?.[0];
    if (!slot?.upload_url || !slot?.file_path) throw new Error('Magic Hour did not give an upload address');
    onStatus('uploading');
    const put = await fetch(slot.upload_url, { method: 'PUT', body: fs.readFileSync(file) });
    if (!put.ok) throw new Error(`upload failed (HTTP ${put.status})`);

    const body = { name: 'Picture update', assets: { image_file_paths: [slot.file_path] }, style: { prompt }, model, image_count: 1, aspect_ratio: '1:1' };
    if (resolution && resolution !== 'auto') body.resolution = resolution;
    const job = await mh(key, 'POST', '/v1/ai-image-editor', body, { 'Idempotency-Key': crypto.randomUUID() });
    if (!job?.id) throw new Error('Magic Hour did not return a job id');
    onStatus('queued');

    const deadline = Date.now() + 6 * 60 * 1000;
    let last = '';
    while (Date.now() < deadline) {
        await new Promise(r => setTimeout(r, 3000));
        const p = await mh(key, 'GET', `/v1/image-projects/${job.id}`);
        if (p.status !== last) { last = p.status; onStatus(p.status); }
        if (p.status === 'complete') {
            const url = p.downloads?.[0]?.url;
            if (!url) throw new Error('finished but no download link');
            const dl = await fetch(url);
            if (!dl.ok) throw new Error(`download failed (HTTP ${dl.status})`);
            return Buffer.from(await dl.arrayBuffer());
        }
        if (p.status === 'error') throw new Error(p.error?.message || p.error?.code || 'Magic Hour reported an error (credits are refunded)');
        if (p.status === 'canceled') throw new Error('the job was canceled');
    }
    throw new Error('timed out after 6 minutes');
}

export function sniffExt(buf) {
    if (buf[0] === 0x89 && buf[1] === 0x50) return 'png';
    if (buf[0] === 0xff && buf[1] === 0xd8) return 'jpeg';
    if (buf.slice(0, 4).toString() === 'RIFF') return 'webp';
    return 'png';
}

export function keyFromEnvFiles(root, name) {
    for (const f of ['.env.local', '.env']) {
        try {
            const m = fs.readFileSync(path.join(root, f), 'utf8').match(new RegExp('^\\s*' + name + '\\s*=\\s*(.+?)\\s*$', 'm'));
            if (m) return m[1].replace(/^["']|["']$/g, '').trim();
        } catch { /* file not there */ }
    }
    return '';
}
