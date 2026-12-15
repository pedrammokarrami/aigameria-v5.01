// Atari Jaguar environment: tall red-framed cartridges in a four-wide
// grid under the gold 64-BIT badge.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

function columns() {
  return window.innerWidth <= 700 ? 2 : 4;
}

export function mountJaguar({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-jaguar" tabindex="-1">
      <header class="env-top">
        <span class="env-logo jag-brand"><b>64-BIT</b>ATARI JAGUAR</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="jag-grid">
        ${games
          .map(
            (game, i) => `<button class="jag-cart" type="button" data-index="${i}">
              <span class="jag-cart-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="jag-cart-label">${esc(game.title)}</span>
            </button>`
          )
          .join('')}
      </div>
      <p class="env-hint">Arrows select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-jaguar');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.jag-cart').forEach((cart, position) => {
      const on = position === index;
      cart.classList.toggle('is-selected', on);
      cart.setAttribute('aria-current', on ? 'true' : 'false');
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
    const cart = event.target.closest('.jag-cart');
    if (!cart) return;
    const next = Number(cart.dataset.index);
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
