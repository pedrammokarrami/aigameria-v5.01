// The wall's play history: a full-screen dark glass panel over the dimmed
// wall listing every recently played game across all consoles, newest first,
// with a rail of consoles switched left and right. Enter jumps straight into
// that console with the game pre-selected; Esc closes it.

import { recentIds, playedAt } from '../game-library/library.js';
import { findGame } from '../game-library/catalog-source.js';
import { coverFor } from '../game-library/cover-art.js';
import { escapeHtml, glyphFor } from '../console-catalog/logos.js';

function formatDate(at) {
  if (!at) return 'Recently played';
  const date = new Date(at);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.toLocaleDateString()} ${hours}:${minutes}`;
}

export function createWallHistory({ root, catalog, entries, canOpen, onPick }) {
  let open = false;
  let items = [];
  let tabs = [];
  let tabIndex = 0;
  let rowIndex = 0;
  let visible = [];
  let loadToken = 0;

  const overlay = document.createElement('div');
  overlay.className = 'wall-history';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wall-history-backdrop" data-wh="close"></div>
    <section class="wall-history-panel" role="dialog" aria-modal="true" aria-label="Play history" tabindex="-1">
      <header class="wall-history-head">
        <div>
          <h2>Play History</h2>
          <p class="wall-history-sub"></p>
        </div>
        <button class="wall-history-close" type="button" data-wh="close" aria-label="Close play history">Esc</button>
      </header>
      <div class="wall-history-tabs" role="tablist" aria-label="Console lists"></div>
      <div class="wall-history-list" role="listbox" aria-label="Recently played games"></div>
      <p class="wall-history-empty" hidden>Nothing played yet. Start a game from any console and it will appear here.</p>
    </section>`;
  root.appendChild(overlay);

  const panel = overlay.querySelector('.wall-history-panel');
  const subEl = overlay.querySelector('.wall-history-sub');
  const tabsEl = overlay.querySelector('.wall-history-tabs');
  const listEl = overlay.querySelector('.wall-history-list');
  const emptyEl = overlay.querySelector('.wall-history-empty');

  const trigger = root.querySelector('.wall-history-open');
  if (trigger) trigger.addEventListener('click', () => openHistory());

  function tabMarkup() {
    return tabs
      .map(
        (tab, position) =>
          `<button class="wh-tab${position === tabIndex ? ' is-on' : ''}" type="button" role="tab" aria-selected="${position === tabIndex}" data-wh-tab="${position}" style="--wh-accent:${escapeHtml(tab.accent)}">${
            tab.glyph ? `<span class="wh-tab-glyph" aria-hidden="true">${glyphFor(tab.glyph)}</span>` : ''
          }${escapeHtml(tab.label)}</button>`
      )
      .join('');
  }

  function paintRows(scroll = true) {
    listEl.querySelectorAll('.wh-row').forEach((row, position) => {
      const on = position === rowIndex;
      row.classList.toggle('is-active', on);
      row.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && scroll) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function buildVisible() {
    const tab = tabs[tabIndex] || tabs[0];
    visible = !tab || tab.id === 'all' ? items.slice() : items.filter((item) => item.entry.id === tab.id);
    rowIndex = 0;
    tabsEl.innerHTML = tabMarkup();
    listEl.innerHTML = visible
      .map(
        (item, position) => `<button class="wh-row${position === 0 ? ' is-active' : ''}" type="button" role="option" aria-selected="${position === 0}" data-wh-row="${position}" style="--wh-accent:${escapeHtml(item.entry.accent)}">
          <img class="wh-thumb" src="${coverFor(item.game, item.entry)}" alt="" draggable="false">
          <span class="wh-row-text">
            <strong class="wh-title">${escapeHtml(item.game.title)}</strong>
            <em class="wh-date">${escapeHtml(formatDate(item.at))}</em>
          </span>
          <span class="wh-pill">${escapeHtml(item.entry.label || item.entry.name)}</span>
        </button>`
      )
      .join('');
    emptyEl.hidden = visible.length > 0;
    const total = tabs.length > 1 ? ` \u00b7 ${tabs[tabIndex].label}` : '';
    subEl.textContent = items.length
      ? `${visible.length} ${visible.length === 1 ? 'game' : 'games'}${total}`
      : 'No games played yet';
  }

  async function load() {
    const token = ++loadToken;
    const list = [];
    for (const entry of catalog.consoles) {
      const ids = recentIds(entry.id);
      if (!ids.length) continue;
      for (let index = 0; index < ids.length; index += 1) {
        let game = null;
        try {
          game = await findGame(entry, ids[index]);
        } catch (error) {
          game = null;
        }
        if (token !== loadToken) return null;
        if (!game) continue;
        list.push({ entry, game, at: playedAt(entry.id, ids[index]), order: index });
      }
    }
    list.sort((a, b) => (b.at || 0) - (a.at || 0) || a.order - b.order);
    return list;
  }

  async function refresh() {
    listEl.innerHTML = '';
    emptyEl.hidden = true;
    subEl.textContent = 'Reading history\u2026';
    const loaded = await load();
    if (!open || loaded === null) return;
    items = loaded;
    tabs = [{ id: 'all', label: 'All consoles', accent: '#8fdcff' }];
    const seen = new Set();
    items.forEach((item) => {
      if (seen.has(item.entry.id)) return;
      seen.add(item.entry.id);
      tabs.push({ id: item.entry.id, label: item.entry.label || item.entry.name, accent: item.entry.accent, glyph: item.entry.brand });
    });
    tabIndex = 0;
    buildVisible();
  }

  function openHistory() {
    if (open) return;
    if (typeof canOpen === 'function' && !canOpen()) return;
    open = true;
    overlay.hidden = false;
    root.classList.add('wall--history');
    refresh();
    window.setTimeout(() => {
      if (!open) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function close() {
    if (!open) return;
    open = false;
    loadToken += 1;
    overlay.hidden = true;
    root.classList.remove('wall--history');
  }

  function switchTab(delta) {
    if (!tabs.length) return;
    tabIndex = (tabIndex + delta + tabs.length) % tabs.length;
    buildVisible();
  }

  function moveRow(delta) {
    if (!visible.length) return;
    rowIndex = (rowIndex + delta + visible.length) % visible.length;
    paintRows(true);
  }

  function choose(position = rowIndex) {
    const item = visible[position];
    if (!item || typeof onPick !== 'function') return;
    close();
    onPick(item.entry, item.game);
  }

  function handlePad(name) {
    if (!open) return false;
    if (name === 'left') switchTab(-1);
    else if (name === 'right') switchTab(1);
    else if (name === 'up') moveRow(-1);
    else if (name === 'down') moveRow(1);
    else if (name === 'a' || name === 'start') choose();
    else if (name === 'b' || name === 'back') close();
    return true;
  }

  function onKeyDown(event) {
    if (!open) {
      if ((event.key === 'h' || event.key === 'H') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target;
        if (target && (/^(INPUT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable)) return;
        if (root.querySelector('.wall-help:not([hidden])')) return;
        if (typeof canOpen === 'function' && !canOpen()) return;
        event.preventDefault();
        event.stopPropagation();
        openHistory();
      }
      return;
    }
    const key = event.key;
    if (key === 'Escape' || key === 'Backspace') {
      event.preventDefault();
      close();
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      switchTab(-1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      switchTab(1);
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      moveRow(-1);
    } else if (key === 'ArrowDown') {
      event.preventDefault();
      moveRow(1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      choose();
    }
    event.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDown, true);

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-wh="close"]')) {
      close();
      return;
    }
    const tab = target.closest('[data-wh-tab]');
    if (tab) {
      const next = Number(tab.dataset.whTab);
      if (Number.isFinite(next) && next !== tabIndex) {
        tabIndex = next;
        buildVisible();
      }
      return;
    }
    const row = target.closest('[data-wh-row]');
    if (row) choose(Number(row.dataset.whRow));
  });

  return {
    open: openHistory,
    close,
    handlePad,
    get isOpen() {
      return open;
    },
  };
}
