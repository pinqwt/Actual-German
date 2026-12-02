#!/usr/bin/env node
/*
 * Uploads the background-removed product photos (<product id>.webp) into the
 * PUBLIC Supabase Storage bucket `product-photos` of the project in
 * code/js/01-config-data.js.
 *
 *   PowerShell:
 *     $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role key>"
 *     node scripts/upload-product-photos.js "C:\Users\mukke\Documents\product-photo-cutouts"
 *
 * The key is on the Supabase dashboard (Project Settings -> API Keys -> "Secret
 * keys" -> default, click the copy icon; the old "service_role" key also works).
 * It is a SECRET: run this yourself, in your
 * own terminal, never paste the key into a chat. It is only read from the
 * environment and is not stored anywhere.
 *
 * After it finishes, tell Claude: it will check the public URLs and point
 * expert_products.img_url at them (the bucket already exists, public-read, 2 MB
 * limit, image types only).
 *
 * Plain Node, no dependencies. --dry-run lists what would be uploaded.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DRY = process.argv.includes('--dry-run');
const dir = process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(process.env.USERPROFILE || '.', 'Documents', 'product-photo-cutouts');
const BUCKET = 'product-photos';

const cfg = fs.readFileSync(path.join(__dirname, '..', 'code', 'js', '01-config-data.js'), 'utf8');
const url = (cfg.match(/GE_SB_URL\s*=\s*'([^']+)'/) || [])[1];
if (!url) { console.error('Could not read GE_SB_URL from code/js/01-config-data.js'); process.exit(1); }

const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!DRY && !key) { console.error('Set SUPABASE_SERVICE_ROLE_KEY first (see the comment at the top of this file).'); process.exit(1); }

const files = fs.readdirSync(dir).filter(f => /^\d+\.webp$/.test(f));
console.log(`${files.length} files in ${dir}  ->  ${url}/storage/v1/object/public/${BUCKET}/<id>.webp`);
if (DRY) { console.log('dry run, nothing uploaded. First 3:', files.slice(0, 3).join(', ')); process.exit(0); }

let done = 0, failed = [];
async function upload(f) {
  const body = fs.readFileSync(path.join(dir, f));
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${f}`, {
    method: 'POST',
    // New-style secret keys (sb_secret_...) are not JWTs: send them as `apikey` only. Legacy service_role JWTs also go in Authorization.
    headers: Object.assign({ apikey: key, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' },
      key.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + key }),
    body,
  });
  if (!res.ok) throw new Error(res.status + ' ' + (await res.text()).slice(0, 120));
}
async function worker(queue) {
  while (queue.length) {
    const f = queue.shift();
    try { await upload(f); } catch (e) { failed.push(f + ': ' + e.message); }
    if (++done % 100 === 0) console.log(`${done}/${files.length}  failed ${failed.length}`);
  }
}
(async () => {
  const q = files.slice();
  await Promise.all(Array.from({ length: 6 }, () => worker(q)));
  console.log(`done: ${files.length - failed.length} uploaded, ${failed.length} failed`);
  if (failed.length) { console.log(failed.slice(0, 10).join('\n')); process.exitCode = 1; }
})();
