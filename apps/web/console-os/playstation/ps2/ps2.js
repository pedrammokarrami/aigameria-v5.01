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
import { playLabelFor, playDisabledFor, statusTextFor, requirementTextFor, notesTextFor } from '../../../game-library/play-status.js';

const ICONS = [
  { id: 'browser', label: 'Browser' },
  { id: 'config', label: 'System Configuration' },
];

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

function columns() {
  return window.innerWidth <= 700 ? 1 : 2;
}

export function mountPs2({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = { zone: 'games', icon: 0, game: 0, overlay: null, live: true, destroyed: false, launching: false };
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
                  ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12.5" rx="1.6"/><path d="M8 20.5h8M12 17v3.5"/></svg>'
                  : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18"/></svg>'
              }</span>
              <span class="ps2-icon-label">${esc(icon.label)}</span>
            </button>`
          ).join('')}
        </nav>
        <section class="ps2-browser" aria-label="Game browser">
          <p class="ps2-browser-label">BROWSER &#183; ${games.length} DISCS</p>
          <ul class="ps2-games" role="list">
            ${games
              .map(
                (game, index) => `<li><button class="ps2-game" type="button" data-index="${index}">
                  <span class="ps2-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="ps2-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year} \u00b7 ${esc(game.size)}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
        </section>
      </div>
      <p class="ps2-hints">Arrows browse &#183; Enter select &#183; Esc back</p>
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
  };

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
    el.detailsKicker.textContent = game.genre;
    el.detailsTitle.textContent = game.title;
    el.detailsMeta.textContent = `${game.developer} \u00b7 ${game.year}`;
    el.detailsBody.textContent = game.description;
    el.detailsGrid.innerHTML = [
      ['Status', statusTextFor(game)],
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Disc', game.size],
      ['System', entry.name],
      ['Needs', requirementTextFor(game)],
      ['Notes', notesTextFor(game)],
    ]
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    const playButton = el.details.querySelector('[data-act="play"]');
    if (playButton) {
      playButton.textContent = playLabelFor(game);
      const off = playDisabledFor(game);
      playButton.disabled = off;
      playButton.setAttribute('aria-disabled', off ? 'true' : 'false');
    }
    el.details.hidden = false;
  }

  function startLaunch() {
    if (state.launching) return;
    const game = detailsGame || games[state.game];
    if (!game || playDisabledFor(game)) return;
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
        toast('System Configuration \u2014 PS2 shell preview');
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
    el.clock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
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
