// The SEGA Legacy Catalog: a retro blue catalogue in a monospace face, a
// row of marquee cards with a double border, boxed category tabs across
// and a grid of chunky cartridge tiles.

import { esc } from '../console-themes/console-kit.js';

export function createSegaLegacy({ root, entry, catalog, onClose, onDetails }) {
  const state = { category: 'All', query: '', list: [], index: 0 };

  function tiles() {
    return Array.from(root.querySelectorAll('.slc-tile'));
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
    const grid = root.querySelector('.slc-grid');
    const miss = root.querySelector('.slc-miss');
    if (!grid) return;
    grid.innerHTML = state.list
      .map(
        (game, position) =>
          `<button class="slc-tile${position === state.index ? ' is-selected' : ''}" type="button" data-slc-game="${esc(game.id)}" aria-label="${esc(game.title)}">
            <span class="slc-tile-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
            <span class="slc-tile-name">${esc(game.title)}</span>
            <span class="slc-tile-meta">${esc(game.genre)} // ${game.year}</span>
          </button>`
      )
      .join('');
    if (miss) {
      miss.hidden = state.list.length > 0;
      miss.textContent =
        state.category === 'All'
          ? 'NO GAMES MATCH THAT SEARCH'
          : `NO ${state.category.toUpperCase()} GAMES MATCH THAT SEARCH`;
    }
    root.querySelectorAll('.slc-tab').forEach((tab) => {
      const on = tab.dataset.slcCat === state.category;
      tab.classList.toggle('is-on', on);
      tab.setAttribute('aria-selected', String(on));
    });
  }

  function markup() {
    if (catalog.empty) {
      return `<section class="slc-catalog slc-catalog--empty" aria-label="${esc(catalog.name)}">
        <header class="slc-head">
          <p class="slc-brand">SEGA<span>LEGACY CATALOG</span></p>
          <button class="slc-close" type="button" data-slc-close aria-label="Close the catalog">&#10005;</button>
        </header>
        <div class="slc-none" role="status">
          <p class="slc-none-title">CATALOG EMPTY</p>
          <p class="slc-none-text">NO ${esc(entry.name.toUpperCase())} GAMES ARE IN THE CATALOG YET</p>
        </div>
      </section>`;
    }
    return `<section class="slc-catalog" aria-label="${esc(catalog.name)}">
      <header class="slc-head">
        <p class="slc-brand">SEGA<span>LEGACY CATALOG</span></p>
        <label class="slc-find">
          <input class="slc-find-input" type="search" placeholder="SEARCH THE CATALOG" autocomplete="off" spellcheck="false" aria-label="Search the legacy catalog">
        </label>
        <button class="slc-close" type="button" data-slc-close aria-label="Close the catalog">&#10005;</button>
      </header>
      <div class="slc-marquee" aria-label="Featured games">
        ${catalog.featured
          .map(
            (game) => `<button class="slc-marquee-card" type="button" data-slc-game="${esc(game.id)}">
              <span class="slc-marquee-art"><img src="${catalog.covers.get(game.id) || ''}" alt="" draggable="false"></span>
              <span class="slc-marquee-copy">
                <em class="slc-marquee-genre">${esc(game.genre)}</em>
                <strong class="slc-marquee-name">${esc(game.title)}</strong>
                <span class="slc-marquee-meta">${esc(game.developer)} // ${game.year}</span>
              </span>
            </button>`
          )
          .join('')}
      </div>
      <div class="slc-tabs" role="tablist" aria-label="Categories">
        ${['All', ...catalog.categories]
          .map((name) => `<button class="slc-tab" type="button" role="tab" data-slc-cat="${esc(name)}">${esc(name).toUpperCase()}</button>`)
          .join('')}
      </div>
      <div class="slc-grid" role="listbox" aria-label="Games"></div>
      <p class="slc-miss" role="status" hidden></p>
      <p class="slc-hint">ARROWS BROWSE &#183; TAB CATEGORIES &#183; ENTER DETAILS &#183; ESC BACK</p>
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
    if (target.closest('[data-slc-close]')) { onClose(); return; }
    const tab = target.closest('[data-slc-cat]');
    if (tab) { state.category = tab.dataset.slcCat; state.index = 0; paint(); return; }
    const feature = target.closest('.slc-marquee-card');
    if (feature) { choose(catalog.games.find((game) => game.id === feature.dataset.slcGame)); return; }
    const tile = target.closest('.slc-tile');
    if (tile) choose(state.list.find((item) => item.id === tile.dataset.slcGame));
  });

  const input = root.querySelector('.slc-find-input');
  if (input) input.addEventListener('input', () => { state.query = input.value; state.index = 0; paint(); });

  return {
    handleKey,
    handlePad,
    destroy() {},
  };
}
