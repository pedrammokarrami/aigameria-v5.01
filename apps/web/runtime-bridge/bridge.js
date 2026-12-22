// Phase 8 universal runtime bridge: one overlay that launches any registered
// runtime family's hosted page inside a frame, reports what actually happened,
// and exits cleanly back to Console TV. It never bundles a game file; the game
// stays on its own origin in the frame. Cross-origin frames expose no pause or
// save contract to this page, so pause is never faked.

import { createAudioLifecycle } from './audio.js';
import { createGamepadPoller, profileFor } from './input.js';
import { readBridgeState, writeBridgeState } from './save.js';

const SLOW_AFTER_MS = 6000;
const FRAME_ALLOW = 'fullscreen; gamepad; autoplay; clipboard-read; clipboard-write';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

export function createBridge({ root, onExit, audio } = {}) {
  const audioLifecycle = audio || createAudioLifecycle();
  const state = {
    phase: 'idle',
    gameId: '',
    gameTitle: '',
    runtimeId: '',
    launchUrl: '',
    launchedAt: '',
    loadedAt: '',
    closedAt: '',
    restarts: 0,
    launches: 0,
    errors: [],
    slow: false,
    exitRequested: false,
    exitedTo: '',
    padEvents: [],
  };
  let iframe = null;
  let slowTimer = 0;
  let shell = null;
  let stageHost = null;
  let poller = null;
  let cleanupListeners = [];

  function emit(name, detail) {
    try {
      window.dispatchEvent(new CustomEvent(`aigameria:${name}`, { detail: detail || {} }));
    } catch (error) {
      /* custom events are optional */
    }
  }

  function clearSlowTimer() {
    if (slowTimer) {
      clearTimeout(slowTimer);
      slowTimer = 0;
    }
  }

  function note(text) {
    const line = String(text || '');
    if (!line) return;
    state.errors.push(line.slice(0, 240));
    if (state.errors.length > 12) state.errors = state.errors.slice(-12);
  }

  function ensureRoot() {
    if (root) return root;
    let node = document.getElementById('universalRuntime');
    if (!node) {
      node = el('div', 'runtime-overlay');
      node.id = 'universalRuntime';
      node.hidden = true;
      document.body.appendChild(node);
    }
    return node;
  }

  function teardownFrame() {
    clearSlowTimer();
    if (iframe) {
      try {
        iframe.remove();
      } catch (error) {
        /* already gone */
      }
      iframe = null;
    }
  }

  function mountFrame() {
    const host = ensureRoot();
    teardownFrame();
    const frame = el('iframe', 'rt-frame');
    frame.setAttribute('title', state.gameTitle || state.gameId || 'Universal runtime game');
    frame.setAttribute('allow', FRAME_ALLOW);
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('loading', 'eager');
    frame.src = state.launchUrl;
    frame.addEventListener('load', () => {
      if (state.phase === 'closed' || iframe !== frame) return;
      markLoaded();
    });
    iframe = frame;
    // The frame is created inside the stage from the start. Moving an iframe
    // to another parent re-creates its browsing context and reloads the game;
    // Phase 8.2 measured that extra, aborted request to the game's document.
    const target = stageHost || host;
    target.insertBefore(frame, target.firstChild);
    slowTimer = setTimeout(() => {
      if (state.phase !== 'loading' || iframe !== frame) return;
      state.slow = true;
      state.phase = 'slow';
      note(`The hosted page had not finished loading after ${SLOW_AFTER_MS} ms; it is still loading.`);
      reflect();
    }, SLOW_AFTER_MS);
  }

  function markLoaded() {
    clearSlowTimer();
    state.phase = 'loaded';
    state.loadedAt = new Date().toISOString();
    reflect();
    emit('runtime-loaded', { gameId: state.gameId, runtimeId: state.runtimeId });
  }

  function renderShell() {
    const host = ensureRoot();
    host.innerHTML = '';
    host.hidden = false;
    shell = el('div', 'rt-shell');

    const bar = el('div', 'rt-bar');
    const title = el('div', 'rt-title');
    title.appendChild(el('strong', '', state.gameTitle || state.gameId));
    title.appendChild(el('span', 'rt-meta', `${state.runtimeId} · ${state.phase}`));
    title.querySelector('.rt-meta').setAttribute('data-rt-phase', '');
    bar.appendChild(title);

    const actions = el('div', 'rt-actions');
    const restart = el('button', 'rt-btn', 'Restart');
    restart.type = 'button';
    restart.setAttribute('data-rt-restart', '');
    restart.addEventListener('click', () => restartGame());
    const open = el('button', 'rt-btn', 'Open in its own tab');
    open.type = 'button';
    open.setAttribute('data-rt-open', '');
    open.addEventListener('click', () => {
      if (state.launchUrl) window.open(state.launchUrl, '_blank', 'noopener');
    });
    const full = el('button', 'rt-btn', 'Fullscreen');
    full.type = 'button';
    full.setAttribute('data-rt-fullscreen', '');
    full.addEventListener('click', () => requestFullscreen());
    const exit = el('button', 'rt-btn primary', 'Exit to Console TV');
    exit.type = 'button';
    exit.setAttribute('data-rt-exit', '');
    exit.addEventListener('click', () => exitToConsoleTV());
    actions.append(restart, open, full, exit);
    bar.appendChild(actions);
    shell.appendChild(bar);

    const stage = el('div', 'rt-stage');
    const loading = el('div', 'rt-loading');
    loading.setAttribute('data-rt-loading', '');
    loading.appendChild(el('div', 'rt-spinner'));
    loading.appendChild(el('p', 'rt-note', 'Opening the hosted game page…'));
    stage.appendChild(loading);
    shell.appendChild(stage);
    stageHost = stage;

    host.appendChild(shell);
  }

  // Keeps the overlay's own words in step with the measured state: loading
  // panel, slow notice, assembled frame, error list.
  function reflect() {
    const host = ensureRoot();
    if (!host) return;
    host.setAttribute('data-state', state.phase);
    host.setAttribute('data-game', state.gameId);
    host.setAttribute('data-runtime', state.runtimeId);
    if (!shell) return;
    const meta = shell.querySelector('[data-rt-phase]');
    if (meta) meta.textContent = `${state.runtimeId} · ${state.phase}`;
    const stage = shell.querySelector('.rt-stage');
    const loading = shell.querySelector('[data-rt-loading]');
    if (!stage) return;
    if (iframe && iframe.parentNode !== stage) stage.insertBefore(iframe, stage.firstChild);
    if (loading) {
      loading.hidden = state.phase === 'loaded';
      const noteNode = loading.querySelector('.rt-note');
      if (noteNode) {
        if (state.phase === 'slow') noteNode.textContent = 'This hosted page is still loading. You can wait, restart, or open it in its own tab.';
        else if (state.phase === 'loading') noteNode.textContent = 'Opening the hosted game page…';
      }
    }
    let errorBox = shell.querySelector('[data-rt-error]');
    if (state.phase === 'error') {
      if (!errorBox) {
        errorBox = el('div', 'rt-error');
        errorBox.setAttribute('data-rt-error', '');
        errorBox.appendChild(el('p', '', state.errors[state.errors.length - 1] || 'The hosted page could not be opened.'));
        stage.appendChild(errorBox);
      }
    } else if (errorBox) {
      errorBox.remove();
    }
  }

  function launch(game, runtime) {
    if (!game || !game.launchUrl) {
      state.phase = 'error';
      note('This game has no https launch URL in the manifest.');
      renderShell();
      reflect();
      return getState();
    }
    if (runtime && runtime.requires) {
      // Capability fit was already decided by the launcher; recorded here for
      // the state the probe reads.
      state.requires = runtime.requires;
    }
    state.launches += 1;
    state.gameId = game.id;
    state.gameTitle = game.title || game.id;
    state.runtimeId = game.runtimeId;
    state.launchUrl = game.launchUrl;
    state.launchedAt = new Date().toISOString();
    state.loadedAt = '';
    state.slow = false;
    state.exitRequested = false;
    state.exitedTo = '';
    state.closedAt = '';
    state.phase = 'loading';
    state.profile = profileFor(game.runtimeId);
    state.pauseSupported = Boolean(game.pauseSupported);
    state.pause = {
      supported: Boolean(game.pauseSupported),
      tested: false,
      note: game.pauseSupported
        ? 'The manifest declares pause for this game; the probe tests it where the runtime exposes it.'
        : 'Not supported by the cross-origin hosted page; pause is reported as not supported, never faked.',
    };
    try {
      const previous = readBridgeState();
      writeBridgeState({
        lastGameId: game.id,
        plays: Number(previous.plays || 0) + 1,
        audioVolume: Number(previous.audioVolume) || 1,
      });
    } catch (error) {
      /* the bridge works even when storage is refused */
    }
    renderShell();
    mountFrame();
    if (audioLifecycle) audioLifecycle.ensure();
    if (!poller) {
      poller = createGamepadPoller((event) => {
        state.padEvents.push({ ...event, at: new Date().toISOString() });
        if (state.padEvents.length > 40) state.padEvents = state.padEvents.slice(-40);
        emit('runtime-pad', event);
      });
      poller.start();
    }
    reflect();
    emit('runtime-launched', { gameId: state.gameId, runtimeId: state.runtimeId, launchUrl: state.launchUrl });
    return getState();
  }

  function restartGame() {
    if (!state.launchUrl || state.phase === 'closed') return getState();
    state.restarts += 1;
    state.loadedAt = '';
    state.slow = false;
    state.phase = 'loading';
    mountFrame();
    reflect();
    emit('runtime-restart', { gameId: state.gameId, restarts: state.restarts });
    return getState();
  }

  async function requestFullscreen() {
    const target = iframe || ensureRoot();
    try {
      if (target && typeof target.requestFullscreen === 'function') await target.requestFullscreen();
      state.fullscreen = true;
    } catch (error) {
      state.fullscreen = false;
      note('The browser refused fullscreen for the frame.');
    }
    return getState();
  }

  // Clean exit: the frame is removed, the bridge audio is closed, the pad
  // poller is stopped, and the page goes back to Console TV.
  async function exitToConsoleTV(options = {}) {
    if (state.exitRequested) return getState();
    state.exitRequested = true;
    teardownFrame();
    if (poller) {
      poller.stop();
      poller = null;
    }
    try {
      if (audioLifecycle) await audioLifecycle.close();
    } catch (error) {
      /* the honest audio state is already recorded */
    }
    state.phase = 'closed';
    state.closedAt = new Date().toISOString();
    state.exitedTo = './console-tv.html';
    if (shell && shell.parentNode) shell.parentNode.removeChild(shell);
    shell = null;
    const host = ensureRoot();
    if (host) host.hidden = true;
    emit('runtime-exit', { gameId: state.gameId, to: state.exitedTo });
    if (options.navigate !== false) {
      if (typeof onExit === 'function') onExit();
      else window.location.href = state.exitedTo;
    }
    return getState();
  }

  function destroy() {
    clearSlowTimer();
    if (poller) {
      poller.stop();
      poller = null;
    }
    teardownFrame();
    for (const off of cleanupListeners) {
      try {
        off();
      } catch (error) {
        /* ignore */
      }
    }
    cleanupListeners = [];
    if (shell && shell.parentNode) shell.parentNode.removeChild(shell);
    shell = null;
    stageHost = null;
    state.phase = 'idle';
  }

  function getState() {
    const clone = JSON.parse(JSON.stringify(state));
    clone.framePresent = Boolean(iframe && iframe.isConnected);
    clone.audio = audioLifecycle ? audioLifecycle.status() : null;
    clone.gamepad = poller ? { polling: true, physicalHardwareVerified: false } : { polling: false, physicalHardwareVerified: false };
    return clone;
  }

  return { launch, restart: restartGame, exit: exitToConsoleTV, fullscreen: requestFullscreen, destroy, getState, audio: audioLifecycle };
}
