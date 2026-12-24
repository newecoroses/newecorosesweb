// Picture Studio: a local window to generate, compare, approve and apply product pictures.
// Run from the project folder:   node picture-update-tools/studio.mjs      then open http://localhost:4545
// Key: put MAGIC_HOUR_API_KEY=... in .env.local, or set it in the terminal ($env:MAGIC_HOUR_API_KEY="..."), or save it as the only line of
// picture-update-tools/magichour.key (git-ignored). The key never leaves your computer except to Magic Hour.
// Test without spending money:  node picture-update-tools/studio.mjs --fake

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { editImage, sniffExt, keyFromEnvFiles } from './magichour.mjs';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const PU = path.join(PUBLIC, 'picture update');
const TOOLS = path.join(ROOT, 'picture-update-tools');
const PORT = Number(process.env.STUDIO_PORT || 4545);
const MODELS = ['gpt-image-2', 'nano-banana-2.1', 'seedream-v4.5', 'qwen-edit', 'flux-3-klein', 'default'];
const RESOLUTIONS = ['1k', '2k'];
const FAKE = process.argv.includes('--fake');
if (!fs.existsSync(PU)) { console.error('Run this from the newecorosesweb project folder.'); process.exit(1); }


let KEY = (process.env.MAGIC_HOUR_API_KEY || '').trim() || keyFromEnvFiles(ROOT, 'MAGIC_HOUR_API_KEY');
if (!KEY) { try { KEY = fs.readFileSync(path.join(TOOLS, 'magichour.key'), 'utf8').trim(); } catch { /* none */ } }

let sharp = null;
for (const base of [process.env.STUDIO_SHARP_DIR, ROOT].filter(Boolean)) {
    try { sharp = createRequire(path.join(base, 'package.json'))('sharp'); break; } catch { /* try next */ }
}

// ---------- data helpers ----------
function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
        else if (c === '"') q = true;
        else if (c === ',') { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
        else cell += c;
    }
    if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
    return rows;
}
const mapping = new Map();
for (const r of parseCsv(fs.readFileSync(path.join(PU, 'mapping.csv'), 'utf8').replace(/^\uFEFF/, '')).slice(1)) {
    if (r.length >= 4) mapping.set(Number(r[1]), { batch: r[0], file: r[2], orig: r[3], dups: (r[4] || '').split(' | ').filter(Boolean) });
}
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2));
const decisionsFile = path.join(TOOLS, 'decisions.json');
const promptsFile = path.join(TOOLS, 'prompts.json');
const decisions = readJson(decisionsFile, {});
const batchOf = n => `batch${Math.ceil(n / 30)}`;
const EXTS = ['webp', 'jpeg', 'jpg', 'png'];
const findFile = (dir, n) => EXTS.map(e => path.join(dir, `${n}.${e}`)).find(p => fs.existsSync(p));
const oldFile = n => findFile(path.join(PU, batchOf(n), 'old images'), n);
const newFile = n => findFile(path.join(PU, batchOf(n), 'new images'), n);
const validN = n => Number.isInteger(n) && n >= 1 && n <= 300 && mapping.has(n);
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

// ---------- quality checks (needs sharp) ----------
const checkCache = new Map();
async function checkImage(file) {
    if (!sharp || !file) return null;
    const st = fs.statSync(file); const ck = file + st.mtimeMs;
    if (checkCache.has(ck)) return checkCache.get(ck);
    let res = null;
    try {
        const meta = await sharp(file).metadata();
        const S = 200;
        const { data, info } = await sharp(file).rotate().removeAlpha().resize(S, S, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
        const ch = info.channels; let edge = 0, edgeWhite = 0, minX = S, minY = S, maxX = -1, maxY = -1;
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
            const i = (y * S + x) * ch; const nonWhite = data[i] < 242 || data[i + 1] < 242 || data[i + 2] < 242;
            if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) { edge++; if (!nonWhite) edgeWhite++; }
            if (nonWhite) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
        }
        const bw = maxX - minX + 1, bh = maxY - minY + 1;
        const cx = (minX + maxX) / 2 / S, cy = (minY + maxY) / 2 / S;
        res = {
            width: meta.width, height: meta.height,
            square: meta.width === meta.height, size1024: meta.width === 1024 && meta.height === 1024,
            whiteEdge: Math.round(edgeWhite / edge * 100),
            coverage: maxX < 0 ? 0 : Math.round(Math.max(bw, bh) / S * 100),
            offCentre: maxX < 0 ? 0 : Math.round(Math.max(Math.abs(cx - 0.5), Math.abs(cy - 0.5)) * 100),
        };
    } catch { res = null; }
    checkCache.set(ck, res); return res;
}

