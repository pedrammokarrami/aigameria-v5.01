// TurboGrafx-16 environment: big orange lettering down the left with the
// selected game's box art on the right, on near-black.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountTurboGrafx16({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-turbografx16" tabindex="-1">
      <header class="env-top">
        <span class="env-logo tg-brand">TurboGrafx-16</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="tg-body">
        <ul class="tg-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="tg-game" type="button" data-index="${i}">
                <span class="tg-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
                <span class="tg-title">${esc(game.title)}</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="tg-preview" aria-hidden="true">
          <span class="tg-preview-art"><img class="tg-preview-img" alt="" draggable="false"></span>
          <p class="tg-preview-title"></p>
          <p class="tg-preview-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-turbografx16');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.tg-preview-img'),
    title: host.querySelector('.tg-preview-title'),
    meta: host.querySelector('.tg-preview-meta'),
  };

  function apply() {
    host.querySelectorAll('.tg-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.title.textContent = game.title;
      el.meta.textContent = `${game.genre} \u00b7 ${game.year} \u00b7 ${game.developer}`;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.tg-game');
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
