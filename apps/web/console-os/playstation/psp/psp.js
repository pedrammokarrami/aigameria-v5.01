// PSP environment: a handheld Cross Media Bar. A horizontal rail of large
// category icons (Settings, Photo, Music, Video, Game, Network) runs across
// the top of a blue wave, with the selected category's items in a compact
// column beneath it. Its own module and its own layout — nothing is shared
// with the PS3 XMB.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor, statusTextFor, requirementTextFor, notesTextFor } from '../../../game-library/play-status.js';

const ICONS = {
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.4"/><circle cx="8.5" cy="9.5" r="1.4"/><path d="M4.5 17l4.6-4.6 3.4 3.4 2.6-2.4 4.4 3.6"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9.5 17.5V6.5l8-2v10.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="15" cy="15" r="2.5"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M10.2 9.2l4.8 2.8-4.8 2.8z" fill="currentColor" stroke="none"/></svg>',
  game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.4"/><path d="M6.6 17.4l10.8-10.8"/></svg>',
  network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.8 2.4 4.2 5.3 4.2 8.5s-1.4 6.1-4.2 8.5c-2.8-2.4-4.2-5.3-4.2-8.5s1.4-6.1 4.2-8.5z"/></svg>',
};

const CATEGORIES = [
  {
    id: 'settings',
    label: 'Settings',
    items: [
      { label: 'Display Settings', note: 'LCD and brightness' },
      { label: 'Sound Settings', note: 'Volume and tone' },
    ],
  },
  { id: 'photo', label: 'Photo', items: [{ label: 'Photo Album', note: 'No images' }] },
  { id: 'music', label: 'Music', items: [{ label: 'Music Library', note: 'No tracks' }] },
  { id: 'video', label: 'Video', items: [{ label: 'Video Library', note: 'UMD Video' }] },
  { id: 'game', label: 'Game', games: true },
  { id: 'network', label: 'Network', items: [{ label: 'Internet Browser', note: 'Offline' }] },
];

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

