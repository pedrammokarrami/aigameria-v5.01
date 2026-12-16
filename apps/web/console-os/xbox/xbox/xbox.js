// Original Xbox environment: the 2001 dashboard. One wide green sine band
// across the middle, the menu as a vertical column of text on the left and
// the selected item's art panel filling the right. No tiles, no cards: this
// generation had a list and a big green room.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountXbox({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-xbox" tabindex="-1">
      <div class="xbx-band" aria-hidden="true"></div>
      <header class="xbx-top">
        <span class="xbx-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            <circle cx="12" cy="12" r="9"/>
            <path d="M7.6 7.6 C9.4 9.9 10.7 11.3 12 12.6 C13.3 13.9 14.6 15.3 16.4 16.4"/>
            <path d="M16.4 7.6 C14.6 9.9 13.3 11.3 12 12.6 C10.7 13.9 9.4 15.3 7.6 16.4"/>
          </svg>
        </span>
        <span class="xbx-word">XBOX</span>
        <span class="env-top-side">
          <button class="env-search xbx-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <div class="xbx-body">
        <nav class="xbx-menu" aria-label="Dashboard">
          <p class="xbx-menu-title">MEMORY</p>
          ${games
            .map(
              (game, i) => `<button class="xbx-item" type="button" data-index="${i}">
                <span class="xbx-item-dot" aria-hidden="true"></span>
                <span class="xbx-item-text">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </nav>
        <section class="xbx-panel" aria-live="polite">
          <div class="xbx-panel-art"><img alt="" draggable="false"></div>
          <p class="xbx-panel-kicker"></p>
          <h2 class="xbx-panel-title"></h2>
          <p class="xbx-panel-meta"></p>
          <p class="xbx-panel-hint">&#9398; Select &#183; &#9399; Back</p>
        </section>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-xbox');
  const art = host.querySelector('.xbx-panel-art img');
  const kicker = host.querySelector('.xbx-panel-kicker');
  const title = host.querySelector('.xbx-panel-title');
  const meta = host.querySelector('.xbx-panel-meta');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.xbx-item').forEach((item, position) => {
      const on = position === index;
      item.classList.toggle('is-selected', on);
      item.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) item.scrollIntoView({ block: 'nearest' });
    });
    const game = games[index];
    if (!game) {
      art.removeAttribute('src');
      kicker.textContent = '';
      title.textContent = 'No games installed';
      meta.textContent = '';
      return;
    }
    art.src = covers.get(game.id);
    kicker.textContent = game.genre.toUpperCase();
    title.textContent = game.title;
    meta.textContent = `${game.developer} \u00b7 ${game.year} \u00b7 ${game.size}`;
  }

  function select(next) {
    if (!games.length) return;
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const item = event.target.closest('.xbx-item');
    if (!item) return;
    const next = Number(item.dataset.index);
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
