// The PlayStation Store: a deep blue storefront with its wordmark and search
// field in the header, a row of wide featured cards at the top, a pill
// category bar across and a four-column cover grid under them.

import { esc } from '../console-themes/console-kit.js';

export function createPlayStationStore({ root, entry, catalog, onClose, onDetails }) {
  const state = { category: 'All', query: '', list: [], index: 0 };

  function tiles() {
    return Array.from(root.querySelectorAll('.psn-tile'));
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
    const grid = root.querySelector('.psn-grid');
    const miss = root.querySelector('.psn-miss');
    if (!grid) return;
    grid.innerHTML = state.list
      .map(
        (game, position) =>
          `<button class="psn-tile${position === state.index ? ' is-selected' : ''}" type="button" data-psn-game="${esc(game.id)}" aria-label="${esc(game.title)}">
            <span class="psn-tile-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
            <span class="psn-tile-name">${esc(game.title)}</span>
            <span class="psn-tile-meta">${esc(game.genre)} \u00b7 ${game.year}</span>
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
    root.querySelectorAll('.psn-tab').forEach((tab) => {
      const on = tab.dataset.psnCat === state.category;
      tab.classList.toggle('is-on', on);
      tab.setAttribute('aria-selected', String(on));
    });
  }

  function markup() {
    if (catalog.empty) {
      return `<section class="psn-store psn-store--empty" aria-label="${esc(catalog.name)}">
        <header class="psn-head">
          <p class="psn-brand">PlayStation<span>Store</span></p>
          <button class="psn-close" type="button" data-psn-close aria-label="Close the store">&#10005;</button>
        </header>
        <div class="psn-none" role="status">
          <p class="psn-none-title">This store is empty</p>
          <p class="psn-none-text">No ${esc(entry.name)} games are in the catalog yet.</p>
        </div>
      </section>`;
    }
    return `<section class="psn-store" aria-label="${esc(catalog.name)}">
      <header class="psn-head">
        <p class="psn-brand">PlayStation<span>Store</span></p>
        <label class="psn-find">
          <span class="psn-find-label">Search</span>
          <input class="psn-find-input" type="search" placeholder="Search the PlayStation Store" autocomplete="off" spellcheck="false" aria-label="Search the PlayStation Store">
        </label>
        <button class="psn-close" type="button" data-psn-close aria-label="Close the store">&#10005;</button>
      </header>
      <div class="psn-features" aria-label="Featured games">
        ${catalog.featured
          .map(
            (game) => `<button class="psn-feature" type="button" data-psn-game="${esc(game.id)}">
              <span class="psn-feature-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
              <span class="psn-feature-copy">
                <em class="psn-feature-genre">${esc(game.genre)}</em>
                <strong class="psn-feature-name">${esc(game.title)}</strong>
                <span class="psn-feature-meta">${esc(game.developer)} \u00b7 ${game.year}</span>
              </span>
            </button>`
          )
          .join('')}
      </div>
      <div class="psn-tabs" role="tablist" aria-label="Categories">
        ${['All', ...catalog.categories]
          .map((name) => `<button class="psn-tab" type="button" role="tab" data-psn-cat="${esc(name)}">${esc(name)}</button>`)
          .join('')}
      </div>
      <div class="psn-grid" role="listbox" aria-label="Games"></div>
      <p class="psn-miss" role="status" hidden></p>
      <p class="psn-hint">Arrows browse &#183; Tab categories &#183; Enter details &#183; Esc back</p>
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
    if (target.closest('[data-psn-close]')) { onClose(); return; }
    const tab = target.closest('[data-psn-cat]');
    if (tab) { state.category = tab.dataset.psnCat; state.index = 0; paint(); return; }
    const feature = target.closest('.psn-feature');
    if (feature) { choose(catalog.games.find((game) => game.id === feature.dataset.psnGame)); return; }
    const tile = target.closest('.psn-tile');
    if (tile) choose(state.list.find((item) => item.id === tile.dataset.psnGame));
  });

  const input = root.querySelector('.psn-find-input');
  if (input) input.addEventListener('input', () => { state.query = input.value; state.index = 0; paint(); });

  return {
    handleKey,
    handlePad,
    destroy() {},
  };
}
