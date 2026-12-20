// Mega Drive environment: the PAL 1988 16-bit console — a black and gold
// wordmark tower, blue cartridge bay and an angular gold 16-BIT focus
// plate. The fixture has no Mega Drive cartridge, so slot 1 is honest.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="mdr-mark" viewBox="0 0 30 20" width="32" height="22" aria-hidden="true" focusable="false"><path d="M0 4 H9 L15 10 L21 4 H30 L22 16 H18 L15 12 L12 16 H8 Z" fill="currentColor"/></svg>`;
const ICON_CART = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 3 H18 V17 H2 Z M6 3 V8 H14 V3 M6 12 H14 M6 15 H11" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SYSTEM = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 4 H17 V16 H3 Z M6 7 H14 M6 10 H13 M6 13 H10" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="mdr-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 3 H9 V9 H3 Z M11 3 H17 V9 H11 Z M3 11 H9 V17 H3 Z M13 13 H17 M15 11 V17" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'CARTRIDGE', hint: 'SLOT 1', status: 'SLOT 1 \u00b7 NO CARTRIDGE' },
  { title: 'SYSTEM', hint: '16-BIT', status: 'MEGA DRIVE \u00b7 16-BIT \u00b7 1988' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 CARTRIDGES' },
];

export function mountMegaDrive({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="mdr-row mdr-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="mdr-row-num">${String(position + 1).padStart(2, '0')}</span><span class="mdr-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="mdr-row-ext">MD</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="mdr-row mdr-empty"><span class="mdr-empty-title">NO CARTRIDGE IN SLOT 1</span><span class="mdr-empty-sub">0 GAMES IN THE ARCHIVE \u00b7 MEGA DRIVE</span><span class="mdr-prompt">SLOT 1 READY<span class="mdr-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-megadrive" tabindex="-1">
      <div class="mdr-room">
        <div class="mdr-grid" aria-hidden="true"></div>
        <div class="mdr-ambient-glow" aria-hidden="true"></div>
        <aside class="mdr-menu mdr-tower" aria-label="Mega Drive system controls">
          <div class="mdr-menu-head">
            <span class="mdr-brand">${MARK}<span class="mdr-wordmark">MEGA DRIVE</span></span>
            <span class="mdr-kicker">SEGA \u00b7 16-BIT \u00b7 1988</span>
            <span class="mdr-badge">16-BIT</span>
          </div>
          <nav class="mdr-menu-nav" aria-label="Mega Drive controls">
            ${COMMANDS.map((command, i) => `<button class="mdr-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_CART, ICON_SYSTEM, ICON_SEARCH][i]}<span class="mdr-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <div class="mdr-label"><span class="mdr-label-title">MEGA DRIVE</span><span class="mdr-label-sub">HIGH DEFINITION 16-BIT</span></div>
          <div class="mdr-menu-foot">
            <span class="mdr-status" id="mdrStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
            <span class="mdr-fine">MODEL 1 \u00b7 PAL \u00b7 1988</span>
          </div>
        </aside>
        <main class="mdr-stage">
          <div class="mdr-banner">
            <div class="mdr-banner-title"><span class="mdr-banner-16">16-BIT</span><span class="mdr-banner-text">ANGULAR FOCUS PLATE</span></div>
            <div class="mdr-status-side"><span class="mdr-banner-note">HIGH DEFINITION \u00b7 STEREO</span><time class="env-clock"></time></div>
          </div>
          <div class="mdr-body">
            <section class="mdr-bay" aria-label="Mega Drive cartridge bay">
              <div class="mdr-bay-top"><span class="mdr-bay-label">CARTRIDGE SLOT 1</span><span class="mdr-bay-code">MD-88</span></div>
              <div class="mdr-slot-frame" aria-hidden="true"><span class="mdr-slot-line"></span><span class="mdr-slot-tab"></span></div>
              <ul class="mdr-list" role="list" aria-label="Mega Drive cartridge list">${listRows}</ul>
              <p class="mdr-bay-note">MEGA DRIVE WORDMARK \u00b7 GOLD 16-BIT ACCENT \u00b7 BLUE GRID</p>
            </section>
            <aside class="mdr-focus" aria-label="Mega Drive angular 16-BIT focus plate">
              <div class="mdr-focus-gold"><span class="mdr-focus-mark">${MARK}</span><span class="mdr-focus-16">16-BIT</span><span class="mdr-focus-name">MEGA DRIVE</span></div>
              <div class="mdr-focus-blue"><span class="mdr-focus-kicker">SEGA \u00b7 PAL \u00b7 1988</span><span class="mdr-focus-note">HIGH DEFINITION GRAPHICS</span><span class="mdr-focus-note">STEREO SOUND \u00b7 SLOT 1 EMPTY</span></div>
            </aside>
          </div>
          <p class="env-hint">F1 cartridge \u00b7 F2 system \u00b7 F3 search \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
        </main>
      </div>
    </div>`;

  const host = root.querySelector('.env-megadrive');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.mdr-menu-btn'));
  const status = host.querySelector('#mdrStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} CARTRIDGE${games.length === 1 ? '' : 'S'} IN SLOT 1`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'NO CARTRIDGE IN SLOT 1';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.mdr-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.mdr-game.is-selected') : buttons[menuIndex];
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
    const gameButton = event.target.closest ? event.target.closest('.mdr-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.mdr-menu-btn') : null;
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