export function mountPsp({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameCat = Math.max(0, CATEGORIES.findIndex((category) => category.games));
  const state = { cat: gameCat, item: 0, overlay: null, live: true, destroyed: false, launching: false };
  const lastItems = new Map();
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;

  root.innerHTML = `
    <div class="psp" tabindex="-1">
      <div class="psp-bg" aria-hidden="true">
        <span class="psp-wave psp-wave--a"></span>
        <span class="psp-wave psp-wave--b"></span>
      </div>
      <header class="psp-top">
        <span class="psp-logo">PSP</span>
        <time class="psp-clock"></time>
      </header>
      <nav class="psp-cats" aria-label="PSP categories">
        ${CATEGORIES.map(
          (category, index) => `<button class="psp-cat" type="button" data-cat="${index}" aria-label="${esc(category.label)}">
            <span class="psp-cat-icon">${ICONS[category.id] || ICONS.game}</span>
            <span class="psp-cat-label">${esc(category.label)}</span>
          </button>`
        ).join('')}
      </nav>
      <section class="psp-panel" aria-label="Items">
        <h2 class="psp-panel-title"></h2>
        <ul class="psp-items" role="list"></ul>
      </section>
      <p class="psp-hints">Arrows browse &#183; Enter select &#183; Esc back</p>
      <section class="psp-details" hidden aria-label="Game details">
        <div class="psp-details-card">
          <div class="psp-details-art"><img class="psp-details-img" alt="" draggable="false"></div>
          <div class="psp-details-text">
            <p class="psp-details-kicker"></p>
            <h2 class="psp-details-title"></h2>
            <p class="psp-details-meta"></p>
            <p class="psp-details-body"></p>
            <dl class="psp-details-grid"></dl>
            <div class="psp-details-actions">
              <button type="button" class="psp-btn psp-btn--go" data-act="play">Play</button>
              <button type="button" class="psp-btn psp-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="psp-btn psp-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="psp-btn psp-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="psp-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="psp-launch" hidden aria-live="polite">
        <div class="psp-launch-card">
          <img class="psp-launch-art" alt="" draggable="false">
          <p class="psp-launch-title"></p>
          <p class="psp-launch-note">PlayStation Portable</p>
          <div class="psp-launch-bar"><span></span></div>
        </div>
      </div>
      <div class="psp-toast" hidden role="status"></div>
    </div>`;

  const psp = root.querySelector('.psp');
  const el = {
    clock: root.querySelector('.psp-clock'),
    panelTitle: root.querySelector('.psp-panel-title'),
    items: root.querySelector('.psp-items'),
    details: root.querySelector('.psp-details'),
    detailsImg: root.querySelector('.psp-details-img'),
    detailsKicker: root.querySelector('.psp-details-kicker'),
    detailsTitle: root.querySelector('.psp-details-title'),
    detailsMeta: root.querySelector('.psp-details-meta'),
    detailsBody: root.querySelector('.psp-details-body'),
    detailsGrid: root.querySelector('.psp-details-grid'),
    launch: root.querySelector('.psp-launch'),
    launchArt: root.querySelector('.psp-launch-art'),
    launchTitle: root.querySelector('.psp-launch-title'),
    toast: root.querySelector('.psp-toast'),
  };

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function itemCount(index) {
    const category = CATEGORIES[index];
    return category.games ? games.length : category.items.length;
  }

  function renderPanel() {
    const category = CATEGORIES[state.cat];
    el.panelTitle.textContent = category.label;
    el.items.innerHTML = category.games
      ? games
          .map(
            (game, index) => `<li><button class="psp-item psp-item--game" type="button" data-index="${index}">
              <span class="psp-item-icon"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="psp-item-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
            </button></li>`
          )
          .join('')
      : category.items
          .map(
            (item, index) => `<li><button class="psp-item" type="button" data-index="${index}">
              <span class="psp-item-icon" aria-hidden="true">${ICONS[category.id] || ICONS.game}</span>
              <span class="psp-item-text"><strong>${esc(item.label)}</strong><em>${esc(item.note)}</em></span>
            </button></li>`
          )
          .join('');
  }

  function apply() {
    root.querySelectorAll('.psp-cat').forEach((button, position) => {
      const on = position === state.cat;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    el.items.querySelectorAll('.psp-item').forEach((button, position) => {
      const on = position === state.item;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const selected = el.items.querySelector('.psp-item.is-selected');
    if (selected) {
      const top = selected.offsetTop;
      const bottom = top + selected.offsetHeight;
      if (top < el.items.scrollTop) el.items.scrollTop = Math.max(0, top - 6);
      else if (bottom > el.items.scrollTop + el.items.clientHeight) el.items.scrollTop = bottom - el.items.clientHeight + 6;
    }
  }

  function setCategory(index) {
    const next = Math.max(0, Math.min(CATEGORIES.length - 1, index));
    if (next === state.cat) return;
    lastItems.set(state.cat, state.item);
    state.cat = next;
    state.item = Math.max(0, Math.min(itemCount(next) - 1, lastItems.get(next) || 0));
    renderPanel();
    apply();
  }

  function setItem(index) {
    const next = Math.max(0, Math.min(itemCount(state.cat) - 1, index));
    if (next === state.item) return;
    state.item = next;
    apply();
  }

  function confirm() {
    const category = CATEGORIES[state.cat];
    if (category.games) {
      const game = games[state.item];
      if (game) openDetails(game);
      return;
    }
    const item = category.items[state.item];
    if (item) toast(`${item.label} \u2014 PSP shell preview`);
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
      ['UMD', game.size],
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
    const game = detailsGame || (CATEGORIES[state.cat].games ? games[state.item] : null);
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
        setCategory(state.cat - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        setCategory(state.cat + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setItem(state.item - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        setItem(state.item + 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        confirm();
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

  psp.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      if (action.dataset.act === 'play') startLaunch();
      else if (action.dataset.act === 'back') closeOverlay();
      return;
    }
    const catButton = event.target.closest('.psp-cat');
    if (catButton) {
      setCategory(Number(catButton.dataset.cat));
      return;
    }
    const itemButton = event.target.closest('.psp-item');
    if (itemButton && !state.overlay) {
      const index = Number(itemButton.dataset.index);
      if (!Number.isFinite(index)) return;
      if (index === state.item) confirm();
      else setItem(index);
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
    if (name === 'left') setCategory(state.cat - 1);
    else if (name === 'right') setCategory(state.cat + 1);
    else if (name === 'up') setItem(state.item - 1);
    else if (name === 'down') setItem(state.item + 1);
    else if (name === 'a') confirm();
    else if (name === 'b' || name === 'back') onExit();
  });

  function updateClock() {
    const now = new Date();
    el.clock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: psp,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: psp, entry, games, covers });
  const store = createConsoleStore({ host: psp, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  renderPanel();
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
      clearTimeout(toastTimer);
      window.removeEventListener('keydown', onKeyDown);
      root.innerHTML = '';
    },
  };
}
