// Neo Geo Pocket environment: a small black handheld with a grey-green mono
// LCD, a list and a tiny preview, and the red joystick dot on the bezel.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountNeoGeoPocket({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-neogeopocket" tabindex="-1">
      <div class="ngp-shell">
        <div class="ngp-bezel">
          <span class="ngp-bezel-top">SNK &#183; NEO GEO POCKET</span>
          <div class="ngp-lcd">
            <header class="ngp-lcd-top">
              <span>NEO&#183;GEO POCKET</span>
              <time class="env-clock"></time>
            </header>
            <div class="ngp-lcd-body">
              <ul class="ngp-list" role="list">
                ${games
                  .map(
                    (game, i) => `<li><button class="ngp-game" type="button" data-index="${i}">
                      <span class="ngp-cursor" aria-hidden="true">&#9654;</span>
                      <span>${esc(game.title)}</span>
                    </button></li>`
                  )
                  .join('')}
              </ul>
              <aside class="ngp-preview" aria-hidden="true">
                <span class="ngp-preview-art"><img class="ngp-preview-img" alt="" draggable="false"></span>
                <p class="ngp-preview-title"></p>
              </aside>
            </div>
          </div>
        </div>
        <div class="ngp-under">
          <span class="ngp-brand"><b>SNK</b> NEO GEO POCKET</span>
          <button class="env-search ngp-search" type="button" data-kit="search">SEARCH</button>
          <span class="ngp-stick" aria-hidden="true"></span>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-neogeopocket');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.ngp-preview-img'),
    title: host.querySelector('.ngp-preview-title'),
  };

  function apply() {
    host.querySelectorAll('.ngp-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.title.textContent = game.title;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.ngp-game');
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