// ---------- live events ----------
const clients = new Set();
const jobs = new Map();            // n -> {status, error}
const queue = [];
let running = 0, made = 0, failedCount = 0;
const send = ev => { const s = `data: ${JSON.stringify(ev)}\n\n`; for (const c of clients) c.write(s); };
const log = text => { console.log(text); send({ type: 'log', text, t: new Date().toLocaleTimeString() }); };
const setJob = (n, status, extra = {}) => { jobs.set(n, { status, ...extra }); send({ type: 'job', n, status, ...extra, made, failedCount }); };

// ---------- generation ----------
async function generateOne(n, opts) {
    const prompts = readJson(promptsFile, {});
    const prompt = prompts.items?.[n] || prompts.editDefault;
    const old = oldFile(n); const outDir = path.join(PU, batchOf(n), 'new images');
    fs.mkdirSync(outDir, { recursive: true });
    let raw;
    if (FAKE) {
        await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500));
        raw = sharp ? await sharp(old).rotate().resize(1024, 1024, { fit: 'contain', background: '#ffffff' }).png().toBuffer() : fs.readFileSync(old);
    } else {
        raw = await editImage({ key: KEY, file: old, prompt, model: opts.model, resolution: opts.resolution, onStatus: s => setJob(n, 'running', { step: s }) });
    }
    // make it exactly 1024x1024 on pure white when the image library is available
    let png = raw, ext = sniffExt(raw);
    if (sharp) { png = await sharp(raw).rotate().flatten({ background: '#ffffff' }).resize(1024, 1024, { fit: 'contain', background: '#ffffff' }).png().toBuffer(); ext = 'png'; }
    // keep anything already in "new images" for this number (e.g. your own upload) in _previous
    const prev = newFile(n);
    if (prev) { const pd = path.join(outDir, '_previous'); fs.mkdirSync(pd, { recursive: true }); fs.renameSync(prev, path.join(pd, `${n}-${Date.now()}${path.extname(prev)}`)); }
    fs.writeFileSync(path.join(outDir, `${n}.${ext}`), png);
    delete decisions[n]; writeJson(decisionsFile, decisions);
}
async function pump() {
    while (running < 2 && queue.length) {
        const { n, opts } = queue.shift(); running++;
        setJob(n, 'running'); log(`#${n}: generating…`);
        generateOne(n, opts)
            .then(() => { made++; setJob(n, 'done'); log(`#${n}: done`); })
            .catch(e => {
                failedCount++; setJob(n, 'failed', { error: e.message }); log(`#${n}: FAILED - ${e.message}`);
                if (/insufficient_credits|credits|unauthorized|subscription_required|plan_upgrade|HTTP 401|HTTP 402/i.test(e.message)) {
                    log('Stopping the queue: fix the key / credits / plan problem, then press Generate again.');
                    for (const q of queue.splice(0)) setJob(q.n, 'idle');
                }
            })
            .finally(() => { running--; pump(); });
    }
}

// ---------- apply (replace the real site images) ----------
async function applyOne(n) {
    const m = mapping.get(n); const nf = newFile(n);
    if (!nf) throw new Error('no new picture');
    if (!sharp) throw new Error('sharp (image library) not found, run: npm install');
    const targets = [m.orig, ...m.dups];
    for (const t of targets) {
        const abs = path.resolve(PUBLIC, t);
        if (!abs.startsWith(PUBLIC + path.sep) || abs.startsWith(PU)) throw new Error('unsafe target ' + t);
        if (!fs.existsSync(abs)) throw new Error('target missing: ' + t);
        const ext = path.extname(abs).toLowerCase(); const tmp = abs + '.tmp-studio';
        let img = sharp(nf).rotate().flatten({ background: '#ffffff' });
        if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 90, mozjpeg: true });
        else if (ext === '.webp') img = img.webp({ quality: 88 });
        else if (ext === '.png') img = img.png();
        else throw new Error('unknown format ' + ext);
        await img.toFile(tmp); fs.renameSync(tmp, abs);
    }
    decisions[n] = 'applied'; writeJson(decisionsFile, decisions);
    return targets.length;
}

