// Sega Genesis environment: the 1989 16-bit console — a dark angular
// cartridge bay with a gold 16-BIT plate and blue high-definition bands.
// The catalogue fixture has no Genesis cartridge yet, so slot 1 is honest.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="gn-mark" viewBox="0 0 28 18" width="30" height="20" aria-hidden="true" focusable="false"><path d="M0 0 H10 L14 6 L18 0 H28 L22 9 L28 18 H18 L14 12 L10 18 H0 L6 9 Z" fill="currentColor"/></svg>`;
const ICON_CART = `<svg class="gn-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 3 H18 V17 H2 Z M6 3 V8 H14 V3 M6 12 H14 M6 15 H11" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_PAD = `<svg class="gn-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 7 H18 L17 15 H12 L10 12 L8 15 H3 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 9 H7 M6 8 V10 M13 9 H14 M16 9 H17" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="gn-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 3 H9 V9 H3 Z M11 3 H17 V9 H11 Z M3 11 H9 V17 H3 Z M13 13 H17 M15 11 V17" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'CARTRIDGE', hint: 'SLOT 1', status: 'CARTRIDGE SLOT 1 \u00b7 NO CARTRIDGE' },
  { title: 'CONTROLLER', hint: '3-BUTTON PAD', status: 'CONTROLLER PORT 1 \u00b7 3-BUTTON PAD' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 CARTRIDGES' },
];

