// Validates locale files: JSON syntax, key parity with en.json and {placeholder} parity.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const langDir = path.join(root, 'lang');
const files = readdirSync(langDir).filter(f => f.endsWith('.json'));
const en = JSON.parse(readFileSync(path.join(langDir, 'en.json'), 'utf8'));
const enKeys = Object.keys(en);
let failed = false;

for (const f of files) {
  let j;
  try { j = JSON.parse(readFileSync(path.join(langDir, f), 'utf8')); }
  catch (e) { console.error(`âœ— ${f}: invalid JSON â€” ${e.message}`); failed = true; continue; }
  const keys = Object.keys(j);
  const missing = enKeys.filter(k => !(k in j));
  const extra = keys.filter(k => !(k in en));
  if (missing.length || extra.length) {
    console.error(`âœ— ${f}: missing ${missing.length}, extra ${extra.length}`, missing.slice(0, 5), extra.slice(0, 5));
    failed = true;
  } else {
    // placeholder check
    const bad = [];
    for (const k of enKeys) {
      const a = (String(en[k]).match(/\{\w+\}/g) || []).sort().join(',');
      const b = (String(j[k]).match(/\{\w+\}/g) || []).sort().join(',');
      if (a !== b) bad.push(k);
    }
    if (bad.length) { console.error(`âœ— ${f}: placeholder mismatch in`, bad.slice(0, 8)); failed = true; }
    else console.log(`âœ“ ${f}: ${keys.length} keys`);
  }
}
process.exit(failed ? 1 : 0);

