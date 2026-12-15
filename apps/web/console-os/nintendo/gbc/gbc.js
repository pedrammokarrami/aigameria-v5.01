// Game Boy Color environment: a dark colour LCD with the cartridge list on
// the left and a preview card on the right, topped by a spectrum bar.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountGbc({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gbc" tabindex="-1">
      <div class="gbc-shell">
        <header class="gbc-bar">
          <span class="gbc-brand">GAME BOY <b>COLOR</b></span>
          <span class="gbc-spectrum" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
          <div class="gbc-bar-side">
            <button class="env-search" type="button" data-kit="search">SEARCH</button>
            <time class="env-clock"></time>
          </div>
        </header>
        <div class="gbc-lcd">
          <ul class="gbc-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="gbc-game" type="button" data-index="${i}">
                  <span class="gbc-cursor" aria-hidden="true">&#9654;</span>
                  <span>${esc(game.title)}</span>
                </button></li>`
              )
              .join('')}
          </ul>
          <aside class="gbc-preview" aria-hidden="true">
            <span class="gbc-preview-art"><img class="gbc-preview-img" alt="" draggable="false"></span>
            <p class="gbc-preview-title"></p>
            <p class="gbc-preview-meta"></p>
          </aside>
        </div>
        <p class="gbc-foot" aria-hidden="true">A START &#183; SELECT &#183; B BACK</p>
      </div>
      <p class="env-hint">Up/Down select &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gbc');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.gbc-preview-img'),
    title: host.querySelector('.gbc-preview-title'),
    meta: host.querySelector('.gbc-preview-meta'),
  };

  function apply() {
    host.querySelectorAll('.gbc-game').forEach((button, position) => {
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
    const button = event.target.closest('.gbc-game');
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
