// Game Gear environment: the handheld. A dark shell frames a wide backlit
// colour LCD holding the game list and a preview, with SEGA on the bezel.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountGameGear({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gamegear" tabindex="-1">
      <div class="gg-shell">
        <div class="gg-bezel">
          <span class="gg-bezel-top">SEGA &#183; GAME GEAR</span>
          <div class="gg-lcd">
            <header class="gg-lcd-top">
              <span class="gg-title">GAME GEAR</span>
              <time class="env-clock"></time>
            </header>
            <div class="gg-lcd-body">
              <ul class="gg-list" role="list">
                ${games
                  .map(
                    (game, i) => `<li><button class="gg-game" type="button" data-index="${i}">
                      <span class="gg-cursor" aria-hidden="true">&#9654;</span>
                      <span class="gg-game-title">${esc(game.title)}</span>
                    </button></li>`
                  )
                  .join('')}
              </ul>
              <aside class="gg-preview" aria-hidden="true">
                <span class="gg-preview-art"><img class="gg-preview-img" alt="" draggable="false"></span>
                <p class="gg-preview-title"></p>
                <p class="gg-preview-meta"></p>
              </aside>
            </div>
            <p class="gg-lcd-foot" aria-hidden="true">START &#183; BUTTON 1 &#183; BUTTON 2</p>
          </div>
        </div>
        <div class="gg-under">
          <span class="gg-brand"><b>SEGA</b> GAME GEAR</span>
          <button class="env-search gg-search" type="button" data-kit="search">SEARCH</button>
          <span class="gg-led" aria-hidden="true"></span>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gamegear');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.gg-preview-img'),
    title: host.querySelector('.gg-preview-title'),
    meta: host.querySelector('.gg-preview-meta'),
  };

  function apply() {
    host.querySelectorAll('.gg-game').forEach((button, position) => {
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
    const button = event.target.closest('.gg-game');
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
