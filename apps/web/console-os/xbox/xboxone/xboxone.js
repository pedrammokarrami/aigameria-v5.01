// Xbox One environment: the 2013 dashboard. A large pinned hero on the left,
// a vertical list of recent titles beside it and a row of small pinned tiles
// along the bottom — the "everything at once, mostly small" layout of that
// generation, which the 360 never had.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountXboxOne({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-xboxone" tabindex="-1">
      <header class="env-top xone-top">
        <span class="env-logo xone-brand">
          <span class="xone-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
              <circle cx="12" cy="12" r="9"/>
              <path d="M7.6 7.6 C9.4 9.9 10.7 11.3 12 12.6 C13.3 13.9 14.6 15.3 16.4 16.4"/>
              <path d="M16.4 7.6 C14.6 9.9 13.3 11.3 12 12.6 C10.7 13.9 9.4 15.3 7.6 16.4"/>
            </svg>
          </span>
          XBOX ONE
        </span>
        <span class="env-top-side">
          <button class="env-search xone-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <div class="xone-body">
        <button class="xone-hero" type="button" data-index="0">
          <span class="xone-hero-art"><img alt="" draggable="false"></span>
          <span class="xone-hero-scrim" aria-hidden="true"></span>
          <span class="xone-hero-text">
            <em class="xone-hero-kicker"></em>
            <strong class="xone-hero-title"></strong>
            <span class="xone-hero-meta"></span>
          </span>
        </button>
        <ul class="xone-recents" aria-label="Recent">
          ${games
            .slice(1)
            .map(
              (game, i) => `<li><button class="xone-recent" type="button" data-index="${i + 1}">
                <span class="xone-recent-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="xone-recent-text">
                  <strong>${esc(game.title)}</strong>
                  <em>${esc(game.genre)}</em>
                </span>
              </button></li>`
            )
            .join('')}
        </ul>
      </div>
      <nav class="xone-pins" aria-label="Pinned">
        ${games
          .map(
            (game, i) => `<button class="xone-pin" type="button" data-index="${i}" title="${esc(game.title)}">
              <img src="${covers.get(game.id)}" alt="${esc(game.title)}" draggable="false">
            </button>`
          )
          .join('')}
      </nav>
      <p class="env-hint">Arrows move &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-xboxone');
  const hero = host.querySelector('.xone-hero');
  const heroArt = host.querySelector('.xone-hero-art img');
  const heroKicker = host.querySelector('.xone-hero-kicker');
  const heroTitle = host.querySelector('.xone-hero-title');
  const heroMeta = host.querySelector('.xone-hero-meta');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    const game = games[index];
    if (game) {
      heroArt.src = covers.get(game.id);
      heroKicker.textContent = game.genre;
      heroTitle.textContent = game.title;
      heroMeta.textContent = `${game.developer} \u00b7 ${game.year}`;
    }
    hero.classList.toggle('is-selected', index === 0);
    host.querySelectorAll('.xone-recent').forEach((button) => {
      const on = Number(button.dataset.index) === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) button.scrollIntoView({ block: 'nearest' });
    });
    host.querySelectorAll('.xone-pin').forEach((pin) => {
      pin.classList.toggle('is-selected', Number(pin.dataset.index) === index);
    });
  }

  function select(next) {
    if (!games.length) return;
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const target = event.target.closest('[data-index]');
    if (!target) return;
    const next = Number(target.dataset.index);
    if (next === index) kit.openDetails(games[index]);
    else select(next);
  });

  const ctl = attachConsole({
    host,
    kit,
    onExit,
    clockEl: host.querySelector('.env-clock'),
    move(direction) {
      if (direction === 'up' || direction === 'left') select(index - 1);
      else if (direction === 'down' || direction === 'right') select(index + 1);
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
