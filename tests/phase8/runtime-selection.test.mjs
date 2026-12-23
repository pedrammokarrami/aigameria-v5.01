// Runtime selection checks: one shared selection turns a game's own archive
// metadata into the runtime family that launches it, and no game without a
// verified inner-runtime probe gets an active Play button.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  familyFor,
  portFor,
  selectRuntime,
  canPlayInAigameria,
} from '../../apps/web/game-library/runtime-selection.js';
import { playLabelFor, playDisabledFor } from '../../apps/web/game-library/play-status.js';

const RUNTIMES = [
  { id: 'html5-native', name: 'Browser-native HTML5', integrated: true, requires: { iframe: true }, supported_platforms: ['browser-html5'], required_assets: [] },
  { id: 'wasm4', name: 'WASM-4', integrated: true, requires: { iframe: true }, supported_platforms: ['browser-html5'], required_assets: [] },
  { id: 'melonjs', name: 'MelonJS', integrated: true, requires: { iframe: true }, supported_platforms: ['browser-html5'], required_assets: [] },
  { id: 'blockly-games', name: 'Blockly Games', integrated: true, requires: { iframe: true }, supported_platforms: ['browser-html5'], required_assets: [] },
];

function game(overrides = {}) {
  return {
    id: 'sample',
    webPorts: [
      { verification_status: 'PLAYABLE', launch_url: 'https://example.test/game/', technology: ['HTML5'], engine: '', asset_requirements: [] },
    ],
    ...overrides,
  };
}

test('the runtime family follows the game metadata, not one hard-coded engine', () => {
  assert.equal(familyFor({ webPorts: [{ technology: ['HTML5'] }] }), 'html5-native');
  assert.equal(familyFor({ webPorts: [{ technology: ['WASM-4'] }] }), 'wasm4');
  assert.equal(familyFor({ webPorts: [{ engine: 'MelonJS' }] }), 'melonjs');
  assert.equal(familyFor({ webPorts: [{ technology: ['Blockly Games'] }] }), 'blockly-games');
  assert.equal(familyFor({ webPorts: [{ technology: ['WebAssembly'], engine: 'js-dos' }] }), 'emulator');
});

test('a playable browser port on an integrated runtime is embeddable', () => {
  const selected = selectRuntime(game(), RUNTIMES);
  assert.equal(selected.embeddable, true);
  assert.equal(selected.runtimeId, 'html5-native');
  assert.equal(selected.mode, 'iframe');
  assert.equal(selected.status, 'PLAYABLE');
  assert.deepEqual(selected.diagnostics.checks, ['runtime html5-native is integrated']);
  assert.equal(canPlayInAigameria(game(), RUNTIMES), true);
});

test('each runtime family is selected by its own metadata', () => {
  const wasm = selectRuntime(game({ webPorts: [{ verification_status: 'PLAYABLE', launch_url: 'https://example.test/wasm/', technology: ['WASM-4'] }] }), RUNTIMES);
  assert.equal(wasm.runtimeId, 'wasm4');
  assert.equal(wasm.embeddable, true);
  assert.equal(wasm.runtimeName, 'WASM-4');
  const melon = selectRuntime(game({ webPorts: [{ verification_status: 'PLAYABLE', launch_url: 'https://example.test/melon/', engine: 'MelonJS' }] }), RUNTIMES);
  assert.equal(melon.runtimeId, 'melonjs');
  assert.equal(melon.embeddable, true);
  const blockly = selectRuntime(game({ webPorts: [{ verification_status: 'PLAYABLE', launch_url: 'https://example.test/blockly/', technology: ['Blockly'] }] }), RUNTIMES);
  assert.equal(blockly.runtimeId, 'blockly-games');
  assert.equal(blockly.embeddable, true);
});

test('only a playable status can be embeddable', () => {
  for (const status of ['UNVERIFIED', 'BROKEN', 'UNAVAILABLE', 'NEEDS_ASSETS']) {
    const selected = selectRuntime(game({ webPorts: [{ verification_status: status, launch_url: 'https://example.test/game/', technology: ['HTML5'] }] }), RUNTIMES);
    assert.equal(selected.embeddable, false, `${status} must not be embeddable`);
    assert.equal(selected.mode, 'none');
    assert.match(selected.reason, new RegExp(status));
  }
});

