// Steam Desktop environment: the dark client with a section rail and a
// dense library list. The selected row shows a Play button on its right.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSteam({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-steam" tabindex="-1">
      <div class="steam-client">
        <header class="env-top steam-top">
          <span class="env-logo steam-brand">STEAM</span>
          <span class="env-top-side">
            <button class="env-search steam-search" type="button" data-kit="search">Search</button>
            <time class="env-clock"></time>
          </span>
        </header>
        <div class="steam-body">
          <nav class="steam-nav" aria-label="Steam sections">
            <span>STORE</span>
            <span class="is-on">LIBRARY</span>
            <span>COMMUNITY</span>
            <p class="steam-nav-note">Aigameria Library<br><b>${games.length} games</b></p>
          </nav>
          <section class="steam-main">
            <div class="steam-head">
              <h1>Library</h1>
              <p>All games &#183; Ready to play</p>
            </div>
            <ul class="steam-list" role="list">
              ${games
                .map(
                  (game, i) => `<li><button class="steam-row" type="button" data-index="${i}">
                    <span class="steam-row-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                    <span class="steam-row-text">
                      <strong>${esc(game.title)}</strong>
                      <em>${esc(game.genre)} &#183; ${game.year}</em>
                    </span>
                    <span class="steam-row-play">PLAY</span>
                  </button></li>`
                )
                .join('')}
            </ul>
          </section>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-steam');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });

  function apply() {
    host.querySelectorAll('.steam-row').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) button.scrollIntoView({ block: 'nearest' });
    });
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.steam-row');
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
