// Shared plumbing for the console environments: the details, search,
// launch and toast layers, their key and gamepad handling, and the
// .env-* base classes every home layout borrows. Each console supplies its
// own root element and styles the .ck-* layers through its own CSS
// variables; home layouts live in each console's own module.

import { searchGames } from '../game-library/library.js';
import { createGamepadNav } from './input.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

export function createConsoleKit({ host, entry, games, covers, onLaunch }) {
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
    art: wrap.querySelector('.ck-art-img'),
    kicker: wrap.querySelector('.ck-kicker'),
    title: wrap.querySelector('.ck-title'),
    meta: wrap.querySelector('.ck-meta'),
    body: wrap.querySelector('.ck-body'),
    grid: wrap.querySelector('.ck-grid'),
    search: wrap.querySelector('.ck-search'),
    input: wrap.querySelector('.ck-search-input'),
    results: wrap.querySelector('.ck-results'),
    empty: wrap.querySelector('.ck-empty'),
    launch: wrap.querySelector('.ck-launch'),
    launchArt: wrap.querySelector('.ck-launch-art'),
    launchTitle: wrap.querySelector('.ck-launch-title'),
    toast: wrap.querySelector('.ck-toast'),
  };

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function closeOverlay() {
    if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
    state.overlay = null;
    el.details.hidden = true;
    el.search.hidden = true;
  }

  function openDetails(game) {
    if (!game || state.destroyed) return;
    closeOverlay();
    state.detailsGame = game;
    state.overlay = 'details';
    el.art.src = covers.get(game.id);
    el.kicker.textContent = game.genre;
    el.title.textContent = game.title;
    el.meta.textContent = `${game.developer} \u00b7 ${game.year}`;
    el.body.textContent = game.description;
    el.grid.innerHTML = [
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
      ['Platform', entry.name],
    ]
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    el.details.hidden = false;
  }

  function openSearch() {
    if (state.destroyed || state.launching) return;
    closeOverlay();
    state.overlay = 'search';
    el.search.hidden = false;
    el.input.value = '';
    renderResults('');
    window.setTimeout(() => el.input.focus(), 40);
  }

  function renderResults(query) {
    state.results = searchGames(games, query);
    state.resultIndex = 0;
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
    if (state.overlay === 'search') {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
      }
      return true;
    }
    if (state.overlay === 'details') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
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

  function handlePad(name) {
    if (!state.overlay) return false;
    if (state.overlay === 'search') {
      if (name === 'down') highlightResult(state.resultIndex + 1);
      else if (name === 'up') highlightResult(state.resultIndex - 1);
      else if (name === 'a' && state.results[state.resultIndex]) chooseResult(state.results[state.resultIndex]);
      else if (name === 'b') closeOverlay();
      return true;
    }
    if (state.overlay === 'details') {
      if (name === 'a' || name === 'start') startLaunch();
      else if (name === 'b') closeOverlay();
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
      else if (action.dataset.ck === 'back') closeOverlay();
      return;
    }
    const result = event.target.closest('.ck-result');
    if (result) chooseResult(games.find((game) => game.id === result.dataset.game));
  }

  el.input.addEventListener('input', () => renderResults(el.input.value));
  el.input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlightResult(state.resultIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlightResult(state.resultIndex - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      chooseResult(state.results[state.resultIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeOverlay();
    }
  });
  wrap.addEventListener('click', onWrapClick);
  host.addEventListener('click', onHostClick);

  return {
    openDetails,
    openSearch,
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
      host.removeEventListener('click', onHostClick);
      wrap.remove();
    },
  };
}

// Drives a home layout: the repeated key and gamepad routing, the clock and
// the nav lifecycle. Each home passes its own move() and confirm().
export function attachConsole({ host, kit, onExit, clockEl, move, confirm }) {
  let live = true;
  let destroyed = false;
  let clockTimer = 0;

  const onKeyDown = (event) => {
    if (!live || destroyed || kit.handleKey(event)) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move('right');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move('up');
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      move('down');
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      confirm();
    } else if (event.key === '/' || event.key === 's') {
      event.preventDefault();
      kit.openSearch();
    } else if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      onExit();
    }
  };

  const nav = createGamepadNav((event) => {
    if (!live || destroyed || event.type !== 'press' || kit.handlePad(event.name)) return;
    const name = event.name;
    if (name === 'left') move('left');
    else if (name === 'right') move('right');
    else if (name === 'up') move('up');
    else if (name === 'down') move('down');
    else if (name === 'a') confirm();
    else if (name === 'x') kit.openSearch();
    else if (name === 'b' || name === 'back') onExit();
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
