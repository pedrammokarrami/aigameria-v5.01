// Sega Dreamcast environment: its own system menu. Orange spiral backdrop,
// a vertical menu of sections, the Dreamcast-only game list, a spinning
// disc that carries the selected game, and its own details and launch
// layers. No PlayStation or Nintendo layout is reused here.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor } from '../../../game-library/play-status.js';
import { esc, dreamcastMarkup } from './dreamcast-markup.js';

const SECTIONS = [
  { id: 'play', label: 'Play', glyph: 'play' },
  { id: 'music', label: 'Music', glyph: 'music' },
  { id: 'settings', label: 'Settings', glyph: 'settings' },
  { id: 'file', label: 'File', glyph: 'file' },
];

export function mountDreamcast({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = {
    zone: 'menu',
    section: 0,
    game: 0,
    overlay: null,
    live: true,
    destroyed: false,
    launching: false,
  };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;

  root.innerHTML = dreamcastMarkup({ entry, sections: SECTIONS, games, covers });

  const dc = root.querySelector('.dreamcast');
  const el = {
    clock: root.querySelector('.dc-clock'),
    discArt: root.querySelector('.dc-disc-art'),
    discTitle: root.querySelector('.dc-disc-title'),
    infoText: root.querySelector('.dc-info-text'),
    details: root.querySelector('.dc-details'),
    detailsArt: root.querySelector('.dc-details-art'),
    detailsKicker: root.querySelector('.dc-details-kicker'),
    detailsTitle: root.querySelector('.dc-details-title'),
    detailsMeta: root.querySelector('.dc-details-meta'),
    detailsBody: root.querySelector('.dc-details-body'),
    detailsGrid: root.querySelector('.dc-details-grid'),
    launch: root.querySelector('.dc-launch'),
    launchArt: root.querySelector('.dc-launch-art'),
    launchTitle: root.querySelector('.dc-launch-title'),
    toast: root.querySelector('.dc-toast'),
  };

  // -------------------------------------------------------------- selection

  function applySelection() {
    dc.dataset.zone = state.zone;
    dc.querySelectorAll('.dc-section').forEach((button, position) => {
      const on = position === state.section;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    dc.querySelectorAll('.dc-game').forEach((button, position) => {
      const on = position === state.game;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });

    const selectedGame = dc.querySelector('.dc-game.is-selected');
    if (selectedGame) {
      const list = selectedGame.closest('.dc-games');
      if (list) {
        const top = selectedGame.offsetTop;
        const bottom = top + selectedGame.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
      }
    }

    const game = games[state.game];
    if (game) {
      el.discArt.src = covers.get(game.id);
      el.discTitle.textContent = game.title;
      const playerLabel = String(game.players) === '1' ? '1 player' : `${game.players} players`;
      el.infoText.textContent = `${game.genre} \u00b7 ${game.developer} \u00b7 ${game.year} \u00b7 ${playerLabel}`;
    }
  }

  function selectSection(index) {
    const next = Math.max(0, Math.min(SECTIONS.length - 1, index));
    if (next === state.section) return;
    state.section = next;
    applySelection();
  }

  function selectGame(index) {
    const next = Math.max(0, Math.min(games.length - 1, index));
    if (next === state.game) return;
    state.game = next;
    applySelection();
  }

  function enterSection() {
    if (SECTIONS[state.section].id === 'play') {
      state.zone = 'games';
      applySelection();
      return;
    }
    toast(`${SECTIONS[state.section].label} \u2014 Dreamcast shell preview`);
  }

  // ---------------------------------------------------------------- overlays

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function closeOverlay() {
    state.overlay = null;
    delete dc.dataset.overlay;
    el.details.hidden = true;
  }

  function openDetails(game) {
    if (!game) return;
    detailsGame = game;
    paintFavourite(el.details, entry.id, game.id);
    state.overlay = 'details';
    dc.dataset.overlay = 'details';
    el.detailsArt.src = covers.get(game.id);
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
    const game = detailsGame || games[state.game];
    if (!game || playDisabledFor(game)) return;
    launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    dc.dataset.overlay = 'launch';
    el.details.hidden = true;
    el.launchArt.src = covers.get(game.id);
    el.launchTitle.textContent = game.title;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1400);
  }

  function finishLaunch() {
    if (!state.launching || !launchGame) return;
    clearTimeout(launchTimer);
    onLaunch(entry, launchGame);
  }

  // ------------------------------------------------------------------ input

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
      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault();
          selectSection(state.section - 1);
          break;
        case 'ArrowDown':
          event.preventDefault();
          selectSection(state.section + 1);
          break;
        case 'ArrowRight':
        case 'Enter':
        case ' ':
          event.preventDefault();
          enterSection();
          break;
        case 'Escape':
        case 'Backspace':
          event.preventDefault();
          onExit();
          break;
        default:
          break;
      }
      return;
    }
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        selectGame(state.game - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        selectGame(state.game + 1);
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
        applySelection();
        break;
      default:
        break;
    }
  }

  dc.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      return;
    }
    const sectionButton = event.target.closest('.dc-section');
    if (sectionButton) {
      const index = SECTIONS.findIndex((section) => section.id === sectionButton.dataset.section);
      if (index < 0) return;
      const wasSelected = index === state.section;
      state.section = index;
      if (index === 0 && wasSelected) state.zone = 'games';
      applySelection();
      if (index !== 0) toast(`${SECTIONS[index].label} \u2014 Dreamcast shell preview`);
      return;
    }
    const gameButton = event.target.closest('.dc-game');
    if (gameButton && !state.overlay) {
      const index = Number(gameButton.dataset.index);
      if (!Number.isFinite(index)) return;
      const wasSelected = state.zone === 'games' && state.section === 0 && state.game === index;
      state.section = 0;
      state.zone = 'games';
      state.game = Math.max(0, Math.min(games.length - 1, index));
      applySelection();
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
      if (name === 'up') selectSection(state.section - 1);
      else if (name === 'down') selectSection(state.section + 1);
      else if (name === 'right' || name === 'a') enterSection();
      else if (name === 'b' || name === 'back') onExit();
      return;
    }
    if (name === 'up') selectGame(state.game - 1);
    else if (name === 'down') selectGame(state.game + 1);
    else if (name === 'a') openDetails(games[state.game]);
    else if (name === 'left' || name === 'b') {
      state.zone = 'menu';
      applySelection();
    }
  });

  // ---------------------------------------------------------------- startup

  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    el.clock.textContent = `${hours}:${minutes}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: dc,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: dc, entry, games, covers });
  const store = createConsoleStore({ host: dc, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  applySelection();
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
      applySelection();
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
