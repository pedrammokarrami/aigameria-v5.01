// Xbox 360 NXE dashboard: the avatar panel with the gamertag beside a grid
// of large tiles. Up, down, left and right move between the tiles, the
// Game Library tile opens the Xbox 360 game list, and left or back returns
// from the list to the tiles.

import { esc } from './xbox360-markup.js';

const AVATAR = `<svg viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#2f3a33" stroke="#7bd44b" stroke-width="2"/>
  <circle cx="24" cy="19" r="8" fill="#cfe6c2"/>
  <path d="M9 42c3-8 8-12 15-12s12 4 15 12" fill="#9bd96a"/>
</svg>`;

export function createNxe({ host, games, covers, actions }) {
  const feature = games[0] || null;
  const tiles = [
    { id: 'spotlight', label: 'Spotlight', game: feature },
    { id: 'library', label: 'Game Library', action: 'library' },
    { id: 'marketplace', label: 'Marketplace', note: 'Games and add-ons' },
    { id: 'video', label: 'Video', note: 'Movies and shows' },
    { id: 'social', label: 'Social', note: 'Friends and messages' },
    { id: 'settings', label: 'Settings', note: 'Console and profile' },
  ];
  const state = { view: 'tiles', tile: 0, game: 0 };

  host.innerHTML = `
    <div class="nxe" data-view="tiles">
      <div class="nxe-board">
        <div class="nxe-avatar-panel">
          <span class="nxe-avatar" aria-hidden="true">${AVATAR}</span>
          <strong class="nxe-gamertag">Aigameria</strong>
          <span class="nxe-gamerscore">Gamerscore 12,480</span>
        </div>
        <div class="nxe-tiles">
          ${tiles
            .map((tile, index) => {
              const note = tile.note || (tile.game ? tile.game.title : '');
              return `<button class="nxe-tile nxe-tile--${esc(tile.id)}" type="button" data-index="${index}">
                ${tile.game ? `<img class="nxe-tile-art" src="${covers.get(tile.game.id)}" alt="" draggable="false">` : ''}
                <span class="nxe-tile-label">${esc(tile.label)}</span>
                ${note ? `<span class="nxe-tile-note">${esc(note)}</span>` : ''}
              </button>`;
            })
            .join('')}
        </div>
        <section class="nxe-library" aria-label="Game library">
          <header class="nxe-library-head"><h2>Game Library</h2><span>${games.length} games</span></header>
          <ul class="nxe-games" role="list">
            ${games
              .map(
                (game, index) => `<li><button class="nxe-game" type="button" data-index="${index}">
                  <span class="nxe-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="nxe-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
        </section>
      </div>
    </div>`;

  const root = host.querySelector('.nxe');

  function columns() {
    return window.innerWidth <= 700 ? 2 : 3;
  }

  function apply() {
    root.dataset.view = state.view;
    root.querySelectorAll('.nxe-tile').forEach((tileEl, position) => {
      const on = state.view === 'tiles' && position === state.tile;
      tileEl.classList.toggle('is-selected', on);
      tileEl.setAttribute('aria-current', on ? 'true' : 'false');
    });
    root.querySelectorAll('.nxe-game').forEach((gameEl, position) => {
      const on = state.view === 'library' && position === state.game;
      gameEl.classList.toggle('is-selected', on);
      gameEl.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (state.view === 'library') {
      const selected = root.querySelector('.nxe-game.is-selected');
      const list = root.querySelector('.nxe-games');
      if (selected && list) {
        const top = selected.offsetTop;
        const bottom = top + selected.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
      }
    }
  }

  function setView(view) {
    state.view = view;
    apply();
  }

  function setTile(index) {
    const next = Math.max(0, Math.min(tiles.length - 1, index));
    if (next === state.tile) return;
    state.tile = next;
    apply();
  }

  function setGame(index) {
    const next = Math.max(0, Math.min(games.length - 1, index));
    if (next === state.game) return;
    state.game = next;
    apply();
  }

  function confirm() {
    if (state.view === 'library') {
      const game = games[state.game];
      if (game) actions.openDetails(game);
      return;
    }
    const tile = tiles[state.tile];
    if (!tile) return;
    if (tile.action === 'library') setView('library');
    else if (tile.game) actions.openDetails(tile.game);
    else actions.toast(`${tile.label} \u2014 NXE shell preview`);
  }

  root.addEventListener('click', (event) => {
    const tileEl = event.target.closest('.nxe-tile');
    if (tileEl) {
      if (state.view !== 'tiles') {
        state.view = 'tiles';
      }
      const index = Number(tileEl.dataset.index);
      if (index === state.tile) {
        confirm();
      } else {
        state.tile = index;
        apply();
      }
      return;
    }
    const gameEl = event.target.closest('.nxe-game');
    if (gameEl) {
      const index = Number(gameEl.dataset.index);
      if (state.view === 'library' && index === state.game) {
        confirm();
      } else {
        state.view = 'library';
        state.game = index;
        apply();
      }
    }
  });

  apply();

  return {
    move(direction) {
      if (state.view === 'library') {
        if (direction === 'up') setGame(state.game - 1);
        else if (direction === 'down') setGame(state.game + 1);
        return;
      }
      const cols = columns();
      if (direction === 'left' || direction === 'right') {
        const row = Math.floor(state.tile / cols);
        const col = state.tile % cols;
        const nextCol = Math.max(0, Math.min(cols - 1, col + (direction === 'left' ? -1 : 1)));
        const next = Math.min(tiles.length - 1, row * cols + nextCol);
        if (next !== state.tile) setTile(next);
      } else if (direction === 'up') {
        const next = state.tile - cols;
        if (next >= 0) setTile(next);
      } else if (direction === 'down') {
        const next = state.tile + cols;
        if (next < tiles.length) setTile(next);
      }
    },
    confirm,
    back() {
      if (state.view === 'library') {
        setView('tiles');
        return true;
      }
      return false;
    },
    destroy() {},
  };
}
