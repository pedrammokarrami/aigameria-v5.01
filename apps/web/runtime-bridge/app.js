// Phase 8 Universal Runtime launcher. It reads the served manifest, checks
// its pinned digest and the Vault record, shows every runtime family with
// what this browser can actually do, and launches a game through the bridge
// overlay. A game's status comes only from measured evidence in the manifest;
// nothing here relabels a game as playable on its own.

import { loadRegistry, runtimeById, gameById } from './registry.js';
import { verifyManifestIntegrity, verifyUpstream } from './assets.js';
import { detectCapabilities, capabilityNotes, runtimeCompatibility } from './capabilities.js';
import { padSummary, createGamepadPoller } from './input.js';
import { createAudioLifecycle } from './audio.js';
import { readBridgeState } from './save.js';
import { createBridge } from './bridge.js';

const bridgeApi = {
  ready: false,
  capabilities: null,
  capabilityNotes: null,
  integrity: null,
  upstream: null,
  registry: null,
  registryData: null,
  errors: [],
  launched: [],
  audio: null,
  bridge: null,
  getState() {
    return {
      ready: this.ready,
      bridge: this.bridge ? this.bridge.getState() : null,
      audio: this.audio ? this.audio.status() : null,
      pad: padSummary(),
      capabilities: this.capabilities,
      integrity: this.integrity,
      upstream: this.upstream,
      registry: this.registry,
      errors: this.errors.slice(),
      launched: this.launched.slice(),
      save: readBridgeState(),
    };
  },
  launch(id) {
    return launchGame(id);
  },
};

window.__runtimeBridge = bridgeApi;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function statusLabel(status) {
  switch (status) {
    case 'PASS': return 'Playable (measured)';
    case 'PARTIAL': return 'Partly playable (measured)';
    case 'BLOCKED': return 'Blocked (measured)';
    case 'NOT_PLAYABLE': return 'Not playable';
    default: return 'Not verified yet';
  }
}

function viewportLine(result) {
  if (!result) return '';
  const parts = [String(result.status || 'UNKNOWN')];
  if (result.rendered === false) parts.push('no rendered picture');
  if (result.inputEffect === false) parts.push('input did not change the picture');
  if (result.reason) parts.push(String(result.reason).slice(0, 160));
  return parts.join(' — ');
}

function gameCard(registry, game) {
  const runtime = runtimeById(registry, game.runtimeId);
  const card = el('article', 'game-card');
  card.setAttribute('data-game-id', game.id);
  card.setAttribute('data-runtime-id', game.runtimeId);
  card.setAttribute('data-status', game.status);

  const head = el('div', 'game-head');
  head.appendChild(el('h3', 'game-title', game.title || game.id));
  const badge = el('span', 'status', game.status);
  badge.setAttribute('data-status-badge', '');
  head.appendChild(badge);
  card.appendChild(head);

  const facts = el('dl', 'game-facts');
  const addFact = (key, value) => {
    if (!value) return;
    facts.appendChild(el('dt', '', key));
    facts.appendChild(el('dd', '', value));
  };
  addFact('Licence', game.license);
  addFact('Legal', game.legalStatus);
  addFact('Runtime', runtime ? runtime.name : game.runtimeId);
  card.appendChild(facts);

  const reason = el('p', 'game-reason', game.reason || statusLabel(game.status));
  card.appendChild(reason);

  if (game.verification && game.verification.viewports) {
    for (const name of ['desktop', 'mobile']) {
      const result = game.verification.viewports[name];
      if (!result) continue;
      card.appendChild(el('p', `viewport-line viewport-${name}`, `${name}: ${viewportLine(result)}`));
    }
  }

  const actions = el('div', 'card-actions');
  const play = el('button', 'btn primary play', 'Play');
  play.type = 'button';
  play.setAttribute('data-play', game.id);
  play.addEventListener('click', () => launchGame(game.id));
  actions.appendChild(play);
  const own = el('a', 'btn', 'Its own page');
  own.href = game.launchUrl;
  own.target = '_blank';
  own.rel = 'noopener noreferrer';
  actions.appendChild(own);
  card.appendChild(actions);

  const details = el('details', 'game-details');
  details.appendChild(el('summary', '', 'Evidence and limitations'));
  const list = el('ul', 'evidence-list');
  const evidence = game.verification && Array.isArray(game.verification.evidence) ? game.verification.evidence : [];
  if (evidence.length) {
    for (const file of evidence) list.appendChild(el('li', '', String(file)));
  } else {
    list.appendChild(el('li', '', 'No Phase 8 browser evidence has been recorded for this game yet.'));
  }
  if (runtime && Array.isArray(runtime.known_limitations)) {
    for (const line of runtime.known_limitations) list.appendChild(el('li', 'limit', line));
  }
  details.appendChild(list);
  card.appendChild(details);
  return card;
}

