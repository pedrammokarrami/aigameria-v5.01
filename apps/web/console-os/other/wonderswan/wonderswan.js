// WonderSwan environment: a slim portrait handheld. The tall LCD holds the
// game list; the clock and search sit on its bottom edge.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountWonderSwan({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-wonderswan" tabindex="-1">
      <div class="ws-device">
        <span class="ws-brand">WONDERSWAN</span>
        <div class="ws-lcd">
          <ul class="ws-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="ws-game" type="button" data-index="${i}">
                  <span class="ws-cursor" aria-hidden="true">&#9654;</span>
                  <span>${esc(game.title)}</span>
                </button></li>`
              )
              .join('')}
          </ul>
          <div class="ws-lcd-foot">
            <time class="env-clock"></time>
            <button class="env-search ws-search" type="button" data-kit="search">SEARCH</button>
          </div>
        </div>
        <span class="ws-led" aria-hidden="true"></span>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-wonderswan');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.ws-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.ws-game');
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
