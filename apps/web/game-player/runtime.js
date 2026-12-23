// The real game runtime of Console TV. The archive records, for every web port
// of every game, how it runs and what a real probe found. This module turns
// that record into the one thing the TV does when Play is pressed:
//
//   native      a browser-native build the archive probed as PLAYABLE: the TV
//               opens it in its own frame (a frame the archive says refuses
//               framing opens in its own tab instead), with a loading state, a
//               slow note, a Fullscreen button, Back and Esc;
//   external    the archive marks it as playable on its own site only: it opens
//               in its own tab and the TV keeps the real address on screen;
//   not-playable  the archive has no verified browser build (UNVERIFIED,
//               NEEDS_ASSETS, BROKEN, UNAVAILABLE): a status card says so, it
//               is never started as if it were playable.
//
// No emulator and no ROM is added here: the TV runs only the URL the archive
// itself recorded for that web port, and only when the inner-runtime probe
// verified that it really plays inside a frame of AIGAMERIA.

import runtimesBody from '../runtime-bridge/runtimes.json' with { type: 'json' };

import { innerStatus } from '../game-library/inner-verified.js';
import { selectRuntime } from '../game-library/runtime-selection.js';

const PLAYABLE = ['PLAYABLE', 'PARTIALLY_PLAYABLE'];const EMULATOR_TECH = /WebAssembly|Emscripten/i;
const EMULATOR_ENGINE = /emulator|js-dos|dosbox|mame|recomp/i;
const FRAME_ALLOW = 'fullscreen; gamepad; autoplay; clipboard-read; clipboard-write';
const SLOW_MS = 9000;

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function up(value) {
  return String(value == null ? '' : value).trim().toUpperCase();
}

// How one web port of the archive really runs, from the archive's own record.
export function classifyPort(port) {
  const raw = port || {};
  const status = up(raw.verification_status || raw.status);
  const tech = (Array.isArray(raw.technology) ? raw.technology : []).join('+');
  const engine = String(raw.engine || '');
  const assets = (raw.asset_requirements || raw.assetRequirements || []).length;
  const emulated = EMULATOR_TECH.test(tech) || EMULATOR_ENGINE.test(engine) || assets > 0;
  if (PLAYABLE.includes(status)) {
    if (emulated) return { kind: 'emulator', label: 'Emulator build in the browser', status };
    return { kind: 'native', label: 'Browser-native build', status };
  }
  if (status === 'EXTERNAL_ONLY') return { kind: 'external', label: 'Playable on its own site', status };
  if (status === 'NEEDS_ASSETS') return { kind: 'not-playable', label: 'Needs the game files', status };
  if (status === 'BROKEN') return { kind: 'not-playable', label: 'The browser build failed its probe', status };
  if (status === 'UNAVAILABLE') return { kind: 'not-playable', label: 'The source is unavailable', status };
  return { kind: 'not-playable', label: 'Not verified yet', status };
}

// What pressing Play does for this game: only a game the inner-runtime probe
// verified runs inside AIGAMERIA. Everything else is Not Playable here, with
// the reason the probe or the archive recorded — a link to its own site is
// not a Playable status.
export function gameRuntime(game) {
  const ports = Array.isArray(game && game.webPorts) ? game.webPorts : [];
  const port = (game && game.port) || ports[0] || null;
  const info = classifyPort(port);
  const launchUrl = String((game && game.launchUrl) || (port && (port.launchUrl || port.launch_url)) || '').trim();
  const inner = innerStatus(game && game.id, launchUrl);
  const selection = selectRuntime(game, runtimesBody.runtimes);
  const runtime = {
    runtimeId: selection.runtimeId,
    runtimeName: selection.runtimeName,
    selection: selection.diagnostics,
  };
  if (inner.playable && selection.embeddable) {
    return {
      ...runtime,
      kind: 'native',
      label: inner.partial ? 'Playable in AIGAMERIA (with limitations)' : 'Playable in AIGAMERIA',
      status: info.status,
      launchUrl: inner.url,
      embeddable: true,
      reason: '',
      evidence: inner.evidence,
      limitations: inner.limitations || [],
    };
  }
  if (inner.playable && !selection.embeddable) {
    return {
      ...runtime,
      kind: 'not-playable',
      label: 'Not playable in AIGAMERIA',
      status: info.status,
      launchUrl: inner.url,
      embeddable: false,
      reason: selection.reason,
      evidence: inner.evidence,
      limitations: inner.limitations || [],
    };
  }
  if (info.kind === 'external') {
    return {
      ...runtime,
      kind: 'external',
      label: 'Playable on its own site',
      status: info.status,
      launchUrl,
      embeddable: false,
      reason: inner.reason,
      evidence: '',
      limitations: [],
    };
  }
  return {
    ...runtime,
    kind: 'not-playable',
    label: 'Not playable in AIGAMERIA',
    status: info.status,
    launchUrl,
    embeddable: false,
    reason: inner.reason,
    evidence: '',
  };
}

