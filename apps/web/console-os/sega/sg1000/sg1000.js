// SG-1000 environment: a simple cartridge list beside a white-and-red
// cartridge card, on dark navy — Sega's first console, before the blue.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSg1000({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-sg1000" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">SEGA <b>SG-1000</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="sg-body">
        <ul class="sg-list" role="list">
          ${games
            .map(
              (game, i) => `<li><button class="sg-game" type="button" data-index="${i}">
                <span class="sg-cursor" aria-hidden="true">&#9654;</span>
                <span class="sg-game-title">${esc(game.title)}</span>
              </button></li>`
            )
            .join('')}
        </ul>
        <aside class="sg-card" aria-hidden="true">
          <div class="sg-cart">
            <span class="sg-cart-top">SG-1000</span>
            <span class="sg-cart-art"><img class="sg-cart-img" alt="" draggable="false"></span>
            <span class="sg-cart-label"></span>
          </div>
          <p class="sg-cart-meta"></p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-sg1000');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.sg-cart-img'),
    label: host.querySelector('.sg-cart-label'),
    meta: host.querySelector('.sg-cart-meta'),
  };

  function apply() {
    host.querySelectorAll('.sg-game').forEach((button, position) => {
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
    const button = event.target.closest('.sg-game');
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
