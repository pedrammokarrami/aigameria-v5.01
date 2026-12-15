// PC Gaming Desktop environment: a wallpaper, a taskbar and a centered
// library window whose shortcuts are arranged in a four-column icon grid.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const COLUMNS = 4;

export function mountPcDesktop({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-pcdesktop" tabindex="-1">
      <div class="pc-wallpaper" aria-hidden="true"></div>
      <section class="pc-window" aria-label="Games library">
        <header class="pc-titlebar">
          <span class="pc-titlebar-name">Games &#8212; Library</span>
          <span class="pc-titlebar-side">
            <button class="env-search pc-search" type="button" data-kit="search">Search</button>
            <span class="pc-titlebar-btns" aria-hidden="true"><i></i><i></i><i></i></span>
          </span>
        </header>
        <div class="pc-icons" role="list">
          ${games
            .map(
              (game, i) => `<button class="pc-icon" type="button" role="listitem" data-index="${i}">
                <span class="pc-icon-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="pc-icon-label">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
        <footer class="pc-statusbar">${games.length} objects</footer>
      </section>
      <footer class="pc-taskbar">
        <span class="pc-start">Start</span>
        <span class="pc-task is-on">Games &#8212; Library</span>
        <time class="env-clock pc-clock"></time>
      </footer>
      <p class="env-hint">Arrows move &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-pcdesktop');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.pc-icon').forEach((icon, position) => {
      const on = position === index;
      icon.classList.toggle('is-selected', on);
      icon.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const icon = event.target.closest('.pc-icon');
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
