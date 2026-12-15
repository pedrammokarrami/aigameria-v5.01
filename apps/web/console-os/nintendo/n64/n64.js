// N64 environment: a horizontal row of box cards in perspective, each with
// a four-colour spine; the selected card turns to face you and grows.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const COLOURS = ['#e3352b', '#f2c200', '#3b7bff', '#4fdc6a'];

export function mountN64({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-n64" tabindex="-1">
      <header class="env-top">
        <span class="env-logo">NINTENDO <b>64</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="n64-stage">
        <div class="n64-row">
          ${games
            .map(
              (game, i) => `<button class="n64-card" type="button" data-index="${i}" style="--spine:${COLOURS[i % COLOURS.length]}">
                <span class="n64-card-spine" aria-hidden="true"></span>
                <span class="n64-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="n64-card-title">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-n64');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.n64-card').forEach((card, position) => {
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
    const card = event.target.closest('.n64-card');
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