function renderFamilies(registry, container) {
  container.innerHTML = '';
  for (const runtime of registry.runtimes) {
    const family = el('section', 'family');
    family.setAttribute('data-runtime', runtime.id);
    const head = el('div', 'family-head');
    head.appendChild(el('h2', 'family-name', runtime.name));
    const statuses = registry.games.filter((game) => game.runtimeId === runtime.id).map((game) => game.status);
    const best = statuses.includes('PASS') ? 'VERIFIED'
      : statuses.includes('PARTIAL') ? 'PARTIAL'
        : statuses.includes('BLOCKED') ? 'BLOCKED'
          : statuses.includes('NOT_PLAYABLE') ? 'NOT_PLAYABLE' : 'UNVERIFIED';
    const badge = el('span', 'runtime-badge', best);
    badge.setAttribute('data-runtime-status', best);
    head.appendChild(badge);
    family.appendChild(head);
    family.appendChild(el('p', 'family-engine', runtime.engine));
    const meta = el('dl', 'family-meta');
    const add = (key, value) => {
      meta.appendChild(el('dt', '', key));
      meta.appendChild(el('dd', '', Array.isArray(value) ? value.join(', ') : String(value)));
    };
    add('Licence', runtime.runtime_license && runtime.runtime_license.name ? `${runtime.runtime_license.name} (${runtime.runtime_license.spdx || ''})` : 'see manifest');
    add('Formats', runtime.game_formats);
    add('Consoles', runtime.supported_consoles);
    add('Platforms', runtime.supported_platforms);
    add('Assets', runtime.required_assets && runtime.required_assets.length ? runtime.required_assets : 'none bundled');
    add('BIOS / firmware', runtime.bios_firmware && runtime.bios_firmware.length ? runtime.bios_firmware : 'none required');
    add('Browser', runtime.browser_compatibility);
    add('Mobile', runtime.mobile_compatibility);
    add('Controller', runtime.controller_support && runtime.controller_support.gamepad_api ? runtime.controller_support.gamepad_api : 'see manifest');
    add('Audio', runtime.audio_support);
    add('Save state', runtime.save_state_support);
    add('Pause', runtime.pause_resume_support ? 'declared supported' : 'not supported by the cross-origin page');
    add('Licensing', runtime.licensing_status);
    family.appendChild(meta);
    const limits = el('ul', 'family-limits');
    for (const line of runtime.known_limitations || []) limits.appendChild(el('li', '', line));
    family.appendChild(limits);
    const games = el('div', 'games');
    for (const game of registry.games.filter((one) => one.runtimeId === runtime.id)) {
      games.appendChild(gameCard(registry, game));
    }
    family.appendChild(games);
    container.appendChild(family);
  }
}

function renderCapabilities(caps) {
  const box = document.getElementById('runtimeCapabilities');
  if (!box) return;
  box.innerHTML = '';
  const notes = capabilityNotes(caps);
  for (const line of Object.values(notes)) {
    box.appendChild(el('span', 'chip', line));
  }
  const viewport = el('span', 'chip', `Viewport: ${caps.viewport.width}×${caps.viewport.height}`);
  box.appendChild(viewport);
}

function renderIntegrity(manifest, upstream) {
  const box = document.getElementById('runtimeIntegrity');
  if (!box) return;
  const status = manifest.status === 'PASS' && upstream.status === 'PASS'
    ? 'PASS'
    : manifest.status === 'FAIL' || upstream.status === 'FAIL' ? 'FAIL'
      : manifest.status === 'UNPINNED' || upstream.status === 'UNVERIFIED_OFFLINE' ? 'UNPINNED' : 'FAIL';
  box.setAttribute('data-integrity', status);
  box.innerHTML = '';
  const head = el('div', 'integrity-head');
  head.appendChild(el('strong', '', `Manifest integrity: ${manifest.status}`));
  head.appendChild(el('span', 'integrity-chip', `Vault check: ${upstream.status}`));
  box.appendChild(head);
  box.appendChild(el('p', 'integrity-note', manifest.note));
  box.appendChild(el('p', 'integrity-note', upstream.note));
  if (upstream.mismatches && upstream.mismatches.length) {
    const list = el('ul', 'integrity-list');
    for (const line of upstream.mismatches) list.appendChild(el('li', '', line));
    box.appendChild(list);
  }
}

