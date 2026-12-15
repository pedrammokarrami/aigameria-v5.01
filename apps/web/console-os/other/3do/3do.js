// 3DO environment: pink and teal tiles on deep indigo under the 3DO mark.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

function columns() {
  return window.innerWidth <= 700 ? 2 : 3;
}

export function mountThreeDo({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-3do" tabindex="-1">
      <header class="env-top">
        <span class="env-logo t3-brand">3DO <i>INTERACTIVE MULTIPLAYER</i></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="t3-grid">
        ${games
          .map(
            (game, i) => `<button class="t3-tile" type="button" data-index="${i}">
              <span class="t3-tile-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="t3-tile-label">${esc(game.title)}</span>
            </button>`
          )
          .join('')}
      </div>
      <p class="env-hint">Arrows select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-3do');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.t3-tile').forEach((tile, position) => {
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
    const cols = columns();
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
    const tile = event.target.closest('.t3-tile');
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
