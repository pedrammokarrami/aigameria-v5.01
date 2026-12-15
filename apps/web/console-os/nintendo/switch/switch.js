// Switch environment: the light home screen. Square game tiles run along a
// single row with the selected title and meta beneath it, on a pale grey
// field with Nintendo red accents.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSwitch({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-switch" tabindex="-1">
      <header class="env-top sw-top">
        <span class="env-logo sw-profile"><i class="sw-avatar" aria-hidden="true">A</i>Aigameria</span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="sw-row" role="list">
        ${games
          .map(
            (game, i) => `<button class="sw-tile" type="button" data-index="${i}" role="listitem" aria-label="${esc(game.title)}">
              <img src="${covers.get(game.id)}" alt="" draggable="false">
            </button>`
          )
          .join('')}
      </div>
      <div class="sw-info">
        <p class="sw-title"></p>
        <p class="sw-meta"></p>
      </div>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-switch');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = { title: host.querySelector('.sw-title'), meta: host.querySelector('.sw-meta') };

  function apply() {
    host.querySelectorAll('.sw-tile').forEach((tile, position) => {
      const on = position === index;
      tile.classList.toggle('is-selected', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) tile.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
    const game = games[index];
    if (game) {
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
    const tile = event.target.closest('.sw-tile');
    if (!tile) return;
    const next = Number(tile.dataset.index);
    if (next === index) kit.openDetails(games[index]);
    else select(next);
  });

  const ctl = attachConsole({
    host,
    kit,
    onExit,
    clockEl: host.querySelector('.env-clock'),
    move(direction) {
      if (direction === 'left') select(index - 1);
      else if (direction === 'right') select(index + 1);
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