export function mountGenesis({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="gn-tile gn-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="gn-tile-num">${String(position + 1).padStart(2, '0')}</span><span class="gn-tile-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="gn-tile-ext">MD</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="gn-row gn-empty"><span class="gn-empty-title">NO CARTRIDGE IN SLOT 1</span><span class="gn-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="gn-prompt">SLOT 1 READY<span class="gn-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-genesis" tabindex="-1">
      <div class="gn-room">
        <div class="gn-grid" aria-hidden="true"></div>
        <div class="gn-ambient-glow" aria-hidden="true"></div>
        <aside class="gn-menu" aria-label="Sega Genesis system controls">
          <div class="gn-menu-head">
            <span class="gn-brand">${MARK}<span><span class="gn-wordmark">GENESIS</span><small>SEGA OF AMERICA</small></span></span>
            <span class="gn-plate">16-BIT</span>
          </div>
          <nav class="gn-menu-nav" aria-label="Genesis commands">
            ${COMMANDS.map((command, i) => `<button class="gn-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_CART, ICON_PAD, ICON_SEARCH][i]}<span class="gn-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <div class="gn-menu-foot">
            <span class="gn-power"><i class="gn-led" aria-hidden="true"></i>POWER</span>
            <span class="gn-status" id="genStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
            <span class="gn-fine">MODEL 1 \u00b7 1989 \u00b7 HIGH DEFINITION</span>
          </div>
        </aside>
        <main class="gn-stage">
          <div class="gn-header-band">
            <div class="gn-header-title"><span class="gn-headline">SEGA GENESIS</span><span class="gn-headline-bit">16-BIT</span></div>
            <div class="gn-header-side"><span class="gn-header-fine">HIGH DEFINITION GRAPHICS \u00b7 STEREO SOUND</span><span class="gn-status-side"><time class="env-clock"></time></span></div>
          </div>
          <div class="gn-body">
            <section class="gn-slot-panel" aria-label="Genesis cartridge slot">
              <div class="gn-slot-top"><span class="gn-slot-label">CARTRIDGE SLOT 1</span><span class="gn-slot-code">GEN-01</span></div>
              <div class="gn-slot-frame" aria-hidden="true"><span class="gn-slot-mouth"></span><span class="gn-slot-tab"></span></div>
              <div class="gn-label"><span class="gn-label-mark">${MARK}</span><span class="gn-label-copy"><strong>THE NEXT LEVEL</strong><small>HIGH DEFINITION 16-BIT CARTRIDGE</small></span></div>
              <ul class="gn-list" role="list" aria-label="Genesis cartridge list">${listRows}</ul>
            </section>
            <aside class="gn-info-panel" aria-label="Genesis system information">
              <p class="gn-info-kicker">SYSTEM BOARD</p>
              <p class="gn-info-title">GENESIS</p>
              <dl class="gn-info-grid"><div><dt>CPU</dt><dd>68000</dd></div><div><dt>SOUND</dt><dd>YM2612 + SN76489</dd></div><div><dt>VIDEO</dt><dd>320 \u00d7 224</dd></div><div><dt>REGION</dt><dd>NTSC-U</dd></div></dl>
              <p class="gn-info-note">SLOT 1 EMPTY \u00b7 INSERT A CARTRIDGE FROM THE ARCHIVE</p>
            </aside>
          </div>
          <p class="env-hint">F1 cartridge \u00b7 F2 controller \u00b7 F3 search \u00b7 arrows select \u00b7 Enter open \u00b7 Esc back</p>
        </main>
      </div>
    </div>`;

  const host = root.querySelector('.env-genesis');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.gn-menu-btn'));
  const status = host.querySelector('#genStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} CARTRIDGE${games.length === 1 ? '' : 'S'} IN SLOT 1`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'SLOT 1 READY';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.gn-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.gn-game.is-selected') : buttons[menuIndex];
    if (target) target.focus({ preventScroll: true });
  }

  function select(next, wrap, focus) {
    if (!games.length) return;
    index = wrap ? ((next % games.length) + games.length) % games.length : Math.max(0, Math.min(games.length - 1, next));
    apply();
    updateStatus();
    if (focus) focusActive();
  }

  function runMenu(which, focus) {
    if (destroyed || !buttons[which]) return;
    menuIndex = which;
    if (which === 2) {
      zone = 'menu';
      apply();
      updateStatus();
      if (focus) focusActive();
      kit.openSearch();
      return;
    }
    zone = games.length && which === 0 ? 'games' : 'menu';
    apply();
    updateStatus();
    if (focus) focusActive();
  }

  function handleClick(event) {
    if (destroyed || kit.overlay) return;
    const gameButton = event.target.closest ? event.target.closest('.gn-game') : null;
    if (gameButton) {
      zone = 'games';
      const next = Number(gameButton.dataset.index);
      if (next === index) {
        apply();
        updateStatus();
        kit.openDetails(games[index]);
      } else select(next, false, false);
      return;
    }
    const menuButton = event.target.closest ? event.target.closest('.gn-menu-btn') : null;
    if (!menuButton || menuButton.dataset.kit === 'search') return;
    const next = buttons.indexOf(menuButton);
    if (next >= 0) runMenu(next, false);
  }

  function handleKey(event) {
    if (destroyed || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || kit.overlay) return;
    if (event.target && event.target.closest && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'F1') {
      event.preventDefault();
      runMenu(0, true);
    } else if (event.key === 'F2') {
      event.preventDefault();
      runMenu(1, true);
    } else if (event.key === 'F3') {
      event.preventDefault();
      runMenu(2, true);
    }
  }

  const ctl = attachConsole({
    host,
    kit,
    onExit,
    clockEl: host.querySelector('.env-clock'),
    move(direction) {
      if (destroyed) return;
      if (zone === 'games' && games.length && (direction === 'up' || direction === 'down')) {
        select(index + (direction === 'up' ? -1 : 1), true, true);
        return;
      }
      if ((direction === 'left' || direction === 'right') && games.length) {
        zone = zone === 'games' ? 'menu' : 'games';
        apply();
        updateStatus();
        focusActive();
        return;
      }
      menuIndex = (menuIndex + (direction === 'up' || direction === 'left' ? -1 : 1) + buttons.length) % buttons.length;
      apply();
      updateStatus();
      focusActive();
    },
    confirm() {
      if (destroyed) return;
      if (zone === 'games' && games.length) {
        kit.openDetails(games[index]);
        return;
      }
      if (menuIndex === 2) {
        runMenu(2, true);
        return;
      }
      apply();
      updateStatus();
      kit.toast(status ? status.textContent : 'NO CARTRIDGE IN SLOT 1');
    },
  });

  host.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKey);
  apply();
  updateStatus();

  return {
    setActive(active) {
      ctl.setActive(active);
    },
    refocus() {
      kit.closeAll();
      ctl.resume();
      apply();
      updateStatus();
      focusActive();
    },
    destroy() {
      destroyed = true;
      document.removeEventListener('keydown', handleKey);
      host.removeEventListener('click', handleClick);
      ctl.destroy();
      kit.destroy();
      root.innerHTML = '';
    },
  };
}
