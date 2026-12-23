// PlayStation 1 environment: the console's own menu screen. A small MAIN
// MENU column (CD PLAYER, MEMORY CARD) sits beside the disc list, drawn in
// the PS1's plain navy grid style: sharp borders, reversed-out selection,
// no glass, no PS3 or PS5 motion.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor, statusTextFor, requirementTextFor, notesTextFor } from '../../../game-library/play-status.js';

const SAVES = ['Turbo Circuit \u2014 1 block', 'Lunar Keep \u2014 2 blocks', 'Castle Mist \u2014 1 block'];

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

export function mountPs1({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = { zone: 'menu', menu: 0, game: 0, overlay: null, live: true, destroyed: false, launching: false };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;

  root.innerHTML = `
    <div class="ps1" tabindex="-1" data-zone="menu">
      <div class="ps1-bg" aria-hidden="true"></div>
      <header class="ps1-top">
        <span class="ps1-logo">PlayStation</span>
        <time class="ps1-clock"></time>
      </header>
      <div class="ps1-body">
        <nav class="ps1-menu" aria-label="Main menu">
          <p class="ps1-menu-label">MAIN MENU</p>
          <button class="ps1-menu-item" type="button" data-menu="0"><span class="ps1-menu-mark" aria-hidden="true">&#9673;</span><span>CD PLAYER</span></button>
          <button class="ps1-menu-item" type="button" data-menu="1"><span class="ps1-menu-mark" aria-hidden="true">&#9635;</span><span>MEMORY CARD</span></button>
          <p class="ps1-menu-note">${games.length} discs &#183; 1 card</p>
        </nav>
        <section class="ps1-panel" data-panel="cd" aria-label="CD player">
          <p class="ps1-panel-label">CD PLAYER</p>
          <ul class="ps1-games" role="list">
            ${games
              .map(
                (game, index) => `<li><button class="ps1-game" type="button" data-index="${index}">
                  <span class="ps1-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="ps1-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year} \u00b7 ${esc(game.size)}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
        </section>
        <section class="ps1-panel" data-panel="mem" hidden aria-label="Memory card">
          <p class="ps1-panel-label">MEMORY CARD 1 &mdash; 12 BLOCKS FREE</p>
          <ul class="ps1-saves" role="list">
            ${SAVES.map((save) => `<li class="ps1-save"><span class="ps1-save-box" aria-hidden="true"></span><span>${esc(save)}</span></li>`).join('')}
          </ul>
        </section>
      </div>
      <p class="ps1-hints">Arrows browse &#183; Enter select &#183; Esc back</p>
      <section class="ps1-details" hidden aria-label="Disc details">
        <div class="ps1-details-card">
          <div class="ps1-details-art"><img class="ps1-details-img" alt="" draggable="false"></div>
          <div class="ps1-details-text">
            <p class="ps1-details-kicker"></p>
            <h2 class="ps1-details-title"></h2>
            <p class="ps1-details-meta"></p>
            <p class="ps1-details-body"></p>
            <dl class="ps1-details-grid"></dl>
            <div class="ps1-details-actions">
              <button type="button" class="ps1-btn ps1-btn--go" data-act="play">Play</button>
              <button type="button" class="ps1-btn ps1-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="ps1-btn ps1-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="ps1-btn ps1-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="ps1-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="ps1-launch" hidden aria-live="polite">
        <div class="ps1-launch-card">
          <img class="ps1-launch-art" alt="" draggable="false">
          <p class="ps1-launch-title"></p>
          <p class="ps1-launch-note">PlayStation</p>
          <div class="ps1-launch-bar"><span></span></div>
        </div>
      </div>
    </div>`;

  const ps1 = root.querySelector('.ps1');
  const el = {
    clock: root.querySelector('.ps1-clock'),
    panels: {
      cd: root.querySelector('.ps1-panel[data-panel="cd"]'),
      mem: root.querySelector('.ps1-panel[data-panel="mem"]'),
    },
    details: root.querySelector('.ps1-details'),
    detailsImg: root.querySelector('.ps1-details-img'),
    detailsKicker: root.querySelector('.ps1-details-kicker'),
    detailsTitle: root.querySelector('.ps1-details-title'),
    detailsMeta: root.querySelector('.ps1-details-meta'),
    detailsBody: root.querySelector('.ps1-details-body'),
    detailsGrid: root.querySelector('.ps1-details-grid'),
    launch: root.querySelector('.ps1-launch'),
    launchArt: root.querySelector('.ps1-launch-art'),
    launchTitle: root.querySelector('.ps1-launch-title'),
  };

  function apply() {
    ps1.dataset.zone = state.zone;
    root.querySelectorAll('.ps1-menu-item').forEach((button, position) => {
      const on = position === state.menu;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    el.panels.cd.hidden = state.menu !== 0;
    el.panels.mem.hidden = state.menu !== 1;
    root.querySelectorAll('.ps1-game').forEach((button, position) => {
      const on = position === state.game;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const selected = root.querySelector('.ps1-game.is-selected');
    const list = root.querySelector('.ps1-games');
    if (selected && list) {
      const top = selected.offsetTop;
      const bottom = top + selected.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
    }
  }

  function setMenu(index) {
    const next = Math.max(0, Math.min(1, index));
    if (next === state.menu) return;
    state.menu = next;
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
    if (state.zone === 'menu') {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setMenu(state.menu - 1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setMenu(state.menu + 1);
      } else if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (state.menu === 0) {
          state.zone = 'list';
          apply();
        }
      } else if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        onExit();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        setGame(state.game - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        setGame(state.game + 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        openDetails(games[state.game]);
        break;
      case 'ArrowLeft':
      case 'Escape':
      case 'Backspace':
        event.preventDefault();
        state.zone = 'menu';
        apply();
        break;
      default:
        break;
    }
  }

  ps1.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      return;
    }
    const menuButton = event.target.closest('.ps1-menu-item');
    if (menuButton) {
      const index = Number(menuButton.dataset.menu);
      if (index === 0 && state.menu === 0) {
        state.zone = 'list';
      } else {
        state.menu = index;
      }
      apply();
      return;
    }
    const gameButton = event.target.closest('.ps1-game');
    if (gameButton && !state.overlay) {
      const index = Number(gameButton.dataset.index);
      if (!Number.isFinite(index)) return;
      const wasSelected = state.zone === 'list' && state.game === index;
      state.zone = 'list';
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
    if (state.zone === 'menu') {
      if (name === 'up') setMenu(state.menu - 1);
      else if (name === 'down') setMenu(state.menu + 1);
      else if (name === 'right' || name === 'a') {
        if (state.menu === 0) {
          state.zone = 'list';
          apply();
        }
      } else if (name === 'b' || name === 'back') onExit();
      return;
    }
    if (name === 'up') setGame(state.game - 1);
    else if (name === 'down') setGame(state.game + 1);
    else if (name === 'a') openDetails(games[state.game]);
    else if (name === 'left' || name === 'b') {
      state.zone = 'menu';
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
    host: ps1,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: ps1, entry, games, covers });
  const store = createConsoleStore({ host: ps1, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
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
      window.removeEventListener('keydown', onKeyDown);
      root.innerHTML = '';
    },
  };
}