// ---------- http ----------
const body = req => new Promise((ok, no) => { let b = ''; req.on('data', c => { b += c; if (b.length > 1e6) req.destroy(); }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { no(e); } }); });
const json = (res, v, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(v)); };

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, 'http://localhost');
        if (req.method === 'POST' && req.headers['x-studio'] !== '1') return json(res, { error: 'blocked' }, 403);
        if (url.pathname === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(path.join(TOOLS, 'studio.html'))); }
        if (url.pathname === '/events') {
            res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
            res.write('\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
        }
        if (url.pathname.startsWith('/img/')) {
            const [, , kind, nStr] = url.pathname.split('/'); const n = Number(nStr);
            if (!validN(n)) return json(res, { error: 'bad number' }, 400);
            const f = kind === 'old' ? oldFile(n) : kind === 'new' ? newFile(n) : null;
            if (!f) { res.writeHead(404); return res.end(); }
            res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
            return fs.createReadStream(f).pipe(res);
        }
        if (url.pathname === '/api/state') {
            const batch = Math.min(10, Math.max(1, Number(url.searchParams.get('batch')) || 1));
            const prompts = readJson(promptsFile, {});
            const items = [];
            for (let n = (batch - 1) * 30 + 1; n <= batch * 30; n++) {
                if (!mapping.has(n)) continue;
                const nf = newFile(n);
                const j = jobs.get(n);
                items.push({
                    n, hasOld: !!oldFile(n), hasNew: !!nf, newV: nf ? fs.statSync(nf).mtimeMs : 0,
                    decision: decisions[n] || null, job: j?.status || 'idle', step: j?.step || '', error: j?.error || '',
                    custom: prompts.items?.[n] || '', orig: mapping.get(n).orig,
                    check: await checkImage(nf),
                });
            }
            return json(res, {
                items, batch, keyFound: FAKE || !!KEY, fake: FAKE, sharp: !!sharp,
                defaults: { edit: prompts.editDefault }, made, failedCount, running, queued: queue.length,
            });
        }
        if (url.pathname === '/api/generate' && req.method === 'POST') {
            if (!FAKE && !KEY) return json(res, { error: 'No API key found. Set MAGIC_HOUR_API_KEY and restart.' }, 400);
            const b = await body(req);
            const model = MODELS.includes(b.model) ? b.model : MODELS[0];
            const resolution = RESOLUTIONS.includes(b.resolution) ? b.resolution : '1k';
            let count = 0;
            for (const n of (b.numbers || []).map(Number)) {
                if (!validN(n) || !oldFile(n)) continue;
                if (jobs.get(n)?.status === 'queued' || jobs.get(n)?.status === 'running') continue;
                if (newFile(n) && !b.force) continue;
                queue.push({ n, opts: { model, resolution } }); setJob(n, 'queued'); count++;
            }
            log(`Queued ${count} picture(s) [${model}, ${resolution}]`); pump(); return json(res, { queued: count });
        }
        if (url.pathname === '/api/prompt' && req.method === 'POST') {
            const b = await body(req); const n = Number(b.n); if (!validN(n)) return json(res, { error: 'bad number' }, 400);
            const p = readJson(promptsFile, {}); p.items = p.items || {};
            const t = String(b.prompt || '').trim().slice(0, 4000);
            if (t) p.items[n] = t; else delete p.items[n];
            writeJson(promptsFile, p); return json(res, { ok: true });
        }
        if (url.pathname === '/api/decision' && req.method === 'POST') {
            const b = await body(req); const n = Number(b.n); if (!validN(n)) return json(res, { error: 'bad number' }, 400);
            if (decisions[n] === 'applied') return json(res, { error: 'already applied' }, 400);
            if (b.decision === 'approved' || b.decision === 'rejected') decisions[n] = b.decision; else delete decisions[n];
            writeJson(decisionsFile, decisions); return json(res, { ok: true });
        }
        if (url.pathname === '/api/apply' && req.method === 'POST') {
            const b = await body(req); const out = [];
            for (const n of (b.numbers || []).map(Number)) {
                if (!validN(n)) continue;
                if (decisions[n] !== 'approved') { out.push({ n, error: 'not approved' }); continue; }
                try { const c = await applyOne(n); log(`#${n}: replaced ${c} site file(s)`); out.push({ n, files: c }); }
                catch (e) { log(`#${n}: apply FAILED - ${e.message}`); out.push({ n, error: e.message }); }
            }
            return json(res, { results: out });
        }
        res.writeHead(404); res.end();
    } catch (e) { json(res, { error: e.message }, 500); }
});
server.listen(PORT, '127.0.0.1', () => {
    console.log(`\nPicture Studio running:  http://localhost:${PORT}`);
    console.log(FAKE ? 'TEST MODE (no Magic Hour calls, nothing costs credits)' : KEY ? 'Magic Hour key found.' : 'No Magic Hour key found. Put MAGIC_HOUR_API_KEY in .env.local or set $env:MAGIC_HOUR_API_KEY and restart.');
    if (!sharp) console.log('Note: "sharp" not found. Run npm install in the project; picture checks and Apply need it.');
    console.log('Press Ctrl+C to stop.\n');
});
