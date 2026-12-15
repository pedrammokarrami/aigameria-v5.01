// Steam Big Picture environment: the ten-foot television layout, with the
// Library tab above a three-column wall of large tiles.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const COLUMNS = 3;

export function mountSteamBigPicture({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-steambigpicture" tabindex="-1">
      <header class="env-top bp-top">
        <span class="env-logo bp-brand">steam <b>BIG PICTURE</b></span>
        <span class="env-top-side">
          <button class="env-search bp-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <nav class="bp-tabs" aria-label="Big Picture sections">
        <span class="is-on">Library</span>
        <span>Store</span>
        <span>Community</span>
      </nav>
      <div class="bp-grid" role="list">
        ${games
          .map(
            (game, i) => `<button class="bp-tile" type="button" role="listitem" data-index="${i}">
              <img src="${covers.get(game.id)}" alt="" draggable="false">
              <span class="bp-tile-text">
                <strong>${esc(game.title)}</strong>
                <em>${esc(game.genre)}</em>
              </span>
            </button>`
          )
          .join('')}
      </div>
      <p class="env-hint">Arrows move &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-steambigpicture');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.bp-tile').forEach((tile, position) => {
      const on = position === index;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) tile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const tile = event.target.closest('.bp-tile');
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
    move(direction) {
      if (direction === 'left') select(index - 1);
      else if (direction === 'right') select(index + 1);
      else if (direction === 'up') select(index - COLUMNS);
      else if (direction === 'down') select(index + COLUMNS);
    },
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
