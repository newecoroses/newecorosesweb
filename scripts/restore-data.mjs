#!/usr/bin/env node
/**
 * Put database rows from a backup back into Supabase.
 *   node scripts/restore-data.mjs "<backup folder>\data"                 (preview only)
 *   node scripts/restore-data.mjs "<backup folder>\data" --yes           (really restore)
 *   ... --tables products,site_settings    (only these tables)
 *   ... --only-missing                     (add rows that no longer exist; never overwrite current rows)
 *
 * Without --only-missing, rows with the same id are OVERWRITTEN by the backup copy.
 * Keys are read from .env.local on this computer.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dir = args.find(a => !a.startsWith('--'));
const go = args.includes('--yes');
const onlyMissing = args.includes('--only-missing');
const ti = args.indexOf('--tables');
const only = ti >= 0 ? args[ti + 1].split(',') : null;

if (!dir || !fs.existsSync(dir)) { console.error('Give the path to the backup "data" folder.'); process.exit(1); }

for (const name of ['.env.local', '.env']) {
    const f = path.join(ROOT, name);
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Supabase keys not found in .env.local'); process.exit(1); }
const { createClient } = await import('@supabase/supabase-js');
const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_'));
console.log(go ? 'RESTORING…' : 'PREVIEW (nothing is changed without --yes)');
for (const f of files) {
    const t = f.replace(/\.json$/, '');
    if (only && !only.includes(t)) continue;
    const rows = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (!rows.length) { console.log(`  ${t}: empty, skipped`); continue; }
    if (!go) { console.log(`  ${t}: would restore ${rows.length} rows${onlyMissing ? ' (only missing)' : ''}`); continue; }
    let done = 0, bad = null;
    for (let i = 0; i < rows.length; i += 200) {
        const { error } = await sb.from(t).upsert(rows.slice(i, i + 200), { ignoreDuplicates: onlyMissing });
        if (error) { bad = error.message; break; }
        done += Math.min(200, rows.length - i);
    }
    console.log(bad ? `  ✗ ${t}: stopped after ${done} rows — ${bad}` : `  ✓ ${t}: ${rows.length} rows`);
}
console.log(go ? '\nDone.' : '\nRun again with --yes to restore.');
