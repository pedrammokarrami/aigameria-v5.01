// Master System environment: the Sega blue menu. Two white-bordered panels
// on a deep blue field — a game menu on the left and a preview on the right.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountMasterSystem({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-mastersystem" tabindex="-1">
      <header class="env-top">
        <span class="env-logo sms-brand"><i>SEGA</i>MASTER SYSTEM</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="sms-body">
        <nav class="sms-menu" aria-label="Master System menu">
          <p class="sms-menu-label">GAME LIST</p>
          <ul class="sms-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="sms-game" type="button" data-index="${i}">
                  <span class="sms-game-mark" aria-hidden="true">&#9679;</span>
                  <span>${esc(game.title)}</span>
                </button></li>`
              )
              .join('')}
          </ul>
        </nav>
        <aside class="sms-preview" aria-hidden="true">
          <span class="sms-preview-art"><img class="sms-preview-img" alt="" draggable="false"></span>
          <p class="sms-preview-title"></p>
          <p class="sms-preview-meta"></p>
          <p class="sms-preview-press">PRESS BUTTON 1</p>
        </aside>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-mastersystem');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.sms-preview-img'),
    title: host.querySelector('.sms-preview-title'),
    meta: host.querySelector('.sms-preview-meta'),
  };

  function apply() {
    host.querySelectorAll('.sms-game').forEach((button, position) => {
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
    const button = event.target.closest('.sms-game');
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