async function launchGame(id) {
  const registry = bridgeApi.registryData || bridgeApi.registry;
  if (!registry) return null;
  const game = gameById(registry, id);
  if (!game) {
    bridgeApi.errors.push(`unknown game id: ${id}`);
    return null;
  }
  const runtime = runtimeById(registry, game.runtimeId);
  const caps = bridgeApi.capabilities;
  if (runtime && caps) {
    const compatible = runtimeCompatibility(runtime, caps);
    if (!compatible.compatible) {
      bridgeApi.errors.push(`${game.id} cannot run in this browser: ${compatible.problems.join('; ')}`);
      setLiveStatus(`${game.title}: this browser cannot run it — ${compatible.problems.join('; ')}`);
      return null;
    }
  }
  bridgeApi.launched.push(game.id);
  if (bridgeApi.audio) await bridgeApi.audio.unlock('play-button');
  const state = bridgeApi.bridge.launch(game, runtime);
  setLiveStatus(`${game.title} is opening in the runtime bridge.`);
  return state;
}

function setLiveStatus(text) {
  const box = document.getElementById('runtimeStatus');
  if (!box) return;
  box.hidden = !text;
  const line = box.querySelector('.live-status-note');
  if (line) line.textContent = String(text || '');
}

async function main() {
  const caps = detectCapabilities();
  bridgeApi.capabilities = caps;
  bridgeApi.capabilityNotes = capabilityNotes(caps);
  renderCapabilities(caps);
  const audio = createAudioLifecycle();
  bridgeApi.audio = audio;

  const root = document.getElementById('universalRuntime');
  const bridge = createBridge({ root, audio });
  bridgeApi.bridge = bridge;

  const unlockFromGesture = (event) => {
    audio.unlock(event && event.type ? event.type : 'gesture').catch(() => {});
  };
  window.addEventListener('pointerdown', unlockFromGesture, { capture: true, passive: true });
  window.addEventListener('keydown', unlockFromGesture, { capture: true });

  const padPoller = createGamepadPoller((event) => {
    const live = document.querySelector('.live-status-note');
    if (live) live.textContent = `Gamepad (synthetic or real, not hardware verified): ${event.type} ${event.name}`;
  });
  padPoller.start();

  const registry = await loadRegistry();
  bridgeApi.registryData = registry;
  const manifest = verifyManifestIntegrity(registry);
  const upstream = await verifyUpstream(registry);
  bridgeApi.integrity = manifest;
  bridgeApi.upstream = upstream;
  bridgeApi.registry = {
    ok: registry.ok,
    runtimeCount: registry.runtimes.length,
    gameCount: registry.games.length,
    digests: registry.digests,
    errors: registry.errors.slice(),
  };
  bridgeApi.errors.push(...registry.errors);
  renderIntegrity(manifest, upstream);

  const familyBox = document.getElementById('runtimeFamilies');
  if (familyBox) renderFamilies(registry, familyBox);
  const errorBox = document.getElementById('runtimeError');
  if (errorBox) {
    if (registry.errors.length) {
      errorBox.hidden = false;
      errorBox.textContent = `The manifest could not be trusted: ${registry.errors.join(' | ')}`;
    } else {
      errorBox.hidden = true;
    }
  }
  bridgeApi.ready = true;
  document.body.setAttribute('data-runtime-ready', 'true');
  const params = new URLSearchParams(window.location.search);
  const wanted = params.get('game');
  if (wanted && gameById(registry, wanted)) {
    launchGame(wanted);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    main().catch((error) => {
      bridgeApi.errors.push(String((error && error.message) || error));
      bridgeApi.ready = true;
      document.body.setAttribute('data-runtime-ready', 'true');
    });
  });
} else {
  main().catch((error) => {
    bridgeApi.errors.push(String((error && error.message) || error));
    bridgeApi.ready = true;
    document.body.setAttribute('data-runtime-ready', 'true');
  });
}
