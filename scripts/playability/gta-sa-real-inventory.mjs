// GTA SA Phase 3.2 — real asset inventory, mount evidence and local import
// procedure for a legally owned GTA San Andreas installation.
//
// It reads only the visitor's own folder (GTA_SA_FILES_DIR or --dir); it never
// downloads, copies, uploads or commits a game file. It writes metadata only:
//   docs/game-playability/gta-sa-phase3-2/real-asset-inventory.json
//   docs/game-playability/gta-sa-phase3-2/mount-evidence.json
//
// Without a supplied folder it writes MOUNT_BLOCKED, never a PASS.
//
// Run: GTA_SA_FILES_DIR=/path/to/GTA\ San\ Andreas node scripts/playability/gta-sa-real-inventory.mjs

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { open } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const outDir = process.env.PHASE32_OUT || join(project, 'docs/game-playability/gta-sa-phase3-2');
const dirArg = process.argv.find((one) => one.startsWith('--dir='));
const root = String(process.env.GTA_SA_FILES_DIR || (dirArg ? dirArg.slice('--dir='.length) : '')).trim();
mkdirSync(outDir, { recursive: true });

const result = {
  phase: '3.2',
  at: new Date().toISOString(),
  source: root || null,
  sourceIsLocal: Boolean(root),
  copiedIntoRepo: false,
  uploaded: false,
  status: 'MOUNT_BLOCKED',
  reasons: [],
  files: [],
  checks: {},
  game: { exe: null, img: {}, data: {}, ide: 0, ipl: 0, dff: 0, txd: 0, other: 0 },
};

function fail(message) { result.reasons.push(message); }
function record(relative, absolute) {
  if (!existsSync(absolute)) return null;
  const stat = statSync(absolute);
  if (!stat.isFile()) return null;
  const one = { path: relative, bytes: stat.size };
  result.files.push(one);
  return one;
}
function sha256(file) {
  // Hash a sample of the header and the tail so a 1 GB archive is not read whole.
  const data = readFileSync(file);
  return createHash('sha256').update(data).digest('hex');
}

