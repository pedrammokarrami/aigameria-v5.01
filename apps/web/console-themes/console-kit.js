// Shared plumbing for the console environments: the details, search,
// launch and toast layers, their key and gamepad handling, and the
// .env-* base classes every home layout borrows. Each console supplies its
// own root element and styles the .ck-* layers through its own CSS
// variables; home layouts live in each console's own module.

import { searchGames } from '../game-library/library.js';
import { createGamepadNav } from './input.js';
import { rememberGame, lastGame } from './memory.js';
import { toggleFavourite, paintFavourite } from '../game-library/favourites.js';
import { createGallery } from './console-gallery.js';
import { createGenreFilter } from './console-genres.js';
import { createStats } from './console-stats.js';
import { createConsoleSystem } from './console-system.js';
import { createConsoleStore } from '../console-store/console-store.js';
import { playEvent as playConsoleSound, loadConsoleSounds, preload as preloadConsoleSound } from '../console-boot/console-audio.js';
import {
  playLabelFor,
  statusTextFor,
  requirementTextFor,
  notesTextFor,
} from '../game-library/play-status.js';

export { playLabelFor, statusTextFor, requirementTextFor, notesTextFor };

// Every console environment plays its own sounds through the one manager:
// console -> its brand -> the common set, never another console's sound.
function soundFor(entry, event) {
  playConsoleSound(entry && entry.id, event);
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

export function createConsoleKit({ host, entry, games, covers, onLaunch }) {
  loadConsoleSounds()
    .then(() => preloadConsoleSound(entry && entry.id))
    .catch(() => { /* the console works silently without them */ });
  const state = {
    overlay: null,
    launching: false,
    detailsGame: null,
    launchGame: null,
    results: [],
    resultIndex: 0,
    destroyed: false,
  };
  let launchTimer = 0;
  let toastTimer = 0;

  const wrap = document.createElement('div');
  wrap.className = 'ck';
  wrap.innerHTML = `
    <section class="ck-details" hidden aria-label="Game details">
      <div class="ck-card">
        <div class="ck-art"><img class="ck-art-img" alt="" draggable="false"></div>
        <div class="ck-text">
          <p class="ck-kicker"></p>
          <h2 class="ck-title"></h2>
          <p class="ck-meta"></p>
          <p class="ck-body"></p>
          <dl class="ck-grid"></dl>
          <div class="ck-actions">
            <button type="button" class="ck-btn ck-btn--go" data-ck="play">Play</button>
            <button type="button" class="ck-btn ck-btn--gallery" data-ck="gallery">Gallery</button>
            <button type="button" class="ck-btn ck-btn--stats" data-ck="stats">Stats</button>
            <button type="button" class="ck-btn ck-btn--system" data-ck="system">System</button>
            <button type="button" class="ck-btn ck-btn--fav" data-ck="fav" aria-pressed="false">Favourite</button>
            <button type="button" class="ck-btn" data-ck="back">Back</button>
          </div>
        </div>
      </div>
    </section>
    <div class="ck-search" hidden role="dialog" aria-modal="true" aria-label="Search games">
      <div class="ck-search-box">
        <input class="ck-search-input" type="search" placeholder="Search games" autocomplete="off" spellcheck="false" aria-label="Search games">
        <button class="ck-btn" type="button" data-ck="back">Back</button>
      </div>
      <div class="ck-genres" role="group" aria-label="Filter by genre"></div>
      <ul class="ck-results" role="listbox"></ul>
      <p class="ck-empty" hidden>No games match that search.</p>
    </div>
    <div class="ck-launch" hidden aria-live="polite">
      <div class="ck-launch-card">
        <img class="ck-launch-art" alt="" draggable="false">
        <p class="ck-launch-title"></p>
        <div class="ck-launch-bar"><span></span></div>
      </div>
    </div>
    <div class="ck-toast" hidden role="status"></div>`;
  host.appendChild(wrap);

  const el = {
    details: wrap.querySelector('.ck-details'),
    go: wrap.querySelector('[data-ck="play"]'),
    art: wrap.querySelector('.ck-art-img'),
    kicker: wrap.querySelector('.ck-kicker'),
    title: wrap.querySelector('.ck-title'),
    meta: wrap.querySelector('.ck-meta'),
    body: wrap.querySelector('.ck-body'),
    grid: wrap.querySelector('.ck-grid'),
    search: wrap.querySelector('.ck-search'),
    input: wrap.querySelector('.ck-search-input'),
    genres: wrap.querySelector('.ck-genres'),
    results: wrap.querySelector('.ck-results'),
    empty: wrap.querySelector('.ck-empty'),
    launch: wrap.querySelector('.ck-launch'),
    launchArt: wrap.querySelector('.ck-launch-art'),
    launchTitle: wrap.querySelector('.ck-launch-title'),
    toast: wrap.querySelector('.ck-toast'),
  };

  const gallery = createGallery({
    host,
    entry,
    games,
    covers,
    getIndex: () => {
      const id = state.detailsGame ? state.detailsGame.id : lastGame(entry.id);
      const found = games.findIndex((game) => game.id === id);
      return found >= 0 ? found : 0;
    },
    onOpen: () => {
      if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
      el.details.hidden = true;
      el.search.hidden = true;
      state.overlay = 'gallery';
      soundFor(entry, 'menu_open');
    },
    onDetails: (game) => openDetails(game),
    onClose: () => {
      if (state.overlay === 'gallery') {
        state.overlay = null;
        soundFor(entry, 'menu_close');
      }
    },
    openOnPad: false,
  });

  const genres = createGenreFilter({ games, row: el.genres, onChange: () => renderResults(el.input.value) });
  const stats = createStats({
    host, entry, games, covers, canOpen: () => !state.overlay, openOnPad: false,
    onOpen: () => {
      if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
      el.details.hidden = true;
      el.search.hidden = true;
      state.overlay = 'stats';
      soundFor(entry, 'menu_open');
    },
    onClose: () => {
      if (state.overlay === 'stats') {
        state.overlay = null;
        soundFor(entry, 'menu_close');
      }
    },
  });
  const system = createConsoleSystem({
    host, entry, games, covers, canOpen: () => !state.overlay, openOnPad: false,
    onOpen: () => {
      if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
      el.details.hidden = true;
      el.search.hidden = true;
      state.overlay = 'system';
      soundFor(entry, 'menu_open');
    },
    onClose: () => {
      if (state.overlay === 'system') {
        state.overlay = null;
        soundFor(entry, 'menu_close');
      }
    },
  });
  const store = createConsoleStore({
    host, entry, games, covers,
    onOpen: () => {
      if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
      if (state.overlay === 'gallery') gallery.close({ notify: false });
      if (state.overlay === 'stats') stats.close({ notify: false });
      el.details.hidden = true;
      el.search.hidden = true;
      state.overlay = 'store';
      soundFor(entry, 'menu_open');
    },
    onClose: () => {
      if (state.overlay === 'store') {
        state.overlay = null;
        soundFor(entry, 'menu_close');
      }
    },
    onDetails: (game) => openDetails(game),
    onPlay: (game) => {
      state.overlay = null;
      state.detailsGame = game;
      startLaunch();
    },
  });

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function closeOverlay() {
    gallery.close({ notify: false });
    stats.close({ notify: false });
    system.close({ notify: false });
    store.close(false);
    if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
    state.overlay = null;
    el.details.hidden = true;
    el.search.hidden = true;
  }

  function openDetails(game) {
    if (!game || state.destroyed) return;
    closeOverlay();
    soundFor(entry, 'select');
    rememberGame(entry.id, game.id);
    state.detailsGame = game;
    state.overlay = 'details';
    el.art.src = covers.get(game.id);
    el.kicker.textContent = game.genre;
    el.title.textContent = game.title;
    el.meta.textContent = `${game.developer} \u00b7 ${game.year}`;
    el.body.textContent = game.description;
    const rows = [
      ['Status', statusTextFor(game)],
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
      ['Platform', entry.name],
      ['Needs', requirementTextFor(game)],
      ['Notes', notesTextFor(game)],
    ].filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '');
    el.grid.innerHTML = rows
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    if (el.go) el.go.textContent = playLabelFor(game);
    el.details.hidden = false;
    paintFavourite(el.details, entry.id, game.id);
  }

  function openSearch() {
    if (state.destroyed || state.launching) return;
    closeOverlay();
    state.overlay = 'search';
    soundFor(entry, 'menu_open');
    el.search.hidden = false;
    el.input.value = '';
    genres.reset();
    renderResults('');
    window.setTimeout(() => el.input.focus(), 40);
  }

  function renderResults(query) {
    state.results = searchGames(games, query).filter((game) => genres.matches(game));
    state.resultIndex = 0;
    el.empty.textContent = genres.isAll()
      ? 'No games match that search.'
      : `No ${genres.active} games match that search.`;
    el.empty.hidden = state.results.length > 0;
    el.results.innerHTML = state.results
      .map(
        (game, position) =>
          `<li><button class="ck-result${position === 0 ? ' is-active' : ''}" type="button" role="option" data-game="${esc(game.id)}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
          </button></li>`
      )
      .join('');
  }

  function highlightResult(next) {
    if (!state.results.length) return;
    state.resultIndex = (next + state.results.length) % state.results.length;
    el.results.querySelectorAll('.ck-result').forEach((button, position) => {
      button.classList.toggle('is-active', position === state.resultIndex);
    });
    const active = el.results.children[state.resultIndex];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function chooseResult(game) {
    if (!game) return;
    closeOverlay();
    openDetails(game);
  }

  function startLaunch() {
    if (state.launching) return;
    const game = state.detailsGame || games[0];
    if (!game) return;
    soundFor(entry, 'confirm');
    state.launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    el.details.hidden = true;
    el.search.hidden = true;
    el.launchArt.src = covers.get(game.id);
    el.launchTitle.textContent = game.title;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1300);
  }

  function finishLaunch() {
    if (!state.launching || !state.launchGame) return;
    clearTimeout(launchTimer);
    onLaunch(entry, state.launchGame);
  }

  function handleKey(event) {
    if (!state.overlay) return false;
    if (state.overlay === 'system') return true;
    if (state.overlay === 'search') {
      if (event.key === 'Escape') {
        event.preventDefault();
        soundFor(entry, 'back');
        closeOverlay();
      }
      return true;
    }
    if (state.overlay === 'details') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        soundFor(entry, 'back');
        closeOverlay();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        startLaunch();
      }
      return true;
    }
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
      event.preventDefault();
      finishLaunch();
    }
    return true;
  }

  function openGallery() {
    if (state.destroyed || state.launching || !games.length) return;
    closeOverlay();
    gallery.open();
  }

  function openStats() {
    if (state.destroyed || state.launching || !games.length) return;
    closeOverlay();
    stats.open();
  }

  function openSystem() {
    if (state.destroyed || state.launching || !games.length) return;
    closeOverlay();
    system.open();
  }

  function handlePad(name) {
    if (state.overlay === 'store') { store.handlePad(name); return true; }
    if (!state.overlay && !state.launching && store.handlePad(name)) return true;
    if (state.overlay === 'stats') { stats.handlePad(name); return true; }
    if (state.overlay === 'system') { system.handlePad(name); return true; }
    if (state.overlay === 'gallery') { gallery.handlePad(name); return true; }
    if (!state.overlay) {
      if (name === 'y' && games.length && !state.launching) { openGallery(); return true; }
      if (name === 'lb' && games.length && !state.launching) { openStats(); return true; }
      if (name === 'rb' && games.length && !state.launching) { openSystem(); return true; }
      return false;
    }
    if (state.overlay === 'search') {
      if (name === 'down') { soundFor(entry, 'navigation'); highlightResult(state.resultIndex + 1); }
      else if (name === 'up') { soundFor(entry, 'navigation'); highlightResult(state.resultIndex - 1); }
      else if (name === 'lb' || name === 'rb') { soundFor(entry, 'navigation'); genres.step(name === 'lb' ? -1 : 1); }
      else if (name === 'a' && state.results[state.resultIndex]) {
        soundFor(entry, 'select');
        chooseResult(state.results[state.resultIndex]);
      }
      else if (name === 'b') { soundFor(entry, 'back'); closeOverlay(); }
      return true;
    }
    if (state.overlay === 'details') {
      if (name === 'a' || name === 'start') startLaunch();
      else if (name === 'b') { soundFor(entry, 'back'); closeOverlay(); }
      return true;
    }
    if (name === 'a' || name === 'b') finishLaunch();
    return true;
  }

  function onHostClick(event) {
    if (!event.target || !event.target.closest) return;
    if (event.target.closest('[data-kit="search"]')) openSearch();
  }

  function onWrapClick(event) {
    const action = event.target.closest('[data-ck]');
    if (action) {
      if (action.dataset.ck === 'play') startLaunch();
      else if (action.dataset.ck === 'back') { soundFor(entry, 'back'); closeOverlay(); }
      else if (action.dataset.ck === 'gallery') openGallery();
      else if (action.dataset.ck === 'stats') openStats();
      else if (action.dataset.ck === 'system') openSystem();
      else if (action.dataset.ck === 'fav' && state.detailsGame) {
        soundFor(entry, 'select');
        toggleFavourite(entry.id, state.detailsGame.id);
        paintFavourite(el.details, entry.id, state.detailsGame.id);
      }
      return;
    }
    const result = event.target.closest('.ck-result');
    if (result) chooseResult(games.find((game) => game.id === result.dataset.game));
  }

  el.input.addEventListener('input', () => renderResults(el.input.value));
  el.input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      soundFor(entry, 'navigation');
      highlightResult(state.resultIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      soundFor(entry, 'navigation');
      highlightResult(state.resultIndex - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      soundFor(entry, 'select');
      chooseResult(state.results[state.resultIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      soundFor(entry, 'back');
      closeOverlay();
    }
  });
  wrap.addEventListener('click', onWrapClick);
  host.addEventListener('click', onHostClick);

  return {
    consoleId: entry && entry.id ? entry.id : null,
    openDetails,
    openSearch,
    openSystem,
    toast,
    handleKey,
    handlePad,
    get overlay() {
      return state.overlay;
    },
    closeAll() {
      state.launching = false;
      state.launchGame = null;
      state.detailsGame = null;
      closeOverlay();
      el.launch.hidden = true;
    },
    destroy() {
      state.destroyed = true;
      clearTimeout(launchTimer);
      clearTimeout(toastTimer);
      gallery.destroy();
      stats.destroy();
      system.destroy();
      store.destroy();
      host.removeEventListener('click', onHostClick);
      wrap.remove();
    },
  };
}

