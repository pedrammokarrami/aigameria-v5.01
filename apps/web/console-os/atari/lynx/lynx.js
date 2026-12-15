// Atari Lynx environment: a wide handheld LCD with the selected game's
// art above and a horizontal strip of titles below. Left and right walk
// the strip; the Amber-on-black screen is the Lynx's own look.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

export function mountLynx({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;

  root.innerHTML = `
    <div class="console-env env-lynx" tabindex="-1">
      <div class="lx-shell">
        <div class="lx-bezel">
          <span class="lx-bezel-top">ATARI &#183; LYNX</span>
          <div class="lx-lcd">
            <div class="lx-stage" aria-hidden="true">
              <img class="lx-stage-img" alt="" draggable="false">
              <div class="lx-stage-copy">
                <p class="lx-stage-kicker"></p>
                <h2 class="lx-stage-title"></h2>
                <p class="lx-stage-meta"></p>
              </div>
              <time class="env-clock lx-clock"></time>
            </div>
            <ul class="lx-strip" role="list">
              ${games
                .map(
                  (game, i) => `<li><button class="lx-game" type="button" data-index="${i}">${esc(game.title)}</button></li>`
                )
                .join('')}
            </ul>
          </div>
        </div>
        <div class="lx-under">
          <span class="lx-brand"><b>LYNX</b> COLOUR HANDHELD</span>
          <button class="env-search lx-search" type="button" data-kit="search">SEARCH</button>
          <span class="lx-led" aria-hidden="true"></span>
        </div>
      </div>
      <p class="env-hint">Left/Right select &#183; Enter open &#183; / search &#183; Esc back</p>
    </div>`;

  const host = root.querySelector('.env-lynx');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const el = {
    img: host.querySelector('.lx-stage-img'),
    kicker: host.querySelector('.lx-stage-kicker'),
    title: host.querySelector('.lx-stage-title'),
    meta: host.querySelector('.lx-stage-meta'),
  };

  function apply() {
    host.querySelectorAll('.lx-game').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) button.scrollIntoView({ inline: 'center', block: 'nearest' });
    });
    const game = games[index];
    if (game) {
      el.img.src = covers.get(game.id);
      el.kicker.textContent = game.genre;
      el.title.textContent = game.title;
      el.meta.textContent = `${game.developer} \u00b7 ${game.year}`;
    }
  }

  function select(next) {
    index = Math.max(0, Math.min(games.length - 1, next));
    apply();
  }

  host.addEventListener('click', (event) => {
    if (kit.overlay) return;
    const button = event.target.closest('.lx-game');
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
