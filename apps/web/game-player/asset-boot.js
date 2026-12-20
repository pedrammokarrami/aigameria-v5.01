// The Asset Vault → Game Runtime bridge.
//
// The vault holds the files a visitor imported from the copy they own. This
// module is the only path from those files to a game runtime: it reads them
// back from IndexedDB, checks the game's real manifest (paths, sizes and the
// bytes' own signatures, never only a file extension) and hands the validated
// files to the runtime. A game whose manifest is not satisfied is never
// booted: the boot page names what is missing, wrong or fake.
//
// A synthetic 52-byte file cannot pass as GTA San Andreas: the IMG archives
// must start with VER2 and hold their real megabytes, and the executable must
// be an MZ program.

import { importedFiles } from '../game-library/asset-vault.js';

export const BOOT_MANIFESTS = {
  'grand-theft-auto-san-andreas': {
    engine: 're3-wasm',
    label: 'GTA San Andreas (PC copy)',
    note: 'The browser recomp runs the PC copy you own: its executable, its two IMG archives, its data files and its audio.',
    requires: [
      { id: 'gta_sa.exe', label: 'the PC executable (gta_sa.exe)', match: /(^|\/)gta[_-]?sa\.exe$/i, magic: 'MZ', magicAt: 0, minBytes: 1024 },
      { id: 'models/gta3.img', label: 'the main IMG archive (models/gta3.img)', match: /(^|\/)models\/gta3\.img$/i, magic: 'VER2', magicAt: 0, minBytes: 100 * 1024 * 1024 },
      { id: 'models/gta_int.img', label: 'the interior IMG archive (models/gta_int.img)', match: /(^|\/)models\/gta_int\.img$/i, magic: 'VER2', magicAt: 0, minBytes: 10 * 1024 * 1024 },
      { id: 'data/carcols.dat', label: 'the vehicle colour data (data/carcols.dat)', match: /(^|\/)data\/carcols\.dat$/i, magic: '', magicAt: 0, minBytes: 500 },
      { id: 'data/peds.ide', label: 'the pedestrian definitions (data/peds.ide)', match: /(^|\/)data\/peds\.ide$/i, magic: '', magicAt: 0, minBytes: 500 },
    ],
  },
};

export function bootManifestFor(gameId) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  return BOOT_MANIFESTS[id] || null;
}

function ascii(bytes, at, length) {
  if (!bytes) return '';
  const view = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : new Uint8Array(bytes.buffer || bytes);
  const slice = view.subarray(at, at + length);
  let out = '';
  for (const code of slice) out += String.fromCharCode(code);
  return out;
}

function bytesOf(record) {
  const value = record && record.bytes;
  if (!value) return null;
  if (value instanceof ArrayBuffer) return value;
  if (value instanceof Uint8Array) return value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
  if (ArrayBuffer.isView(value)) return value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
  return null;
}

export function checkVaultForManifest(manifest, records) {
  const list = Array.isArray(records) ? records : [];
  const found = {};
  const missing = [];
  const invalid = [];
  for (const need of manifest.requires) {
    const record = list.find((one) => need.match.test(String(one && one.name || '')));
    if (!record) {
      missing.push({ id: need.id, label: need.label });
      continue;
    }
    const bytes = bytesOf(record);
    const size = bytes ? bytes.byteLength : Number(record.size) || 0;
    const reasons = [];
    if (need.minBytes && size < need.minBytes) {
      reasons.push(`only ${size} bytes, the real file is at least ${need.minBytes} bytes`);
    }
    if (!bytes) {
      reasons.push('its bytes were not stored with the file');
    } else if (need.magic) {
      const seen = ascii(bytes, need.magicAt || 0, need.magic.length);
      if (seen !== need.magic) reasons.push(`its signature is "${seen}" instead of "${need.magic}"`);
    }
    if (reasons.length) {
      invalid.push({ id: need.id, label: need.label, name: record.name, size, reasons });
    } else {
      found[need.id] = { name: record.name, size };
    }
  }
  const ok = missing.length === 0 && invalid.length === 0;
  return { ok, found, missing, invalid, files: list.map((one) => ({ name: one.name, size: one.size })) };
}

export async function inspectVaultForBoot(gameId) {
  const manifest = bootManifestFor(gameId);
  if (!manifest) return { status: 'NO_MANIFEST', gameId, reasons: ['no asset-boot manifest is recorded for this game'] };
  const records = await importedFiles(gameId);
  const check = checkVaultForManifest(manifest, records);
  if (!check.ok) {
    return {
      status: 'ASSETS_INCOMPLETE',
      gameId,
      engine: manifest.engine,
      manifest: manifest.requires.map((one) => ({ id: one.id, label: one.label })),
      found: check.found,
      missing: check.missing,
      invalid: check.invalid,
      files: check.files,
      reasons: [
        ...check.missing.map((one) => `missing ${one.label}`),
        ...check.invalid.map((one) => `${one.label}: ${one.reasons.join('; ')}`),
      ],
    };
  }
  return {
    status: 'RUNTIME_READY',
    gameId,
    engine: manifest.engine,
    manifest: manifest.requires.map((one) => ({ id: one.id, label: one.label })),
    found: check.found,
    missing: [],
    invalid: [],
    files: check.files,
  };
}