// Drives a home layout: the repeated key and gamepad routing, the clock and
// the nav lifecycle. Each home passes its own move() and confirm().
export function attachConsole({ host, kit, onExit, clockEl, move, confirm }) {
  loadConsoleSounds()
    .then(() => preloadConsoleSound(kit.consoleId))
    .catch(() => { /* the console works silently without them */ });
  let live = true;
  let destroyed = false;
  let clockTimer = 0;

  const onKeyDown = (event) => {
    if (!live || destroyed || kit.handleKey(event)) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'navigation');
      move('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'navigation');
      move('right');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'navigation');
      move('up');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'navigation');
      move('down');
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'confirm');
      confirm();
    } else if (event.key === '/' || event.key === 's') {
      event.preventDefault();
      kit.openSearch();
    } else if (event.key === 'F4') {
      event.preventDefault();
      kit.openSystem();
    } else if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      playConsoleSound(kit.consoleId, 'back');
      onExit();
    }
  };

  const nav = createGamepadNav((event) => {
    if (!live || destroyed || event.type !== 'press' || kit.handlePad(event.name)) return;
    const name = event.name;
    if (name === 'left' || name === 'right' || name === 'up' || name === 'down') {
      playConsoleSound(kit.consoleId, 'navigation');
      move(name);
    } else if (name === 'a') {
      playConsoleSound(kit.consoleId, 'confirm');
      confirm();
    } else if (name === 'x') kit.openSearch();
    else if (name === 'b' || name === 'back') {
      playConsoleSound(kit.consoleId, 'back');
      onExit();
    }
  });

  function tick() {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  tick();
  clockTimer = window.setInterval(tick, 20000);
  window.addEventListener('keydown', onKeyDown);
  nav.start();

  return {
    setActive(active) {
      live = active;
      if (active) nav.start();
      else nav.stop();
    },
    resume() {
      live = true;
      nav.start();
    },
    destroy() {
      destroyed = true;
      nav.stop();
      clearInterval(clockTimer);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}
