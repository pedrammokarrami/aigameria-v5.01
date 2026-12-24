// Phase 3.3 intake tests: synthetic folder only (not GTA SA game data).
// They prove the intake detects files, verifies an IMG VER2 directory and
// reports MOUNT_BLOCKED without a folder. Real folder procedure is local.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanFolder, writeEvidence } from '../../scripts/playability/gta-sa-asset-intake.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'gta-sa-intake-'));
  mkdirSync(join(root, 'models'), { recursive: true });
  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(join(root, 'gta_sa.exe'), 'MZ' + '0'.repeat(2048));
  const img = new Uint8Array(2048 + 2048);
  img.set(Buffer.from('VER2'), 0);
  new DataView(img.buffer).setUint32(4, 1, true);
  new DataView(img.buffer).setUint32(8, 1, true);       // sector 1
  new DataView(img.buffer).setUint32(16, 4, true);       // 4 bytes payload
  img.set(Buffer.from('test.dff'), 20);
  img.set(Buffer.from([0x10, 0, 0, 0]), 2048);
  writeFileSync(join(root, 'models/gta3.img'), img);
  writeFileSync(join(root, 'data/gta.dat'), 'IDE data/test.ide\nIPL data/test.ipl\n');
  writeFileSync(join(root, 'data/test.ide'), 'objs\n1, test, test, 300, 0\nend\n');
  writeFileSync(join(root, 'data/test.ipl'), 'inst\n1, 0, 0, 0, 0, 0, 0, 0\nend\n');
  return root;
}

test('no folder is MOUNT_BLOCKED, never PASS', () => {
  const result = scanFolder('');
  assert.equal(result.status, 'MOUNT_BLOCKED');
  assert.ok(result.reasons.length > 0);
});

test('a folder with the real files is ASSET_READY and reads the IMG directory', () => {
  const root = fixture();
  const result = scanFolder(root);
  assert.equal(result.status, 'ASSET_READY');
  assert.equal(result.required.gta_sa, true);
  assert.equal(result.required.gta3_img, true);
  assert.equal(result.required.gta_dat, true);
  assert.equal(result.img.magic, 'VER2');
  assert.equal(result.img.entries, 1);
  assert.equal(result.img.dff, 1);
  assert.equal(result.required.ide, 1);
});

test('a folder without a readable IMG is ASSET_INCOMPLETE', () => {
  const root = fixture();
  writeFileSync(join(root, 'models/gta3.img'), Buffer.from('BAD!', 'utf8'));
  const result = scanFolder(root);
  assert.equal(result.status, 'ASSET_INCOMPLETE');
  assert.ok(result.reasons.some((one) => one.includes('VER2/VER3')));
});

test('the intake writes metadata and never copies a game file', () => {
  const root = fixture();
  const out = join(root, 'out');
  const result = writeEvidence(root, out);
  assert.equal(result.copiedIntoRepo, false);
  assert.equal(result.status, 'ASSET_READY');
});
