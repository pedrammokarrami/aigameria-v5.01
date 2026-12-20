// Nintendo Switch environment: the 2017 HOME screen — a dark neutral
// field, red and blue Joy-Con rails, one row of square tiles and the
// bottom system bar; the fixture has no games for this console yet.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="swh-mark" viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" focusable="false"><rect x="2" y="2" width="9" height="20" rx="4" fill="currentColor"/><rect x="17" y="2" width="9" height="20" rx="4" fill="currentColor"/></svg>`;
const ICON_HOME = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M3 10 L11 4 L19 10 V18 H3 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_PAD = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><rect x="4" y="7" width="14" height="9" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 9 V14 M5 11.5 H9" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="11.5" r="1" fill="currentColor"/></svg>`;
const ICON_SEARCH = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13 L18 18" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'HOME', hint: 'GAME LIST', status: 'NINTENDO SWITCH \u00b7 HOME' },
  { title: 'CONTROLLERS', hint: 'JOY-CON', status: 'CONTROLLERS \u00b7 NO JOY-CON PAIR' },
  { title: 'SEARCH', hint: 'HOME', status: 'HOME \u00b7 NO GAMES ON THIS CONSOLE YET' },
];
const SEARCH_INDEX = 2;

export function mountSwitch({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const tiles = games
    .map(
      (game, i) => `<button class="swh-tile swh-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="swh-tile-art"><img src="${esc(covers.get(game.id) || '')}" alt="" draggable="false"></span><span class="swh-tile-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 14))}</span></button>`
    )
    .join('');
  const tileRow =
    tiles ||
    `<div class="swh-empty-tile"><span class="swh-empty-title">NO GAMES ON THIS CONSOLE YET</span><span class="swh-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="swh-prompt">RETURN TO HOME<span class="swh-cursor" aria-hidden="true"></span></span></div>`;

  root.innerHTML = `
    <div class="console-env env-switch" tabindex="-1">
      <div class="swh-room">
        <div class="swh-rail-red" aria-hidden="true"></div>
        <div class="swh-rail-blue" aria-hidden="true"></div>
        <div class="swh-ambient-glow" aria-hidden="true"></div>
        <header class="swh-top">
          <div class="swh-brand">${MARK}<span><span class="swh-wordmark">NINTENDO SWITCH</span><small>HOME \u00b7 2017</small></span></div>
          <div class="swh-top-side"><span class="swh-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="swh-clock-side"><time class="env-clock"></time></span></div>
        </header>
        <main class="swh-home">
          <div class="swh-status-bar"><span class="swh-status-bar-title">HOME</span><span class="swh-status-bar-note">SOFTWARE \u00b7 SYSTEM \u00b7 2017</span></div>
          <section class="swh-channel-row" aria-label="Switch game tiles">${tileRow}</section>
          <ul class="swh-list" role="list" aria-label="Switch game list"><li class="swh-row"><span class="swh-row-title">NINTENDO SWITCH HOME</span><span class="swh-row-sub">NO GAMES ON THIS CONSOLE YET</span></li></ul>
        </main>
        <nav class="swh-menu" aria-label="Nintendo Switch system bar">
          ${COMMANDS.map((command, i) => `<button class="swh-menu-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_HOME, ICON_PAD, ICON_SEARCH][i]}<span class="swh-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
        </nav>
        <p class="env-hint">F1 home \u00b7 F2 controllers \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-switch');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.swh-menu-btn',
    gameSelector: '.swh-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO GAMES ON THIS CONSOLE YET',
  });
}
