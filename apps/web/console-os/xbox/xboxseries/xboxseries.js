// Xbox Series X|S environment: the current dashboard. A full-bleed featured
// backdrop with the title over it, one wide row of large cards that slides
// horizontally, and a quiet utility strip beneath. Nothing is pinned to the
// bottom and nothing is a list: this generation is backdrop plus one shelf.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountXboxSeries({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-xboxseries" tabindex="-1">
      <div class="xsx-backdrop" aria-hidden="true">
        <img class="xsx-backdrop-img" alt="" draggable="false">
        <span class="xsx-backdrop-scrim"></span>
      </div>
      <header class="env-top xsx-top">
        <span class="env-logo xsx-brand">
          <span class="xsx-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
              <circle cx="12" cy="12" r="9"/>
              <path d="M7.6 7.6 C9.4 9.9 10.7 11.3 12 12.6 C13.3 13.9 14.6 15.3 16.4 16.4"/>
              <path d="M16.4 7.6 C14.6 9.9 13.3 11.3 12 12.6 C10.7 13.9 9.4 15.3 7.6 16.4"/>
            </svg>
          </span>
          XBOX SERIES X|S
        </span>
        <span class="env-top-side">
          <button class="env-search xsx-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <div class="xsx-headline">
        <p class="xsx-kicker"></p>
        <h2 class="xsx-title"></h2>
        <p class="xsx-meta"></p>
      </div>
      <section class="xsx-shelf" aria-label="Games">
        ${games
          .map(
            (game, i) => `<button class="xsx-card" type="button" data-index="${i}">
              <span class="xsx-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="xsx-card-text">
                <strong>${esc(game.title)}</strong>
                <em>${esc(game.genre)}</em>
              </span>
            </button>`
          )
          .join('')}
      </section>
      <p class="env-hint">Left/Right browse &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-xboxseries');
  const backdrop = host.querySelector('.xsx-backdrop-img');
  const kicker = host.querySelector('.xsx-kicker');
  const title = host.querySelector('.xsx-title');
  const meta = host.querySelector('.xsx-meta');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    const game = games[index];
    if (game) {
      backdrop.src = covers.get(game.id);
      kicker.textContent = game.genre.toUpperCase();
      title.textContent = game.title;
      meta.textContent = `${game.developer} \u00b7 ${game.year} \u00b7 ${game.size}`;
    }
    host.querySelectorAll('.xsx-card').forEach((card, position) => {
      const on = position === index;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) card.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
  }

  function select(next) {
    if (!games.length) return;
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const card = event.target.closest('.xsx-card');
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
      if (direction === 'left' || direction === 'up') select(index - 1);
      else if (direction === 'right' || direction === 'down') select(index + 1);
    },
    confirm() {
      if (games[index]) kit.openDetails(games[index]);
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
