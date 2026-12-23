// PS Vita environment: the LiveArea home. Games live as round bubbles that
// float in a grid on a dark azure field; the selected bubble grows, grows a
// ring and shows its name. Its own module, its own layout.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor } from '../../../game-library/play-status.js';

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

function columns() {
  return window.innerWidth <= 640 ? 3 : 4;
}

export function mountPsvita({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = { index: 0, overlay: null, live: true, destroyed: false, launching: false };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;

  root.innerHTML = `
    <div class="psvita" tabindex="-1">
      <div class="psvita-bg" aria-hidden="true"></div>
      <header class="vita-top">
        <span class="vita-logo">PS Vita</span>
        <div class="vita-status">
          <span class="vita-wifi" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9.5a12 12 0 0 1 16 0"/><path d="M7 13a8 8 0 0 1 10 0"/><circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none"/></svg></span>
          <span class="vita-battery" aria-hidden="true"><i></i></span>
          <time class="vita-clock"></time>
        </div>
      </header>
      <main class="vita-bubbles" aria-label="${esc(entry.name)} LiveArea">
        ${games
          .map(
            (game, index) => `<button class="vita-bubble" type="button" data-index="${index}" aria-label="${esc(game.title)}">
              <span class="vita-bubble-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="vita-bubble-label">${esc(game.title)}</span>
            </button>`
          )
          .join('')}
      </main>
      <div class="vita-pages" aria-hidden="true"><span class="is-on"></span><span></span><span></span></div>
      <p class="vita-hints">Arrows browse &#183; Enter details &#183; Esc back</p>
      <section class="vita-details" hidden aria-label="Game details">
        <div class="vita-details-card">
          <div class="vita-details-art"><img class="vita-details-img" alt="" draggable="false"></div>
          <div class="vita-details-text">
            <p class="vita-details-kicker"></p>
            <h2 class="vita-details-title"></h2>
            <p class="vita-details-meta"></p>
            <p class="vita-details-body"></p>
            <dl class="vita-details-grid"></dl>
            <div class="vita-details-actions">
              <button type="button" class="vita-btn vita-btn--go" data-act="play">Play</button>
              <button type="button" class="vita-btn vita-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="vita-btn vita-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="vita-btn vita-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="vita-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="vita-launch" hidden aria-live="polite">
        <div class="vita-launch-card">
          <span class="vita-launch-ring" aria-hidden="true"></span>
          <img class="vita-launch-art" alt="" draggable="false">
          <p class="vita-launch-title"></p>
          <p class="vita-launch-note">PS Vita</p>
          <div class="vita-launch-bar"><span></span></div>
        </div>
      </div>
    </div>`;

  const vita = root.querySelector('.psvita');
  const el = {
    clock: root.querySelector('.vita-clock'),
    details: root.querySelector('.vita-details'),
    detailsImg: root.querySelector('.vita-details-img'),
    detailsKicker: root.querySelector('.vita-details-kicker'),
    detailsTitle: root.querySelector('.vita-details-title'),
    detailsMeta: root.querySelector('.vita-details-meta'),
    detailsBody: root.querySelector('.vita-details-body'),
    detailsGrid: root.querySelector('.vita-details-grid'),
    launch: root.querySelector('.vita-launch'),
    launchArt: root.querySelector('.vita-launch-art'),
    launchTitle: root.querySelector('.vita-launch-title'),
  };

  function select(index) {
    if (!games.length) return;
    const next = Math.max(0, Math.min(games.length - 1, index));
    state.index = next;
    root.querySelectorAll('.vita-bubble').forEach((bubble, position) => {
      const on = position === next;
      bubble.classList.toggle('is-selected', on);
      bubble.setAttribute('aria-current', on ? 'true' : 'false');
    });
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
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
      ['System', entry.name],
    ]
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
    const game = detailsGame || games[state.index];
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
    const cols = columns();
    const row = Math.floor(state.index / cols);
    const col = state.index % cols;
    switch (event.key) {
      case 'ArrowLeft': {
        event.preventDefault();
        const nextCol = Math.max(0, col - 1);
        select(row * cols + nextCol);
        break;
      }
      case 'ArrowRight': {
        event.preventDefault();
        const nextCol = Math.min(cols - 1, col + 1);
        const next = row * cols + nextCol;
        if (next < games.length) select(next);
        break;
      }
      case 'ArrowUp':
        event.preventDefault();
        if (state.index - cols >= 0) select(state.index - cols);
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (state.index + cols < games.length) select(state.index + cols);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        openDetails(games[state.index]);
        break;
      case 'Escape':
      case 'Backspace':
        event.preventDefault();
        onExit();
        break;
      default:
        break;
    }
  }

  vita.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      return;
    }
    const bubble = event.target.closest('.vita-bubble');
    if (bubble && !state.overlay) {
      const index = Number(bubble.dataset.index);
      if (!Number.isFinite(index)) return;
      if (index === state.index) openDetails(games[index]);
      else select(index);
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
    const cols = columns();
    if (name === 'left') {
      const col = state.index % cols;
      if (col > 0) select(state.index - 1);
    } else if (name === 'right') {
      const col = state.index % cols;
      if (col < cols - 1 && state.index + 1 < games.length) select(state.index + 1);
    } else if (name === 'up') {
      if (state.index - cols >= 0) select(state.index - cols);
    } else if (name === 'down') {
      if (state.index + cols < games.length) select(state.index + cols);
    } else if (name === 'a') {
      openDetails(games[state.index]);
    } else if (name === 'b' || name === 'back') {
      onExit();
    }
  });

  function updateClock() {
    const now = new Date();
    el.clock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: vita,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: vita, entry, games, covers });
  const store = createConsoleStore({ host: vita, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  select(0);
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
      select(state.index);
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
