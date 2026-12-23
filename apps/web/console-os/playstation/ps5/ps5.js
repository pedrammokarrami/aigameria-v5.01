// PlayStation 5 environment: the home (cards, selected game, Play and
// Details), the Store/Explore hub (Games, Media and Players) and the Store
// search that reads every downloaded game from the AIGAMERIA server.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { searchGames, recentGames } from '../../../game-library/library.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { reducedMotion } from '../../../console-themes/settings.js';
import { playLabelFor, playDisabledFor } from '../../../game-library/play-status.js';
import { esc, tileMarkup, storeCardMarkup, ps5Markup, PS5_APPS } from './ps5-markup.js';

const INSTALLED_KEY = 'aigameria.ps5.installed';

function clockText(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// Every game the server gave is downloaded here: the set is kept in
// localStorage and any newly read game is added to it.
function readInstalled(games) {
  const ids = new Set();
  if (games.length) {
    try {
      const raw = window.localStorage ? JSON.parse(localStorage.getItem(INSTALLED_KEY) || '[]') : [];
      if (Array.isArray(raw)) raw.forEach((id) => { if (typeof id === 'string') ids.add(id); });
    } catch (error) {
      /* a broken store starts again from this library */
    }
    let changed = false;
    games.forEach((game) => {
      if (game && game.id && !ids.has(game.id)) {
        ids.add(game.id);
        changed = true;
      }
    });
    if (changed) {
      try { localStorage.setItem(INSTALLED_KEY, JSON.stringify([...ids])); } catch (error) { /* private */ }
    }
  }
  return ids;
}

function metaOf(game) {
  return [game.genre || game.category, game.year || game.releaseDate].filter(Boolean).join(' \u00b7 ');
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
    installed: readInstalled(games),
    ambientSide: -1,
    storeTab: 'games',
    query: '',
    results: [],
    resultIndex: 0,
  };
  let ignoreScrollUntil = 0;
  let scrollTimer = 0;
  let launchTimer = 0;
  let clockTimer = 0;
  let noteTimer = 0;
  let speech = null;

  root.innerHTML = ps5Markup(entry);

  const el = {
    root: root.querySelector('.ps5'),
    ambients: [...root.querySelectorAll('.ps5-ambient-art')],
    clock: root.querySelector('.ps5-clock'),
    storeClock: root.querySelector('.ps5-store-clock'),
    recent: root.querySelector('.ps5-recent'),
    recentRow: root.querySelector('.ps5-recent-row'),
    rail: root.querySelector('.ps5-rail'),
    tiles: root.querySelector('.ps5-tiles'),
    infoText: root.querySelector('.ps5-info-text'),
    kicker: root.querySelector('.ps5-kicker'),
    title: root.querySelector('.ps5-title'),
    meta: root.querySelector('.ps5-meta'),
    details: root.querySelector('.ps5-details'),
    detailsArt: root.querySelector('.ps5-details-art'),
    detailsTitle: root.querySelector('.ps5-details-title'),
    detailsMeta: root.querySelector('.ps5-details-meta'),
    detailsBody: root.querySelector('.ps5-details-body'),
    detailsGrid: root.querySelector('.ps5-details-grid'),
    storeView: root.querySelector('.ps5-storeview'),
    storeTabs: [...root.querySelectorAll('[data-storetab]')],
    storePanels: [...root.querySelectorAll('[data-storepanel]')],
    apps: root.querySelector('#ps5Apps'),
    heroLive: root.querySelector('.ps5-hero-live'),
    heroKicker: root.querySelector('.ps5-hero-kicker'),
    heroTitle: root.querySelector('.ps5-hero-title'),
    heroText: root.querySelector('.ps5-hero-text'),
    heroRow: root.querySelector('#ps5HeroRow'),
    storeGrid: root.querySelector('#ps5StoreGrid'),
    search: root.querySelector('.ps5-search'),
    searchInput: root.querySelector('.ps5-search-input'),
    searchResults: root.querySelector('.ps5-search-results'),
    searchEmpty: root.querySelector('.ps5-search-empty'),
    searchNote: root.querySelector('.ps5-search-note'),
    addons: root.querySelector('.ps5-search-addons'),
    launch: root.querySelector('.ps5-launch'),
    launchArt: root.querySelector('.ps5-launch-art'),
    launchKicker: root.querySelector('.ps5-launch-kicker'),
    launchTitle: root.querySelector('.ps5-launch-title'),
    launchMeta: root.querySelector('.ps5-launch-meta'),
    launchBar: root.classList,
  };

  // ------------------------------------------------------------- the home

  function updateClock() {
    const text = clockText();
    el.clock.textContent = text;
    if (el.storeClock) el.storeClock.textContent = text;
  }

  /* The chosen game's own artwork takes the whole world: the small tile leaves
     its frame and becomes the full-bleed canvas, crossfading through two film
     layers so the form changes without a cut. */
  function setAmbient(game) {
    const cover = covers.get(game.id) || coverFor(game, entry);
    const total = el.ambients.length || 1;
    const next = (state.ambientSide + 1) % total;
    state.ambientSide = next;
    el.ambients.forEach((art, side) => {
      if (side === next) art.style.backgroundImage = `url("${cover}")`;
      art.setAttribute('data-on', side === next ? '1' : '0');
    });
  }

  // The title is not swapped in: it rises into its place on the same curve the
  // form changes on, so the eye reads one world turning rather than two pages.
  function enterType() {
    if (state.reduced || !el.infoText || typeof el.infoText.animate !== 'function') return;
    el.infoText.animate(
      [
        { opacity: 0, transform: 'translate3d(0, 18px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      { duration: 780, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }

  function select(index, { scroll = true } = {}) {
    if (!games.length) return;
    const next = Math.max(0, Math.min(games.length - 1, index));
    state.index = next;
    const game = games[next];
    const cover = covers.get(game.id);
    const off = playDisabledFor(game);
    root.querySelectorAll('[data-act="play"]').forEach((button) => {
      button.disabled = off;
      button.setAttribute('aria-disabled', off ? 'true' : 'false');
      const label = button.querySelector('span');
      if (label) label.textContent = playLabelFor(game);
    });

    el.tiles.querySelectorAll('.ps5-tile').forEach((tile, position) => {
      const on = position === next;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });

    const palette = game.palette || ['#071230', '#2f6bff', '#8fe9ff'];
    el.root.style.setProperty('--ps5-a', palette[0]);
    el.root.style.setProperty('--ps5-b', palette[1]);
    el.root.style.setProperty('--ps5-c', palette[2]);
    setAmbient(game);

    el.kicker.textContent = game.genre || game.category || entry.name;
    el.title.textContent = game.title;
    el.meta.textContent = metaOf(game);
    enterType();

    el.detailsArt.style.backgroundImage = `url("${cover}")`;
    el.detailsTitle.textContent = game.title;
    paintFavourite(el.details, entry.id, game.id);
    el.detailsMeta.textContent = [game.genre || game.category, game.year].filter(Boolean).join(' \u00b7 ');
    el.detailsBody.textContent = game.description || '';
    const rows = [
      ['Developer', game.developer],
      ['Publisher', game.publisher],
      ['Release', game.releaseDate || game.year],
      ['Players', game.players],
      ['Rating', game.ratingValue ? [game.ratingLabel, game.ratingValue].filter(Boolean).join(' ') : ''],
      ['Library', state.installed.has(game.id) ? 'Downloaded' : ''],
    ].filter(([, value]) => value !== undefined && value !== null && value !== '');
    el.detailsGrid.innerHTML = rows
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');

    if (scroll) {
      const tile = el.tiles.querySelectorAll('.ps5-tile')[next];
      if (tile) {
        ignoreScrollUntil = performance.now() + 1500;
        tile.scrollIntoView({ behavior: state.reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
        // the pane changes its form while it scrolls: once the form has
        // settled it is set in the middle with no cut to the eye
        window.setTimeout(() => {
          if (!state.active || state.overlay || state.index !== next) return;
          const settled = el.tiles.querySelectorAll('.ps5-tile')[next];
          if (settled) settled.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
        }, 880);
      }
    }
    if (state.overlay === 'store') renderStore();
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

  // ------------------------------------------------------------ the Store

  function appMarkup() {
    return PS5_APPS.map((app) => {
      const on = app.id === 'explore';
      return `<button class="ps5-app${on ? ' is-on' : ''}" type="button" data-act="app" data-app="${esc(app.id)}"
        data-label="${esc(app.label)}" aria-label="${esc(app.label)}">${app.icon}</button>`;
    }).join('');
  }

  function renderStore() {
    if (!games.length) {
      el.storeGrid.innerHTML = '';
      el.heroRow.innerHTML = '';
      el.heroKicker.textContent = entry.name;
      el.heroTitle.textContent = 'No PlayStation 5 games yet';
      el.heroText.textContent = 'The AIGAMERIA server holds no PlayStation 5 games at the moment.';
      return;
    }
    const selected = games[state.index] || games[0];
    const heroCover = covers.get(selected.id) || coverFor(selected, entry);
    el.heroLive.style.backgroundImage = `url("${heroCover}")`;
    el.heroKicker.textContent = `PlayStation 5 \u00b7 ${selected.genre || selected.category || 'Games'} \u00b7 ${state.installed.has(selected.id) ? 'Downloaded' : entry.name}`;
    el.heroTitle.textContent = selected.title;
    el.heroText.textContent = metaOf(selected) || 'A game on the AIGAMERIA server, playable on this console.';
    const heroGames = games.slice(0, 5);
    el.heroRow.innerHTML = heroGames
      .map(
        (game, i) =>
          `<button class="ps5-hero-card" type="button" data-game="${esc(game.id)}" data-i="${i}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span>${esc(game.title)}</span>
          </button>`
      )
      .join('');
    el.storeGrid.innerHTML = games
      .map((game) => storeCardMarkup(game, covers.get(game.id), { installed: state.installed.has(game.id) }))
      .join('');

    el.storeTabs.forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.storetab === state.storeTab));
    });
    el.storePanels.forEach((panel) => {
      panel.hidden = panel.dataset.storepanel !== state.storeTab;
    });
  }

  function openStore() {
    closeOverlay();
    state.overlay = 'store';
    state.storeTab = 'games';
    el.root.dataset.overlay = 'store';
    document.body.classList.add('ps5-overlay');
    el.apps.innerHTML = appMarkup();
    el.storeView.hidden = false;
    renderStore();
  }

  function closeOverlay() {
    if (document.activeElement && el.search.contains(document.activeElement)) document.activeElement.blur();
    clearTimeout(noteTimer);
    if (el.searchNote) el.searchNote.hidden = true;
    stopSpeech();
    state.overlay = null;
    document.body.classList.remove('ps5-overlay');
    el.search.hidden = true;
    el.details.hidden = true;
    el.storeView.hidden = true;
    delete el.root.dataset.overlay;
  }

  // ------------------------------------------------------------ the search

  function renderSearch(query) {
    const trimmed = String(query || '').trim();
    state.results = searchGames(games, trimmed);
    state.resultIndex = 0;
    const heading = trimmed
      ? `PlayStation Store games for \u201c${trimmed}\u201d`
      : 'PlayStation Store games';
    if (!state.results.length) {
      el.searchResults.innerHTML = '';
      el.addons.hidden = true;
      el.addons.innerHTML = '';
      el.searchEmpty.hidden = false;
      el.searchEmpty.textContent = games.length
        ? 'No PlayStation 5 games on the AIGAMERIA server match that search.'
        : 'No PlayStation 5 games are on the AIGAMERIA server yet.';
      return;
    }
    el.searchEmpty.hidden = true;
    el.searchResults.innerHTML =
      `<h3 class="ps5-store-heading">${esc(heading)}</h3>` +
      `<div class="ps5-store-grid">${state.results
        .map((game) => storeCardMarkup(game, covers.get(game.id), { installed: state.installed.has(game.id) }))
        .join('')}</div>`;
    // Add-ons are only shown when the server actually holds them; none are
    // invented for this console.
    el.addons.hidden = true;
    el.addons.innerHTML = '';
  }

  function openSearch() {
    openStore();
    openSearchOverlay();
  }

  function openSearchOverlay() {
    closeOverlay();
    state.overlay = 'search';
    el.root.dataset.overlay = 'search';
    document.body.classList.add('ps5-overlay');
    el.search.hidden = false;
    el.searchInput.value = state.query || '';
    renderSearch(el.searchInput.value);
    window.setTimeout(() => el.searchInput.focus(), 40);
  }

  function chooseResult(id) {
    const position = games.findIndex((game) => game.id === id);
    closeOverlay();
    if (position >= 0) {
      select(position, { scroll: true });
      openDetails();
    }
  }

  function note(text) {
    el.searchNote.textContent = text;
    el.searchNote.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => { el.searchNote.hidden = true; }, 3200);
  }

  function stopSpeech() {
    const instance = speech;
    speech = null;
    if (instance) {
      try { instance.stop(); } catch (error) { /* already stopped */ }
    }
  }

  function startVoiceSearch() {
    if (speech) {
      stopSpeech();
      return;
    }
    const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SpeechClass) {
      note('Voice search is not available in this browser.');
      return;
    }
    let instance;
    try { instance = new SpeechClass(); } catch (error) {
      note('Voice search is not available in this browser.');
      return;
    }
    instance.lang = /[\u0600-\u06FF]/.test(state.query || '') ? 'fa-IR' : 'en-US';
    instance.continuous = false;
    instance.interimResults = false;
    instance.onresult = (event) => {
      const said = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
      if (said) {
        state.query = said;
        el.searchInput.value = said;
        renderSearch(said);
      }
    };
    instance.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        note('Microphone access was not granted.');
      } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
        note('Voice search could not listen on this device.');
      }
      stopSpeech();
    };
    instance.onend = () => { if (speech === instance) speech = null; };
    try {
      instance.start();
      speech = instance;
    } catch (error) {
      note('Voice search is not available in this browser.');
    }
  }

  function startLaunch() {
    if (state.launching || !games.length) return;
    const game = games[state.index];
    if (!game || playDisabledFor(game)) return;
    state.overlay = 'launch';
    state.launching = true;
    el.root.dataset.overlay = 'launch';
    document.body.classList.add('ps5-overlay');
    el.launch.style.setProperty('--ps5-b', game.palette[1]);
    el.launchArt.style.backgroundImage = `url("${covers.get(game.id)}")`;
    el.launchKicker.textContent = entry.name;
    el.launchTitle.textContent = game.title;
    el.launchMeta.textContent = metaOf(game) || game.genre || '';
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

  function openDetails() {
    closeOverlay();
    state.overlay = 'details';
    el.root.dataset.overlay = 'details';
    document.body.classList.add('ps5-overlay');
    el.details.hidden = false;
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
    if (state.overlay === 'store') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        closeOverlay();
      } else if (event.key === '/') {
        event.preventDefault();
        openSearchOverlay();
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

  el.searchInput.addEventListener('input', () => {
    state.query = el.searchInput.value;
    renderSearch(state.query);
  });
  el.searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeOverlay();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      const pick = state.results[0] || null;
      if (pick) chooseResult(pick.id);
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

  el.searchResults.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-store-card');
    if (button) chooseResult(button.dataset.game);
  });
  el.storeGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-store-card');
    if (button) chooseResult(button.dataset.game);
  });
  el.heroRow.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-hero-card');
    if (!button) return;
    const position = games.findIndex((game) => game.id === button.dataset.game);
    if (position < 0) return;
    closeOverlay();
    select(position, { scroll: true });
    openDetails();
  });
  el.recentRow.addEventListener('click', (event) => {
    const button = event.target.closest('.ps5-recent-item');
    if (!button) return;
    const position = games.findIndex((game) => game.id === button.dataset.game);
    if (position >= 0) select(position);
  });

  el.storeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.storeTab = tab.dataset.storetab;
      renderStore();
    });
  });

  el.root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-act]');
    if (!target) return;
    const act = target.dataset.act;
    if (act === 'search') openSearch();
    else if (act === 'store') openStore();
    else if (act === 'power') onExit();
    else if (act === 'back') onExit();
    else if (act === 'close') closeOverlay();
    else if (act === 'voice') startVoiceSearch();
    else if (act === 'play') {
      closeOverlay();
      startLaunch();
    } else if (act === 'details') openDetails();
    else if (act === 'app') {
      const app = target.dataset.app;
      if (app === 'store') openSearchOverlay();
      else if (app === 'explore') { state.storeTab = 'games'; renderStore(); }
      else if (app === 'games') closeOverlay();
      else if (app === 'gallery') {
        closeOverlay();
        gallery.open();
      }
    }
  });

  el.rail.addEventListener('scroll', onRailScroll, { passive: true });

  // A desktop mouse wheel travels the rail sideways, as the eye expects in a
  // row of games; a trackpad's own sideways move is left to the browser.
  el.rail.addEventListener('wheel', (event) => {
    if (!state.active || state.overlay) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    el.rail.scrollLeft += event.deltaY;
  }, { passive: false });

  const nav = createGamepadNav((event) => {
    if (!state.active || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.overlay === 'search') {
      if (name === 'a' && state.results[0]) chooseResult(state.results[0].id);
      else if (name === 'b') closeOverlay();
      else if (name === 'y') startVoiceSearch();
      return;
    }
    if (state.overlay === 'store') {
      if (name === 'b' || name === 'back') closeOverlay();
      else if (name === 'y') openSearchOverlay();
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
    else if (name === 'y') openStore();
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
  window.addEventListener('keydown', onKeyDown);

  // --------------------------------------------------------------- startup

  el.tiles.innerHTML = games.map((game, index) => tileMarkup(game, covers.get(game.id), index)).join('');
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
      stopSpeech();
      clearTimeout(scrollTimer);
      clearTimeout(launchTimer);
      clearTimeout(noteTimer);
      clearInterval(clockTimer);
      document.body.classList.remove('ps5-overlay');
      window.removeEventListener('keydown', onKeyDown);
      root.innerHTML = '';
    },
  };
}
