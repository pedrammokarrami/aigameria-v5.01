// PC Engine environment: the little white console's menu — a horizontal
// row of small HuCard cartridges on an off-white field with red accents.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountPcEngine({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-pcengine" tabindex="-1">
      <header class="env-top">
        <span class="env-logo pce-brand">PC <b>ENGINE</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="pce-row">
        ${games
          .map(
            (game, i) => `<button class="pce-card" type="button" data-index="${i}">
              <span class="pce-stripe" aria-hidden="true">HuCARD</span>
              <span class="pce-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="pce-card-label">${esc(game.title)}</span>
            </button>`
          )
          .join('')}
      </div>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-pcengine');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.pce-card').forEach((card, position) => {
      const on = position === index;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) card.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const card = event.target.closest('.pce-card');
    if (!card) return;
    const next = Number(card.dataset.index);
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
