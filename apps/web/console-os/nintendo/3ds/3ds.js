// Nintendo 3DS environment: the dual screen home menu. The widescreen top
// shows the selected game's banner; the bottom touch screen carries the
// rounded tile grid and the page dots.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

function columns() {
  return window.innerWidth <= 700 ? 4 : 5;
}

export function mountThreeDs({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-3ds" tabindex="-1">
      <section class="threeds-top" aria-hidden="true">
        <img class="threeds-banner" alt="" draggable="false">
        <div class="threeds-top-copy">
          <p class="threeds-brand">Nintendo 3DS</p>
          <h2 class="threeds-title"></h2>
          <p class="threeds-meta"></p>
        </div>
        <time class="env-clock threeds-clock"></time>
      </section>
      <section class="threeds-bottom" aria-label="${esc(entry.name)} home menu">
        <div class="threeds-bar">
          <span class="threeds-bar-title">Home Menu</span>
          <div class="threeds-bar-side">
            <button class="env-search" type="button" data-kit="search">Search</button>
            <span class="threeds-pages" aria-hidden="true"><i class="is-on"></i><i></i><i></i></span>
          </div>
        </div>
        <div class="threeds-grid">
          ${games
            .map(
              (game, i) => `<button class="threeds-tile" type="button" data-index="${i}">
                <span class="threeds-tile-frame"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="threeds-tile-label">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </section>
      <p class="env-hint">Arrows select &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-3ds');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    banner: host.querySelector('.threeds-banner'),
    title: host.querySelector('.threeds-title'),
    meta: host.querySelector('.threeds-meta'),
  };

  function apply() {
    host.querySelectorAll('.threeds-tile').forEach((tile, position) => {
      const on = position === index;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.banner.src = covers.get(game.id);
      el.title.textContent = game.title;
      el.meta.textContent = `${game.genre} \u00b7 ${game.year} \u00b7 ${game.developer}`;
    }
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
    const tile = event.target.closest('.threeds-tile');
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
