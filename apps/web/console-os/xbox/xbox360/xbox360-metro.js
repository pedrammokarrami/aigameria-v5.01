// Xbox 360 Metro dashboard: one long horizontal strip of panels (Recent,
// Games, Media, Settings). Left and right walk tile by tile across the
// strip and the track slides to keep the focused tile in view; up and down
// jump between panels. The Games panel holds the Xbox 360 library.

import { esc } from './xbox360-markup.js';

export function createMetro({ host, games, covers, actions }) {
  const feature = games[0] || null;
  const panels = [
    {
      id: 'recent',
      title: 'Recent',
      tiles: [
        ...(feature ? [{ type: 'feature', game: feature, label: feature.title, note: feature.genre }] : []),
        { type: 'mock', label: 'Friends', note: '3 online' },
        { type: 'mock', label: 'Achievements', note: '12,480 G' },
        { type: 'mock', label: 'Music', note: 'Now playing' },
      ],
    },
    {
      id: 'games',
      title: 'Games',
      tiles: games.map((game) => ({ type: 'game', game, label: game.title, note: game.genre })),
    },
    {
      id: 'media',
      title: 'Media',
      tiles: [
        { type: 'mock', label: 'Video', note: 'Rentals' },
        { type: 'mock', label: 'Photos', note: 'Slideshow' },
      ],
    },
    {
      id: 'settings',
      title: 'Settings',
      tiles: [
        { type: 'mock', label: 'Display', note: '1080p' },
        { type: 'mock', label: 'System', note: 'Console info' },
      ],
    },
  ];

  const tiles = [];
  panels.forEach((panel, panelIndex) => {
    panel.tiles.forEach((tile) => tiles.push({ ...tile, panel: panelIndex }));
  });
  const gamesPanel = Math.max(0, panels.findIndex((panel) => panel.id === 'games'));
  const state = { tile: Math.max(0, tiles.findIndex((tile) => tile.panel === gamesPanel)), };

  function tileMarkup(tile, flatIndex) {
    if (tile.type === 'feature' || tile.type === 'game') {
      return `<button class="mt-tile mt-tile--${tile.type}" type="button" data-index="${flatIndex}">
        <img src="${covers.get(tile.game.id)}" alt="" draggable="false">
        <span class="mt-tile-copy"><strong>${esc(tile.label)}</strong><em>${esc(tile.note)}</em></span>
      </button>`;
    }
    return `<button class="mt-tile mt-tile--mock" type="button" data-index="${flatIndex}">
      <span class="mt-tile-glyph" aria-hidden="true">${esc(tile.label.slice(0, 2).toUpperCase())}</span>
      <span class="mt-tile-copy"><strong>${esc(tile.label)}</strong><em>${esc(tile.note)}</em></span>
    </button>`;
  }

  let flatIndex = 0;
  const panelsMarkup = panels
    .map(
      (panel) => `<section class="mt-panel" data-panel="${esc(panel.id)}">
        <h2 class="mt-panel-title">${esc(panel.title)}</h2>
        <div class="mt-tiles mt-tiles--${esc(panel.id)}">
          ${panel.tiles.map((tile) => tileMarkup(tile, flatIndex++)).join('')}
        </div>
      </section>`
    )
    .join('');

  host.innerHTML = `
    <div class="mt" role="group" aria-label="Xbox 360 Metro dashboard">
      <div class="mt-viewport">
        <div class="mt-strip">${panelsMarkup}</div>
      </div>
      <div class="mt-dots" aria-hidden="true">${panels.map(() => '<span class="mt-dot"></span>').join('')}</div>
    </div>`;

  const root = host.querySelector('.mt');
  const viewport = root.querySelector('.mt-viewport');
  const strip = root.querySelector('.mt-strip');

  function apply() {
    root.querySelectorAll('.mt-tile').forEach((tileEl, position) => {
      const on = position === state.tile;
      tileEl.classList.toggle('is-selected', on);
      tileEl.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const tileEl = root.querySelector('.mt-tile.is-selected');
    if (tileEl) {
      const center = tileEl.offsetLeft + tileEl.offsetWidth / 2 - viewport.clientWidth / 2;
      const maxShift = Math.max(0, strip.scrollWidth - viewport.clientWidth);
      const shift = Math.max(0, Math.min(maxShift, center));
      strip.style.transform = `translate3d(${-Math.round(shift)}px, 0, 0)`;
    }
    const panelIndex = tiles[state.tile] ? tiles[state.tile].panel : 0;
    root.querySelectorAll('.mt-dot').forEach((dot, position) => {
      dot.classList.toggle('is-on', position === panelIndex);
    });
  }

  function setTile(index) {
    const next = Math.max(0, Math.min(tiles.length - 1, index));
    if (next === state.tile) return;
    state.tile = next;
    apply();
  }

  function jumpPanel(direction) {
    const current = tiles[state.tile] ? tiles[state.tile].panel : 0;
    const nextPanel = Math.max(0, Math.min(panels.length - 1, current + direction));
    if (nextPanel === current) return;
    const first = tiles.findIndex((tile) => tile.panel === nextPanel);
    if (first >= 0) {
      state.tile = first;
      apply();
    }
  }

  function confirm() {
    const tile = tiles[state.tile];
    if (!tile) return;
    if (tile.game) actions.openDetails(tile.game);
    else actions.toast(`${tile.label} \u2014 Metro shell preview`);
  }

  root.addEventListener('click', (event) => {
    const tileEl = event.target.closest('.mt-tile');
    if (!tileEl) return;
    const index = Number(tileEl.dataset.index);
    if (index === state.tile) confirm();
    else setTile(index);
  });

  apply();

  return {
    move(direction) {
      if (direction === 'left') setTile(state.tile - 1);
      else if (direction === 'right') setTile(state.tile + 1);
      else if (direction === 'up') jumpPanel(-1);
      else if (direction === 'down') jumpPanel(1);
    },
    confirm,
    back() {
      const current = tiles[state.tile] ? tiles[state.tile].panel : 0;
      if (current !== gamesPanel) {
        jumpPanel(gamesPanel - current);
        return true;
      }
      return false;
    },
    destroy() {},
  };
}
