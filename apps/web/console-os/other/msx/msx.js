// MSX environment: the 1983 MSX BASIC boot screen — a deep blue screen
// with a cyan border, cartridge slots and the honest READY. prompt.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="mx-mark" viewBox="0 0 34 16" width="36" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="0" y="0" width="4" height="16"/><rect x="6" y="2" width="4" height="12"/><rect x="12" y="0" width="10" height="4"/><rect x="14" y="6" width="10" height="4"/><rect x="12" y="12" width="10" height="4"/><rect x="24" y="2" width="4" height="12"/><rect x="30" y="0" width="4" height="16"/></svg>`;
const ICON_SLOT = `<svg class="mx-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="1" y="3" width="16" height="12"/><rect x="3" y="5" width="12" height="2"/><rect x="4" y="9" width="10" height="2"/><rect x="4" y="12" width="6" height="2"/></svg>`;
const ICON_SEARCH = `<svg class="mx-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="8" height="2"/><rect x="2" y="2" width="2" height="8"/><rect x="2" y="8" width="8" height="2"/><rect x="8" y="8" width="2" height="8"/><rect x="10" y="10" width="2" height="6"/><rect x="12" y="12" width="2" height="4"/><rect x="14" y="14" width="2" height="2"/></svg>`;

const COMMANDS = [
  { title: 'SLOT 1', hint: 'CARTRIDGE', status: 'SLOT 1 \u00b7 NO CARTRIDGE' },
  { title: 'SLOT 2', hint: 'CARTRIDGE', status: 'SLOT 2 \u00b7 NO CARTRIDGE' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'MSX BASIC \u00b7 0 GAMES' },
];
const SEARCH_INDEX = 2;

export function mountMsx({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameRows = games
    .map(
      (game, i) => `<li><button class="mx-row mx-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="mx-row-num">${String(i + 1).padStart(2, '0')}</span><span class="mx-row-name">"${esc(String(game.title || game.id).toUpperCase().slice(0, 16))}"</span><span class="mx-row-ext">ROM</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="mx-row mx-empty"><span class="mx-empty-title">SLOT 1: NO CARTRIDGE</span><span class="mx-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="mx-prompt">READY.<span class="mx-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-msx" tabindex="-1">
      <div class="mx-room">
        <div class="mx-scan" aria-hidden="true"></div>
        <div class="mx-ambient-glow" aria-hidden="true"></div>
        <aside class="mx-menu" aria-label="MSX cartridge slots">
          <div class="mx-menu-head">
            <span class="mx-brand">${MARK}<span class="mx-wordmark">MSX</span></span>
            <span class="mx-kicker">BASIC V1.0 \u00b7 1983</span>
          </div>
          <nav class="mx-menu-nav" aria-label="MSX controls">
            ${COMMANDS.map((command, i) => `<button class="mx-menu-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${i === SEARCH_INDEX ? ICON_SEARCH : ICON_SLOT}<span class="mx-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <div class="mx-label"><span class="mx-label-mark">${MARK}</span><span class="mx-label-copy"><strong>MSX</strong><small>CARTRIDGE SLOT LABEL</small></span></div>
          <div class="mx-menu-foot">
            <span class="mx-power"><i class="mx-led" aria-hidden="true"></i>POWER</span>
            <span class="mx-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
            <span class="mx-fine">16K RAM \u00b7 1983 \u00b7 SLOT 1 / SLOT 2</span>
          </div>
        </aside>
        <main class="mx-terminal">
          <header class="mx-terminal-bar"><span class="mx-terminal-title">MSX BASIC \u00b7 DISK 1</span><span class="mx-status-side"><time class="env-clock"></time></span></header>
          <div class="mx-screen" aria-label="MSX BASIC screen">
            <div class="mx-screen-head"><span class="mx-screen-brand">MSX BASIC</span><span class="mx-screen-note">1983 \u00b7 16K RAM</span></div>
            <p class="mx-line">MSX BASIC V1.0</p>
            <p class="mx-line">SLOT 1: NO CARTRIDGE \u00b7 SLOT 2: EMPTY</p>
            <ul class="mx-list" role="list" aria-label="MSX cartridge list">${listRows}</ul>
            <p class="mx-ready">READY.<span class="mx-cursor" aria-hidden="true"></span></p>
            <span class="mx-scanline" aria-hidden="true"></span>
            <p class="mx-hint-line">CALL SLOT(1) \u00b7 0 GAMES IN THE ARCHIVE</p>
          </div>
          <p class="env-hint">F1 slot 1 \u00b7 F2 slot 2 \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </main>
      </div>
    </div>`;

  const host = root.querySelector('.env-msx');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.mx-menu-btn',
    gameSelector: '.mx-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO CARTRIDGE IN SLOT 1',
  });
}
