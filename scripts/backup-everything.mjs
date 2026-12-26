#!/usr/bin/env node
/**
 * New Eco Roses — full offline backup.   Run:  npm run backup
 *
 * Makes ONE dated folder on your computer (outside the project) containing:
 *   1. code/     the whole website: source, design, pages, components and every image in /public
 *   2. data/     every database table as JSON (products, orders, customers, settings, reviews …)
 *   3. storage/  every file in your Supabase Storage buckets (product / banner uploads)
 *   4. README.txt  how to restore + the NAMES (never the values) of the settings you need
 *
 * Options:
 *   --out "D:\Backups"   where to put the backup (default: Documents\NewEcoRoses-Backups)
 *   --include-env        also copy .env.local / .env (contains SECRETS — keep the backup private)
 *   --no-git             skip the .git history folder (smaller, but loses version history)
 *   --no-data / --no-storage / --no-code   skip a part
 *   --no-zip             leave plain folders, do not make a .zip
 *
 * The database keys are read from .env.local on YOUR computer. They are never printed or copied.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const has = f => argv.includes(f);
const val = f => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };

const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
const OUT_BASE = val('--out') || path.join(os.homedir(), 'Documents', 'NewEcoRoses-Backups');
const DEST = path.join(OUT_BASE, `NewEcoRoses-backup-${stamp}`);

const log = (...a) => console.log(...a);
const human = n => (n > 1e9 ? (n / 1e9).toFixed(2) + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : (n / 1e3).toFixed(0) + ' KB');

function loadEnv() {
    for (const name of ['.env.local', '.env']) {
        const f = path.join(ROOT, name);
        if (!fs.existsSync(f)) continue;
        for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
            const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
            if (!m || process.env[m[1]] !== undefined) continue;
            process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
        }
    }
}

const summary = { code: null, data: null, storage: null, warnings: [] };

// ───────────────────────── 1. CODE ─────────────────────────
function backupCode() {
    const target = path.join(DEST, 'code');
    const skipDirs = new Set(['node_modules', '.next']);
    if (has('--no-git')) skipDirs.add('.git');
    let files = 0, bytes = 0;
    const skipFile = n => (!has('--include-env') && /^\.env(\..*)?$/.test(n)) || n === 'tsconfig.tsbuildinfo';
    const walk = (src, dst) => {
        fs.mkdirSync(dst, { recursive: true });
        for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
            const s = path.join(src, ent.name), d = path.join(dst, ent.name);
            if (ent.isDirectory()) {
                if (skipDirs.has(ent.name) && src === ROOT) continue;
                if (ent.name === 'node_modules' || ent.name === '.next') continue;
                walk(s, d);
            } else if (ent.isFile()) {
                if (src === ROOT && skipFile(ent.name)) continue;
                try { fs.copyFileSync(s, d); files++; bytes += fs.statSync(s).size; } catch (e) { summary.warnings.push(`copy failed: ${s}`); }
                if (files % 500 === 0) process.stdout.write(`\r  code: ${files} files…`);
            }
        }
    };
    log('1/3  Copying website code, design and images…');
    walk(ROOT, target);
    process.stdout.write('\r');
    log(`     ${files} files, ${human(bytes)}`);
    summary.code = { files, bytes };
}

// ───────────────────────── 2. DATA ─────────────────────────
async function backupData() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) { summary.warnings.push('Database skipped: NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not found in .env.local'); log('2/3  Database skipped (keys not found in .env.local)'); return; }
    const { createClient } = await import('@supabase/supabase-js');
    const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const dir = path.join(DEST, 'data');
    fs.mkdirSync(dir, { recursive: true });

    // Discover every table in the public schema from the API's own description.
    let tables = [];
    try {
        const r = await fetch(`${url}/rest/v1/`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
        const j = await r.json();
        tables = Object.keys(j.definitions || j.components?.schemas || {});
    } catch { /* fall back below */ }
    if (!tables.length) {
        tables = ['site_settings', 'products', 'collections', 'testimonials', 'relationships', 'featured_items', 'celebrations', 'announcements', 'banners', 'banned_words', 'whatsapp_settings', 'review_videos', 'ner_orders', 'ner_customers', 'analytics_events', 'analytics_daily', 'analytics_realtime', 'analytics_product_stats'];
        summary.warnings.push('Could not auto-discover tables; used the built-in list.');
    }
    log(`2/3  Saving database (${tables.length} tables)…`);
    const result = {};
    for (const t of tables) {
        const rows = [];
        let from = 0, failed = null;
        for (;;) {
            const { data, error } = await sb.from(t).select('*').range(from, from + 999);
            if (error) { failed = error.message; break; }
            rows.push(...(data || []));
            if (!data || data.length < 1000) break;
            from += 1000;
        }
        if (failed) { result[t] = `FAILED: ${failed}`; summary.warnings.push(`table ${t}: ${failed}`); log(`     ✗ ${t}: ${failed}`); continue; }
        fs.writeFileSync(path.join(dir, `${t}.json`), JSON.stringify(rows, null, 1));
        result[t] = rows.length;
        log(`     ✓ ${t}: ${rows.length} rows`);
    }
    fs.writeFileSync(path.join(dir, '_manifest.json'), JSON.stringify({ createdAt: new Date().toISOString(), tables: result }, null, 2));
    summary.data = result;
}

