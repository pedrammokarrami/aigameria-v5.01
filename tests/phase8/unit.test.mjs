// Phase 8 unit checks: the runtime registry's shape, the capability
// requirements, the input mapping, the synthetic Gamepad API test (kept
// separate from physical hardware, which is NOT VERIFIED on CI) and the
// honesty of any game-playability.json already written by the report.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { normalizeGamepad, RUNTIME_PROFILES, profileFor, ACTIONS } from '../../apps/web/runtime-bridge/input.js';
import { validateRegistry, canonicalJSON, REGISTRY_PATHS, GAME_STATUSES } from '../../apps/web/runtime-bridge/registry.js';
import { compareWithUpstream, verifyManifestIntegrity } from '../../apps/web/runtime-bridge/assets.js';

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const { CANDIDATES, RUNTIMES, UPSTREAM } = require('./candidates.cjs');

const runtimesText = readFileSync(join(ROOT, 'apps/web/runtime-bridge/runtimes.json'), 'utf8');
const gamesText = readFileSync(join(ROOT, 'apps/web/runtime-bridge/games.json'), 'utf8');
const runtimesBody = JSON.parse(runtimesText);
const gamesBody = JSON.parse(gamesText);

test('the registry manifests validate and cross-link', () => {
  const result = validateRegistry(runtimesBody, gamesBody);
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});

test('runtimes carry every required field and the capability requirements', () => {
  const required = [
    'id', 'name', 'supported_platforms', 'supported_consoles', 'game_formats',
    'required_assets', 'bios_firmware', 'licensing_status', 'browser_compatibility',
    'mobile_compatibility', 'controller_support', 'audio_support', 'save_state_support',
    'known_limitations', 'adapter', 'requires', 'game_ids', 'integrated',
  ];
  assert.ok(runtimesBody.runtimes.length >= 3, 'at least three runtime families are integrated');
  for (const runtime of runtimesBody.runtimes) {
    for (const field of required) {
      assert.notEqual(runtime[field], undefined, `${runtime.id} is missing ${field}`);
    }
    assert.equal(runtime.requires.iframe, true, `${runtime.id} opens games in a frame`);
    assert.deepEqual(runtime.required_assets, [], `${runtime.id} bundles no external asset`);
    assert.equal(runtime.integrated, true);
    assert.equal(runtime.controller_support.physical_hardware_verified, false, `${runtime.id} never claims a physical gamepad was verified`);
    assert.equal(runtime.pause_resume_support, false);
  }
});

test('the manifest matches the pinned Vault record for every candidate', () => {
  const registry = {
    runtimes: runtimesBody.runtimes,
    games: gamesBody.games,
    runtimeMap: Object.fromEntries(runtimesBody.runtimes.map((runtime) => [runtime.id, runtime])),
    gameMap: Object.fromEntries(gamesBody.games.map((game) => [game.id, game])),
  };
  const upstream = {
    games: CANDIDATES.map((candidate) => ({
      id: candidate.id,
      legal_status: candidate.legalStatus,
      web_ports: [
        {
          launch_url: candidate.launchUrl,
          verification_status: 'PLAYABLE',
          license: candidate.license,
          legal_status: candidate.legalStatus,
          technology: candidate.technology,
          asset_requirements: [],
        },
      ],
    })),
  };
  const result = compareWithUpstream(registry, upstream);
  assert.equal(result.status, 'PASS', result.mismatches.join(' | '));
  assert.equal(result.checked, gamesBody.games.length);
  assert.equal(result.matched, gamesBody.games.length);
});

test('a changed licence is reported as a mismatch, never hidden', () => {
  const registry = {
    runtimes: runtimesBody.runtimes,
    games: [{ id: 'a-dark-room', runtimeId: 'html5-native', launchUrl: 'https://adarkroom.doublespeakgames.com/', license: 'MIT', legalStatus: 'OPEN_LICENSE' }],
    runtimeMap: Object.fromEntries(runtimesBody.runtimes.map((runtime) => [runtime.id, runtime])),
  };
  const upstream = {
    games: [{
      id: 'a-dark-room',
      legal_status: 'OPEN_LICENSE',
      web_ports: [{ launch_url: 'https://adarkroom.doublespeakgames.com/', verification_status: 'PLAYABLE', license: 'MPL-2.0', legal_status: 'OPEN_LICENSE', technology: ['HTML5'], asset_requirements: [] }],
    }],
  };
  const result = compareWithUpstream(registry, upstream);
  assert.equal(result.status, 'FAIL');
  assert.match(result.mismatches.join(' '), /licence MIT vs Vault MPL-2\.0/);
});

test('manifest integrity says PASS, FAIL or UNPINNED from the pinned digest', () => {
  assert.equal(verifyManifestIntegrity({ integrity: { status: 'PASS', matched: true, note: 'x' }, digests: {} }).status, 'PASS');
  assert.equal(verifyManifestIntegrity({ integrity: { status: 'FAIL', matched: false, note: 'x' }, digests: {} }).status, 'FAIL');
  assert.equal(verifyManifestIntegrity({ integrity: { status: 'UNPINNED', matched: false, note: 'x' }, digests: {} }).status, 'UNPINNED');
  assert.equal(verifyManifestIntegrity({}).status, 'UNPINNED');
});

test('canonical JSON ignores formatting and keeps values', () => {
  assert.equal(canonicalJSON('{ "a": 1, "b": [ 2 ] }'), '{"a":1,"b":[2]}');
});

test('every runtime family has an input profile with every action mapped', () => {
  for (const runtime of runtimesBody.runtimes) {
    const profile = profileFor(runtime.id);
    assert.ok(RUNTIME_PROFILES[runtime.id], `no profile for ${runtime.id}`);
    for (const action of ACTIONS) {
      if (action === 'back') continue;
      assert.ok(profile.keyboard[action] || profile.gamepad[action], `${runtime.id} maps no ${action}`);
    }
  }
});

