// The Nintendo eShop: a bright storefront with a red eShop wordmark and
// search field in the header, a carousel of rounded featured cards, rounded
// category chips across and a white card grid with a red selection ring.

import { esc } from '../console-themes/console-kit.js';

export function createNintendoEshop({ root, entry, catalog, onClose, onDetails }) {
  const state = { category: 'All', query: '', list: [], index: 0 };

  function tiles() {
    return Array.from(root.querySelectorAll('.esh-card'));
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
    const grid = root.querySelector('.esh-grid');
    const miss = root.querySelector('.esh-miss');
    if (!grid) return;
    grid.innerHTML = state.list
      .map(
        (game, position) =>
          `<button class="esh-card${position === state.index ? ' is-selected' : ''}" type="button" data-esh-game="${esc(game.id)}" aria-label="${esc(game.title)}">
            <span class="esh-card-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
            <span class="esh-card-name">${esc(game.title)}</span>
            <span class="esh-card-meta">${esc(game.genre)} \u00b7 ${game.year}</span>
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
    root.querySelectorAll('.esh-chip').forEach((chip) => {
      const on = chip.dataset.eshCat === state.category;
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-selected', String(on));
    });
  }

  function markup() {
    if (catalog.empty) {
      return `<section class="esh-shop esh-shop--empty" aria-label="${esc(catalog.name)}">
        <header class="esh-head">
          <p class="esh-brand"><span aria-hidden="true">e</span>Shop</p>
          <button class="esh-close" type="button" data-esh-close aria-label="Close the store">&#10005;</button>
        </header>
        <div class="esh-none" role="status">
          <p class="esh-none-title">This shop is empty</p>
          <p class="esh-none-text">No ${esc(entry.name)} games are in the catalog yet.</p>
        </div>
      </section>`;
    }
    return `<section class="esh-shop" aria-label="${esc(catalog.name)}">
      <header class="esh-head">
        <p class="esh-brand"><span aria-hidden="true">e</span>Shop</p>
        <label class="esh-find">
          <input class="esh-find-input" type="search" placeholder="Search the Nintendo eShop" autocomplete="off" spellcheck="false" aria-label="Search the Nintendo eShop">
        </label>
        <button class="esh-close" type="button" data-esh-close aria-label="Close the store">&#10005;</button>
      </header>
      <div class="esh-carousel" aria-label="Featured games">
        ${catalog.featured
          .map(
            (game) => `<button class="esh-feature" type="button" data-esh-game="${esc(game.id)}">
              <span class="esh-feature-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
              <span class="esh-feature-name">${esc(game.title)}</span>
              <span class="esh-feature-meta">${esc(game.genre)} \u00b7 ${game.year}</span>
            </button>`
          )
          .join('')}
      </div>
      <div class="esh-chips" role="tablist" aria-label="Categories">
        ${['All', ...catalog.categories]
          .map((name) => `<button class="esh-chip" type="button" role="tab" data-esh-cat="${esc(name)}">${esc(name)}</button>`)
          .join('')}
      </div>
      <div class="esh-grid" role="listbox" aria-label="Games"></div>
      <p class="esh-miss" role="status" hidden></p>
      <p class="esh-hint">Arrows browse &#183; Tab categories &#183; Enter details &#183; Esc back</p>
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
    if (target.closest('[data-esh-close]')) { onClose(); return; }
    const chip = target.closest('[data-esh-cat]');
    if (chip) { state.category = chip.dataset.eshCat; state.index = 0; paint(); return; }
    const feature = target.closest('.esh-feature');
    if (feature) { choose(catalog.games.find((game) => game.id === feature.dataset.eshGame)); return; }
    const card = target.closest('.esh-card');
    if (card) choose(state.list.find((item) => item.id === card.dataset.eshGame));
  });

  const input = root.querySelector('.esh-find-input');
  if (input) input.addEventListener('input', () => { state.query = input.value; state.index = 0; paint(); });

  return {
    handleKey,
    handlePad,
    destroy() {},
  };
}