export function canFrame(game) {
  return gameRuntime(game).embeddable;
}

// What the runtime card shows when a game cannot be started in the browser:
// the archive's own status sentence and the reasons it recorded.
function statusCard(game, info) {
  const rows = [];
  rows.push(`<p class="rt-status">${esc(info.label)}</p>`);
  if (info.reason) rows.push(`<p class="rt-note"><strong>Why:</strong> ${esc(info.reason)}</p>`);
  if (info.launchUrl) {
    rows.push(
      `<p class="rt-note">It runs on its own site: <a href="${esc(info.launchUrl)}" target="_blank" rel="noopener noreferrer">${esc(info.launchUrl)}</a> (not inside AIGAMERIA, so it is not counted as playable here).</p>`
    );
  }
  if (game.assetRequirements && game.assetRequirements.length) {
    rows.push(`<p class="rt-note"><strong>Needs:</strong> ${esc(game.assetRequirements.join(', '))}</p>`);
  }
  if (game.knownIssues && game.knownIssues.length) {
    rows.push(`<p class="rt-note"><strong>Archive notes:</strong> ${esc(game.knownIssues.join(' · '))}</p>`);
  }
  if (game.license) rows.push(`<p class="rt-note"><strong>License:</strong> ${esc(game.license)}</p>`);
  return (
    '<section class="rt-card" role="status">' +
    '<h2>' + esc(game.title || game.id) + '</h2>' +
    rows.join('') +
    '</section>'
  );
}

