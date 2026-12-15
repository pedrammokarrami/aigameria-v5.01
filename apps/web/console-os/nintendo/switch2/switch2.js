// Switch 2 environment: the dark home. A vertical list of games runs down
// the left while a large hero panel shows the selected game's art, title
// and meta under a cyan accent line.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSwitch2({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-switch2" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">Nintendo Switch <b>2</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="s2-body">
        <ul class="s2-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="s2-game" type="button" data-index="${i}">
                <span class="s2-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="s2-game-title">${esc(game.title)}</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="s2-hero" aria-hidden="true">
          <span class="s2-hero-art"><img class="s2-hero-img" alt="" draggable="false"></span>
          <span class="s2-hero-line"></span>
          <p class="s2-hero-title"></p>
          <p class="s2-hero-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-switch2');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.s2-hero-img'),
    title: host.querySelector('.s2-hero-title'),
    meta: host.querySelector('.s2-hero-meta'),
  };

  function apply() {
    host.querySelectorAll('.s2-game').forEach((button, position) => {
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
    const button = event.target.closest('.s2-game');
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
