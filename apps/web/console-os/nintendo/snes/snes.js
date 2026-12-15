// SNES environment: a purple cartridge shelf with a colour-striped list and
// a big cartridge on the right carrying the selected game's label.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const STRIPES = ['#e3352b', '#f2c200', '#3b7bff', '#4fdc6a'];

export function mountSnes({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-snes" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">SUPER <b>NINTENDO</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="snes-body">
        <div class="snes-shelf">
          <p class="snes-shelf-label">Game Pak Shelf</p>
          <ul class="snes-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="snes-game" type="button" data-index="${i}" style="--stripe:${STRIPES[i % STRIPES.length]}">
                  <span class="snes-game-stripe" aria-hidden="true"></span>
                  <span class="snes-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} &#183; ${game.year}</em></span>
                </button></li>`
              )
              .join('')}
          </ul>
        </div>
        <aside class="snes-cart" aria-hidden="true">
          <div class="snes-cart-shell">
            <span class="snes-cart-top"></span>
            <span class="snes-cart-art"><img class="snes-cart-img" alt="" draggable="false"></span>
            <span class="snes-cart-label"></span>
          </div>
          <p class="snes-cart-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-snes');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.snes-cart-img'),
    label: host.querySelector('.snes-cart-label'),
    meta: host.querySelector('.snes-cart-meta'),
  };

  function apply() {
    host.querySelectorAll('.snes-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.label.textContent = game.title;
      el.meta.textContent = `${game.genre} \u00b7 ${game.year} \u00b7 ${game.developer}`;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.snes-game');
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
