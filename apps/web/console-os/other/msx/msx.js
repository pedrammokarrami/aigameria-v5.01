// MSX environment: a deep blue BASIC screen with one white-bordered window
// holding the game list and a preview panel.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountMsx({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-msx" tabindex="-1">
      <header class="env-top msx-top">
        <span class="env-logo msx-brand">MSX</span>
        <div class="env-top-side">
          <button class="env-search msx-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="msx-window">
        <div class="msx-window-bar">MSX BASIC &#183; DISK 1</div>
        <div class="msx-window-body">
          <ul class="msx-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="msx-game" type="button" data-index="${i}">
                  <span class="msx-cursor" aria-hidden="true">&#9654;</span>
                  <span>${esc(game.title)}</span>
                </button></li>`
              )
              .join('')}
          </ul>
          <aside class="msx-preview" aria-hidden="true">
            <span class="msx-preview-art"><img class="msx-preview-img" alt="" draggable="false"></span>
            <p class="msx-preview-title"></p>
            <p class="msx-preview-meta"></p>
          </aside>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-msx');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.msx-preview-img'),
    title: host.querySelector('.msx-preview-title'),
    meta: host.querySelector('.msx-preview-meta'),
  };

  function apply() {
    host.querySelectorAll('.msx-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.title.textContent = game.title;
      el.meta.textContent = `${game.genre} \u00b7 ${game.year}`;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.msx-game');
    if (!button) return;
    const next = Number(button.dataset.index);
    if (next === index) kit.openDetails(games[index]);
    else select(next);
  });

  const ctl = attachConsole({
    host,
    kit,
    onExit,
    clockEl: host.querySelector('.env-clock'),
    move(direction) {
      if (direction === 'up') select(index - 1);
      else if (direction === 'down') select(index + 1);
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
