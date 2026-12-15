// Game Boy environment: a handheld shell with the olive dot-matrix LCD
// showing the cartridge list, a blinking cursor and "GAME BOY" on the bezel.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountGameboy({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gameboy" tabindex="-1">
      <div class="gb-shell">
        <div class="gb-bezel">
          <span class="gb-bezel-top">DOT MATRIX WITH STEREO SOUND</span>
          <div class="gb-lcd">
            <header class="gb-lcd-top">
              <span class="gb-title">GAME BOY</span>
              <time class="env-clock"></time>
            </header>
            <ul class="gb-list" role="list">
              ${games
                .map(
                  (game, i) => `<li><button class="gb-game" type="button" data-index="${i}">
                    <span class="gb-cursor" aria-hidden="true">&#9654;</span>
                    <span class="gb-game-title">${esc(game.title)}</span>
                  </button></li>`
                )
                .join('')}
            </ul>
            <p class="gb-lcd-foot" aria-hidden="true">A SELECT &#183; B BACK</p>
          </div>
        </div>
        <div class="gb-under">
          <span class="gb-brand">Nintendo <b>GAME BOY</b></span>
          <button class="env-search gb-search" type="button" data-kit="search">SEARCH</button>
          <span class="gb-led" aria-hidden="true"></span>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gameboy');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.gb-game').forEach((button, position) => {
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
    const button = event.target.closest('.gb-game');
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