// Opens one game in the TV. Every state is real: a native build gets a frame
// and a loading line, a build that does not answer says so and offers the tab,
// an external build opens its own tab, and a game without a verified build
// shows the archive's own status.
export function openRuntime({ root, entry, game, onExit }) {
  const info = gameRuntime(game);
  let frame = null;
  let slowTimer = 0;
  let paused = false;

  function clearTimers() {
    if (slowTimer) clearTimeout(slowTimer);
    slowTimer = 0;
  }

  function destroy() {
    clearTimers();
    if (frame) {
      frame.src = 'about:blank';
      frame = null;
    }
    root.hidden = true;
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey, true);
  }

  function leave() {
    destroy();
    if (typeof onExit === 'function') onExit();
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      // Esc closes the game, not the console behind it: the event stops here
      // so the TV's own Esc handler does not also leave the console.
      event.stopPropagation();
      leave();
    }
  }

  function fullscreen() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen();
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    } catch (error) {
      /* a browser that refuses fullscreen keeps the TV as it is */
    }
  }

  function setPaused(next) {
    if (!frame || !info.embeddable) return;
    paused = Boolean(next);
    frame.dataset.paused = paused ? 'yes' : 'no';
    const overlay = root.querySelector('[data-rt-paused]');
    if (overlay) overlay.hidden = !paused;
    const button = root.querySelector('[data-rt-pause]');
    if (button) {
      button.textContent = paused ? 'Resume' : 'Pause';
      button.setAttribute('aria-pressed', paused ? 'true' : 'false');
    }
    if (paused && document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  }

  const open =
    info.launchUrl || game.sourceUrl
      ? '<a class="rt-link" href="' + esc(info.launchUrl || game.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Open in a new tab</a>'
      : '';
  const head =
    '<header class="rt-head">' +
    '<strong>' + esc(game.title || game.id) + '</strong>' +
    '<span class="rt-meta">' + esc([entry && (entry.label || entry.name), info.label].filter(Boolean).join(' · ')) + '</span>' +
    open +
    (info.embeddable ? '<button class="rt-exit" type="button" data-rt-pause aria-pressed="false">Pause</button><button class="rt-exit" type="button" data-rt-full>Fullscreen</button>' : '') +
    '<button class="rt-exit" type="button" data-rt-exit>Back</button>' +
    '</header>';

  let opened = false;
  if (info.embeddable) {
    root.innerHTML =
      head +
      '<div class="rt-body">' +
      '<iframe class="rt-frame" title="' + esc(game.title || game.id) + '" src="' + esc(info.launchUrl) + '" allow="' + FRAME_ALLOW + '" allowfullscreen referrerpolicy="no-referrer"></iframe>' +
      '<p class="rt-loading" data-rt-loading>Loading ' + esc(game.title || game.id) + '…</p>' +
      '<p class="rt-slow" data-rt-slow hidden>Still loading — if nothing appears, open it in a new tab' +
      (info.launchUrl ? ' (<a href="' + esc(info.launchUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(info.launchUrl) + '</a>)' : '') +
      '.</p>' +
      '<div class="rt-paused" data-rt-paused hidden><section class="rt-card" role="status">' +
      '<h2>Paused</h2><p class="rt-status">The game is paused.</p>' +
      '<p class="rt-note">Resume returns to the game; the console stays in the TV.</p>' +
      '<button class="rt-exit" type="button" data-rt-resume>Resume</button>' +
      '</section></div>' +
      '</div>';
  } else if (info.kind === 'external' && info.launchUrl) {
    // The archive marks this build for its own site: it opens in a new tab, and
    // the TV keeps a card with the real address so a blocked tab is visible.
    try {
      opened = Boolean(window.open(info.launchUrl, '_blank', 'noopener'));
    } catch (error) {
      opened = false;
    }
    root.innerHTML =
      head +
      '<div class="rt-body"><section class="rt-card" role="status">' +
      '<h2>' + esc(game.title || game.id) + '</h2>' +
      '<p class="rt-status">' + esc(info.label) + '</p>' +
      '<p class="rt-note">' + (opened ? 'Opened in a new tab at ' : 'Open this address in a new tab: ') +
      '<a href="' + esc(info.launchUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(info.launchUrl) + '</a></p>' +
      (game.license ? '<p class="rt-note"><strong>License:</strong> ' + esc(game.license) + '</p>' : '') +
      (game.requiresInternet ? '<p class="rt-note">This build needs an internet connection.</p>' : '') +
      '</section></div>';
  } else if (info.kind === 'emulator' && info.launchUrl) {
    // An emulator build runs in its own site too; it is named as what it is.
    root.innerHTML =
      head +
      '<div class="rt-body"><section class="rt-card" role="status">' +
      '<h2>' + esc(game.title || game.id) + '</h2>' +
      '<p class="rt-status">' + esc(info.label) + '</p>' +
      '<p class="rt-note">Open its browser build: <a href="' + esc(info.launchUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(info.launchUrl) + '</a></p>' +
      (game.license ? '<p class="rt-note"><strong>License:</strong> ' + esc(game.license) + '</p>' : '') +
      '</section></div>';
  } else {
    root.innerHTML = head + '<div class="rt-body">' + statusCard(game, info) + '</div>';
  }

  root.hidden = false;
  root.dataset.kind = info.kind;
  root.dataset.framed = info.embeddable ? 'yes' : 'no';
  root.querySelectorAll('[data-rt-exit]').forEach((button) => button.addEventListener('click', leave));
  root.querySelectorAll('[data-rt-full]').forEach((button) => button.addEventListener('click', fullscreen));
  root.querySelectorAll('[data-rt-pause]').forEach((button) => button.addEventListener('click', () => setPaused(!paused)));
  root.querySelectorAll('[data-rt-resume]').forEach((button) => button.addEventListener('click', () => setPaused(false)));
  frame = root.querySelector('.rt-frame');
  if (frame) {
    const loading = root.querySelector('[data-rt-loading]');
    const slow = root.querySelector('[data-rt-slow]');
    const answer = () => {
      clearTimers();
      if (loading) loading.hidden = true;
      if (slow) slow.hidden = true;
    };
    frame.addEventListener('load', answer, { once: true });
    slowTimer = setTimeout(() => {
      if (slow) slow.hidden = false;
    }, SLOW_MS);
  }
  document.addEventListener('keydown', onKey, true);

  return {
    destroy,
    leave,
    fullscreen,
    setPaused,
    get paused() {
      return paused;
    },
    framed: Boolean(frame),
    kind: info.kind,
    label: info.label,
    launchUrl: info.launchUrl,
  };
}
