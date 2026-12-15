// GameCube environment: a turning indigo cube beside a vertical Play menu
// of game titles. The cube never stops turning while you browse.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountGamecube({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gamecube" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">Nintendo <b>GameCube</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="gc-body">
        <div class="gc-cube-stage" aria-hidden="true">
          <div class="gc-cube"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        </div>
        <nav class="gc-menu" aria-label="GameCube Play menu">
          <p class="gc-menu-title">Play</p>
          <ul class="gc-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="gc-game" type="button" data-index="${i}">
                  <span class="gc-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="gc-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} &#183; ${game.year}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
          <p class="gc-menu-note">Options &#183; Memory Card</p>
        </nav>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gamecube');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.gc-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const selected = host.querySelector('.gc-game.is-selected');
    const list = host.querySelector('.gc-list');
    if (selected && list) {
      const top = selected.offsetTop;
      const bottom = top + selected.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.gc-game');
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
