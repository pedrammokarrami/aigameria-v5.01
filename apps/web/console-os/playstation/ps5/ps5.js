// PlayStation 5 environment: a cinematic horizontal home. The selected
// game's cover becomes the room's light, one rail of tiles runs across the
// middle, and the information strip, details panel, search and launch
// splash all belong to this console alone.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { searchGames, recentGames } from '../../../game-library/library.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { reducedMotion } from '../../../console-themes/settings.js';
import { esc, tileMarkup, ps5Markup } from './ps5-markup.js';

function clockText() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function playersLabel(value) {
  return String(value) === '1' ? '1 player' : `${value} players`;
}

export function mountPs5({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = {
    index: 0,
    overlay: null,
    active: true,
    destroyed: false,
    launching: false,
    reduced: reducedMotion(),
  };
  let ignoreScrollUntil = 0;
  let scrollTimer = 0;
  let launchTimer = 0;
  let clockTimer = 0;
  let resultIndex = 0;
  let results = [];

  root.innerHTML = ps5Markup(entry);

  const el = {
    root: root.querySelector('.ps5'),
    ambientArt: root.querySelector('.ps5-ambient-art'),
    clock: root.querySelector('.ps5-clock'),
    recent: root.querySelector('.ps5-recent'),
    recentRow: root.querySelector('.ps5-recent-row'),
    rail: root.querySelector('.ps5-rail'),
    tiles: root.querySelector('.ps5-tiles'),
    kicker: root.querySelector('.ps5-kicker'),
    title: root.querySelector('.ps5-title'),
    meta: root.querySelector('.ps5-meta'),
    details: root.querySelector('.ps5-details'),
    detailsArt: root.querySelector('.ps5-details-art'),
    detailsTitle: root.querySelector('.ps5-details-title'),
    detailsMeta: root.querySelector('.ps5-details-meta'),
    detailsBody: root.querySelector('.ps5-details-body'),
    detailsGrid: root.querySelector('.ps5-details-grid'),
    search: root.querySelector('.ps5-search'),
    searchInput: root.querySelector('.ps5-search-input'),
    results: root.querySelector('.ps5-search-results'),
    empty: root.querySelector('.ps5-search-empty'),
    launch: root.querySelector('.ps5-launch'),
    launchArt: root.querySelector('.ps5-launch-art'),
    launchKicker: root.querySelector('.ps5-launch-kicker'),
    launchTitle: root.querySelector('.ps5-launch-title'),
    launchMeta: root.querySelector('.ps5-launch-meta'),
  };

  // ------------------------------------------------------------------ home

  function updateClock() {
    el.clock.textContent = clockText();
  }

  function select(index, { scroll = true } = {}) {
    if (!games.length) return;
    const next = Math.max(0, Math.min(games.length - 1, index));
    state.index = next;
    const game = games[next];
    const cover = covers.get(game.id);

    el.tiles.querySelectorAll('.ps5-tile').forEach((tile, position) => {
      const on = position === next;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });

    el.root.style.setProperty('--ps5-a', game.palette[0]);
    el.root.style.setProperty('--ps5-b', game.palette[1]);
    el.root.style.setProperty('--ps5-c', game.palette[2]);
    el.ambientArt.style.backgroundImage = `url("${cover}")`;

    el.kicker.textContent = game.genre;
    el.title.textContent = game.title;
    el.meta.textContent = `${game.developer} \u00b7 ${game.year} \u00b7 ${playersLabel(game.players)}`;

    el.detailsArt.style.backgroundImage = `url("${cover}")`;
    el.detailsTitle.textContent = game.title;
    paintFavourite(el.details, entry.id, game.id);
    el.detailsMeta.textContent = `${game.genre} \u00b7 ${game.year}`;
    el.detailsBody.textContent = game.description;
    el.detailsGrid.innerHTML = [
      ['Developer', game.developer],
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
    ]
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');

    if (scroll) {
      const tile = el.tiles.querySelectorAll('.ps5-tile')[next];
      if (tile) {
        ignoreScrollUntil = performance.now() + 700;
        tile.scrollIntoView({ behavior: state.reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }

  function refreshRecent() {
    const recent = recentGames(entry.id, games);
    el.recent.hidden = recent.length === 0;
    el.recentRow.innerHTML = recent
      .map(
        (game) =>
          `<button class="ps5-recent-item" type="button" data-game="${esc(game.id)}" title="${esc(game.title)}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span>${esc(game.title)}</span>
          </button>`
      )
      .join('');
  }

  function onRailScroll() {
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      if (!state.active || state.overlay) return;
      if (performance.now() < ignoreScrollUntil) return;
      const railRect = el.rail.getBoundingClientRect();
      const center = railRect.left + railRect.width / 2;
      let best = state.index;
      let bestDistance = Infinity;
      el.tiles.querySelectorAll('.ps5-tile').forEach((tile, position) => {
        const rect = tile.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = position;
        }
      });
      if (best !== state.index) select(best, { scroll: false });
    }, 150);
  }

  // -------------------------------------------------------------- overlays

  function closeOverlay() {
    if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
    state.overlay = null;
    el.search.hidden = true;
    el.details.hidden = true;
    delete el.root.dataset.overlay;
  }

  function openSearch() {
    closeOverlay();
    state.overlay = 'search';
    el.root.dataset.overlay = 'search';
    el.search.hidden = false;
    el.searchInput.value = '';
    renderResults('');
    window.setTimeout(() => el.searchInput.focus(), 40);
  }

  function openDetails() {
    closeOverlay();
    state.overlay = 'details';
    el.root.dataset.overlay = 'details';
    el.details.hidden = false;
  }

  function renderResults(query) {
    results = searchGames(games, query);
    resultIndex = 0;
    el.empty.hidden = results.length > 0;
    el.results.innerHTML = results
      .map(
        (game, position) =>
          `<button class="ps5-result${position === 0 ? ' is-active' : ''}" type="button" role="option" data-game="${esc(game.id)}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
          </button>`
      )
      .join('');
  }

  function highlightResult(next) {
    if (!results.length) return;
    resultIndex = (next + results.length) % results.length;
    el.results.querySelectorAll('.ps5-result').forEach((button, position) => {
      button.classList.toggle('is-active', position === resultIndex);
    });
    const active = el.results.children[resultIndex];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function chooseResult(id) {
    const position = games.findIndex((game) => game.id === id);
    closeOverlay();
    if (position >= 0) select(position);
  }

  function startLaunch() {
    if (state.launching || !games.length) return;
    const game = games[state.index];
    state.overlay = 'launch';
    state.launching = true;
    el.root.dataset.overlay = 'launch';
    el.launch.style.setProperty('--ps5-b', game.palette[1]);
    el.launchArt.style.backgroundImage = `url("${covers.get(game.id)}")`;
    el.launchKicker.textContent = entry.name;
    el.launchTitle.textContent = game.title;
    el.launchMeta.textContent = `${game.genre} \u00b7 ${game.developer} \u00b7 ${game.year}`;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1700);
  }

  function finishLaunch() {
    if (!state.launching) return;
    clearTimeout(launchTimer);
    onLaunch(entry, games[state.index]);
  }

  // ---------------------------------------------------------------- input

  function onKeyDown(event) {
    if (!state.active || state.destroyed) return;
    if (state.overlay === 'search') {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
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
    if (state.overlay === 'details') {
      if (event.key === 'Escape' || event.key === 'Backspace') closeOverlay();
      else if (event.key === 'Enter') {
        event.preventDefault();
        closeOverlay();
        startLaunch();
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
      case 'i':
        event.preventDefault();
        openDetails();
        break;
      case 'Enter':
        event.preventDefault();
        startLaunch();
        break;
      case '/':
      case 's':
        event.preventDefault();
        openSearch();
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

  el.searchInput.addEventListener('input', () => renderResults(el.searchInput.value));
  el.searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlightResult(resultIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlightResult(resultIndex - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const pick = results[resultIndex];
      if (pick) chooseResult(pick.id);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeOverlay();
    }
  });

  el.tiles.addEventListener('click', (event) => {
    const tile = event.target.closest('.ps5-tile');
    if (!tile) return;
    const position = games.findIndex((game) => game.id === tile.dataset.game);
    if (position < 0) return;
    if (position === state.index) openDetails();
    else select(position);
  });

  el.results.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-result');
    if (button) chooseResult(button.dataset.game);
  });

  el.recentRow.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-recent-item');
    if (!button) return;
    const position = games.findIndex((game) => game.id === button.dataset.game);
    if (position >= 0) select(position);
  });

  el.root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-act]');
    if (!target) return;
    const act = target.dataset.act;
    if (act === 'search') openSearch();
    else if (act === 'power') onExit();
    else if (act === 'close') closeOverlay();
    else if (act === 'play') {
      closeOverlay();
      startLaunch();
    } else if (act === 'details') openDetails();
  });

  el.rail.addEventListener('scroll', onRailScroll, { passive: true });

  const nav = createGamepadNav((event) => {
    if (!state.active || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (store.handlePad(name)) return;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.overlay === 'search') {
      if (name === 'down' || name === 'right') highlightResult(resultIndex + 1);
      else if (name === 'up' || name === 'left') highlightResult(resultIndex - 1);
      else if (name === 'a' && results[resultIndex]) chooseResult(results[resultIndex].id);
      else if (name === 'b') closeOverlay();
      return;
    }
    if (state.overlay === 'launch') {
      if (name === 'a' || name === 'b') finishLaunch();
      return;
    }
    if (state.overlay === 'details') {
      if (name === 'b') closeOverlay();
      else if (name === 'a') {
        closeOverlay();
        startLaunch();
      }
      return;
    }
    if (name === 'left') select(state.index - 1);
    else if (name === 'right') select(state.index + 1);
    else if (name === 'a') startLaunch();
    else if (name === 'x' || name === 'down') openDetails();
    else if (name === 'y') openSearch();
    else if (name === 'b' || name === 'back') onExit();
  });

  const gallery = createGallery({
    host: root.querySelector('.ps5'),
    entry,
    games,
    covers,
    getIndex: () => state.index,
    onDetails: (game) => {
      const position = games.indexOf(game);
      if (position >= 0) select(position);
      openDetails();
    },
    topGap: true,
    openOnPad: false,
  });

  const stats = createStats({ host: root.querySelector('.ps5'), entry, games, covers });
  const store = createConsoleStore({
    host: root.querySelector('.ps5'), entry, games, covers,
    onDetails: (game) => { const at = games.findIndex((item) => item.id === (game && game.id)); if (at >= 0) select(at, { scroll: false }); openDetails(); },
    onPlay: (game) => { const at = games.findIndex((item) => item.id === (game && game.id)); if (at >= 0) select(at, { scroll: false }); startLaunch(); },
  });
  window.addEventListener('keydown', onKeyDown);

  // --------------------------------------------------------------- startup

  el.tiles.innerHTML = games.map((game) => tileMarkup(game, covers.get(game.id))).join('');
  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  refreshRecent();
  const firstRecent = recentGames(entry.id, games)[0];
  const startIndex = firstRecent ? Math.max(0, games.findIndex((game) => game.id === firstRecent.id)) : 0;
  select(startIndex, { scroll: false });
  if (startIndex > 0) {
    const startTile = el.tiles.children[startIndex];
    if (startTile) {
      ignoreScrollUntil = performance.now() + 700;
      startTile.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
  }
  nav.start();

  return {
    setActive(active) {
      state.active = active;
      if (active) nav.start();
      else nav.stop();
    },
    // Called when the player exits back to this home screen.
    refocus() {
      state.launching = false;
      closeOverlay();
      el.launch.hidden = true;
      refreshRecent();
      select(state.index, { scroll: false });
      state.active = true;
      nav.start();
    },
    destroy() {
      state.destroyed = true;
      nav.stop();
      clearTimeout(scrollTimer);
      clearTimeout(launchTimer);
      clearInterval(clockTimer);
      window.removeEventListener('keydown', onKeyDown);
      root.innerHTML = '';
    },
  };
}
