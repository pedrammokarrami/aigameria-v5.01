// Commodore 64 environment: the BASIC blue screen with a disk directory
// listing. Selected lines reverse out, with the block cursor at READY.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountC64({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-c64" tabindex="-1">
      <div class="c64-screen">
        <p class="c64-boot">**** COMMODORE 64 BASIC V2 ****</p>
        <div class="c64-head">
          <span>64K RAM SYSTEM &#183; 38911 BASIC BYTES FREE</span>
          <span class="c64-head-side">
            <button class="env-search c64-search" type="button" data-kit="search">DIR</button>
            <time class="env-clock"></time>
          </span>
        </div>
        <p class="c64-cmd">LOAD "$",8 &#183; LIST</p>
        <ul class="c64-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="c64-game" type="button" data-index="${i}">
                <span class="c64-size">${20 + i * 14}</span>
                <span class="c64-name">"${esc(game.title)}"</span>
                <span class="c64-ext">PRG</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <p class="c64-ready">READY.<i class="c64-cursor" aria-hidden="true"></i></p>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-c64');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.c64-game').forEach((button, position) => {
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
    const button = event.target.closest('.c64-game');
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
