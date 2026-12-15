// Steam Deck Gaming Mode: a handheld shelf. Status bar on top, a single
// horizontal row of large cards, and the selected game's panel below.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSteamDeck({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-steamdeck" tabindex="-1">
      <header class="env-top deck-top">
        <span class="env-logo deck-brand">steam <b>deck</b></span>
        <span class="env-top-side">
          <span class="deck-battery" aria-hidden="true"><i></i></span>
          <button class="env-search deck-search" type="button" data-kit="search">Search</button>
          <time class="env-clock"></time>
        </span>
      </header>
      <section class="deck-shelf-wrap" aria-label="Games shelf">
        <p class="deck-shelf-label">Recent Games</p>
        <div class="deck-shelf" role="list">
          ${games
            .map(
              (game, i) => `<button class="deck-card" type="button" role="listitem" data-index="${i}">
                <span class="deck-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                <span class="deck-card-title">${esc(game.title)}</span>
              </button>`
            )
            .join('')}
        </div>
      </section>
      <section class="deck-panel" aria-live="polite">
        <span class="deck-panel-art"><img class="deck-panel-img" alt="" draggable="false"></span>
        <div class="deck-panel-text">
          <h2 class="deck-panel-title"></h2>
          <p class="deck-panel-meta"></p>
          <p class="deck-panel-desc"></p>
          <p class="deck-panel-cta">A &#183; Play</p>
        </div>
      </section>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-steamdeck');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const panelArt = host.querySelector('.deck-panel-img');
  const panelTitle = host.querySelector('.deck-panel-title');
  const panelMeta = host.querySelector('.deck-panel-meta');
  const panelDesc = host.querySelector('.deck-panel-desc');

  function apply() {
    const game = games[index];
    host.querySelectorAll('.deck-card').forEach((card, position) => {
      const on = position === index;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) card.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    if (game) {
      panelArt.src = covers.get(game.id);
      panelTitle.textContent = game.title;
      panelMeta.textContent = `${game.genre} \u00b7 ${game.year} \u00b7 ${game.size}`;
      panelDesc.textContent = game.description;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const card = event.target.closest('.deck-card');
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
