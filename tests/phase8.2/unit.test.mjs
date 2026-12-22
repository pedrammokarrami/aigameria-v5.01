import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { CANDIDATES, RUNTIMES, UPSTREAM } = require('./candidates.cjs');

test('the Phase 8.2 catalog names the third runtime and both regression families', () => {
  const tested = CANDIDATES.filter((one) => one.tested);
  const families = new Set(tested.map((one) => one.runtimeId));
  assert.deepEqual([...families].sort(), ['blockly-games', 'html5-native', 'melonjs']);
  const third = tested.filter((one) => one.role === 'third-runtime');
  assert.equal(third.length, 1);
  assert.equal(third[0].id, 'clumsy-bird');
  assert.equal(third[0].runtimeId, 'melonjs');
  assert.equal(third[0].license, 'GPL-3.0');
  assert.equal(third[0].legalStatus, 'OPEN_LICENSE');
  for (const candidate of CANDIDATES) {
    assert.ok(candidate.runtimeId && RUNTIMES[candidate.runtimeId], `${candidate.id} has a known runtime`);
    assert.match(candidate.launchUrl, /^https:\/\//);
    assert.ok(candidate.license && candidate.legalStatus, `${candidate.id} records its licence and legal status`);
    if (candidate.tested) assert.ok(candidate.test && candidate.test.kind, `${candidate.id} has a test plan`);
  }
  assert.match(UPSTREAM.commit, /^[0-9a-f]{40}$/);
});

test('the runtime registry manifest still lists the melonJS runtime and Clumsy Bird', async () => {
  const runtimes = JSON.parse(await readFile(new URL('../../apps/web/runtime-bridge/runtimes.json', import.meta.url), 'utf8'));
  const games = JSON.parse(await readFile(new URL('../../apps/web/runtime-bridge/games.json', import.meta.url), 'utf8'));
  const melon = runtimes.runtimes.find((one) => one.id === 'melonjs');
  assert.ok(melon, 'melonjs runtime is registered');
  assert.deepEqual(melon.game_ids, ['clumsy-bird']);
  const clumsy = games.games.find((one) => one.id === 'clumsy-bird');
  assert.ok(clumsy, 'clumsy-bird is in the game registry');
  assert.equal(clumsy.launchUrl, 'https://ellisonleao.github.io/clumsy-bird/');
  assert.equal(games.games.length, 16);
  assert.equal(runtimes.runtimes.length, 4);
});

test('the Phase 8.2 audit defines the three required profiles and the real-input fixes', async () => {
  const source = await readFile(new URL('./runtime-audit.cjs', import.meta.url), 'utf8');
  assert.match(source, /label: 'desktop', name: 'Desktop Chromium', width: 1440, height: 900/);
  assert.match(source, /label: 'iphone15promax'[^\n]*width: 430, height: 932/);
  assert.match(source, /label: 'iphonese'[^\n]*width: 375, height: 667/);
  assert.match(source, /Object\.defineProperty\(event, 'keyCode'/);
  assert.match(source, /__phase82Bird/);
  assert.match(source, /window\.__phase8Audit = pit/);
  assert.match(source, /frameInstance/);
  assert.match(source, /context\.tracing\.start/);
  assert.match(source, /Input\.dispatchTouchEvent/);
});
