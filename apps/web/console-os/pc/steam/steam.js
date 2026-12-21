// Steam Desktop environment: the 2003 charcoal-blue client — top Store,
// Library and Community navigation, a left library sidebar and the wide
// library area that lists the archive's games for this console.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="stm-mark" viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" focusable="false"><circle cx="9" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="13" r="2" fill="currentColor"/><path d="M12 10 L23 4 M19 6 H24 V11" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_LIBRARY = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 4 H9 V18 H4 Z M11 4 H15 V18 H11 Z M17 6 L20 17 L16 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_STORE = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 8 L6 4 H16 L18 8 Z M4 8 V18 H18 V8 M9 12 H13 V18 H9 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_COMMUNITY = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="9" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 18 C3 14 6 13 8 13 C10 13 13 14 13 18 M13 18 C13 15 15 14 16 14 C18 14 19 15 19 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13 L18 18" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'STORE', hint: 'VALVE', status: 'STEAM \u00b7 STORE', icon: ICON_STORE },
  { title: 'LIBRARY', hint: 'GAMES', status: 'STEAM \u00b7 LIBRARY', icon: ICON_LIBRARY },
  { title: 'COMMUNITY', hint: 'HUB', status: 'STEAM \u00b7 COMMUNITY', icon: ICON_COMMUNITY },
  { title: 'SEARCH', hint: 'LIBRARY', status: 'STEAM \u00b7 SEARCH', icon: ICON_SEARCH },
];
const SEARCH_INDEX = 3;

export function mountSteam({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const count = games.length;
  const gameWord = count === 1 ? 'GAME' : 'GAMES';
  const gameRows = games
    .map(
      (game, i) => `<li><button class="stm-row stm-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="stm-row-icon">${ICON_LIBRARY}</span><span class="stm-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 22))}</span><span class="stm-row-ext">PC</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="stm-row stm-empty"><span class="stm-empty-title">NO GAMES IN YOUR LIBRARY YET</span><span class="stm-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="stm-prompt">LIBRARY<span class="stm-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-steam" tabindex="-1">
      <div class="stm-room">
        <div class="stm-grid" aria-hidden="true"></div>
        <div class="stm-ambient-glow" aria-hidden="true"></div>
        <div class="stm-frame">
          <header class="stm-top">
            <div class="stm-brand">${MARK}<span><span class="stm-wordmark">STEAM</span><small>VALVE \u00b7 DESKTOP CLIENT \u00b7 2003</small></span></div>
            <div class="stm-top-side"><span class="stm-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="stm-clock-side"><time class="env-clock"></time></span></div>
          </header>
          <div class="stm-body">
            <aside class="stm-menu" aria-label="Steam library sidebar">
              <div class="stm-menu-head"><span class="stm-menu-title">LIBRARY</span><span class="stm-menu-count">${count} ${gameWord}</span></div>
              <div class="stm-side-list" role="group" aria-label="Steam library filters">
                <span class="stm-side-row">ALL GAMES <b>${count}</b></span>
                <span class="stm-side-row">READY TO PLAY <b>0</b></span>
                <span class="stm-side-row">SOUNDTRACKS <b>0</b></span>
              </div>
              <div class="stm-cyan-panel"><span class="stm-cyan-title">CYAN ACCENT</span><span class="stm-cyan-note">${count} ${gameWord} IN THE ARCHIVE</span></div>
              <div class="stm-menu-foot"><span class="stm-fine">CHARCOAL-BLUE CLIENT \u00b7 2003</span></div>
            </aside>
            <main class="stm-main">
              <nav class="stm-tile-row" aria-label="Steam desktop navigation">
                ${COMMANDS.map((command, i) => `<button class="stm-menu-btn stm-top-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${command.icon}<span class="stm-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
              </nav>
              <section class="stm-library" aria-label="Steam library">
                <div class="stm-library-head"><span class="stm-library-title">LIBRARY</span><span class="stm-library-sort">ALL GAMES \u00b7 ${count}</span></div>
                <ul class="stm-list" role="list" aria-label="Steam game list">${listRows}</ul>
                <div class="stm-library-foot"><span class="stm-library-note">STORE \u00b7 LIBRARY \u00b7 COMMUNITY</span><span class="stm-library-count">${count} ${gameWord}<span class="stm-cursor" aria-hidden="true"></span></span></div>
              </section>
            </main>
          </div>
          <p class="env-hint">F1 store \u00b7 F2 library \u00b7 F3 community \u00b7 F4 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </div>
      </div>
    </div>`;

  const host = root.querySelector('.env-steam');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.stm-menu-btn',
    gameSelector: '.stm-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO GAMES IN YOUR LIBRARY YET',
  });
}
