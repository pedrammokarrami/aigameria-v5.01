// Sega 32X environment: red and blue slanted tiles in a tight grid under a
// big angular 32X mark. Two colours, sharp corners, high definition 1994.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSega32x({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-sega32x" tabindex="-1">
      <header class="env-top">
        <span class="env-logo x32-brand"><b>32X</b>SEGA <i>SUPER 32-BIT</i></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="x32-body">
        <div class="x32-grid">
          ${games
            .map(
              (game, i) => `<button class="x32-tile${i % 2 ? ' x32-tile--blue' : ''}" type="button" data-index="${i}">
                <span class="x32-inner">
                  <span class="x32-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="x32-label">${esc(game.title)}</span>
                </span>
              </button>`
            )
            .join('')}
        </div>
      </div>
      <p class="env-hint">Arrows select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-sega32x');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.x32-tile').forEach((tile, position) => {
      const on = position === index;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  function move(direction) {
    const cols = 2;
    const row = Math.floor(index / cols);
    const col = index % cols;
    if (direction === 'left' || direction === 'right') {
      const nextCol = Math.max(0, Math.min(cols - 1, col + (direction === 'left' ? -1 : 1)));
      const next = row * cols + nextCol;
      if (next < games.length) select(next);
    } else if (direction === 'up') {
      if (index - cols >= 0) select(index - cols);
    } else if (direction === 'down') {
      if (index + cols < games.length) select(index + cols);
    }
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const tile = event.target.closest('.x32-tile');
    if (!tile) return;
    const next = Number(tile.dataset.index);
    if (next === index) kit.openDetails(games[index]);
    else select(next);
  });

  const ctl = attachConsole({
    host,
    kit,
    onExit,
    clockEl: host.querySelector('.env-clock'),
    move,
    confirm() {
      kit.openDetails(games[index]);
    },
  });

  apply();

  return {
    setActive(active) {
      ctl.setActive(active);
    },
    refocus() {
      kit.closeAll();
      ctl.resume();
      apply();
    },
    destroy() {
      ctl.destroy();
      kit.destroy();
      root.innerHTML = '';
    },
  };
}
