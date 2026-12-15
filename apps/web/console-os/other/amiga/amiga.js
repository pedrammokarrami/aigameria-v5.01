// Amiga environment: the Workbench. A blue title bar over a grey desktop
// with drawer icons on a grid; the selected drawer opens in orange.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

function columns() {
  return window.innerWidth <= 700 ? 2 : 3;
}

export function mountAmiga({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-amiga" tabindex="-1">
      <div class="am-screen">
        <header class="am-bar">
          <span class="am-bar-title">Workbench release 1.3</span>
          <span class="am-bar-side">
            <button class="env-search am-search" type="button" data-kit="search">SEARCH</button>
            <time class="env-clock am-clock"></time>
          </span>
        </header>
        <div class="am-icons">
          ${games
            .map(
              (game, i) => `<button class="am-icon" type="button" data-index="${i}">
                <span class="am-drawer" aria-hidden="true"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="am-icon-label">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
      <p class="env-hint">Arrows select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-amiga');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.am-icon').forEach((icon, position) => {
      const on = position === index;
      icon.classList.toggle('is-selected', on);
      icon.setAttribute('aria-current', on ? 'true' : 'false');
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
    const icon = event.target.closest('.am-icon');
    if (!icon) return;
    const next = Number(icon.dataset.index);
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
