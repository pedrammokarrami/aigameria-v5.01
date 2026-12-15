// Sega CD environment: a disc deck. The disc spins on the left carrying
// the selected game's art, and the right is a CD-player track list.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountSegaCd({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-segacd" tabindex="-1">
      <header class="env-top">
        <span class="env-logo cd-brand">SEGA <b>CD</b></span>
        <div class="env-top-side">
          <button class="env-search" type="button" data-kit="search">SEARCH</button>
          <time class="env-clock"></time>
        </div>
      </header>
      <div class="cd-body">
        <aside class="cd-deck" aria-hidden="true">
          <div class="cd-disc">
            <span class="cd-disc-label"><img class="cd-disc-img" alt="" draggable="false"></span>
            <span class="cd-disc-hole"></span>
          </div>
          <p class="cd-track-no"></p>
          <p class="cd-track-title"></p>
        </aside>
        <div class="cd-list-wrap">
          <p class="cd-list-label">DISC TRACKS</p>
          <ul class="cd-list" role="list">
            ${games
              .map(
                (game, i) => `<li><button class="cd-track" type="button" data-index="${i}">
                  <span class="cd-track-index">${String(i + 1).padStart(2, '0')}</span>
                  <span class="cd-track-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} &#183; ${game.year}</em></span>
                  <span class="cd-track-play" aria-hidden="true">&#9654;</span>
                </button></li>`
              )
              .join('')}
          </ul>
        </div>
      </div>
      <p class="env-hint">Up/Down select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-segacd');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.cd-disc-img'),
    trackNo: host.querySelector('.cd-track-no'),
    trackTitle: host.querySelector('.cd-track-title'),
  };

  function apply() {
    host.querySelectorAll('.cd-track').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.trackNo.textContent = `TRACK ${String(index + 1).padStart(2, '0')}`;
      el.trackTitle.textContent = game.title;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.cd-track');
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
