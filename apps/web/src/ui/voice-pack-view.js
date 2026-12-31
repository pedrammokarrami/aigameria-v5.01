// The centred view of a language pack arriving on this device.
//
// When the coach hears a language it cannot speak from this device yet, this is
// what the person sees: one card in the middle of the page, the language that
// was spoken, and Petros Download carrying the pack in. It shows the numbers it
// really has — bytes, speed, time left, connections — and it never says the
// download is done before the file is on the device. Pause keeps what arrived,
// so nothing begins again from zero.

import { ensurePack, packState, profileFrom, normalizeLanguage, loadBundle } from '../voice/packs.js';

const BYTES = ['B', 'KB', 'MB', 'GB'];

function sizeText(bytes) {
  let value = Math.max(0, Number(bytes) || 0);
  let unit = 0;
  while (value >= 1024 && unit < BYTES.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const shown = unit === 0 ? String(Math.round(value)) : value.toFixed(value >= 10 ? 0 : 1);
  return `${shown} ${BYTES[unit]}`;
}

function timeText(seconds) {
  const left = Math.round(Number(seconds) || 0);
  if (left <= 0) return '';
  if (left < 60) return `${left}s`;
  const minutes = Math.round(left / 60);
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function languageName(code) {
  const language = normalizeLanguage(code);
  if (!language) return '';
  try {
    const names = new Intl.DisplayNames([document.documentElement?.lang || 'en'], { type: 'language' });
    return names.of(language) || language.toUpperCase();
  } catch {
    return language.toUpperCase();
  }
}

let view = null;

// One card at a time: a second language asks the card already open to prepare
// itself instead of a second download being started beside the first.
export function openVoicePackView({ language = '', reason = '' } = {}) {
  if (!view) view = buildView();
  return view.open({ language, reason });
}

export function closeVoicePackView() {
  view?.close();
}

function buildView() {
  let root = null;
  let card = null;
  let titleEl = null;
  let languageEl = null;
  let statusEl = null;
  let metaEl = null;
  let actionsEl = null;
  let ringArc = null;
  let percentEl = null;
  let noteEl = null;
  let download = null;
  let settle = null;
  let code = '';
  const RING = 2 * Math.PI * 42;

  function mount() {
    if (root) {
      root.hidden = false;
      if (!root.isConnected) document.body.appendChild(root);
      return;
    }
    root = el('div', 'vp-backdrop');
    root.hidden = true;
    root.addEventListener('click', (event) => {
      if (event.target === root) cancel();
    });

    card = el('section', 'vp-card glass');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'vpTitle');

    const head = el('header', 'vp-head');
    const kicker = el('p', 'vp-kicker', 'Petros Download');
    titleEl = el('h2', 'vp-title', 'Voice language');
    titleEl.id = 'vpTitle';
    const close = el('button', 'vp-x', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', cancel);
    head.append(kicker, titleEl, close);

    const ring = el('div', 'vp-ring');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');
    const track = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    for (const [name, value] of Object.entries({ cx: '50', cy: '50', r: '42' })) track.setAttribute(name, value);
    track.setAttribute('class', 'vp-track');
    ringArc = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    for (const [name, value] of Object.entries({ cx: '50', cy: '50', r: '42' })) ringArc.setAttribute(name, value);
    ringArc.setAttribute('class', 'vp-arc');
    ringArc.style.strokeDasharray = `${RING}`;
    ringArc.style.strokeDashoffset = `${RING}`;
    svg.append(track, ringArc);
    percentEl = el('span', 'vp-percent', '0%');
    ring.append(svg, percentEl);

    languageEl = el('p', 'vp-language', '');
    statusEl = el('p', 'vp-status', 'Checking what this device already holds…');
    metaEl = el('div', 'vp-meta');
    actionsEl = el('div', 'vp-actions');
    noteEl = el(
      'p',
      'vp-note',
      'Kept on this device only. The coach uses it from now on, and the next visit asks nothing.'
    );

    card.append(head, ring, languageEl, statusEl, metaEl, actionsEl, noteEl);
    root.appendChild(card);
    document.body.appendChild(root);
    document.addEventListener('keydown', onKey);
  }

  function onKey(event) {
    if (!root || root.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    }
  }

  function meta(progress) {
    metaEl.textContent = '';
    if (!progress) return;
    const rows = [];
    const total = Number(progress.total) || 0;
    if (total) rows.push(`${sizeText(progress.received)} of ${sizeText(total)}`);
    else if (progress.received) rows.push(sizeText(progress.received));
    if (progress.speed > 2048) rows.push(`${sizeText(progress.speed)}/s`);
    if (progress.eta) rows.push(`${timeText(progress.eta)} left`);
    if (progress.resumable && progress.connections > 1) rows.push(`${progress.connections} connections`);
    for (const row of rows) metaEl.appendChild(el('span', 'vp-meta-row', row));
  }

  function draw(progress) {
    const percent = Math.max(0, Math.min(100, Number(progress?.percent) || 0));
    percentEl.textContent = `${Math.round(percent)}%`;
    ringArc.style.strokeDashoffset = `${RING - (RING * percent) / 100}`;
    card.dataset.state = progress?.state || 'working';
    if (progress?.message) statusEl.textContent = progress.message;
    meta(progress);
  }

  function buttons(list) {
    actionsEl.textContent = '';
    for (const { label, kind, onClick } of list) {
      const button = el('button', `vp-button${kind ? ` ${kind}` : ''}`, label);
      button.type = 'button';
      button.addEventListener('click', onClick);
      actionsEl.appendChild(button);
    }
  }

  function finish(profile) {
    if (!settle) return;
    const done = settle;
    settle = null;
    done(profile);
  }

  function close() {
    if (!root) return;
    root.hidden = true;
    root.remove();
    document.removeEventListener('keydown', onKey);
  }

  function cancel() {
    if (download && download.state !== 'done') download.cancel().catch(() => {});
    download = null;
    finish(null);
    close();
  }

  function pause() {
    download?.pause();
    buttons([
      { label: 'Resume', kind: 'primary', onClick: resume },
      { label: 'Cancel', onClick: cancel },
    ]);
  }

  function resume() {
    download?.start().catch(() => {});
    buttons([
      { label: 'Pause', onClick: pause },
      { label: 'Cancel', onClick: cancel },
    ]);
  }

  function working() {
    buttons([
      { label: 'Pause', onClick: pause },
      { label: 'Cancel', onClick: cancel },
    ]);
  }

  async function start() {
    working();
    let bundle;
    try {
      bundle = await ensurePack({
        onEvent: draw,
        onDownload: (instance) => { download = instance; },
      });
    } catch (error) {
      download = null;
      card.dataset.state = 'failed';
      statusEl.textContent = String((error && error.message) || error);
      percentEl.textContent = '—';
      ringArc.style.strokeDashoffset = `${RING}`;
      meta(null);
      buttons([
        { label: 'Try again', kind: 'primary', onClick: () => start().catch(() => {}) },
        { label: 'Close', onClick: cancel },
      ]);
      return;
    }
    const state = await packState();
    const profile = profileFrom(bundle, code);
    download = null;
    draw({
      state: 'done',
      percent: 100,
      received: state.bytes,
      total: state.bytes,
      resumable: false,
      message: 'Saved on this device. The coach speaks this language from now on.',
    });
    buttons([{ label: 'Done', kind: 'primary', onClick: () => { finish(profile); close(); } }]);
    setTimeout(() => {
      if (root && !root.hidden && card?.dataset.state === 'done') {
        finish(profile);
        close();
      }
    }, 2400);
  }

  async function open({ language = '', reason = '' }) {
    code = normalizeLanguage(language);
    mount();
    titleEl.textContent = reason === 'manual' ? 'Voice languages' : 'Voice language';
    languageEl.textContent = code ? languageName(code) : 'Every language this device can hold';
    percentEl.textContent = '0%';
    ringArc.style.strokeDashoffset = `${RING}`;
    meta(null);
    statusEl.textContent = 'Checking what this device already holds…';
    card.dataset.state = 'checking';

    // A second language asked for while this card is open takes over: whatever
    // was waiting before is answered with nothing instead of waiting forever.
    finish(null);
    const promise = new Promise((resolve) => { settle = resolve; });

    let state;
    try {
      state = await packState();
    } catch {
      state = { installed: false };
    }
    if (state.installed) {
      const bundle = await loadBundle();
      const profile = profileFrom(bundle, code);
      finish(profile);
      close();
      return promise;
    }

    noteEl.textContent = 'Kept on this device only. The coach uses it from now on, and the next visit asks nothing.';
    start().catch(() => {});
    return promise;
  }

  return { open, close };
}
