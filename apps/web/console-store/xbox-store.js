// The Xbox Store: a black and green storefront with a vertical category rail
// on the left, one wide spotlight card with a small also-featured column
// beside it, its search field in the header and a grid of square game tiles.

import { esc } from '../console-themes/console-kit.js';

export function createXboxStore({ root, entry, catalog, onClose, onDetails }) {
  const state = { category: 'All', query: '', list: [], index: 0, rail: 'All' };

  function tiles() {
    return Array.from(root.querySelectorAll('.xbs-tile'));
  }

  function filtered() {
    const query = state.query.trim().toLowerCase();
    return catalog.games.filter((game) => {
      if (state.category !== 'All' && game.genre !== state.category) return false;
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
    const grid = root.querySelector('.xbs-grid');
    const miss = root.querySelector('.xbs-miss');
    if (!grid) return;
    grid.innerHTML = state.list
      .map(
        (game, position) =>
          `<button class="xbs-tile${position === state.index ? ' is-selected' : ''}" type="button" data-xbs-game="${esc(game.id)}" aria-label="${esc(game.title)}">
            <span class="xbs-tile-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
            <span class="xbs-tile-name">${esc(game.title)}</span>
            <span class="xbs-tile-meta">${esc(game.genre)} \u00b7 ${game.year}</span>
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
    root.querySelectorAll('.xbs-rail-tab').forEach((tab) => {
      const on = tab.dataset.xbsCat === state.category;
      tab.classList.toggle('is-on', on);
      tab.setAttribute('aria-selected', String(on));
    });
  }

  function markup() {
    const categories = ['All', ...catalog.categories];
    if (catalog.empty) {
      return `<section class="xbs-store xbs-store--empty" aria-label="${esc(catalog.name)}">
        <header class="xbs-head">
          <p class="xbs-brand"><span aria-hidden="true">&#10005;</span>Xbox Store</p>
          <button class="xbs-close" type="button" data-xbs-close aria-label="Close the store">&#10005;</button>
        </header>
        <div class="xbs-none" role="status">
          <p class="xbs-none-title">This store is empty</p>
          <p class="xbs-none-text">No ${esc(entry.name)} games are in the catalog yet.</p>
        </div>
      </section>`;
    }
    const feature = catalog.featured[0];
    const also = catalog.featured.slice(1, 3);
    return `<section class="xbs-store" aria-label="${esc(catalog.name)}">
      <header class="xbs-head">
        <p class="xbs-brand"><span aria-hidden="true">&#10005;</span>Xbox Store</p>
        <label class="xbs-find">
          <input class="xbs-find-input" type="search" placeholder="Search the Xbox Store" autocomplete="off" spellcheck="false" aria-label="Search the Xbox Store">
        </label>
        <button class="xbs-close" type="button" data-xbs-close aria-label="Close the store">&#10005;</button>
      </header>
      <div class="xbs-body">
        <nav class="xbs-rail" role="tablist" aria-label="Categories">
          ${categories
            .map((name) => `<button class="xbs-rail-tab" type="button" role="tab" data-xbs-cat="${esc(name)}">${esc(name)}</button>`)
            .join('')}
        </nav>
        <div class="xbs-main">
          <div class="xbs-feature-row">
            ${feature
              ? `<button class="xbs-spot" type="button" data-xbs-game="${esc(feature.id)}">
                  <span class="xbs-spot-art"><img src="${catalog.covers.get(feature.id) || ''}" alt="" draggable="false"></span>
                  <span class="xbs-spot-copy">
                    <em class="xbs-spot-genre">${esc(feature.genre)}</em>
                    <strong class="xbs-spot-name">${esc(feature.title)}</strong>
                    <span class="xbs-spot-meta">${esc(feature.developer)} \u00b7 ${feature.year}</span>
                  </span>
                </button>`
              : ''}
            <div class="xbs-also">
              ${also
                .map(
                  (game) => `<button class="xbs-also-card" type="button" data-xbs-game="${esc(game.id)}">
                    <span class="xbs-also-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
                    <span class="xbs-also-name">${esc(game.title)}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="xbs-grid" role="listbox" aria-label="Games"></div>
          <p class="xbs-miss" role="status" hidden></p>
        </div>
      </div>
      <p class="xbs-hint">Arrows browse &#183; Tab categories &#183; Enter details &#183; Esc back</p>
    </section>`;
  }

  function choose(game) {
    if (game && typeof onDetails === 'function') onDetails(game);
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
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1, 0); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); move(1, 0); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); move(0, -1); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); move(0, 1); }
    else if (event.key === 'Tab') { event.preventDefault(); cycleCategory(event.shiftKey ? -1 : 1); }
    else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(state.list[state.index]); }
  }

  function handlePad(name) {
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
    if (target.closest('[data-xbs-close]')) { onClose(); return; }
    const tab = target.closest('[data-xbs-cat]');
    if (tab) { state.category = tab.dataset.xbsCat; state.index = 0; paint(); return; }
    const feature = target.closest('.xbs-spot, .xbs-also-card');
    if (feature) { choose(catalog.games.find((game) => game.id === feature.dataset.xbsGame)); return; }
    const tile = target.closest('.xbs-tile');
    if (tile) choose(state.list.find((item) => item.id === tile.dataset.xbsGame));
  });

  const input = root.querySelector('.xbs-find-input');
  if (input) input.addEventListener('input', () => { state.query = input.value; state.index = 0; paint(); });

  return {
    handleKey,
    handlePad,
    destroy() {},
  };
}
