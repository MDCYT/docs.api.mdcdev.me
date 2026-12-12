// Regenerates spec/openapi.{en,es}.json snapshots.
// Prefers the sibling api.mdcdev.me checkout's buildSpec; falls back to the live URL.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const LIVE = 'https://api.mdcdev.me/openapi.json';

async function fromLocal() {
  try {
    const { buildSpec } = require('../../api.mdcdev.me/src/openapi/index.js');
    return { en: buildSpec('en'), es: buildSpec('es') };
  } catch {
    return null;
  }
}

async function fromLive() {
  const out = {};
  for (const lang of ['en', 'es']) {
    const res = await fetch(`${LIVE}?lang=${lang}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    out[lang] = await res.json();
    if (!out[lang] || out[lang].openapi !== '3.1.0') throw new Error('invalid spec');
  }
  return out;
}

const specs = (await fromLocal()) || (await fromLive());
mkdirSync(join(root, 'spec'), { recursive: true });
for (const lang of ['en', 'es']) {
  writeFileSync(join(root, 'spec', `openapi.${lang}.json`), JSON.stringify(specs[lang], null, 2));
  console.log(`wrote spec/openapi.${lang}.json (${Object.keys(specs[lang].paths).length} paths)`);
}