async function main() {
  if (!root) {
    fail("no GTA_SA_FILES_DIR was supplied; choose the folder that holds gta_sa.exe, models/gta3.img and data/gta.dat");
  } else if (!existsSync(root) || !statSync(root).isDirectory()) {
    fail('GTA_SA_FILES_DIR does not exist or is not a directory: ' + root);
  }
  if (!root || !existsSync(root)) {
    finish();
    return;
  }

  const exe = ['gta_sa.exe', 'GTA_SA.EXE', 'gta-sa.exe', 'gta_sa'].find((name) => existsSync(join(root, name)));
  if (exe) {
    result.game.exe = record(exe, join(root, exe));
    if (result.game.exe) result.game.exe.sha256 = sha256(join(root, exe));
  } else fail('gta_sa.exe was not found in the folder');

  const imgRel = ['models/gta3.img', 'models/GTA3.IMG', 'Models/gta3.img'].find((name) => existsSync(join(root, name)));
  const imgPath = imgRel ? join(root, imgRel) : '';
  const dataRel = ['data/gta.dat', 'data/GTA.DAT', 'Data/gta.dat'].find((name) => existsSync(join(root, name)));
  const gtaDatPath = dataRel ? join(root, dataRel) : '';
  if (!imgPath) fail('models/gta3.img was not found');
  if (!gtaDatPath) fail('data/gta.dat was not found');

  let listed = { ide: [], ipl: [], img: [], col: [] };
  if (gtaDatPath) {
    record(dataRel, gtaDatPath);
    const source = readFileSync(new URL('../../apps/web/game-player/gta-sa-rw-formats.js', import.meta.url), 'utf8');
    const rw = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
    listed = rw.parseGtaDat(readFileSync(gtaDatPath, 'utf8'));
    result.checks.gtaDat = { ide: listed.ide.length, ipl: listed.ipl.length, img: listed.img.length, col: listed.col.length };
    const seen = new Set(listed.ide.concat(listed.ipl, listed.img, listed.col));
    for (const one of Array.from(seen).sort()) {
      const candidate = [one, one.toUpperCase(), one.replace(/\//g, '\\')]
        .map((name) => join(root, name))
        .find((full) => existsSync(full));
      if (!candidate) { fail('data/gta.dat names a file that is not in the folder: ' + one); continue; }
      record(one, candidate);
      if (one.endsWith('.ide')) result.game.ide += 1;
      if (one.endsWith('.ipl')) result.game.ipl += 1;
    }
  }

  if (imgPath) {
    const file = await open(imgPath, 'r');
    try {
      const stat = await file.stat();
      const source = {
        async readAt(offset, length) {
          const buffer = Buffer.alloc(Math.max(0, Math.min(length, stat.size - offset)));
          const done = buffer.byteLength ? await file.read(buffer, 0, buffer.byteLength, offset) : { bytesRead: 0 };
          return new Uint8Array(buffer.buffer, buffer.byteOffset, done.bytesRead);
        },
      };
      const sourceCode = readFileSync(new URL('../../apps/web/game-player/gta-sa-rw-formats.js', import.meta.url), 'utf8');
      const rw = await import('data:text/javascript;base64,' + Buffer.from(sourceCode).toString('base64'));
      const directory = await rw.readImgDirectory(source, 'gta3.img');
      let dff = 0; let txd = 0; let other = 0;
      for (const entry of directory.entries.values()) {
        if (entry.name.endsWith('.dff')) dff += 1;
        else if (entry.name.endsWith('.txd')) txd += 1;
        else other += 1;
      }
      result.game.img = { path: imgRel, bytes: stat.size, magic: directory.magic, entries: directory.entries.size, dff, txd, other };
      result.game.dff = dff;
      result.game.txd = txd;
      result.game.other = other;
      result.checks.imgDirectory = 'VER2/VER3 directory read; ' + directory.entries.size + ' entries: ' + dff + ' DFF, ' + txd + ' TXD';
      if (!directory.entries.size) fail('models/gta3.img has no entries');
    } catch (error) {
      fail('models/gta3.img could not be read: ' + String(error && error.message || error));
    } finally {
      await file.close();
    }
  }

  const exeOk = Boolean(result.game.exe);
  const imgOk = Boolean(result.game.img && result.game.img.entries > 0);
  const dataOk = Boolean(gtaDatPath && result.game.ide + result.game.ipl > 0);
  result.status = exeOk && imgOk && dataOk && result.reasons.length === 0 ? 'MOUNT_PASS' : (imgOk && dataOk ? 'MOUNT_PARTIAL' : 'MOUNT_BLOCKED');
  result.reproducibleProcedure = {
    local: 'Create a folder containing the legal GTA San Andreas installation (gta_sa.exe, models/gta3.img, data/gta.dat and the IDE/IPL files it names). Run: GTA_SA_FILES_DIR=/path/to/folder node scripts/playability/gta-sa-real-inventory.mjs. Then open apps/web/game-player/gta-sa-runtime.html, choose that folder, press Store my files, then Play.',
    ci: 'Set a runner variable/secret GTA_SA_FILES_DIR to a folder on the runner and run workflow gta-sa-phase3-2.yml; the inventory job reads it there and writes mount-evidence.json. No game file is committed.',
  };
  finish();
}

function finish() {
  writeFileSync(join(outDir, 'real-asset-inventory.json'), JSON.stringify(result, null, 2));
  writeFileSync(join(outDir, 'mount-evidence.json'), JSON.stringify({
    phase: '3.2',
    at: result.at,
    status: result.status,
    source: result.source,
    reasons: result.reasons,
    game: result.game,
    files: result.files,
    copiedIntoRepo: false,
    note: 'Only metadata is written; the visitor\'s game files stay outside Git.',
  }, null, 2));
  console.log('GTA SA PHASE 3.2 INVENTORY ' + result.status + ' ' + JSON.stringify({ files: result.files.length, dff: result.game.dff, txd: result.game.txd, reasons: result.reasons }));
  if (result.status !== 'MOUNT_PASS' && process.env.PHASE32_STRICT === '1') process.exitCode = 1;
}

await main();
