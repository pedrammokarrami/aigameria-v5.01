// Game Boy Advance environment: the wide landscape LCD. A 2 x 2 grid of
// game cards sits on the left; the selected game's info fills the right.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountGba({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gba" tabindex="-1">
      <div class="gba-shell">
        <header class="gba-bar">
          <span class="gba-brand">GAME BOY <b>ADVANCE</b></span>
          <div class="gba-bar-side">
            <button class="env-search" type="button" data-kit="search">Search</button>
            <time class="env-clock"></time>
          </div>
        </header>
        <div class="gba-screen">
          <div class="gba-grid">
            ${games
              .map(
                (game, i) => `<button class="gba-game" type="button" data-index="${i}">
                  <span class="gba-game-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="gba-game-title">${esc(game.title)}</span>
                </button>`
              )
              .join('')}
          </div>
          <aside class="gba-info" aria-hidden="true">
            <p class="gba-info-kicker"></p>
            <h2 class="gba-info-title"></h2>
            <p class="gba-info-meta"></p>
            <p class="gba-info-body"></p>
            <p class="gba-info-hint">A &#8212; open</p>
          </aside>
        </div>
      </div>
      <p class="env-hint">Arrows select &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gba');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    kicker: host.querySelector('.gba-info-kicker'),
    title: host.querySelector('.gba-info-title'),
    meta: host.querySelector('.gba-info-meta'),
    body: host.querySelector('.gba-info-body'),
  };

  function apply() {
    host.querySelectorAll('.gba-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.kicker.textContent = game.genre;
      el.title.textContent = game.title;
      el.meta.textContent = `${game.developer} \u00b7 ${game.year}`;
      el.body.textContent = game.description;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  function move(direction) {
    const cols = 2;
    const row = Math.floor(index / cols);
    const col = index % cols;
    if (direction === 'left' || direction === 'right') {
      const nextCol = Math.max(0, Math.min(cols - 1, col + (direction === 'left' ? -1 : 1)));
      const next = row * cols + nextCol;
      if (next < games.length) select(next);
    } else if (direction === 'up') {
      if (index - cols >= 0) select(index - cols);
    } else if (direction === 'down') {
      if (index + cols < games.length) select(index + cols);
    }
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.gba-game');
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
    move,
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
