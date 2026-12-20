// Sega 32X environment: the dark metallic 1994 add-on bay — angular red
// and blue plates, a bold 32X emblem and no cartridge in slot 1. No games
// are invented for the fixture.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="s32-mark" viewBox="0 0 40 22" width="42" height="24" aria-hidden="true" focusable="false"><path d="M0 22 L10 0 H20 L15 10 H26 L31 0 H40 L30 22 H20 L25 12 H14 L9 22 Z" fill="currentColor"/></svg>`;
const ICON_CART = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 2 H16 L18 5 V18 H2 V5 Z M6 2 V7 H14 V2 M5 11 H15 M5 14 H12" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_BIOS = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 4 H17 V16 H3 Z M6 7 H14 M6 10 H14 M6 13 H10" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="s32-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 3 H9 V9 H3 Z M11 3 H17 V9 H11 Z M3 11 H9 V17 H3 Z M13 13 H17 M15 11 V17" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'CARTRIDGE', hint: 'SLOT 1', status: '32X SLOT 1 \u00b7 NO 32X CARTRIDGE' },
  { title: '32X BIOS', hint: 'V1.0 1994', status: '32X BIOS V1.0 \u00b7 1994 \u00b7 READY' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'DIRECTORY \u00b7 0 32X CARTRIDGES' },
];

export function mountSega32x({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="s32-row s32-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="s32-row-num">${String(position + 1).padStart(2, '0')}</span><span class="s32-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="s32-row-ext">32X</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="s32-row s32-empty"><span class="s32-empty-title">NO 32X CARTRIDGE</span><span class="s32-empty-sub">SLOT 1 EMPTY \u00b7 0 GAMES IN THE ARCHIVE</span><span class="s32-prompt">INSERT CARTRIDGE<span class="s32-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-sega32x" tabindex="-1">
      <div class="s32-room">
        <div class="s32-grid" aria-hidden="true"></div>
        <div class="s32-ambient-glow" aria-hidden="true"></div>
        <header class="s32-header">
          <div class="s32-brand">${MARK}<span><span class="s32-wordmark">32X</span><small>SEGA \u00b7 SUPER 32-BIT</small></span></div>
          <div class="s32-header-right"><span class="s32-header-fine">HIGH DEFINITION 1994 \u00b7 ADD-ON SYSTEM</span><span class="s32-status-side"><time class="env-clock"></time></span></div>
        </header>
        <nav class="s32-menu" aria-label="Sega 32X system controls">
          ${COMMANDS.map((command, i) => `<button class="s32-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_CART, ICON_BIOS, ICON_SEARCH][i]}<span class="s32-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
        </nav>
        <main class="s32-body">
          <section class="s32-cartridge-bay" aria-label="Sega 32X cartridge bay">
            <div class="s32-bay-top"><span class="s32-bay-label">32X CARTRIDGE SLOT</span><span class="s32-bay-code">32X-01</span></div>
            <div class="s32-slot-frame" aria-hidden="true"><span class="s32-slot-line"></span><span class="s32-slot-tab"></span></div>
            <div class="s32-white-plate"><span class="s32-white-mark">${MARK}</span><span><strong>LOCK-ON TECHNOLOGY</strong><small>32-BIT CARTRIDGE BAY</small></span></div>
            <ul class="s32-list" role="list" aria-label="32X cartridge list">${listRows}</ul>
          </section>
          <aside class="s32-plate" aria-label="Sega 32X emblem plate">
            <div class="s32-plate-red"><span class="s32-emblem">${MARK}</span><span class="s32-plate-title">32X</span><span class="s32-plate-note">SUPER 32-BIT</span></div>
            <div class="s32-plate-blue"><span class="s32-plate-kicker">SYSTEM STATUS</span><span class="s32-status" id="s32Status" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="s32-plate-foot">1994 \u00b7 DARK METALLIC PLATES \u00b7 RED / BLUE</span></div>
          </aside>
        </main>
        <p class="env-hint">F1 cartridge \u00b7 F2 32X BIOS \u00b7 F3 search \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-sega32x');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.s32-menu-btn'));
  const status = host.querySelector('#s32Status');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} 32X CARTRIDGE${games.length === 1 ? '' : 'S'} IN SLOT 1`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : '32X READY';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.s32-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.s32-game.is-selected') : buttons[menuIndex];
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
    const gameButton = event.target.closest ? event.target.closest('.s32-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.s32-menu-btn') : null;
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
      kit.toast(status ? status.textContent : 'NO 32X CARTRIDGE');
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