// ───────────────────────── 3. STORAGE ─────────────────────────
async function backupStorage() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) { log('3/3  Storage skipped (keys not found)'); return; }
    const { createClient } = await import('@supabase/supabase-js');
    const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: buckets, error } = await sb.storage.listBuckets();
    if (error) { summary.warnings.push(`storage: ${error.message}`); log(`3/3  Storage skipped: ${error.message}`); return; }
    log(`3/3  Saving uploaded files (${buckets.length} bucket${buckets.length === 1 ? '' : 's'})…`);
    let files = 0, bytes = 0;
    const listAll = async (bucket, prefix = '') => {
        const out = [];
        for (let off = 0; ; off += 100) {
            const { data, error: e } = await sb.storage.from(bucket).list(prefix, { limit: 100, offset: off });
            if (e) { summary.warnings.push(`list ${bucket}/${prefix}: ${e.message}`); break; }
            if (!data || !data.length) break;
            for (const it of data) {
                const p = prefix ? `${prefix}/${it.name}` : it.name;
                if (it.id === null || it.metadata === null) out.push(...await listAll(bucket, p)); // folder
                else out.push(p);
            }
            if (data.length < 100) break;
        }
        return out;
    };
    for (const b of buckets) {
        const paths = await listAll(b.name);
        for (const p of paths) {
            const { data, error: e } = await sb.storage.from(b.name).download(p);
            if (e || !data) { summary.warnings.push(`download ${b.name}/${p}: ${e?.message}`); continue; }
            const buf = Buffer.from(await data.arrayBuffer());
            const dst = path.join(DEST, 'storage', b.name, ...p.split('/'));
            fs.mkdirSync(path.dirname(dst), { recursive: true });
            fs.writeFileSync(dst, buf);
            files++; bytes += buf.length;
            if (files % 25 === 0) process.stdout.write(`\r     ${files} files…`);
        }
        log(`\r     bucket "${b.name}": ${paths.length} files`);
    }
    summary.storage = { files, bytes };
}

// ───────────────────────── README ─────────────────────────
function envNames() {
    const names = new Set();
    const scan = d => {
        for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, ent.name);
            if (ent.isDirectory()) { if (!['node_modules', '.next', '.git', 'public'].includes(ent.name)) scan(p); }
            else if (/\.(ts|tsx|mjs|js)$/.test(ent.name)) {
                for (const m of fs.readFileSync(p, 'utf8').matchAll(/process\.env\.([A-Z][A-Z0-9_]+)/g)) names.add(m[1]);
            }
        }
    };
    for (const d of ['app', 'lib', 'components']) if (fs.existsSync(path.join(ROOT, d))) scan(path.join(ROOT, d));
    return [...names].sort();
}