test('an external-only build is not counted as playable inside AIGAMERIA', () => {
  const selected = selectRuntime(game({ webPorts: [{ verification_status: 'EXTERNAL_ONLY', launch_url: 'https://example.test/game/', technology: ['HTML5'] }] }), RUNTIMES);
  assert.equal(selected.embeddable, false);
  assert.equal(selected.mode, 'external');
  assert.match(selected.reason, /EXTERNAL_ONLY/);
});

test('a game that needs external files or has no launch URL is not embeddable', () => {
  const needs = selectRuntime(game({ assetRequirements: ['data.pak'] }), RUNTIMES);
  assert.equal(needs.embeddable, false);
  assert.match(needs.reason, /external files/);
  const noUrl = selectRuntime(game({ webPorts: [{ verification_status: 'PLAYABLE', launch_url: '', technology: ['HTML5'] }] }), RUNTIMES);
  assert.equal(noUrl.embeddable, false);
  assert.match(noUrl.reason, /launch URL/);
  assert.equal(portFor({}), null);
});

test('a runtime missing from the registry or not integrated is reported honestly', () => {
  const missing = selectRuntime(game(), RUNTIMES.filter((one) => one.id !== 'html5-native'));
  assert.equal(missing.embeddable, false);
  assert.match(missing.reason, /no runtime record/);
  const off = selectRuntime(game(), RUNTIMES.map((one) => (one.id === 'html5-native' ? { ...one, integrated: false } : one)));
  assert.equal(off.embeddable, false);
  assert.match(off.reason, /not integrated/);
  const framed = selectRuntime(game(), RUNTIMES.map((one) => (one.id === 'html5-native' ? { ...one, requires: { iframe: false } } : one)));
  assert.equal(framed.embeddable, false);
  assert.match(framed.reason, /frame/);
  const assets = selectRuntime(game(), RUNTIMES.map((one) => (one.id === 'html5-native' ? { ...one, required_assets: ['core.wasm'] } : one)));
  assert.equal(assets.embeddable, false);
  assert.match(assets.reason, /external assets/);
});

test('the diagnostics record every candidate and the game metadata', () => {
  const selected = selectRuntime(game(), RUNTIMES);
  const diagnostics = selected.diagnostics;
  assert.equal(diagnostics.gameId, 'sample');
  assert.equal(diagnostics.status, 'PLAYABLE');
  assert.equal(diagnostics.launchUrl, 'https://example.test/game/');
  assert.equal(diagnostics.familyId, 'html5-native');
  assert.equal(diagnostics.candidates.length, 4);
  assert.deepEqual(
    diagnostics.candidates.map((one) => one.id),
    ['wasm4', 'melonjs', 'blockly-games', 'html5-native'],
  );
  assert.ok(diagnostics.candidates.every((one) => one.inRegistry));
  assert.deepEqual(diagnostics.metadata.technology, ['HTML5']);
});

test('Play is offered only for a game a real probe verified inside AIGAMERIA', () => {
  const dino = {
    id: 'chrome-dino',
    launchUrl: 'https://chromedino.com/',
    webPorts: [
      { verification_status: 'PLAYABLE', launch_url: 'https://chromedino.com/', technology: ['HTML5'], asset_requirements: [] },
    ],
  };
  assert.equal(playLabelFor(dino), 'Play');
  assert.equal(playDisabledFor(dino), false);
  const unprobed = {
    id: 'unprobed-html5-game',
    launchUrl: 'https://example.test/unprobed/',
    webPorts: [
      { verification_status: 'PLAYABLE', launch_url: 'https://example.test/unprobed/', technology: ['HTML5'], asset_requirements: [] },
    ],
  };
  assert.equal(playLabelFor(unprobed), 'Not playable in AIGAMERIA');
  assert.equal(playDisabledFor(unprobed), true);
  assert.equal(playLabelFor(unprobed, true), 'NOT PLAYABLE IN AIGAMERIA');
  assert.equal(playDisabledFor({}), true);
});
