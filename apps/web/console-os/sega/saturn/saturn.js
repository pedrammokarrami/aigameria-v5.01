// Sega Saturn environment: the rings. A vertical list sits beside a big
// ring that turns slowly around the selected game's circular art.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSaturn({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-saturn" tabindex="-1">
      <div class="sat-rings-bg" aria-hidden="true"><span></span><span></span></div>
      <header class="env-top">
        <span class="env-logo sat-brand">SEGA <b>SATURN</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="sat-body">
        <ul class="sat-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="sat-game" type="button" data-index="${i}">
                <span class="sat-game-mark" aria-hidden="true"></span>
                <span class="sat-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} &#183; ${game.year}</em></span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="sat-ring-wrap" aria-hidden="true">
          <div class="sat-ring">
            <span class="sat-ring-orbit"></span>
            <span class="sat-ring-art"><img class="sat-ring-img" alt="" draggable="false"></span>
          </div>
          <p class="sat-ring-title"></p>
          <p class="sat-ring-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-saturn');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.sat-ring-img'),
    title: host.querySelector('.sat-ring-title'),
    meta: host.querySelector('.sat-ring-meta'),
  };

  function apply() {
    host.querySelectorAll('.sat-game').forEach((button, position) => {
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
    const button = event.target.closest('.sat-game');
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
