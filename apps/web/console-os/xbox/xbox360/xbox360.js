// Xbox 360 environment: one boot and three dashboards — Blades, NXE and
// Metro — switchable from the top bar (Tab, or the Y button). Each
// dashboard draws and navigates itself; the switcher, details, search and
// launch live here.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { searchGames } from '../../../game-library/library.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor, statusTextFor, requirementTextFor, notesTextFor } from '../../../game-library/play-status.js';
import { reducedMotion } from '../../../console-themes/settings.js';
import { esc, xboxMarkup } from './xbox360-markup.js';
import { createBlades } from './xbox360-blades.js';
import { createNxe } from './xbox360-nxe.js';
import { createMetro } from './xbox360-metro.js';

const INTERFACES = [
  { id: 'blades', label: 'Blades', create: createBlades },
  { id: 'nxe', label: 'NXE', create: createNxe },
  { id: 'metro', label: 'Metro', create: createMetro },
];

export function mountXbox360({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const state = {
    interfaceIndex: 0,
    overlay: null,
    live: true,
    destroyed: false,
    launching: false,
    reduced: reducedMotion(),
  };
  let dashboard = null;
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;
  let results = [];
  let resultIndex = 0;

  root.innerHTML = xboxMarkup({ entry, interfaces: INTERFACES });

  const xb = root.querySelector('.xbox360');
  const el = {
    clock: root.querySelector('.x360-clock'),
    stage: root.querySelector('.x360-stage'),
    switchButtons: Array.from(root.querySelectorAll('.x360-switch-btn')),
    details: root.querySelector('.x360-details'),
    detailsArt: root.querySelector('.x360-details-art img'),
    detailsKicker: root.querySelector('.x360-details-kicker'),
    detailsTitle: root.querySelector('.x360-details-title'),
    detailsMeta: root.querySelector('.x360-details-meta'),
    detailsBody: root.querySelector('.x360-details-body'),
    detailsGrid: root.querySelector('.x360-details-grid'),
    search: root.querySelector('.x360-search'),
    searchInput: root.querySelector('.x360-search-input'),
    results: root.querySelector('.x360-search-results'),
    searchEmpty: root.querySelector('.x360-search-empty'),
    launch: root.querySelector('.x360-launch'),
    launchArt: root.querySelector('.x360-launch-art'),
    launchTitle: root.querySelector('.x360-launch-title'),
    toast: root.querySelector('.x360-toast'),
  };

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  const actions = { openDetails, toast };

  // ------------------------------------------------------------ dashboards

  function setInterface(index) {
    const next = ((index % INTERFACES.length) + INTERFACES.length) % INTERFACES.length;
    if (dashboard) {
      dashboard.destroy();
      dashboard = null;
    }
    state.interfaceIndex = next;
    el.stage.innerHTML = '';
    el.switchButtons.forEach((button, position) => {
      const on = position === next;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    xb.dataset.interface = INTERFACES[next].id;
    dashboard = INTERFACES[next].create({ host: el.stage, games, covers, actions });
  }

  // -------------------------------------------------------------- overlays

  function closeOverlay() {
    if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
    state.overlay = null;
    delete xb.dataset.overlay;
    el.details.hidden = true;
    el.search.hidden = true;
  }

  function openDetails(game) {
    if (!game) return;
    closeOverlay();
    detailsGame = game;
    paintFavourite(el.details, entry.id, game.id);
    state.overlay = 'details';
    xb.dataset.overlay = 'details';
    el.detailsArt.src = covers.get(game.id);
    el.detailsKicker.textContent = game.genre;
    el.detailsTitle.textContent = game.title;
    el.detailsMeta.textContent = `${game.developer} \u00b7 ${game.year}`;
    el.detailsBody.textContent = game.description;
    el.detailsGrid.innerHTML = [
      ['Status', statusTextFor(game)],
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
      ['Platform', entry.name],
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

  function openSearch() {
    closeOverlay();
    state.overlay = 'search';
    xb.dataset.overlay = 'search';
    el.search.hidden = false;
    el.searchInput.value = '';
    renderResults('');
    window.setTimeout(() => el.searchInput.focus(), 40);
  }

  function renderResults(query) {
    results = searchGames(games, query);
    resultIndex = 0;
    el.searchEmpty.hidden = results.length > 0;
    el.results.innerHTML = results
      .map(
        (game, position) =>
          `<li><button class="x360-result${position === 0 ? ' is-active' : ''}" type="button" role="option" data-game="${esc(game.id)}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
          </button></li>`
      )
      .join('');
  }

  function highlightResult(next) {
    if (!results.length) return;
    resultIndex = (next + results.length) % results.length;
    el.results.querySelectorAll('.x360-result').forEach((button, position) => {
      button.classList.toggle('is-active', position === resultIndex);
    });
    const active = el.results.children[resultIndex];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function chooseResult(game) {
    if (!game) return;
    closeOverlay();
    openDetails(game);
  }

  function startLaunch() {
    if (state.launching) return;
    const game = detailsGame || games[0];
    if (!game || playDisabledFor(game)) return;
    launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    xb.dataset.overlay = 'launch';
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

  // ----------------------------------------------------------------- input

  function onKeyDown(event) {
    if (!state.live || state.destroyed) return;
    if (state.overlay === 'search') {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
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
    if (event.key === 'Tab') {
      event.preventDefault();
      setInterface(state.interfaceIndex + (event.shiftKey ? -1 : 1));
      return;
    }
    if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      if (dashboard && dashboard.back && dashboard.back()) return;
      onExit();
      return;
    }
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        if (dashboard) dashboard.move('left');
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (dashboard) dashboard.move('right');
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (dashboard) dashboard.move('up');
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (dashboard) dashboard.move('down');
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (dashboard) dashboard.confirm();
        break;
      case '/':
      case 's':
        event.preventDefault();
        openSearch();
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
      chooseResult(results[resultIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeOverlay();
    }
  });

  xb.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      const act = action.dataset.act;
      if (act === 'play') startLaunch();
      else if (act === 'back') closeOverlay();
      else if (act === 'search') openSearch();
      else if (act === 'power') onExit();
      return;
    }
    const switchButton = event.target.closest('.x360-switch-btn');
    if (switchButton) {
      setInterface(Number(switchButton.dataset.index));
      return;
    }
    const result = event.target.closest('.x360-result');
    if (result) chooseResult(games.find((game) => game.id === result.dataset.game));
  });

  const nav = createGamepadNav((event) => {
    if (!state.live || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (store.handlePad(name)) return;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.overlay === 'search') {
      if (name === 'down') highlightResult(resultIndex + 1);
      else if (name === 'up') highlightResult(resultIndex - 1);
      else if (name === 'a' && results[resultIndex]) chooseResult(results[resultIndex]);
      else if (name === 'b') closeOverlay();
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
    if (name === 'y') {
      setInterface(state.interfaceIndex + 1);
      return;
    }
    if (name === 'x') {
      openSearch();
      return;
    }
    if (name === 'a') {
      if (dashboard) dashboard.confirm();
      return;
    }
    if (name === 'b' || name === 'back') {
      if (dashboard && dashboard.back && dashboard.back()) return;
      onExit();
      return;
    }
    if (dashboard) {
      if (name === 'left') dashboard.move('left');
      else if (name === 'right') dashboard.move('right');
      else if (name === 'up') dashboard.move('up');
      else if (name === 'down') dashboard.move('down');
    }
  });

  // --------------------------------------------------------------- startup

  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    el.clock.textContent = `${hours}:${minutes}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: xb,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
    openOnPad: false,
  });

  const stats = createStats({ host: xb, entry, games, covers });
  const store = createConsoleStore({ host: xb, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  setInterface(0);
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
    },
    destroy() {
      state.destroyed = true;
      nav.stop();
      clearInterval(clockTimer);
      clearTimeout(launchTimer);
      clearTimeout(toastTimer);
      window.removeEventListener('keydown', onKeyDown);
      if (dashboard) {
        dashboard.destroy();
        dashboard = null;
      }
      root.innerHTML = '';
    },
  };
}
