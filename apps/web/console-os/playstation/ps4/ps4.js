// PlayStation 4 environment: the console's home row. A single horizontal
// row of same-size square tiles sits under a dark blue wash, with the
// selected game's title and Play / Details in the strip below. It is a
// flatter, simpler layout than the PS5 cinematic home.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor } from '../../../game-library/play-status.js';

const POWER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 3 V11"/><path d="M6.2 7.4 A8 8 0 1 0 17.8 7.4"/></svg>';

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

export function mountPs4({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = { index: 0, overlay: null, live: true, destroyed: false, launching: false };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;

  root.innerHTML = `
    <div class="ps4" tabindex="-1">
      <div class="ps4-bg" aria-hidden="true"></div>
      <header class="ps4-top">
        <div class="ps4-profile">
          <span class="ps4-avatar" aria-hidden="true">A</span>
          <span class="ps4-user">Aigameria</span>
        </div>
        <div class="ps4-top-right">
          <time class="ps4-clock"></time>
          <button class="ps4-power" type="button" data-act="power" aria-label="Power off and return to the console wall" title="Power off">${POWER_ICON}</button>
        </div>
      </header>
      <section class="ps4-shelf" aria-label="${esc(entry.name)} games">
        <div class="ps4-shelf-head">
          <h2 class="ps4-shelf-title">Games</h2>
          <span class="ps4-shelf-count">${games.length}</span>
        </div>
        <div class="ps4-row">
          ${games
            .map(
              (game, index) => `<button class="ps4-tile" type="button" data-index="${index}" aria-label="${esc(game.title)}">
                <span class="ps4-tile-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="ps4-tile-title">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </section>
      <section class="ps4-info">
        <div class="ps4-info-text">
          <p class="ps4-kicker"></p>
          <h1 class="ps4-title"></h1>
          <p class="ps4-meta"></p>
        </div>
        <div class="ps4-info-actions">
          <button class="ps4-btn" type="button" data-act="details">Details</button>
          <button class="ps4-btn ps4-btn--play" type="button" data-act="play">Play</button>
        </div>
      </section>
      <p class="ps4-hints">Arrows browse &#183; Enter details &#183; Esc back</p>
      <section class="ps4-details" hidden aria-label="Game details">
        <div class="ps4-details-card">
          <button class="ps4-close" type="button" data-act="back" aria-label="Close details">&#10005;</button>
          <div class="ps4-details-art"><img class="ps4-details-img" alt="" draggable="false"></div>
          <div class="ps4-details-text">
            <p class="ps4-details-kicker"></p>
            <h2 class="ps4-details-title"></h2>
            <p class="ps4-details-meta"></p>
            <p class="ps4-details-body"></p>
            <dl class="ps4-details-grid"></dl>
            <div class="ps4-details-actions">
              <button type="button" class="ps4-btn ps4-btn--play" data-act="play">Play</button>
              <button type="button" class="ps4-btn ps4-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="ps4-btn ps4-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="ps4-btn ps4-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="ps4-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="ps4-launch" hidden aria-live="polite">
        <div class="ps4-launch-card">
          <img class="ps4-launch-art" alt="" draggable="false">
          <p class="ps4-launch-kicker">PlayStation 4</p>
          <p class="ps4-launch-title"></p>
          <div class="ps4-launch-bar"><span></span></div>
        </div>
      </div>
    </div>`;

  const ps4 = root.querySelector('.ps4');
  const el = {
    clock: root.querySelector('.ps4-clock'),
    row: root.querySelector('.ps4-row'),
    kicker: root.querySelector('.ps4-kicker'),
    title: root.querySelector('.ps4-title'),
    meta: root.querySelector('.ps4-meta'),
    details: root.querySelector('.ps4-details'),
    detailsImg: root.querySelector('.ps4-details-img'),
    detailsKicker: root.querySelector('.ps4-details-kicker'),
    detailsTitle: root.querySelector('.ps4-details-title'),
    detailsMeta: root.querySelector('.ps4-details-meta'),
    detailsBody: root.querySelector('.ps4-details-body'),
    detailsGrid: root.querySelector('.ps4-details-grid'),
    launch: root.querySelector('.ps4-launch'),
    launchArt: root.querySelector('.ps4-launch-art'),
    launchTitle: root.querySelector('.ps4-launch-title'),
  };

  function playersLabel(value) {
    return String(value) === '1' ? '1 player' : `${value} players`;
  }

  function select(index, { scroll = true } = {}) {
    if (!games.length) return;
    const next = Math.max(0, Math.min(games.length - 1, index));
    state.index = next;
    const game = games[next];
    const homePlay = root.querySelector('.ps4-info-actions [data-act="play"]');
    if (homePlay) {
      const off = playDisabledFor(game);
      homePlay.disabled = off;
      homePlay.setAttribute('aria-disabled', off ? 'true' : 'false');
      homePlay.textContent = playLabelFor(game);
    }
    root.querySelectorAll('.ps4-tile').forEach((tile, position) => {
      const on = position === next;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });
    el.kicker.textContent = game.genre;
    el.title.textContent = game.title;
    el.meta.textContent = `${game.developer} \u00b7 ${game.year} \u00b7 ${playersLabel(game.players)}`;
    if (scroll) {
      const tile = root.querySelectorAll('.ps4-tile')[next];
      if (tile) tile.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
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
      ['Platform', entry.name],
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
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        select(state.index - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        select(state.index + 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        openDetails(games[state.index]);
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

  ps4.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      const act = action.dataset.act;
      if (act === 'play') startLaunch();
      else if (act === 'back') closeOverlay();
      else if (act === 'details') openDetails(games[state.index]);
      else if (act === 'power') onExit();
      return;
    }
    const tile = event.target.closest('.ps4-tile');
    if (tile && !state.overlay) {
      const index = Number(tile.dataset.index);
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
    if (name === 'left') select(state.index - 1);
    else if (name === 'right') select(state.index + 1);
    else if (name === 'a') openDetails(games[state.index]);
    else if (name === 'b' || name === 'back') onExit();
  });

  function updateClock() {
    const now = new Date();
    el.clock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: ps4,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: ps4, entry, games, covers });
  const store = createConsoleStore({ host: ps4, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  select(0, { scroll: false });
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
      select(state.index, { scroll: false });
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
