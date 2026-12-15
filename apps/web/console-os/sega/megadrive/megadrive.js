// Mega Drive environment: big box covers in a navy row under a gold
// 16-BIT band. Left and right walk the row; the chosen box lifts and glows.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountMegaDrive({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-megadrive" tabindex="-1">
      <header class="env-top">
        <span class="env-logo md-brand"><i class="md-bit">16-BIT</i>MEGA DRIVE</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="md-stage">
        <div class="md-row">
          ${games
            .map(
              (game, i) => `<button class="md-box" type="button" data-index="${i}">
                <span class="md-box-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="md-box-band"><span class="md-box-title">${esc(game.title)}</span><span class="md-box-note">${esc(game.genre)} &#183; ${game.year}</span></span>
              </button>`
            )
            .join('')}
        </div>
      </div>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-megadrive');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.md-box').forEach((box, position) => {
      const on = position === index;
      box.classList.toggle('is-selected', on);
      box.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) box.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const box = event.target.closest('.md-box');
    if (!box) return;
    const next = Number(box.dataset.index);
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
