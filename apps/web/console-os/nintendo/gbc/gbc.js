// Game Boy Color environment: the 1998 handheld — a dark bezel around a
// compact LCD, colorful cartridge buttons and the pixel Game Pak list;
// the fixture has no Game Pak, so the slot honestly says so.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="cgb-mark" viewBox="0 0 30 18" width="32" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="0" y="0" width="10" height="18"/><rect x="4" y="3" width="6" height="12"/><rect x="11" y="0" width="8" height="18"/><rect x="13" y="3" width="4" height="12"/><rect x="20" y="0" width="10" height="18"/><rect x="20" y="3" width="6" height="12"/></svg>`;
const ICON_PAK = `<svg class="cgb-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="3" y="2" width="12" height="14"/><rect x="5" y="4" width="8" height="3"/><rect x="5" y="9" width="8" height="2"/><rect x="5" y="12" width="5" height="2"/></svg>`;
const ICON_LINK = `<svg class="cgb-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="7" width="6" height="4"/><rect x="10" y="7" width="6" height="4"/><rect x="8" y="8" width="2" height="2"/><rect x="4" y="4" width="2" height="3"/><rect x="12" y="11" width="2" height="3"/></svg>`;
const ICON_SEARCH = `<svg class="cgb-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="8" height="2"/><rect x="2" y="2" width="2" height="8"/><rect x="2" y="8" width="8" height="2"/><rect x="8" y="8" width="2" height="8"/><rect x="10" y="10" width="2" height="6"/><rect x="12" y="12" width="2" height="4"/><rect x="14" y="14" width="2" height="2"/></svg>`;

const COMMANDS = [
  { title: 'GAME PAK', hint: 'SLOT', status: 'GAME PAK SLOT \u00b7 NO GAME PAK INSERTED', tone: 'cgb-tab-red', icon: ICON_PAK },
  { title: 'LINK', hint: 'PORT', status: 'LINK PORT \u00b7 NOT CONNECTED', tone: 'cgb-tab-blue', icon: ICON_LINK },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 GAMES', tone: 'cgb-tab-yellow', icon: ICON_SEARCH },
];
const SEARCH_INDEX = 2;

export function mountGbc({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameRows = games
    .map(
      (game, i) => `<li><button class="cgb-row cgb-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="cgb-row-num">${String(i + 1).padStart(2, '0')}</span><span class="cgb-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 16))}</span><span class="cgb-row-ext">PAK</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="cgb-row cgb-empty"><span class="cgb-empty-title">NO GAME PAK INSERTED</span><span class="cgb-empty-sub">GAME PAK SLOT EMPTY \u00b7 0 GAMES IN THE ARCHIVE</span><span class="cgb-prompt">GBC \u00b7 1998<span class="cgb-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-gbc" tabindex="-1">
      <div class="cgb-room">
        <div class="cgb-tile" aria-hidden="true"></div>
        <div class="cgb-ambient-glow" aria-hidden="true"></div>
        <div class="cgb-shell">
          <header class="cgb-top">
            <div class="cgb-brand">${MARK}<span><span class="cgb-wordmark">GAME BOY COLOR</span><small>NINTENDO \u00b7 GBC \u00b7 1998</small></span></div>
            <div class="cgb-top-side"><span class="cgb-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="cgb-clock-side"><time class="env-clock"></time></span></div>
          </header>
          <div class="cgb-body">
            <section class="cgb-lcd" aria-label="Game Boy Color LCD">
              <div class="cgb-lcd-bar"><span class="cgb-lcd-title">GAME BOY COLOR</span><span class="cgb-lcd-note">GBC \u00b7 1998</span></div>
              <div class="cgb-cartridge-bay" aria-label="Game Pak cartridge slot">
                <div class="cgb-slot-frame" aria-hidden="true"><span class="cgb-slot-mouth"></span><span class="cgb-slot-tab"></span></div>
                <ul class="cgb-list" role="list" aria-label="Game Boy Color cartridge list">${listRows}</ul>
              </div>
              <p class="cgb-lcd-note-line">INSERT A GAME PAK IN THE SLOT \u00b7 0 GAMES IN THE ARCHIVE</p>
            </section>
            <nav class="cgb-menu" aria-label="Game Boy Color system controls">
              ${COMMANDS.map((command, i) => `<button class="cgb-menu-btn ${command.tone}${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${command.icon}<span class="cgb-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
            </nav>
          </div>
          <footer class="cgb-foot">
            <span class="cgb-power"><i class="cgb-led" aria-hidden="true"></i>POWER</span>
            <span class="cgb-fine">GAME BOY COLOR \u00b7 GBC \u00b7 1998 \u00b7 NINTENDO</span>
          </footer>
        </div>
        <p class="env-hint">F1 Game Pak \u00b7 F2 link \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-gbc');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.cgb-menu-btn',
    gameSelector: '.cgb-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO GAME PAK INSERTED',
  });
}
