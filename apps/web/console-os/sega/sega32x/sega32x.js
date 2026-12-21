// Sega 32X environment: the 1994 dark metallic add-on bay — angular red
// and blue plates around a cartridge slot that honestly has none inserted.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc } from '../../../console-themes/console-kit.js';
import { wireConsoleHome } from '../../phase6-home.js';

const MARK = `<svg class="s32-mark" viewBox="0 0 40 22" width="42" height="24" aria-hidden="true" focusable="false"><path d="M0 22 L10 0 H20 L15 10 H26 L31 0 H40 L30 22 H20 L25 12 H14 L9 22 Z" fill="currentColor"/></svg>`;
const ICON_CART = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 2 H16 L18 5 V18 H2 V5 Z M6 2 V7 H14 V2 M5 11 H15 M5 14 H12" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_BIOS = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><rect x="3" y="3" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 7 H14 M6 10 H14 M6 13 H10" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12 L17 17" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'CARTRIDGE', hint: 'SLOT 1', status: '32X SLOT 1 \u00b7 NO 32X CARTRIDGE' },
  { title: '32X BIOS', hint: 'V1.0 1994', status: '32X BIOS V1.0 \u00b7 1994 \u00b7 READY' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 32X CARTRIDGES' },
];
const SEARCH_INDEX = 2;

export function mountSega32x({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const gameRows = games
    .map(
      (game, i) => `<li><button class="s32-row s32-game" type="button" data-index="${i}" aria-label="${esc(game.title || game.id)}"><span class="s32-row-num">${String(i + 1).padStart(2, '0')}</span><span class="s32-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="s32-row-ext">32X</span></button></li>`
    )
    .join('');
  const listRows =
    gameRows ||
    `<li class="s32-row s32-empty"><span class="s32-empty-title">NO 32X CARTRIDGE</span><span class="s32-empty-sub">SLOT 1 EMPTY \u00b7 0 GAMES IN THE ARCHIVE</span><span class="s32-prompt">INSERT CARTRIDGE<span class="s32-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-sega32x" tabindex="-1">
      <div class="s32-room">
        <div class="s32-grid" aria-hidden="true"></div>
        <div class="s32-ambient-glow" aria-hidden="true"></div>
        <aside class="s32-menu" aria-label="Sega 32X system controls">
          <div class="s32-menu-head">
            <span class="s32-brand">${MARK}<span><span class="s32-wordmark">32X</span><small>SEGA \u00b7 SUPER 32-BIT</small></span></span>
            <span class="s32-plate">1994</span>
          </div>
          <nav class="s32-menu-nav" aria-label="Sega 32X commands">
            ${COMMANDS.map((command, i) => `<button class="s32-menu-btn${i === 0 ? ' is-on' : ''}${i === SEARCH_INDEX ? ' env-search' : ''}" type="button" data-menu="${i}"${i === SEARCH_INDEX ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_CART, ICON_BIOS, ICON_SEARCH][i]}<span class="s32-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <div class="s32-menu-foot">
            <span class="s32-power"><i class="s32-led" aria-hidden="true"></i>POWER</span>
            <span class="s32-status" data-status role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
            <span class="s32-fine">LOCK-ON \u00b7 1994 \u00b7 32-BIT ADD-ON</span>
          </div>
        </aside>
        <main class="s32-stage">
          <header class="s32-header-band">
            <div class="s32-header-title"><span class="s32-headline">SEGA 32X</span><span class="s32-headline-bit">32-BIT</span></div>
            <div class="s32-header-side"><span class="s32-header-fine">HIGH DEFINITION 1994 \u00b7 ADD-ON SYSTEM</span><span class="s32-status-side"><time class="env-clock"></time></span></div>
          </header>
          <div class="s32-body">
            <section class="s32-slot-panel" aria-label="Sega 32X cartridge bay">
              <div class="s32-slot-top"><span class="s32-slot-label">32X CARTRIDGE SLOT</span><span class="s32-slot-code">32X-01</span></div>
              <div class="s32-slot-frame" aria-hidden="true"><span class="s32-slot-mouth"></span><span class="s32-slot-tab"></span></div>
              <div class="s32-label"><span class="s32-label-mark">${MARK}</span><span class="s32-label-copy"><strong>LOCK-ON TECHNOLOGY</strong><small>32-BIT CARTRIDGE BAY</small></span></div>
              <ul class="s32-list" role="list" aria-label="32X cartridge list">${listRows}</ul>
            </section>
            <aside class="s32-info-panel" aria-label="Sega 32X system information">
              <p class="s32-info-kicker">ADD-ON SYSTEM</p>
              <p class="s32-info-title">32X</p>
              <dl class="s32-info-grid"><div><dt>CPU</dt><dd>2 \u00d7 SH-2</dd></div><div><dt>VIDEO</dt><dd>320 \u00d7 224</dd></div><div><dt>MEDIA</dt><dd>32X CARTRIDGE</dd></div><div><dt>RELEASE</dt><dd>1994</dd></div></dl>
              <p class="s32-info-note">SLOT 1 EMPTY \u00b7 INSERT A 32X CARTRIDGE FROM THE ARCHIVE</p>
            </aside>
          </div>
          <p class="env-hint">F1 cartridge \u00b7 F2 BIOS \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </main>
      </div>
    </div>`;

  const host = root.querySelector('.env-sega32x');
  return wireConsoleHome({
    host,
    entry,
    games,
    covers,
    onLaunch,
    onExit,
    buttonSelector: '.s32-menu-btn',
    gameSelector: '.s32-game',
    statuses: COMMANDS.map((command) => command.status),
    fallbackStatus: 'NO 32X CARTRIDGE',
  });
}
