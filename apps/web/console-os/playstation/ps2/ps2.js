// PlayStation 2 environment: the console's browser screen. A row of large
// crystal-blue icons (Browser, System Configuration) sits above a grid of
// disc cards, framed by slowly drifting translucent cubes — the PS2's own
// blue look, unlike the PS1 grid or the PS3 wave.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { emptyStateHtml, bindRetry } from '../../../console-themes/console-empty.js';

const ICONS = [
  { id: 'browser', label: 'Browser' },
  { id: 'config', label: 'System Configuration' },
];

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

function columns() {
  // One vertical disc list at every width (documented PS2 Browser structure).
  return 1;
}

export function mountPs2({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = { zone: 'games', icon: 0, game: 0, overlay: null, screen: null, row: 0, memRow: 0, live: true, destroyed: false, launching: false };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;

  root.innerHTML = `
    <div class="ps2" tabindex="-1" data-zone="games">
      <div class="ps2-bg" aria-hidden="true">
        <span class="ps2-cube ps2-cube--a"></span>
        <span class="ps2-cube ps2-cube--b"></span>
        <span class="ps2-cube ps2-cube--c"></span>
      </div>
      <header class="ps2-top">
        <span class="ps2-logo">PlayStation<i>2</i></span>
        <time class="ps2-clock"></time>
      </header>
      <div class="ps2-body">
        <nav class="ps2-icons" aria-label="PS2 browser icons">
          ${ICONS.map(
            (icon, index) => `<button class="ps2-icon" type="button" data-icon="${index}" aria-label="${esc(icon.label)}">
              <span class="ps2-icon-art" aria-hidden="true">${
                index === 0
                  ? '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="ps2GemA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fbff" stop-opacity=".95"/><stop offset=".45" stop-color="#7fc0ff" stop-opacity=".8"/><stop offset="1" stop-color="#1f4f9f" stop-opacity=".85"/></linearGradient></defs><path d="M16 2 27 8v11l-11 9L5 19V8z" fill="url(#ps2GemA)"/><path d="M16 2 27 8 16 13 5 8z" fill="#ffffff" opacity=".55"/><path d="M16 13v15" stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/><ellipse cx="11" cy="11" rx="3.4" ry="1.6" fill="#ffffff" opacity=".65" transform="rotate(-24 11 11)"/></svg>'
                  : '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="ps2GemB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef9ff" stop-opacity=".95"/><stop offset=".5" stop-color="#6fb6ff" stop-opacity=".8"/><stop offset="1" stop-color="#173f86" stop-opacity=".9"/></linearGradient></defs><path d="M16 3l3.6 6.4L27 11l-5 5.2 1.2 7.3L16 20.4 8.8 23.5 10 16.2 5 11l7.4-1.6z" fill="url(#ps2GemB)"/><circle cx="16" cy="15" r="4.2" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.4"/><ellipse cx="12.4" cy="9.6" rx="2.6" ry="1.2" fill="#ffffff" opacity=".6" transform="rotate(-30 12.4 9.6)"/></svg>'
              }</span>
              <span class="ps2-icon-label">${esc(icon.label)}</span>
            </button>`
          ).join('')}
        </nav>
        <section class="ps2-browser" aria-label="Game browser">
          <p class="ps2-browser-label">BROWSER &#183; ${games.length} DISCS</p>
          <ul class="ps2-games" role="list">
            <li><button class="ps2-memory-open" type="button" data-act="memory" aria-label="Memory Card (PS2) &#8212; simulated">
              <span class="ps2-memory-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 11.5h7M8.5 15.5h4"/></svg></span>
              <span class="ps2-memory-text"><strong>Memory Card (PS2)</strong><em>Port 1 &#183; 8 MB &#183; simulated</em></span>
            </button></li>
            ${games
              .map(
                (game, index) => `<li><button class="ps2-game" type="button" data-index="${index}">
                  <span class="ps2-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="ps2-game-text"><strong>${esc(game.title)}</strong><em>${[game.genre, game.year, game.size].filter(Boolean).map(esc).join(' \u00b7 ')}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
        </section>
      </div>
      <p class="ps2-hints">Arrows browse &#183; Enter select &#183; Esc back &#183; C background &#183; icons and 3D are approximations</p>
      <section class="ps2-screen" data-screen="config" hidden aria-label="System Configuration">
        <header class="ps2-screen-head">
          <p class="ps2-screen-kicker">System Configuration</p>
          <h2 class="ps2-screen-title">System Configuration</h2>
        </header>
        <ul class="ps2-screen-rows" role="list">
          <li><div class="ps2-row is-selected" data-row="0" aria-current="true"><span class="ps2-row-label">Clock</span><span class="ps2-row-value ps2-config-clock"></span></div></li>
          <li><div class="ps2-row" data-row="1"><span class="ps2-row-label">Screen</span><span class="ps2-row-value">Browser shell &#183; web rebuild</span></div></li>
          <li><div class="ps2-row" data-row="2"><span class="ps2-row-label">Version</span><span class="ps2-row-value">AIGAMERIA browser shell &#8212; simulated, not Sony firmware</span></div></li>
        </ul>
        <p class="ps2-screen-hint">Simulated screen &#183; Esc or &#927; back</p>
      </section>
      <section class="ps2-screen" data-screen="memory" hidden aria-label="Memory Card (PS2)">
        <header class="ps2-screen-head">
          <p class="ps2-screen-kicker">Memory Card (PS2)</p>
          <h2 class="ps2-screen-title">Port 1 &#183; local saves</h2>
        </header>
        <p class="ps2-mem-none" hidden></p>
        <ul class="ps2-mem-list" role="list"></ul>
        <p class="ps2-screen-hint">Local save data in this browser &#183; Esc or &#927; back</p>
      </section>
      <section class="ps2-details" hidden aria-label="Disc details">
        <div class="ps2-details-card">
          <div class="ps2-details-art"><img class="ps2-details-img" alt="" draggable="false"></div>
          <div class="ps2-details-text">
            <p class="ps2-details-kicker"></p>
            <h2 class="ps2-details-title"></h2>
            <p class="ps2-details-meta"></p>
            <p class="ps2-details-body"></p>
            <dl class="ps2-details-grid"></dl>
            <div class="ps2-details-actions">
              <button type="button" class="ps2-btn ps2-btn--go" data-act="play">Play</button>
              <button type="button" class="ps2-btn ps2-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="ps2-btn ps2-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="ps2-btn ps2-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="ps2-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="ps2-launch" hidden aria-live="polite">
        <div class="ps2-launch-card">
          <img class="ps2-launch-art" alt="" draggable="false">
          <p class="ps2-launch-title"></p>
          <p class="ps2-launch-note">PlayStation 2</p>
          <div class="ps2-launch-bar"><span></span></div>
        </div>
      </div>
      <div class="ps2-toast" hidden role="status"></div>
    </div>`;

  const ps2 = root.querySelector('.ps2');
  // Reversible background comparison: the cube background, or none. Neither
  // is claimed authentic without a reference.
  function readCubes() {
    try {
      return localStorage.getItem('aigameria.console.ps2.cubes') === 'off' ? 'off' : 'on';
    } catch (error) {
      return 'on';
    }
  }
  function toggleCubes() {
    const next = ps2.dataset.cubes === 'off' ? 'on' : 'off';
    ps2.dataset.cubes = next;
    try {
      localStorage.setItem('aigameria.console.ps2.cubes', next);
    } catch (error) {
      /* the choice is kept for this visit only */
    }
  }
  ps2.dataset.cubes = readCubes();
  // No server games for this console yet: say so, and offer a retry.
  if (!games.length) {
    ps2.insertAdjacentHTML('beforeend', emptyStateHtml({ entry, esc }));
    bindRetry(ps2, entry);
  }
  const el = {
    clock: root.querySelector('.ps2-clock'),
    details: root.querySelector('.ps2-details'),
    detailsImg: root.querySelector('.ps2-details-img'),
    detailsKicker: root.querySelector('.ps2-details-kicker'),
    detailsTitle: root.querySelector('.ps2-details-title'),
    detailsMeta: root.querySelector('.ps2-details-meta'),
    detailsBody: root.querySelector('.ps2-details-body'),
    detailsGrid: root.querySelector('.ps2-details-grid'),
    launch: root.querySelector('.ps2-launch'),
    launchArt: root.querySelector('.ps2-launch-art'),
    launchTitle: root.querySelector('.ps2-launch-title'),
    toast: root.querySelector('.ps2-toast'),
    configClock: root.querySelector('.ps2-config-clock'),
    memNone: root.querySelector('.ps2-mem-none'),
    memList: root.querySelector('.ps2-mem-list'),
    screens: { config: root.querySelector('.ps2-screen[data-screen="config"]'), memory: root.querySelector('.ps2-screen[data-screen="memory"]') },
  };

  // The save slots the player writes: aigameria.console.save.<platform>.<game>.<slot>.
  const SAVE_PREFIX = 'aigameria.console.save.ps2.';

  function localSaves() {
    const saves = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(SAVE_PREFIX)) continue;
        const rest = key.slice(SAVE_PREFIX.length);
        const cut = rest.lastIndexOf('.');
        const game = cut > 0 ? rest.slice(0, cut) : rest;
        const slot = cut > 0 ? rest.slice(cut + 1) : '1';
        saves.push({ key, game, slot, bytes: (localStorage.getItem(key) || '').length });
      }
    } catch (error) {
      /* private mode: no local saves can be read */
    }
    return saves.sort((a, b) => (a.game === b.game ? a.slot.localeCompare(b.slot) : a.game.localeCompare(b.game)));
  }

  // A PS2 memory card holds 8 MB in 8 KB blocks. The blocks shown here are
  // derived from the bytes each local save takes, so they are an estimate
  // for the browser's storage, not a reading of a real memory card.
  const SAVE_BLOCK_BYTES = 8192;
  let memorySaves = [];

  function renderMemory() {
    memorySaves = localSaves();
    el.memNone.hidden = memorySaves.length > 0;
    el.memNone.textContent =
      'No save data on Memory Card (PS2) in this browser. Saves are kept in local browser storage, not on a real memory card; they appear here once the player writes one.';
    el.memList.innerHTML = memorySaves
      .map((save, position) => {
        const blocks = Math.max(1, Math.min(15, Math.ceil(save.bytes / SAVE_BLOCK_BYTES)));
        return `<li><div class="ps2-row ps2-mem-row" data-key="${esc(save.key)}" data-pos="${position}">
          <span class="ps2-row-label">${esc(save.game)}</span>
          <span class="ps2-row-value">Slot ${esc(save.slot)} &#183; ${save.bytes} bytes &#183; ~${blocks} block${blocks === 1 ? '' : 's'}</span>
          <button class="ps2-save-del" type="button" data-del="${esc(save.key)}" aria-label="Delete the save of ${esc(save.game)} slot ${esc(save.slot)}">Delete</button>
        </div></li>`;
      })
      .join('');
    paintScreen();
  }

  function deleteSave(key) {
    if (!key) return;
    try {
      localStorage.removeItem(key);
    } catch (error) {
      /* private mode: nothing to remove */
    }
    renderMemory();
  }

  function paintScreen() {
    if (state.screen === 'config') {
      root.querySelectorAll('.ps2-screen[data-screen="config"] .ps2-row').forEach((row) => {
        const on = Number(row.dataset.row) === state.row;
        row.classList.toggle('is-selected', on);
        row.setAttribute('aria-current', on ? 'true' : 'false');
      });
      return;
    }
    if (state.screen === 'memory') {
      root.querySelectorAll('.ps2-screen[data-screen="memory"] .ps2-mem-row').forEach((row, position) => {
        const on = position === state.memRow;
        row.classList.toggle('is-selected', on);
        row.setAttribute('aria-current', on ? 'true' : 'false');
      });
    }
  }

  function moveRow(delta) {
    if (state.screen === 'memory') {
      if (!memorySaves.length) return;
      state.memRow = Math.max(0, Math.min(memorySaves.length - 1, state.memRow + delta));
      paintScreen();
      return;
    }
    state.row = Math.max(0, Math.min(2, state.row + delta));
    paintScreen();
  }

  function deleteSelectedSave() {
    if (state.screen !== 'memory' || !memorySaves.length) return;
    const save = memorySaves[Math.max(0, Math.min(memorySaves.length - 1, state.memRow))];
    if (!save) return;
    const next = Math.max(0, Math.max(0, Math.min(memorySaves.length - 2, state.memRow)));
    deleteSave(save.key);
    state.memRow = next;
    paintScreen();
  }

  // System Configuration and Memory Card: simulated screens of this rebuild,
  // labelled as such; nothing here pretends to be console firmware.
  function openScreen(name) {
    if (!el.screens[name]) return;
    closeOverlay();
    closeScreen();
    state.screen = name;
    state.row = 0;
    el.screens[name].hidden = false;
    ps2.classList.add('has-screen');
    if (name === 'memory') {
      state.memRow = 0;
      renderMemory();
    }
    paintScreen();
  }

  function closeScreen() {
    if (!state.screen) return;
    el.screens[state.screen].hidden = true;
    state.screen = null;
    ps2.classList.remove('has-screen');
  }

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function apply() {
    ps2.dataset.zone = state.zone;
    root.querySelectorAll('.ps2-icon').forEach((button, position) => {
      const on = position === state.icon;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    root.querySelectorAll('.ps2-game').forEach((button, position) => {
      const on = position === state.game;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const selected = root.querySelector('.ps2-game.is-selected');
    if (selected) selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function setIcon(index) {
    const next = Math.max(0, Math.min(ICONS.length - 1, index));
    if (next === state.icon) return;
    state.icon = next;
    apply();
  }

  function setGame(index) {
    const next = Math.max(0, Math.min(games.length - 1, index));
    if (next === state.game) return;
    state.game = next;
    apply();
  }

  function closeOverlay() {
    state.overlay = null;
    el.details.hidden = true;
  }

  function openDetails(game) {
    if (!game) return;
    detailsGame = game;
    paintFavourite(el.details, entry.id, game.id);
    state.overlay = 'details';
    el.detailsImg.src = covers.get(game.id);
    el.detailsKicker.textContent = game.genre || '';
    el.detailsTitle.textContent = game.title;
    el.detailsMeta.textContent = [game.developer, game.year].filter(Boolean).join(' \u00b7 ');
    el.detailsBody.textContent = game.description || '';
    el.detailsBody.hidden = !game.description;
    el.detailsGrid.innerHTML = [
      ['Publisher', game.publisher],
      ['Developer', game.developer],
      ['Players', game.players],
      ['Disc', game.size],
      ['System', entry.name],
    ]
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    el.details.hidden = false;
  }

  function startLaunch() {
    if (state.launching) return;
    const game = detailsGame || games[state.game];
    if (!game) return;
    launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    el.details.hidden = true;
    el.launchArt.src = covers.get(game.id);
    el.launchTitle.textContent = game.title;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1300);
  }

  function finishLaunch() {
    if (!state.launching || !launchGame) return;
    clearTimeout(launchTimer);
    onLaunch(entry, launchGame);
  }

  function confirm() {
    if (state.zone === 'icons') {
      if (state.icon === 0) {
        state.zone = 'games';
        apply();
      } else {
        openScreen('config');
      }
      return;
    }
    openDetails(games[state.game]);
  }

  function stepGames(direction) {
    const cols = columns();
    const row = Math.floor(state.game / cols);
    const col = state.game % cols;
    if (direction === 'left' || direction === 'right') {
      const nextCol = Math.max(0, Math.min(cols - 1, col + (direction === 'left' ? -1 : 1)));
      setGame(row * cols + nextCol);
      return;
    }
    if (direction === 'up') {
      if (row === 0) {
        state.zone = 'icons';
        apply();
      } else {
        setGame(state.game - cols);
      }
      return;
    }
    const nextRow = state.game + cols;
    if (nextRow < games.length) setGame(nextRow);
  }

  function onKeyDown(event) {
    if (!state.live || state.destroyed) return;
    if (state.screen) {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveRow(-1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveRow(1);
      } else if (event.key === 'Delete') {
        event.preventDefault();
        deleteSelectedSave();
      } else if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        closeScreen();
      }
      return;
    }
    if (state.overlay === 'details') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        closeOverlay();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        startLaunch();
      }
      return;
    }
    if (state.overlay === 'launch') {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
        event.preventDefault();
        finishLaunch();
      }
      return;
    }
    if (state.zone === 'icons') {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIcon(state.icon - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIcon(state.icon + 1);
      } else if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        confirm();
      } else if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        onExit();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        stepGames('left');
        break;
      case 'ArrowRight':
        event.preventDefault();
        stepGames('right');
        break;
      case 'ArrowUp':
        event.preventDefault();
        stepGames('up');
        break;
      case 'ArrowDown':
        event.preventDefault();
        stepGames('down');
        break;
      case 'c':
        event.preventDefault();
        toggleCubes();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        confirm();
        break;
      case 'Escape':
      case 'Backspace':
        event.preventDefault();
        state.zone = 'icons';
        apply();
        break;
      default:
        break;
    }
  }

  ps2.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      else if (action.dataset.act === 'memory') openScreen('memory');
      return;
    }
    if (state.screen) {
      const del = event.target.closest('[data-del]');
      if (del) {
        event.preventDefault();
        deleteSave(del.dataset.del);
        state.memRow = Math.max(0, Math.min(Math.max(0, memorySaves.length - 1), state.memRow));
        paintScreen();
        return;
      }
      const row = event.target.closest('.ps2-screen[data-screen="config"] .ps2-row, .ps2-screen[data-screen="memory"] .ps2-mem-row');
      if (row) {
        if (row.classList.contains('ps2-mem-row')) {
          state.memRow = Number(row.dataset.pos) || 0;
        } else {
          state.row = Math.max(0, Math.min(2, Number(row.dataset.row) || 0));
        }
        paintScreen();
      }
      return;
    }
    const iconButton = event.target.closest('.ps2-icon');
    if (iconButton) {
      const index = Number(iconButton.dataset.icon);
      const wasSelected = state.zone === 'icons' && index === state.icon;
      state.zone = 'icons';
      state.icon = Math.max(0, Math.min(ICONS.length - 1, index));
      apply();
      if (wasSelected || index === 0) confirm();
      return;
    }
    const gameButton = event.target.closest('.ps2-game');
    if (gameButton && !state.overlay) {
      const index = Number(gameButton.dataset.index);
      if (!Number.isFinite(index)) return;
      const wasSelected = state.zone === 'games' && state.game === index;
      state.zone = 'games';
      state.game = Math.max(0, Math.min(games.length - 1, index));
      apply();
      if (wasSelected) openDetails(games[state.game]);
    }
  });

  const nav = createGamepadNav((event) => {
    if (!state.live || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (store.handlePad(name)) return;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.screen) {
      if (name === 'up') moveRow(-1);
      else if (name === 'down') moveRow(1);
      else if (name === 'a' || name === 'b' || name === 'back') closeScreen();
      return;
    }
    if (state.overlay === 'details') {
      if (name === 'a' || name === 'start') startLaunch();
      else if (name === 'b') closeOverlay();
      return;
    }
    if (state.overlay === 'launch') {
      if (name === 'a' || name === 'b') finishLaunch();
      return;
    }
    if (state.zone === 'icons') {
      if (name === 'left') setIcon(state.icon - 1);
      else if (name === 'right') setIcon(state.icon + 1);
      else if (name === 'down' || name === 'a') confirm();
      else if (name === 'b' || name === 'back') onExit();
      return;
    }
    if (name === 'left') stepGames('left');
    else if (name === 'right') stepGames('right');
    else if (name === 'up') stepGames('up');
    else if (name === 'down') stepGames('down');
    else if (name === 'a') confirm();
    else if (name === 'b' || name === 'back') {
      state.zone = 'icons';
      apply();
    }
  });

  function updateClock() {
    const now = new Date();
    const text = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    el.clock.textContent = text;
    if (el.configClock) el.configClock.textContent = text;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: ps2,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: ps2, entry, games, covers });
  const store = createConsoleStore({ host: ps2, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  apply();
  nav.start();

  return {
    setActive(active) {
      state.live = active;
      if (active) nav.start();
      else nav.stop();
    },
    refocus() {
      state.launching = false;
      launchGame = null;
      detailsGame = null;
      closeOverlay();
      closeScreen();
      el.launch.hidden = true;
      state.live = true;
      nav.start();
      apply();
    },
    destroy() {
      state.destroyed = true;
      nav.stop();
      clearInterval(clockTimer);
      clearTimeout(launchTimer);
      clearTimeout(toastTimer);
      window.removeEventListener('keydown', onKeyDown);
      root.innerHTML = '';
    },
  };
}
