// Nintendo DS environment: the dual screen clamshell. The top screen shows
// the selected game's art and title; the bottom touch screen holds the
// grid of game cards and the search button.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

function columns() {
  return window.innerWidth <= 700 ? 2 : 4;
}

export function mountDs({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-ds" tabindex="-1">
      <div class="ds-frame">
        <section class="ds-screen ds-screen--top" aria-hidden="true">
          <img class="ds-hero" alt="" draggable="false">
          <div class="ds-hero-copy">
            <p class="ds-hero-kicker"></p>
            <h2 class="ds-hero-title"></h2>
            <p class="ds-hero-meta"></p>
          </div>
          <time class="env-clock ds-clock"></time>
        </section>
        <div class="ds-hinge" aria-hidden="true"></div>
        <section class="ds-screen ds-screen--bottom" aria-label="${esc(entry.name)} game cards">
          <div class="ds-bottom-bar">
            <span class="ds-bottom-title">Game Card</span>
            <button class="env-search" type="button" data-kit="search">Search</button>
          </div>
          <div class="ds-grid">
            ${games
              .map(
                (game, i) => `<button class="ds-card" type="button" data-index="${i}">
                  <span class="ds-card-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                  <span class="ds-card-label">${esc(game.title)}</span>
                </button>`
              )
              .join('')}
          </div>
        </section>
      </div>
      <p class="env-hint">Arrows on the touch screen &#183; A open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-ds');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    hero: host.querySelector('.ds-hero'),
    kicker: host.querySelector('.ds-hero-kicker'),
    title: host.querySelector('.ds-hero-title'),
    meta: host.querySelector('.ds-hero-meta'),
  };

  function apply() {
    host.querySelectorAll('.ds-card').forEach((card, position) => {
      const on = position === index;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.hero.src = covers.get(game.id);
      el.kicker.textContent = game.genre;
      el.title.textContent = game.title;
      el.meta.textContent = `${game.developer} \u00b7 ${game.year}`;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  function move(direction) {
    const cols = columns();
    const row = Math.floor(index / cols);
    const col = index % cols;
    if (direction === 'left' || direction === 'right') {
      const nextCol = Math.max(0, Math.min(cols - 1, col + (direction === 'left' ? -1 : 1)));
      const next = row * cols + nextCol;
      if (next < games.length) select(next);
    } else if (direction === 'up') {
      if (index - cols >= 0) select(index - cols);
    } else if (direction === 'down') {
      if (index + cols < games.length) select(index + cols);
    }
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const card = event.target.closest('.ds-card');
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
    move,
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
