// Terminal version of Picture Studio's generator (Magic Hour AI Image Editor). Nothing on the live site is touched.
// Key: MAGIC_HOUR_API_KEY in .env.local, or  $env:MAGIC_HOUR_API_KEY="..."  in PowerShell.
//   node picture-update-tools/generate.mjs --batch 2                 (whole batch, only numbers without a new picture)
//   node picture-update-tools/generate.mjs --only 31,35 --force      (specific numbers, overwrite)
//   node picture-update-tools/generate.mjs --batch 2 --dry           (shows the plan, spends nothing)
// Options: --model gpt-image-2|nano-banana-2.1|seedream-v4.5|qwen-edit|flux-3-klein|default   --resolution 1k|2k
import fs from 'node:fs';
import path from 'node:path';
import { editImage, sniffExt, keyFromEnvFiles } from './magichour.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const root = path.resolve('public', 'picture update');
const prompts = JSON.parse(fs.readFileSync(path.resolve('picture-update-tools', 'prompts.json'), 'utf8'));
const model = opt('model', 'gpt-image-2'); const resolution = opt('resolution', '1k');
const dry = !!opt('dry', false), force = !!opt('force', false);
let key = (process.env.MAGIC_HOUR_API_KEY || '').trim() || keyFromEnvFiles(process.cwd(), 'MAGIC_HOUR_API_KEY');
if (!key) { try { key = fs.readFileSync(path.resolve('picture-update-tools', 'magichour.key'), 'utf8').trim(); } catch { /* none */ } }
if (!dry && !key) { console.error('No key found. Put MAGIC_HOUR_API_KEY=... in .env.local or set $env:MAGIC_HOUR_API_KEY in PowerShell.'); process.exit(1); }
if (!fs.existsSync(root)) { console.error('Run this from the project folder (newecorosesweb).'); process.exit(1); }

let numbers = [];
const only = opt('only', null);
if (typeof only === 'string') numbers = only.split(',').map(Number).filter(Boolean);
else { const b = Number(opt('batch', 0)); if (!b) { console.error('Give --batch N (1-10) or --only 31,32'); process.exit(1); } numbers = Array.from({ length: 30 }, (_, i) => (b - 1) * 30 + i + 1); }
const find = (dir, n) => ['webp', 'jpeg', 'jpg', 'png'].map(e => path.join(dir, `${n}.${e}`)).find(p => fs.existsSync(p));

let made = 0, skipped = 0, failed = 0;
for (const n of numbers) {
    const batch = `batch${Math.ceil(n / 30)}`;
    const oldImg = find(path.join(root, batch, 'old images'), n); const outDir = path.join(root, batch, 'new images');
    if (!oldImg) { console.log(`#${n}: no old picture, skipped`); skipped++; continue; }
    const prev = find(outDir, n);
    if (prev && !force) { console.log(`#${n}: new picture already there, skipped (use --force to redo)`); skipped++; continue; }
    const prompt = prompts.items?.[n] || prompts.editDefault;
    if (dry) { console.log(`#${n} [${model}, ${resolution}] ${path.basename(oldImg)} -> ${batch}/new images/${n}.png\n   prompt: ${prompt}`); continue; }
    try {
        console.log(`#${n}: generating…`);
        const buf = await editImage({ key, file: oldImg, prompt, model, resolution, onStatus: s => console.log(`#${n}: ${s}`) });
        fs.mkdirSync(outDir, { recursive: true });
        if (prev) { const pd = path.join(outDir, '_previous'); fs.mkdirSync(pd, { recursive: true }); fs.renameSync(prev, path.join(pd, `${n}-${Date.now()}${path.extname(prev)}`)); }
        fs.writeFileSync(path.join(outDir, `${n}.${sniffExt(buf)}`), buf);
        console.log(`#${n}: saved ${batch}/new images/${n}.${sniffExt(buf)}`); made++;
    } catch (e) {
        console.log(`#${n}: FAILED - ${e.message}`); failed++;
        if (/insufficient_credits|unauthorized|subscription_required|plan_upgrade|HTTP 401|HTTP 402/i.test(e.message)) { console.log('Stopping: fix the key / credits / plan problem and run again (finished ones are skipped).'); break; }
    }
}
console.log(`\nDone. made ${made}, skipped ${skipped}, failed ${failed}`);