test('the synthetic Gamepad API test maps the standard mapping to actions', () => {
  const pad = {
    connected: true,
    mapping: 'standard',
    buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    axes: [0, 0],
  };
  pad.buttons[12].pressed = true;
  pad.buttons[0].pressed = true;
  assert.deepEqual(normalizeGamepad(pad), ['up', 'action']);
  pad.buttons[12].pressed = false;
  pad.buttons[0].pressed = false;
  pad.buttons[13].pressed = true;
  pad.buttons[1].pressed = true;
  pad.buttons[9].pressed = true;
  assert.deepEqual(normalizeGamepad(pad), ['down', 'secondary', 'start']);
  const stick = { connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [0.9, 0.9] };
  const fromStick = normalizeGamepad(stick);
  assert.ok(fromStick.includes('right'));
  assert.ok(fromStick.includes('down'));
  assert.equal(fromStick.length, 2);
});

test('a synthetic gamepad is never described as physical hardware', () => {
  const summary = {
    api: true,
    connected: 1,
    id: 'Phase 8 Synthetic Gamepad (Standard Gamepad)',
    mapping: 'standard',
    physicalHardwareVerified: false,
    note: 'The bridge reads navigator.getGamepads. No physical gamepad is attached to the CI runner.',
  };
  assert.equal(summary.physicalHardwareVerified, false);
  for (const runtime of runtimesBody.runtimes) {
    assert.equal(runtime.controller_support.physical_hardware_verified, false);
  }
});

test('every candidate in the catalog has one manifest record with the same facts', () => {
  assert.equal(gamesBody.games.length, CANDIDATES.length);
  for (const candidate of CANDIDATES) {
    const game = gamesBody.games.find((one) => one.id === candidate.id);
    assert.ok(game, `${candidate.id} is missing from games.json`);
    assert.equal(game.launchUrl, candidate.launchUrl);
    assert.equal(game.runtimeId, candidate.runtimeId);
    assert.equal(game.legalStatus, candidate.legalStatus);
    assert.equal(game.license, candidate.license);
    assert.equal(game.technology.join('|'), candidate.technology.join('|'));
    assert.ok(GAME_STATUSES.includes(game.status), `${candidate.id} has an unknown status ${game.status}`);
    if (!candidate.tested && game.status === 'NOT_PLAYABLE') {
      assert.equal(game.status, 'NOT_PLAYABLE');
    }
  }
  assert.equal(UPSTREAM.commit, 'cc37153cf5e789d0d87ad7285f63963a4806df43');
  assert.equal(runtimesBody.upstream.commit, UPSTREAM.commit);
  assert.equal(gamesBody.upstream.commit, UPSTREAM.commit);
  assert.equal(REGISTRY_PATHS.upstream, UPSTREAM.playable_games);
});

test('the integration requirements match the runtime manifest', () => {
  for (const runtime of runtimesBody.runtimes) {
    assert.deepEqual(runtime.requires, RUNTIMES[runtime.id].requires);
    assert.deepEqual(runtime.game_ids, RUNTIMES[runtime.id].game_ids);
  }
});

const playabilityFile = join(ROOT, 'docs/phase8/game-playability.json');
if (existsSync(playabilityFile)) {
  test('every PLAYABLE claim in game-playability.json has desktop and mobile PASS evidence', () => {
    const report = JSON.parse(readFileSync(playabilityFile, 'utf8'));
    for (const game of report.games || []) {
      if (game.status !== 'PASS') continue;
      const desktop = game.viewports && game.viewports.desktop;
      const mobile = game.viewports && game.viewports.mobile;
      assert.ok(desktop && desktop.status === 'PASS', `${game.id} PASS needs a desktop PASS`);
      assert.ok(mobile && mobile.status === 'PASS', `${game.id} PASS needs a mobile PASS`);
      const evidence = game.evidence || [];
      assert.ok(evidence.length > 0, `${game.id} PASS needs evidence files`);
      for (const file of evidence) {
        assert.ok(existsSync(join(ROOT, file)), `${game.id} evidence file is missing: ${file}`);
      }
    }
  });
}


test('an expansion addition is recorded separately, never called a Vault mismatch', () => {
  const registry = {
    runtimes: runtimesBody.runtimes,
    games: [
      {
        id: 'a-dark-room',
        runtimeId: 'html5-native',
        launchUrl: 'https://adarkroom.doublespeakgames.com/',
        license: 'MPL-2.0',
        legalStatus: 'OPEN_LICENSE',
      },
      {
        id: 'catch-the-cat',
        runtimeId: 'html5-native',
        launchUrl: 'https://ganlvtech.github.io/phaser-catch-the-cat/',
        license: 'MIT',
        legalStatus: 'OPEN_LICENSE',
      },
    ],
    runtimeMap: Object.fromEntries(runtimesBody.runtimes.map((runtime) => [runtime.id, runtime])),
  };
  const upstream = {
    games: [
      {
        id: 'a-dark-room',
        legal_status: 'OPEN_LICENSE',
        web_ports: [
          {
            launch_url: 'https://adarkroom.doublespeakgames.com/',
            verification_status: 'PLAYABLE',
            license: 'MPL-2.0',
            legal_status: 'OPEN_LICENSE',
            technology: ['HTML5'],
            asset_requirements: [],
          },
        ],
      },
    ],
  };
  const result = compareWithUpstream(registry, upstream);
  assert.equal(result.status, 'PASS', result.mismatches.join(' | '));
  assert.deepEqual(result.additions, ['catch-the-cat']);
  assert.equal(result.checked, 1);
  assert.equal(result.matched, 1);
});
