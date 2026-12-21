// Static architecture audit of the deployed PETROSUB page. It reads the live
// HTML and scripts (never a branch's copy) and records external origins,
// endpoints, storage keys and any mock/fake/stub words in the served code.
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.AUDIT_STATIC_BASE || 'https://aigameria.com/game-sub/';
const FILES = [
  'index.html',
  'sw.js',
  'version.json',
  'src/main.js',
  'src/data.js',
  'src/sound.js',
  'src/subtitle/ocr.js',
  'src/subtitle/panel.js',
  'src/subtitle/pipeline.js',
  'src/subtitle/session.js',
  'src/subtitle/relay.js',
  'src/subtitle/text.js',
  'src/subtitle/capture.js',
  'src/subtitle/translation.js',
  'src/subtitle/corrections.js',
  'src/subtitle/outbox.js',
  'src/subtitle/voice.js',
  'src/subtitle/capabilities.js',
  'src/i18n.js',
  'src/flow.js',
  'src/accounts.js',
  'src/device.js',
];
const out = new URL('./evidence/', import.meta.url);
const result = {
  at: new Date().toISOString(),
  base: BASE,
  files: [],
  externalUrls: [],
  endpoints: [],
  storageKeys: [],
  candidates: [],
  missing: [],
  errors: [],
  sourceHasMockLookingCode: [],
};

const urls = new Set();
const endpoints = new Set();
const storage = new Set();
const store = new Set();

for (const file of FILES) {
  try {
    const response = await fetch(BASE + file, { headers: { accept: '*/*' } });
    const text = await response.text();
    if (!response.ok) {
      result.missing.push({ file, status: response.status, bytes: text.length });
      continue;
    }
    result.files.push({ file, status: response.status, bytes: text.length, sha256: await digest(text) });
    for (const match of text.matchAll(/https?:\/\/[^\s"'`)<]+/g)) urls.add(match[0]);
    for (const match of text.matchAll(/['"`]((?:\/aigameria-ai|\/api\/|\/game-sub)[^'"`]*)['"`]/g)) endpoints.add(match[1]);
    for (const match of text.matchAll(/localStorage\.(getItem|setItem|removeItem)\(\s*['"`]([^'"`]+)['"`]/g)) storage.add(match[2]);
    for (const match of text.matchAll(/indexedDB\.open\(\s*['"`]([^'"`]+)['"`]/g)) store.add(match[1]);
    for (const match of text.matchAll(/\b(mock|fake|stub|demo|hardcoded|placeholder|TODO|FIXME)\b/gi)) {
      const line = text.slice(0, match.index).split('\n').length;
      result.sourceHasMockLookingCode.push({ file, line, word: match[0].toLowerCase() });
    }
    if (/createWorker\s*\(\s*lang|tesseract\.esm\.min\.js/.test(text)) result.candidates.push({ file, tesseract: true });
    if (/createMusic|TRACK_URL|\.mp3/.test(text)) result.candidates.push({ file, music: true });
  } catch (error) {
    result.errors.push({ file, error: String(error?.message || error) });
  }
}

result.externalUrls = Array.from(urls).sort();
result.endpoints = Array.from(endpoints).sort();
result.storageKeys = Array.from(storage).sort();
result.indexedDb = Array.from(store).sort();
if (!result.files.length) result.errors.push({ file: 'all', error: 'no live file could be read' });

await mkdir(out, { recursive: true });
await writeFile(new URL('architecture.json', out), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log('ARCHITECTURE_AUDIT ' + JSON.stringify({
  files: result.files.length,
  missing: result.missing.length,
  externalUrls: result.externalUrls.length,
  endpoints: result.endpoints.length,
  storageKeys: result.storageKeys,
  indexedDb: result.indexedDb,
  errors: result.errors.length,
  mockLooking: result.sourceHasMockLookingCode.length,
}));
for (const url of result.externalUrls) console.log('EXTERNAL ' + url);
for (const endpoint of result.endpoints) console.log('ENDPOINT ' + endpoint);
for (const item of result.sourceHasMockLookingCode.slice(0, 40)) console.log('SCAN ' + JSON.stringify(item));
for (const item of result.missing) console.log('MISSING ' + JSON.stringify(item));
for (const item of result.errors) console.log('ERROR ' + JSON.stringify(item));

async function digest(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
