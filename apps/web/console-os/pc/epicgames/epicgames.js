// Epic Games Launcher environment: black launcher with a vertical rail and
// wide horizontal game banners stacked down the page.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountEpicGames({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-epicgames" tabindex="-1">
      <aside class="epic-rail" aria-label="Epic sections">
        <span class="epic-mark" aria-hidden="true"></span>
        <span>Store</span>
        <span class="is-on">Library</span>
        <span>Unreal</span>
      </aside>
      <header class="env-top epic-top">
        <span class="env-logo epic-brand">EPIC GAMES</span>
        <span class="env-top-side">
          <button class="env-search epic-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <section class="epic-banners" aria-label="Library">
        ${games
          .map(
            (game, i) => `<button class="epic-banner" type="button" data-index="${i}">
              <span class="epic-banner-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
              <span class="epic-banner-text">
                <strong>${esc(game.title)}</strong>
                <em>${esc(game.genre)} &#183; ${esc(game.developer)} &#183; ${game.year}</em>
              </span>
              <span class="epic-banner-go">PLAY</span>
            </button>`
          )
          .join('')}
      </section>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-epicgames');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.epic-banner').forEach((banner, position) => {
      const on = position === index;
      banner.classList.toggle('is-selected', on);
      banner.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) banner.scrollIntoView({ block: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const banner = event.target.closest('.epic-banner');
    if (!banner) return;
    const next = Number(banner.dataset.index);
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
