// Wall-wide search: one overlay over the dimmed wall that searches the games
// of every console at once, grouped by family. Picking a result opens that
// console straight onto the chosen game.

import { loadEveryConsole, loadMobileCatalog } from '../game-library/catalog-source.js';
import { coverFor } from '../game-library/cover-art.js';
import { isFavourite } from '../game-library/favourites.js';
import { glyphFor, escapeHtml } from '../console-catalog/logos.js';

const MAGNIFIER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
  <circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/>
</svg>`;

export function createWallSearch({ root, catalog, canStart, onPick, onNotice }) {
  let built = false;
  let items = [];
  let results = [];
  let index = 0;
  let active = false;

  const overlay = document.createElement('div');
  overlay.className = 'wall-search';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wall-search-backdrop" data-ws="close"></div>
    <section class="wall-search-panel" role="dialog" aria-modal="true" aria-label="Search all consoles">
      <header class="wall-search-head">
        <span class="wall-search-glyph" aria-hidden="true">${MAGNIFIER}</span>
        <input class="wall-search-input" type="search" placeholder="Search games on every console" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="Search games on every console">
        <button class="wall-search-close" type="button" data-ws="close" aria-label="Close search">Esc</button>
      </header>
      <p class="wall-search-meta" aria-live="polite"></p>
      <div class="wall-search-results" role="listbox" aria-label="Search results"></div>
      <p class="wall-search-empty" hidden>No game on any console matches that search.</p>
    </section>`;
  root.appendChild(overlay);

  const input = overlay.querySelector('.wall-search-input');
  const meta = overlay.querySelector('.wall-search-meta');
  const list = overlay.querySelector('.wall-search-results');
  const empty = overlay.querySelector('.wall-search-empty');

  async function build() {
    if (built) return;
    const next = [];
    function push(entry, games, covers) {
      (games || []).forEach((game) => {
        next.push({
          entry,
          game,
          cover: (covers && covers.get(game.id)) || '',
          haystack: [
            game.title,
            game.genre,
            game.category,
            game.developer,
            game.publisher,
            game.year,
            entry.name,
            entry.label,
            entry.maker,
          ]
            .join(' ')
            .toLowerCase(),
        });
      });
    }
    // Every console's games come from the one catalog source the console
    // itself reads, so search can never find a game the store does not have.
    const catalogs = await loadEveryConsole(catalog.consoles);
    catalogs.forEach((item) => push(item.entry, item.games, item.covers));
    // The mobile-only games belong to no console: their own group, named as
    // what they are, never placed under a console they did not ship on.
    try {
      const mobile = await loadMobileCatalog();
      push(mobile.entry, mobile.games, mobile.covers);
    } catch (error) {
      /* a mobile group that cannot be read leaves the console results */
    }
    items = next;
    built = true;
  }

  function rowMarkup(item, position) {
    if (!item.cover) item.cover = coverFor(item.game, item.entry);
    const on = position === index;
    return `<button class="ws-row${on ? ' is-active' : ''}" type="button" role="option" data-index="${position}" aria-selected="${on}" style="--ws-accent:${escapeHtml(item.entry.accent)}">
      <img class="ws-thumb" src="${item.cover}" alt="" draggable="false">
      <span class="ws-row-text">
        <strong class="ws-title">${isFavourite(item.entry.id, item.game.id) ? '<span class="ws-star" role="img" aria-label="Favourite">\u2605</span> ' : ''}${escapeHtml(item.game.title)}</strong>
        <em class="ws-year">${escapeHtml(String(item.game.year || ''))}</em>
      </span>
      <span class="ws-pill">${escapeHtml(item.entry.label || item.entry.name)}</span>
    </button>`;
  }

  function groupsMarkup() {
    const byFamily = new Map();
    results.forEach((item, position) => {
      const id = item.entry.family;
      if (!byFamily.has(id)) byFamily.set(id, []);
      byFamily.get(id).push({ item, position });
    });
    const families = catalog.families.slice();
    if (byFamily.has('mobile')) {
      families.push({ id: 'mobile', label: 'Mobile (iOS / Android)', accent: '#7ad0ff', brand: 'other' });
    }
    return families
      .filter((family) => byFamily.has(family.id))
      .map((family) => {
        const rows = byFamily.get(family.id);
        return `<section class="ws-group" aria-label="${escapeHtml(family.label)}">
          <h2 class="ws-group-title">
            <span class="ws-group-glyph" style="color:${escapeHtml(family.accent)}" aria-hidden="true">${glyphFor(family.brand)}</span>
            <span>${escapeHtml(family.label)}</span>
            <em class="ws-group-count">${rows.length}</em>
          </h2>
          <div class="ws-rows" role="presentation">
            ${rows.map(({ item, position }) => rowMarkup(item, position)).join('')}
          </div>
        </section>`;
      })
      .join('');
  }

  function highlight(scroll = true) {
    list.querySelectorAll('.ws-row').forEach((row) => {
      const on = Number(row.dataset.index) === index;
      row.classList.toggle('is-active', on);
      row.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && scroll) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function render(query) {
    const needle = String(query || '').trim().toLowerCase();
    results = needle ? items.filter((item) => item.haystack.includes(needle)) : items.slice();
    index = 0;
    list.innerHTML = groupsMarkup();
    empty.hidden = results.length > 0;
    if (results.length) {
      const consoles = new Set(results.map((item) => item.entry.id)).size;
      meta.textContent = `${results.length} ${results.length === 1 ? 'game' : 'games'} on ${consoles} ${
        consoles === 1 ? 'console' : 'consoles'
      }`;
    } else {
      meta.textContent = `Searched ${items.length} games on ${catalog.consoles.length} consoles`;
    }
    highlight(false);
  }

  function move(delta) {
    if (!results.length) return;
    index = (index + delta + results.length) % results.length;
    highlight(true);
  }

  function activate(position = index) {
    const item = results[position];
    if (!item) return;
    if (item.entry.id === 'mobile') {
      onNotice(`${item.game.title} is on iOS and Android; the wall has no mobile console.`);
      return;
    }
    if (!canStart(item.entry)) {
      onNotice(`${item.entry.name} is in the catalog, but its interface is still in development.`);
      return;
    }
    close();
    onPick(item.entry, item.game);
  }

  async function open() {
    if (active || !catalog) return;
    active = true;
    overlay.hidden = false;
    root.classList.add('wall--searching');
    input.value = '';
    // Focus inside the opening gesture so iOS raises the keyboard.
    input.focus();
    try {
      await build();
    } catch (error) {
      close();
      onNotice('The game library could not be loaded for search.');
      return;
    }
    if (!active) return;
    render('');
  }

  function close() {
    if (!active) return;
    active = false;
    overlay.hidden = true;
    root.classList.remove('wall--searching');
    input.blur();
  }

  function handleKey(event) {
    if (!active) return false;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    return true;
  }

  function handlePad(name) {
    if (!active) return false;
    if (name === 'up') move(-1);
    else if (name === 'down') move(1);
    else if (name === 'a' || name === 'start') activate();
    else if (name === 'b' || name === 'back') close();
    return true;
  }

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activate();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });

  overlay.addEventListener('click', (event) => {
    if (event.target.closest('[data-ws="close"]')) {
      close();
      return;
    }
    const row = event.target.closest('.ws-row');
    if (row) activate(Number(row.dataset.index));
  });

  return {
    open,
    close,
    handleKey,
    handlePad,
    get isOpen() {
      return active;
    },
  };
}
