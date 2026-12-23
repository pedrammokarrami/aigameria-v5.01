// The Steam Store: a dark navy storefront with plain text tabs underlined
// when active, a wide spotlight banner with a side column of small featured
// rows, a dark search field in the header and dense three-column tiles.

import { esc, playLabelFor, playDisabledFor, statusTextFor, requirementTextFor } from '../console-themes/console-kit.js';
import { isFavourite, toggleFavourite } from '../game-library/favourites.js';

export function createSteamStore({ root, entry, catalog, onClose, onPlay }) {
  const state = { category: 'All', query: '', list: [], index: 0, detail: null };

  function tiles() {
    return Array.from(root.querySelectorAll('.sts-tile'));
  }

  function filtered() {
    const query = state.query.trim().toLowerCase();
    return catalog.games.filter((game) => {
      if (state.category !== 'All' && (game.category || game.genre) !== state.category) return false;
      if (!query) return true;
      return [game.title, game.genre, game.year, game.developer, game.publisher]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  function paint() {
    state.list = filtered();
    if (state.index >= state.list.length) state.index = Math.max(0, state.list.length - 1);
    const grid = root.querySelector('.sts-grid');
    const miss = root.querySelector('.sts-miss');
    if (!grid) return;
    grid.innerHTML = state.list
      .map(
        (game, position) =>
          `<button class="sts-tile${position === state.index ? ' is-selected' : ''}" type="button" data-sts-game="${esc(game.id)}" aria-label="${esc(game.title)}">
            <span class="sts-tile-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
            <span class="sts-tile-info">
              <strong class="sts-tile-name">${esc(game.title)}</strong>
              <em class="sts-tile-meta">${esc([game.genre, game.year, game.developer].filter(Boolean).join(' \u00b7 '))}</em>
            </span>
          </button>`
      )
      .join('');
    if (miss) {
      miss.hidden = state.list.length > 0;
      miss.textContent =
        state.category === 'All'
          ? 'No games match that search.'
          : `No ${state.category} games match that search.`;
    }
    root.querySelectorAll('.sts-tab').forEach((tab) => {
      const on = tab.dataset.stsCat === state.category;
      tab.classList.toggle('is-on', on);
      tab.setAttribute('aria-selected', String(on));
    });
  }

  function markup() {
    if (catalog.empty) {
      return `<section class="sts-store sts-store--empty" aria-label="${esc(catalog.name)}">
        <header class="sts-head">
          <p class="sts-brand">Steam<span>Store</span></p>
          <button class="sts-close" type="button" data-sts-close aria-label="Close the store">&#10005;</button>
        </header>
        <div class="sts-none" role="status">
          <p class="sts-none-title">This store is empty</p>
          <p class="sts-none-text">No ${esc(entry.name)} games are on the AIGAMERIA server yet.</p>
          ${catalog.error ? `<p class="sts-none-text">${esc(catalog.error)}</p>` : ''}
        </div>
      </section>`;
    }
    const spot = catalog.featured[0];
    const side = catalog.featured.slice(1, 4);
    return `<section class="sts-store" aria-label="${esc(catalog.name)}">
      <header class="sts-head">
        <p class="sts-brand">Steam<span>Store</span></p>
        <label class="sts-find">
          <input class="sts-find-input" type="search" placeholder="Search the Steam Store" autocomplete="off" spellcheck="false" aria-label="Search the Steam Store">
        </label>
        <button class="sts-close" type="button" data-sts-close aria-label="Close the store">&#10005;</button>
      </header>
      <div class="sts-tabs" role="tablist" aria-label="Categories">
        ${['All', ...catalog.categories]
          .map((name) => `<button class="sts-tab" type="button" role="tab" data-sts-cat="${esc(name)}">${esc(name)}</button>`)
          .join('')}
      </div>
      <div class="sts-spotlight">
        ${spot
          ? `<button class="sts-spot" type="button" data-sts-game="${esc(spot.id)}">
              <span class="sts-spot-art"><img src="${catalog.covers.get(spot.id) || ''}" alt="" draggable="false"></span>
              <span class="sts-spot-copy">
                <em class="sts-spot-genre">${esc(spot.genre)}</em>
                <strong class="sts-spot-name">${esc(spot.title)}</strong>
                <span class="sts-spot-meta">${esc([spot.developer, spot.year].filter(Boolean).join(' \u00b7 '))}</span>
              </span>
            </button>`
          : ''}
        <div class="sts-side">
          ${side
            .map(
              (game) => `<button class="sts-side-row" type="button" data-sts-game="${esc(game.id)}">
                <span class="sts-side-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
                <span class="sts-side-name">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
      <div class="sts-grid" role="listbox" aria-label="Games"></div>
      <p class="sts-miss" role="status" hidden></p>
      <p class="sts-hint">Arrows browse &#183; Tab categories &#183; Enter details &#183; Esc back</p>
      <div class="sts-detail" hidden></div>
    </section>`;
  }

  function detailRows(game) {
    const rows = [];
    const add = (label, value) => {
      if (value === undefined || value === null || String(value).trim() === '') return;
      rows.push([label, String(value)]);
    };
    add('Publisher', game.publisher);
    add('Developer', game.developer);
    add('Genre', game.genre);
    add('Year', game.year);
    add('Release date', game.releaseDate);
    add('Platform', entry.name);
    add('Price', game.price);
    add('Availability', game.availability);
    add('Languages', Array.isArray(game.languages) ? game.languages.join(', ') : '');
    add('Rating', [game.ratingLabel, game.ratingValue].filter(Boolean).join(' '));
    return rows;
  }

  function detailMarkup(game) {
    const cover = catalog.covers.get(game.id) || '';
    const rows = [['Status', statusTextFor(game)], ['Needs', requirementTextFor(game)], ...detailRows(game)];
    const shots = Array.isArray(game.screenshots) ? game.screenshots.filter((shot) => typeof shot === 'string' && shot) : [];
    const fav = isFavourite(entry.id, game.id);
    const platform = [entry.name, game.year].filter(Boolean).join(' \u00b7 ');
    return `
      <div class="sts-detail-crumb">Store &rsaquo; ${esc(game.genre || 'Games')} &rsaquo; ${esc(game.title)}</div>
      <div class="sts-detail-body">
        <div class="sts-detail-col">
          <div class="sts-detail-art"><img src="${cover}" alt="${esc(game.title)} cover" draggable="false"></div>
          ${shots.length ? `<div class="sts-detail-shots">${shots.map((shot) => `<img src="${esc(shot)}" alt="" draggable="false">`).join('')}</div>` : ''}
        </div>
        <div class="sts-detail-copy">
          <h2 class="sts-detail-title">${esc(game.title)}</h2>
          <p class="sts-detail-platform">${esc(platform)}</p>
          ${game.description ? `<p class="sts-detail-desc">${esc(game.description)}</p>` : ''}
          ${rows.length ? `<dl class="sts-detail-rows">${rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : ''}
        </div>
      </div>
      <div class="sts-detail-actions">
        <button class="sts-detail-play" type="button" data-sts-play${playDisabledFor(game) ? ' disabled aria-disabled="true"' : ''}>${esc(playLabelFor(game))}</button>
        <button class="sts-detail-fav${fav ? ' is-fav' : ''}" type="button" data-sts-fav aria-pressed="${fav}">Favourite</button>
        <button class="sts-detail-back" type="button" data-sts-back>Back</button>
      </div>`;
  }

  function paintDetail() {
    const panel = root.querySelector('.sts-detail');
    if (!panel || !state.detail) return;
    panel.innerHTML = detailMarkup(state.detail);
    panel.hidden = false;
  }

  function openDetail(game) {
    if (!game) return;
    state.detail = game;
    const at = state.list.findIndex((item) => item.id === game.id);
    if (at >= 0) state.index = at;
    paintDetail();
  }

  function toggleFav() {
    const game = state.detail;
    if (!game) return;
    toggleFavourite(entry.id, game.id);
    paintDetail();
    const fav = root.querySelector('[data-sts-fav]');
    if (fav) fav.focus({ preventScroll: true });
  }

  function back() {
    if (!state.detail) return false;
    const id = state.detail.id;
    state.detail = null;
    const panel = root.querySelector('.sts-detail');
    if (panel) {
      panel.hidden = true;
      panel.innerHTML = '';
    }
    const at = state.list.findIndex((item) => item.id === id);
    if (at >= 0) state.index = at;
    select(state.index);
    const tile = tiles().find((item) => item.dataset.stsGame === id);
    if (tile) {
      tile.focus({ preventScroll: true });
      tile.scrollIntoView({ block: 'nearest' });
    }
    return true;
  }

  function choose(game) {
    openDetail(game);
  }

  function select(next) {
    if (!state.list.length) return;
    state.index = Math.max(0, Math.min(state.list.length - 1, next));
    tiles().forEach((tile, position) => {
      const on = position === state.index;
      tile.classList.toggle('is-selected', on);
      if (on) tile.scrollIntoView({ block: 'nearest' });
    });
  }

  function move(dx, dy) {
    if (!state.list.length) return;
    const all = tiles();
    let cols = 1;
    if (all.length && dy !== 0) cols = all.filter((tile) => tile.offsetTop === all[0].offsetTop).length || 1;
    select(state.index + dx + dy * cols);
  }

  function cycleCategory(delta) {
    const names = ['All', ...catalog.categories];
    const at = Math.max(0, names.indexOf(state.category));
    state.category = names[(at + delta + names.length) % names.length];
    state.index = 0;
    paint();
  }

  function handleKey(event) {
    if (state.detail) {
      event.preventDefault();
      if (event.key === 'Enter' || event.key === ' ') { if (!playDisabledFor(state.detail) && typeof onPlay === 'function') onPlay(state.detail); }
      else if (event.key === 'f' || event.key === 'F') toggleFav();
      return;
    }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1, 0); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); move(1, 0); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); move(0, -1); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); move(0, 1); }
    else if (event.key === 'Tab') { event.preventDefault(); cycleCategory(event.shiftKey ? -1 : 1); }
    else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(state.list[state.index]); }
  }

  function handlePad(name) {
    if (state.detail) {
      if (name === 'a' || name === 'start') { if (!playDisabledFor(state.detail) && typeof onPlay === 'function') onPlay(state.detail); }
      else if (name === 'y') toggleFav();
      else if (name === 'b' || name === 'back') back();
      return;
    }
    if (name === 'left') move(-1, 0);
    else if (name === 'right') move(1, 0);
    else if (name === 'up') move(0, -1);
    else if (name === 'down') move(0, 1);
    else if (name === 'lb' || name === 'rb') cycleCategory(name === 'lb' ? -1 : 1);
    else if (name === 'a' || name === 'start') choose(state.list[state.index]);
    else if (name === 'b' || name === 'back') onClose();
  }

  root.innerHTML = markup();
  paint();

  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-sts-close]')) { onClose(); return; }
    if (target.closest('[data-sts-play]')) { if (state.detail && !playDisabledFor(state.detail) && typeof onPlay === 'function') onPlay(state.detail); return; }
    if (target.closest('[data-sts-fav]')) { toggleFav(); return; }
    if (target.closest('[data-sts-back]')) { back(); return; }
    const tab = target.closest('[data-sts-cat]');
    if (tab) { state.category = tab.dataset.stsCat; state.index = 0; paint(); return; }
    const feature = target.closest('.sts-spot, .sts-side-row');
    if (feature) { choose(catalog.games.find((game) => game.id === feature.dataset.stsGame)); return; }
    const tile = target.closest('.sts-tile');
    if (tile) choose(state.list.find((item) => item.id === tile.dataset.stsGame));
  });

  const input = root.querySelector('.sts-find-input');
  if (input) input.addEventListener('input', () => { state.query = input.value; state.index = 0; paint(); });

  return {
    handleKey,
    handlePad,
    back,
    destroy() {},
  };
}
