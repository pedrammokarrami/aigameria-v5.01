// Mega Drive environment: the 1988 PAL 16-bit console — black and gold
// tower wordmark, blue cartridge bay and a gold 16-BIT plate; the
// fixture has no cartridge, so slot 1 honestly says it is empty.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="mdr-mark" viewBox="0 0 28 18" width="30" height="20" aria-hidden="true" focusable="false"><path d="M0 0 H10 L14 6 L18 0 H28 L22 9 L28 18 H18 L14 12 L10 18 H0 L6 9 Z" fill="currentColor"/></svg>`;
const ICON_CART = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 3 H18 V17 H2 Z M6 3 V8 H14 V3 M6 12 H14 M6 15 H11" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_PAD = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 7 H18 L17 15 H12 L10 12 L8 15 H3 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 9 H7 M6 8 V10 M13 9 H14 M16 9 H17" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12 L17 17" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'CARTRIDGE', hint: 'SLOT 1', status: 'CARTRIDGE SLOT 1 \u00b7 NO CARTRIDGE' },
  { title: 'CONTROLLER', hint: '3-BUTTON PAD', status: 'CONTROLLER PORT 1 \u00b7 3-BUTTON PAD' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 CARTRIDGES' },
];
const SEARCH_INDEX = 2;

export function mountMegaDrive({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameRows = games
    .map(
      (game, i) => `<li><button class="mdr-row mdr-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="mdr-row-num">${String(i + 1).padStart(2, '0')}</span><span class="mdr-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="mdr-row-ext">MD</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="mdr-row mdr-empty"><span class="mdr-empty-title">NO CARTRIDGE IN SLOT 1</span><span class="mdr-empty-sub">SLOT 1 EMPTY \u00b7 0 GAMES IN THE ARCHIVE</span><span class="mdr-prompt">INSERT CARTRIDGE<span class="mdr-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-megadrive" tabindex="-1">
      <div class="mdr-room">
        <div class="mdr-grid" aria-hidden="true"></div>
        <div class="mdr-ambient-glow" aria-hidden="true"></div>
        <header class="mdr-tower">
          <div class="mdr-tower-brand">${MARK}<span><span class="mdr-wordmark">MEGA DRIVE</span><small>SEGA \u00b7 PAL \u00b7 1988</small></span></div>
          <span class="mdr-plate">16-BIT</span>
          <div class="mdr-tower-side"><span class="mdr-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="mdr-clock-side"><time class="env-clock"></time></span></div>
        </header>
        <main class="mdr-main">
          <div class="mdr-band"><span class="mdr-headline">MEGA DRIVE</span><span class="mdr-headline-bit">16-BIT</span></div>
          <div class="mdr-body">
            <section class="mdr-bay" aria-label="Mega Drive cartridge bay">
              <div class="mdr-slot-top"><span class="mdr-slot-label">CARTRIDGE SLOT 1</span><span class="mdr-slot-code">MD-01</span></div>
              <div class="mdr-slot-frame" aria-hidden="true"><span class="mdr-slot-mouth"></span><span class="mdr-slot-tab"></span></div>
              <div class="mdr-label"><span class="mdr-label-mark">${MARK}</span><span class="mdr-label-copy"><strong>HIGH DEFINITION 16-BIT</strong><small>MEGA DRIVE CARTRIDGE</small></span></div>
              <ul class="mdr-list" role="list" aria-label="Mega Drive cartridge list">${listRows}</ul>
            </section>
            <aside class="mdr-info-panel" aria-label="Mega Drive system information">
              <p class="mdr-info-kicker">16-BIT SYSTEM</p>
              <p class="mdr-info-title">MEGA DRIVE</p>
              <dl class="mdr-info-grid"><div><dt>CPU</dt><dd>68000</dd></div><div><dt>SOUND</dt><dd>YM2612 + SN76489</dd></div><div><dt>VIDEO</dt><dd>320 \u00d7 224</dd></div><div><dt>REGION</dt><dd>PAL</dd></div></dl>
              <p class="mdr-info-note">SLOT 1 EMPTY \u00b7 INSERT A CARTRIDGE FROM THE ARCHIVE</p>
            </aside>
          </div>
          <p class="env-hint">F1 cartridge \u00b7 F2 controller \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </main>
        <nav class="mdr-menu" aria-label="Mega Drive system controls">
          ${COMMANDS.map((command, i) => `<button class="mdr-menu-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_CART, ICON_PAD, ICON_SEARCH][i]}<span class="mdr-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
        </nav>
      </div>
    </div>`;

  const host = root.querySelector('.env-megadrive');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.mdr-menu-btn',
    gameSelector: '.mdr-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO CARTRIDGE IN SLOT 1',
  });
}
