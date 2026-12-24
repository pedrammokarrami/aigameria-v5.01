// GTA SA Phase 3.3 — asset intake for a legally owned GTA SA installation.
// Reads metadata only: never downloads, copies, uploads or commits game files.
// Usage: GTA_SA_FILES_DIR=/path node scripts/playability/gta-sa-asset-intake.mjs
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const OUT = join(project, 'docs/game-playability/gta-sa-phase3-3');

function find(root, names) {
  for (const name of names) if (existsSync(join(root, name)) && statSync(join(root, name)).isFile()) return name;
  return null;
}

function imgSummary(file) {
  if (!file || statSync(file).size < 8) return { magic: '', entries: 0, dff: 0, txd: 0, valid: false };
  const fd = readFileSync(file);
  const head = fd.subarray(0, 8);
  const magic = String.fromCharCode(...head.subarray(0, 4));
  if (magic !== 'VER2' && magic !== 'VER3') return { magic, entries: 0, dff: 0, txd: 0, valid: false };
  const entries = head.readUInt32LE(4);
  const step = magic === 'VER3' ? 20 : 32;
  if (entries > 400000 || 8 + entries * step > fd.length) return { magic, entries, dff: 0, txd: 0, valid: false, reason: 'directory is truncated' };
  let dff = 0; let txd = 0;
  for (let i = 0; i < entries; i += 1) {
    const at = 8 + i * step + 12;
    let name = '';
    for (let j = 0; j < step - 12; j += 1) { const c = fd[at + j]; if (c === 0) break; if (c >= 32 && c < 127) name += String.fromCharCode(c); }
    name = name.trim().toLowerCase();
    if (name.endsWith('.dff')) dff += 1; else if (name.endsWith('.txd')) txd += 1;
  }
  return { magic, entries, dff, txd, valid: entries > 0 };
}

export function scanFolder(root) {
  const result = {
    phase: '3.3', at: new Date().toISOString(), source: root || null, copiedIntoRepo: false,
    status: 'MOUNT_BLOCKED', reasons: [], files: [],
    required: { gta_sa: false, gta3_img: false, gta_dat: false, ide: 0, ipl: 0 },
    img: {}, dff: 0, txd: 0, inventory: [],
  };
  if (!root || !existsSync(root) || !statSync(root).isDirectory()) {
    result.reasons.push('no GTA_SA_FILES_DIR supplied (the legally owned GTA San Andreas installation folder)');
    return result;
  }
  const exeRel = find(root, ['gta_sa.exe', 'GTA_SA.EXE', 'gta-sa.exe']);
  const imgRel = find(root, ['models/gta3.img', 'models/GTA3.IMG', 'Models/gta3.img']);
  const datRel = find(root, ['data/gta.dat', 'data/GTA.DAT', 'Data/gta.dat']);
  result.required.gta_sa = Boolean(exeRel);
  result.required.gta3_img = Boolean(imgRel);
  result.required.gta_dat = Boolean(datRel);
  for (const [kind, rel] of [['gta_sa', exeRel], ['gta3_img', imgRel], ['gta_dat', datRel]]) {
    if (!rel) { result.reasons.push(kind + ' was not found'); continue; }
    const full = join(root, rel);
    const bytes = statSync(full).size;
    result.files.push({ path: rel, bytes });
    if (bytes === 0) result.reasons.push(rel + ' is empty');
  }
  if (exeRel) result.gtaSaSize = result.files.find((one) => one.path === exeRel).bytes;
  if (datRel) {
    const text = readFileSync(join(root, datRel), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = /^(IDE|IPL)\s+(.+)$/i.exec(line.replace(/#.*$/, '').trim());
      if (!match) continue;
      const rel = match[2].trim().replace(/\\/g, '/').toLowerCase();
      if (!existsSync(join(root, rel))) { result.reasons.push('gta.dat names a missing file: ' + rel); continue; }
      if (match[1].toUpperCase() === 'IDE') result.required.ide += 1; else result.required.ipl += 1;
      result.files.push({ path: rel, bytes: statSync(join(root, rel)).size });
    }
  }
  if (imgRel) {
    result.img = imgSummary(join(root, imgRel));
    if (!result.img.valid) result.reasons.push('models/gta3.img is not a readable VER2/VER3 IMG: ' + JSON.stringify(result.img));
  }
  result.dff = result.img.dff || 0;
  result.txd = result.img.txd || 0;
  result.status = result.reasons.length === 0 && result.required.ide > 0 && result.img.valid
    ? 'ASSET_READY'
    : (result.required.gta3_img || result.required.gta_dat ? 'ASSET_INCOMPLETE' : 'MOUNT_BLOCKED');
  result.inventory = result.files;
  return result;
}

export function writeEvidence(root = process.env.GTA_SA_FILES_DIR, out = OUT) {
  const result = scanFolder(root);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'asset-inventory.json'), JSON.stringify(result, null, 2));
  writeFileSync(join(out, 'mount-evidence.json'), JSON.stringify({
    phase: '3.3', status: result.status === 'ASSET_READY' ? 'MOUNT_READY' : (result.status === 'ASSET_INCOMPLETE' ? 'MOUNT_INCOMPLETE' : 'MOUNT_BLOCKED'),
    source: result.source, reasons: result.reasons, files: result.files, copiedIntoRepo: false,
  }, null, 2));
  console.log('GTA SA PHASE 3.3 INTAKE ' + result.status + ' ' + JSON.stringify({ files: result.files.length, dff: result.dff, txd: result.txd, reasons: result.reasons }));
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeEvidence();
}
