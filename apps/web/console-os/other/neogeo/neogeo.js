// Neo Geo environment: an arcade marquee. Red header band, yellow-lettered
// menu strips on the left and the selected game's cabinet art on the right.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountNeoGeo({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-neogeo" tabindex="-1">
      <header class="ng-band">
        <span class="ng-brand">NEO&#183;GEO <i>MAX 330 MEGA</i></span>
        <div class="env-top-side">
          <button class="env-search ng-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock ng-clock"></time>
        </div>
      </header>
      <div class="ng-body">
        <ul class="ng-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="ng-game" type="button" data-index="${i}">
                <span>${esc(game.title)}</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="ng-marquee" aria-hidden="true">
          <span class="ng-marquee-art"><img class="ng-marquee-img" alt="" draggable="false"></span>
          <p class="ng-marquee-title"></p>
          <p class="ng-marquee-meta"></p>
          <p class="ng-marquee-credit">CREDIT 01</p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-neogeo');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.ng-marquee-img'),
    title: host.querySelector('.ng-marquee-title'),
    meta: host.querySelector('.ng-marquee-meta'),
  };

  function apply() {
    host.querySelectorAll('.ng-game').forEach((button, position) => {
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
    const button = event.target.closest('.ng-game');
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
