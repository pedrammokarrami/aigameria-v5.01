// Atari 7800 environment: wide cartridge bars stacked vertically, each
// with a red end cap; the chosen bar glows gold.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountAtari7800({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-atari7800" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">ATARI <b>7800</b> PROSYSTEM</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="a78-stack">
        ${games
          .map(
            (game, i) => `<button class="a78-bar" type="button" data-index="${i}">
              <span class="a78-cap" aria-hidden="true"></span>
              <span class="a78-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="a78-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} &#183; ${game.year}</em></span>
            </button>`
          )
          .join('')}
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-atari7800');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.a78-bar').forEach((bar, position) => {
      const on = position === index;
      bar.classList.toggle('is-selected', on);
      bar.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const bar = event.target.closest('.a78-bar');
    if (!bar) return;
    const next = Number(bar.dataset.index);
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
