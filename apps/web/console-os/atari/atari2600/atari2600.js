// Atari 2600 environment: a wood-panel list of games beside a brown
// cartridge label, monospaced and plain as the console it came from.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountAtari2600({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-atari2600" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">ATARI <b>2600</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="a26-body">
        <ul class="a26-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="a26-game" type="button" data-index="${i}">
                <span class="a26-cursor" aria-hidden="true">&#9654;</span>
                <span>${esc(game.title)}</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="a26-cart" aria-hidden="true">
          <div class="a26-cart-shell">
            <span class="a26-cart-art"><img class="a26-cart-img" alt="" draggable="false"></span>
            <span class="a26-cart-label"></span>
          </div>
          <p class="a26-cart-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-atari2600');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.a26-cart-img'),
    label: host.querySelector('.a26-cart-label'),
    meta: host.querySelector('.a26-cart-meta'),
  };

  function apply() {
    host.querySelectorAll('.a26-game').forEach((button, position) => {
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
    const button = event.target.closest('.a26-game');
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
