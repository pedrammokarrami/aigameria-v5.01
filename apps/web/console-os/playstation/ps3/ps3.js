// PlayStation 3 environment: the Cross Media Bar. A horizontal bar of
// categories crosses an animated wave; the selected category's items fall
// in a column beneath it, the Game column holds the PS3-only library, and
// details, search and launch live in XMB-styled layers of their own.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js'; import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { searchGames } from '../../../game-library/library.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { reducedMotion } from '../../../console-themes/settings.js';
import { emptyStateHtml, bindRetry } from '../../../console-themes/console-empty.js';
import { esc, ps3Markup } from './ps3-markup.js';
import { MONTH_HUES, buildCategories } from './ps3-categories.js';

export function mountPs3({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const categories = buildCategories(games);
  const gameCat = Math.max(0, categories.findIndex((category) => category.id === 'game'));

  const state = {
    catIndex: gameCat,
    itemIndex: 0,
    overlay: null,
    active: true,
    destroyed: false,
    launching: false,
    reduced: reducedMotion(),
  };
  const lastItems = new Map();
  let results = [];
  let resultIndex = 0;
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;

  root.innerHTML = ps3Markup({ entry, categories, covers });

  const ps3 = root.querySelector('.ps3');
  // No server games for this console yet: say so, and offer a retry.
  if (!games.length) {
    ps3.insertAdjacentHTML('beforeend', emptyStateHtml({ entry, esc }));
    bindRetry(ps3, entry);
  }
  const el = {
    clock: root.querySelector('.xmb-clock'),
    stage: root.querySelector('.xmb-stage'),
    track: root.querySelector('.xmb-track'),
    details: root.querySelector('.xmb-details'),
    detailsKicker: root.querySelector('.xmb-details-kicker'),
    detailsTitle: root.querySelector('.xmb-details-title'),
    detailsMeta: root.querySelector('.xmb-details-meta'),
    detailsBody: root.querySelector('.xmb-details-body'),
    detailsGrid: root.querySelector('.xmb-details-grid'),
    detailsArt: root.querySelector('.xmb-details-art img'),
    search: root.querySelector('.xmb-search'),
    searchInput: root.querySelector('.xmb-search-input'),
    results: root.querySelector('.xmb-search-results'),
    searchEmpty: root.querySelector('.xmb-search-empty'),
    launch: root.querySelector('.xmb-launch'),
    launchArt: root.querySelector('.xmb-launch-art'),
    launchTitle: root.querySelector('.xmb-launch-title'),
    toast: root.querySelector('.xmb-toast'),
    user: root.querySelector('.xmb-user'),
    panel: root.querySelector('.xmb-panel'),
    panelKicker: root.querySelector('.xmb-panel-kicker'),
    panelTitle: root.querySelector('.xmb-panel-title'),
    panelNote: root.querySelector('.xmb-panel-note'),
    panelProfile: root.querySelector('.xmb-profile'),
    panelInput: root.querySelector('.xmb-profile-input'),
    panelSaved: root.querySelector('.xmb-profile-saved'),
  };

  // The profile name is local to this browser; nothing is sent anywhere.
  const USER_KEY = 'aigameria.console.user';
  function userName() {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved && saved.trim() ? saved.trim() : 'Aigameria';
    } catch (error) {
      return 'Aigameria';
    }
  }
  function saveProfile() {
    const next = String(el.panelInput.value || '').trim().slice(0, 24) || 'Aigameria';
    const stored = next === 'Aigameria' ? null : next;
    try {
      if (stored) localStorage.setItem(USER_KEY, stored);
      else localStorage.removeItem(USER_KEY);
    } catch (error) {
      /* private mode: the name is kept for this visit only */
    }
    el.user.textContent = next;
    el.panelInput.value = stored || '';
    el.panelSaved.hidden = false;
  }
  el.user.textContent = userName();

  ps3.style.setProperty('--xmb-hue', String(MONTH_HUES[new Date().getMonth()] || 200));

  // ------------------------------------------------------------- geometry

  function layout() {
    const column = ps3.querySelector('.xmb-category');
    if (!column) return;
    const width = column.getBoundingClientRect().width || 156;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const focal = Math.max(70, Math.min(viewportW * 0.32, 360));
    const top = Math.min(Math.max(viewportH * 0.36, 110), 340);
    const reserve = viewportW > viewportH ? 130 : 190;
    ps3.style.setProperty('--xmb-shift', `${Math.round(focal - state.catIndex * width - width / 2)}px`);
    ps3.style.setProperty('--xmb-track-top', `${Math.round(top)}px`);
    ps3.style.setProperty('--xmb-list-max', `${Math.max(110, Math.round(viewportH - top - reserve))}px`);
  }

  function applySelection() {
    ps3.querySelectorAll('.xmb-category').forEach((column, catPosition) => {
      const categoryOn = catPosition === state.catIndex;
      column.classList.toggle('is-active', categoryOn);
      column.querySelectorAll('.xmb-item').forEach((button, itemPosition) => {
        const selected = categoryOn && itemPosition === state.itemIndex;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-current', selected ? 'true' : 'false');
        button.tabIndex = categoryOn ? 0 : -1;
      });
      const list = column.querySelector('.xmb-items');
      if (list) list.setAttribute('aria-hidden', categoryOn ? 'false' : 'true');
    });
    layout();
    const list = ps3.querySelector('.xmb-category.is-active .xmb-items');
    const button = list ? list.querySelector('.xmb-item.is-selected') : null;
    if (list && button) {
      const top = button.offsetTop;
      const bottom = top + button.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
    }
  }

  function selectCategory(index) {
    const next = Math.max(0, Math.min(categories.length - 1, index));
    if (next === state.catIndex) return;
    lastItems.set(categories[state.catIndex].id, state.itemIndex);
    state.catIndex = next;
    const items = categories[next].items;
    state.itemIndex = Math.max(0, Math.min(items.length - 1, lastItems.get(categories[next].id) || 0));
    applySelection();
  }

  function selectItem(index) {
    const items = categories[state.catIndex].items;
    const next = Math.max(0, Math.min(items.length - 1, index));
    if (next === state.itemIndex) return;
    state.itemIndex = next;
    applySelection();
  }

  function currentItem() {
    const category = categories[state.catIndex];
    return category ? category.items[state.itemIndex] : null;
  }

  // ------------------------------------------------------------- overlays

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
    delete ps3.dataset.overlay;
    el.details.hidden = true;
    el.search.hidden = true;
    if (el.panel) el.panel.hidden = true;
    if (el.panelSaved) el.panelSaved.hidden = true;
    if (el.panelInput) el.panelInput.blur();
  }

  // A non-game XMB item (Settings, Network, Users …) opens this honest
  // submenu: the structure is shown and labelled as a simulation; the Users
  // item carries the one setting this project really owns — the local name.
  function openPanel(item) {
    if (!item) return;
    closeOverlay();
    state.overlay = 'panel';
    ps3.dataset.overlay = 'panel';
    const category = categories[state.catIndex];
    const isProfile = Boolean(category && category.id === 'users');
    el.panelTitle.textContent = item.label;
    el.panelKicker.textContent = category ? category.label : 'XMB';
    el.panelNote.textContent = isProfile
      ? 'A local profile name kept in this browser. Nothing is sent to any server.'
      : "Simulated XMB screen \u2014 this web rebuild shows the structure; it cannot change the console's own settings.";
    el.panelProfile.hidden = !isProfile;
    el.panelInput.value = isProfile ? (el.user.textContent === 'Aigameria' ? '' : el.user.textContent) : '';
    el.panelSaved.hidden = true;
    el.panel.hidden = false;
    if (isProfile) window.setTimeout(() => el.panelInput.focus(), 40);
  }

  function openDetails(game) {
    closeOverlay();
    detailsGame = game;
    paintFavourite(el.details, entry.id, game.id);
    state.overlay = 'details';
    ps3.dataset.overlay = 'details';
    el.detailsKicker.textContent = game.genre || '';
    el.detailsTitle.textContent = game.title;
    el.detailsMeta.textContent = [game.developer, game.year].filter(Boolean).join(' \u00b7 ');
    el.detailsBody.textContent = game.description || '';
    el.detailsBody.hidden = !game.description;
    el.detailsGrid.innerHTML = [
      ['Publisher', game.publisher],
      ['Developer', game.developer],
      ['Players', game.players],
      ['Size', game.size],
      ['Release date', game.releaseDate],
      ['Price', game.price],
      ['Availability', game.availability],
      ['Platform', entry.name],
    ]
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    el.detailsArt.src = covers.get(game.id);
    el.details.hidden = false;
  }

  function openSearch() {
    closeOverlay();
    state.overlay = 'search';
    ps3.dataset.overlay = 'search';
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
          `<li><button class="xmb-result${position === 0 ? ' is-active' : ''}" type="button" role="option" data-game="${esc(game.id)}">
            <img src="${covers.get(game.id)}" alt="" draggable="false">
            <span><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
          </button></li>`
      )
      .join('');
  }

  function highlightResult(next) {
    if (!results.length) return;
    resultIndex = (next + results.length) % results.length;
    el.results.querySelectorAll('.xmb-result').forEach((button, position) => {
      button.classList.toggle('is-active', position === resultIndex);
    });
    const active = el.results.children[resultIndex];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function chooseResult(game) {
    if (!game) return;
    closeOverlay();
    const index = categories[gameCat].items.findIndex((item) => item.game && item.game.id === game.id);
    if (index >= 0) {
      lastItems.set(categories[state.catIndex].id, state.itemIndex);
      state.catIndex = gameCat;
      state.itemIndex = index;
      lastItems.set('game', index);
      applySelection();
    }
    openDetails(game);
  }

  function startLaunch() {
    if (state.launching) return;
    const game = detailsGame || (currentItem() && currentItem().game);
    if (!game) return;
    launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    ps3.dataset.overlay = 'launch';
    el.details.hidden = true;
    el.launchArt.src = covers.get(game.id);
    el.launchTitle.textContent = game.title;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1500);
  }

  function finishLaunch() {
    if (!state.launching || !launchGame) return;
    clearTimeout(launchTimer);
    onLaunch(entry, launchGame);
  }

  function confirm() {
    if (state.overlay === 'details') {
      startLaunch();
      return;
    }
    if (state.overlay === 'search') {
      if (results[resultIndex]) chooseResult(results[resultIndex]);
      return;
    }
    if (state.overlay === 'launch') {
      finishLaunch();
      return;
    }
    const item = currentItem();
    if (!item) return;
    if (item.search) openSearch();
    else if (item.game) openDetails(item.game);
    else openPanel(item);
  }

  // ---------------------------------------------------------------- input

  function onKeyDown(event) {
    if (!state.active || state.destroyed) return;
    // Typing in the profile field must not fire the XMB shortcuts.
    if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
      }
      return;
    }
    if (state.overlay === 'panel') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        closeOverlay();
      }
      return;
    }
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
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        selectCategory(state.catIndex - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        selectCategory(state.catIndex + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        selectItem(state.itemIndex - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        selectItem(state.itemIndex + 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        confirm();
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
  el.panelInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveProfile();
    }
  });
  el.panelInput.addEventListener('change', () => saveProfile());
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

  ps3.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      return;
    }
    const result = event.target.closest('.xmb-result');
    if (result) {
      chooseResult(games.find((game) => game.id === result.dataset.game));
      return;
    }
    const itemButton = event.target.closest('.xmb-item');
    if (itemButton) {
      const column = itemButton.closest('.xmb-category');
      const catPosition = categories.findIndex((category) => category.id === column.dataset.cat);
      if (catPosition >= 0 && catPosition !== state.catIndex) selectCategory(catPosition);
      const index = Number(itemButton.dataset.index);
      if (state.overlay) return;
      if (index === state.itemIndex) confirm();
      else selectItem(index);
      return;
    }
    const catButton = event.target.closest('.xmb-cat-btn');
    if (catButton) {
      const catPosition = categories.findIndex((category) => category.id === catButton.dataset.cat);
      if (catPosition >= 0) selectCategory(catPosition);
    }
  });

  const nav = createGamepadNav((event) => {
    if (!state.active || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (store.handlePad(name)) return;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.overlay === 'panel') {
      if (name === 'b' || name === 'back') closeOverlay();
      return;
    }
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
    if (name === 'left') selectCategory(state.catIndex - 1);
    else if (name === 'right') selectCategory(state.catIndex + 1);
    else if (name === 'up') selectItem(state.itemIndex - 1);
    else if (name === 'down') selectItem(state.itemIndex + 1);
    else if (name === 'a') confirm();
    else if (name === 'y') openSearch();
    else if (name === 'x') {
      const item = currentItem();
      if (item && item.game) openDetails(item.game);
    } else if (name === 'b' || name === 'back') onExit();
  });

  // --------------------------------------------------------------- startup

  function updateClock() {
    const now = new Date();
    const date = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    el.clock.textContent = `${date}  ${time}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({ host: ps3, entry, games, covers, topGap: true, openOnPad: false, onDetails: (game) => openDetails(game), getIndex: () => Math.max(0, games.indexOf(detailsGame)) }); const stats = createStats({ host: ps3, entry, games, covers });
  const store = createConsoleStore({ host: ps3, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', layout);
  applySelection();
  nav.start();

  return {
    setActive(active) {
      state.active = active;
      if (active) nav.start();
      else nav.stop();
    },
    refocus() {
      state.launching = false;
      launchGame = null;
      detailsGame = null;
      closeOverlay();
      el.launch.hidden = true;
      state.active = true;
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
      window.removeEventListener('resize', layout);
      root.innerHTML = '';
    },
  };
}
