// GOG Galaxy environment: violet-black storefront with a header rule and a
// three-column wall of store cards, each with an installed tag.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const COLUMNS = 3;

export function mountGog({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-gog" tabindex="-1">
      <header class="env-top gog-top">
        <span class="env-logo gog-brand">GOG<i>.COM</i></span>
        <span class="env-top-side">
          <button class="env-search gog-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <section class="gog-shelf" aria-label="Owned games">
        <p class="gog-shelf-title">My Library <span>${games.length} DRM-free games</span></p>
        <div class="gog-grid" role="list">
          ${games
            .map(
              (game, i) => `<button class="gog-card" type="button" role="listitem" data-index="${i}">
                <span class="gog-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="gog-card-text">
                  <strong>${esc(game.title)}</strong>
                  <em>${esc(game.genre)} &#183; ${game.year}</em>
                </span>
                <span class="gog-card-tag">Installed</span>
              </button>`
            )
            .join('')}
        </div>
      </section>
      <p class="env-hint">Arrows move &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-gog');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.gog-card').forEach((card, position) => {
      const on = position === index;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const card = event.target.closest('.gog-card');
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
      else if (direction === 'up') select(index - COLUMNS);
      else if (direction === 'down') select(index + COLUMNS);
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