function writeReadme() {
    const txt = `NEW ECO ROSES — OFFLINE BACKUP
Created: ${new Date().toString()}

WHAT IS HERE
  code/      The full website (source, design, pages, components, /public images, SQL files, git history unless skipped).
             node_modules and .next are left out on purpose; they are rebuilt automatically.
  data/      Every database table as a .json file (+ _manifest.json with row counts).
  storage/   Files uploaded to Supabase Storage (product / banner images).
  ${has('--include-env') ? 'The code folder INCLUDES .env files with secrets. Keep this backup private.' : 'Secret .env files are NOT included. Keep your own copy of .env.local somewhere safe.'}

NOT INCLUDED (they live with other companies, which keep their own copies)
  - Cloudinary (customer review photos/videos, profile photos)
  - Render (hosting)  - Razorpay (payments)  - your domain / DNS

HOW TO BRING THE WEBSITE BACK
  1. Install Node.js. Open a terminal in the "code" folder and run:  npm install
  2. Create a file named .env.local in "code" and fill in the settings listed below (values come from your Supabase, Cloudinary, Razorpay and Render dashboards).
  3. Test locally:  npm run dev     Deploy:  push the code to GitHub; Render builds it.
  4. If the database was deleted: create a new Supabase project, run the .sql files in "code" (supabase_schema.sql first, then the others), then load the data with:
        node scripts/restore-data.mjs "<this backup>\\data" --yes
  5. Upload the files in "storage/<bucket>" back into the same bucket names in Supabase Storage.

SETTINGS (NAMES ONLY) THE SITE EXPECTS
${envNames().map(n => '  ' + n).join('\n')}

RESULT OF THIS BACKUP
  Code files: ${summary.code ? summary.code.files : 'skipped'}
  Database tables: ${summary.data ? Object.keys(summary.data).length : 'skipped'}
  Storage files: ${summary.storage ? summary.storage.files : 'skipped'}
  Warnings: ${summary.warnings.length ? '\n    - ' + summary.warnings.join('\n    - ') : 'none'}
`;
    fs.writeFileSync(path.join(DEST, 'README.txt'), txt);
}

// ───────────────────────── MAIN ─────────────────────────
(async () => {
    loadEnv();
    log(`\nNew Eco Roses backup → ${DEST}\n`);
    fs.mkdirSync(DEST, { recursive: true });
    if (!has('--no-code')) backupCode();
    if (!has('--no-data')) await backupData();
    if (!has('--no-storage')) await backupStorage();
    writeReadme();

    if (!has('--no-zip')) {
        log('\nMaking a .zip…');
        const zip = DEST + '.zip';
        const r = process.platform === 'win32'
            ? spawnSync('tar.exe', ['-a', '-c', '-f', zip, '-C', OUT_BASE, path.basename(DEST)], { stdio: 'ignore' })
            : spawnSync('zip', ['-qr', zip, path.basename(DEST)], { cwd: OUT_BASE, stdio: 'ignore' });
        if (r.status === 0 && fs.existsSync(zip)) log(`     ${zip}  (${human(fs.statSync(zip).size)})`);
        else log('     (could not make a zip automatically — right-click the folder → "Compress to ZIP file")');
    }
    log(`\n✔ Done. Backup folder:\n  ${DEST}`);
    if (summary.warnings.length) log(`\n⚠ ${summary.warnings.length} warning(s) — see README.txt in the backup.`);
    log('\nCopy the .zip to a pen drive or another drive, so it survives if this computer fails.\n');
})().catch(e => { console.error('\nBackup failed:', e.message); process.exit(1); });
