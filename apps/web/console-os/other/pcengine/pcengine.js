// NEC PC Engine environment: the compact 1987 white shell with an orange
// HuCard plate, dark technical screen and compact label strip; no HuCard.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="hu-mark" viewBox="0 0 30 16" width="32" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="0" y="1" width="8" height="3"/><rect x="0" y="1" width="3" height="14"/><rect x="0" y="12" width="8" height="3"/><rect x="11" y="1" width="8" height="3"/><rect x="11" y="1" width="3" height="6"/><rect x="11" y="7" width="8" height="3"/><rect x="16" y="10" width="3" height="5"/><rect x="11" y="12" width="8" height="3"/><rect x="22" y="1" width="8" height="3"/><rect x="22" y="1" width="3" height="14"/><rect x="22" y="12" width="8" height="3"/></svg>`;
const ICON_HUCARD = `<svg class="hu-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="16" height="16"/><rect x="5" y="4" width="10" height="3"/><rect x="5" y="9" width="10" height="2"/><rect x="5" y="12" width="6" height="2"/></svg>`;
const ICON_SEARCH = `<svg class="hu-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="9" height="2"/><rect x="2" y="2" width="2" height="9"/><rect x="2" y="9" width="9" height="2"/><rect x="9" y="9" width="2" height="9"/><rect x="11" y="11" width="2" height="7"/><rect x="13" y="13" width="2" height="5"/><rect x="15" y="15" width="2" height="3"/></svg>`;

const COMMANDS = [
  { title: 'HUCARD', hint: 'SLOT', status: 'HUCARD SLOT \u00b7 NO HUCARD INSERTED' },
  { title: 'SYSTEM', hint: '1987', status: 'PC ENGINE \u00b7 NEC \u00b7 1987' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'PC ENGINE \u00b7 0 GAMES' },
];
const SEARCH_INDEX = 2;

export function mountPcEngine({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameRows = games
    .map(
      (game, i) => `<li><button class="hu-row hu-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="hu-row-num">${String(i + 1).padStart(2, '0')}</span><span class="hu-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="hu-row-ext">HUCARD</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="hu-row hu-empty"><span class="hu-empty-title">NO HUCARD INSERTED</span><span class="hu-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="hu-prompt">INSERT HUCARD<span class="hu-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-pcengine" tabindex="-1">
      <div class="hu-room">
        <div class="hu-grid" aria-hidden="true"></div>
        <div class="hu-ambient-glow" aria-hidden="true"></div>
        <div class="hu-shell">
          <header class="hu-top-strip">
            <div class="hu-brand">${MARK}<span><span class="hu-wordmark">PC ENGINE</span><small>NEC \u00b7 1987 \u00b7 HUCARD</small></span></div>
            <div class="hu-strip-right"><span class="hu-strip-note">COMPACT CONSOLE LABEL STRIP</span><span class="hu-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="hu-status-side"><time class="env-clock"></time></span></div>
          </header>
          <nav class="hu-menu" aria-label="PC Engine system controls">
            ${COMMANDS.map((command, i) => `<button class="hu-menu-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${i === SEARCH_INDEX ? ICON_SEARCH : ICON_HUCARD}<span class="hu-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <main class="hu-main">
            <section class="hu-screen" aria-label="PC Engine dark screen">
              <p class="hu-boot">PC ENGINE</p>
              <p class="hu-line">NO HUCARD INSERTED</p>
              <p class="hu-line">0 GAMES IN THE ARCHIVE</p>
              <p class="hu-line">INSERT A HUCARD IN THE SLOT</p>
              <p class="hu-ready">READY.<span class="hu-cursor" aria-hidden="true"></span></p>
              <span class="hu-scanline" aria-hidden="true"></span>
            </section>
            <aside class="hu-panel" aria-label="PC Engine HuCard slot">
              <div class="hu-panel-top"><span class="hu-panel-label">HUCARD SLOT</span><span class="hu-panel-code">NEC-87</span></div>
              <div class="hu-hucard-door" aria-hidden="true"><span class="hu-hucard-mouth"></span><span class="hu-hucard-tab"></span></div>
              <div class="hu-orange-plate"><span class="hu-orange-title">HUCARD</span><span class="hu-orange-note">NO HUCARD INSERTED</span></div>
              <ul class="hu-list" role="list" aria-label="PC Engine HuCard list">${listRows}</ul>
              <p class="hu-panel-note">1987 \u00b7 NEC HOME ELECTRONICS \u00b7 JAPAN</p>
            </aside>
          </main>
          <p class="env-hint">F1 HuCard \u00b7 F2 system \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </div>
      </div>
    </div>`;

  const host = root.querySelector('.env-pcengine');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.hu-menu-btn',
    gameSelector: '.hu-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO HUCARD INSERTED',
  });
}
