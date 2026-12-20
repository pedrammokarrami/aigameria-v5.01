// Steam Desktop environment: the dark charcoal-blue client with the left
// library sidebar, the compact top navigation and the wide library list.
// The fixture has no Steam games, so the library honestly says it is empty.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="stm-mark" viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" focusable="false"><circle cx="9" cy="13" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="13" r="2" fill="currentColor"/><path d="M12 10 L23 4 M19 6 H24 V11" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_LIBRARY = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 4 H9 V18 H4 Z M11 4 H15 V18 H11 Z M17 6 L20 17 L16 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_GAME = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 6 H18 V16 H4 Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="2" fill="currentColor"/><path d="M13 11 H16 M14.5 9.5 V12.5" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_STORE = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 7 H18 L17 19 H5 Z M7 7 V5 H15 V7" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_COMMUNITY = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 18 C3 14 5 13 8 13 C11 13 13 14 13 18" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="9" r="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 18 H19" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="stm-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13 L19 19" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { group: 'side', title: 'ALL GAMES', hint: '0', icon: ICON_LIBRARY, status: 'ALL GAMES \u00b7 NO GAMES IN YOUR LIBRARY YET' },
  { group: 'side', title: 'READY TO PLAY', hint: '0', icon: ICON_GAME, status: 'READY TO PLAY \u00b7 0 GAMES' },
  { group: 'side', title: 'SEARCH', hint: 'LIBRARY', icon: ICON_SEARCH, status: 'LIBRARY \u00b7 0 GAMES', search: true },
  { group: 'top', title: 'STORE', hint: '0', icon: ICON_STORE, status: 'STORE \u00b7 0 GAMES IN THE ARCHIVE' },
  { group: 'top', title: 'LIBRARY', hint: '0', icon: ICON_LIBRARY, status: 'LIBRARY \u00b7 NO GAMES IN YOUR LIBRARY YET' },
  { group: 'top', title: 'COMMUNITY', hint: '0', icon: ICON_COMMUNITY, status: 'COMMUNITY \u00b7 NO ACTIVITY YET' },
];

export function mountSteam({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="stm-row stm-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="stm-row-icon">${ICON_GAME}</span><span class="stm-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 22))}</span><span class="stm-row-ext">READY</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="stm-row stm-empty"><span class="stm-empty-title">NO GAMES IN YOUR LIBRARY YET</span><span class="stm-empty-sub">0 GAMES IN THE ARCHIVE \u00b7 INSTALL OR ADD A GAME</span><span class="stm-prompt">LIBRARY<span class="stm-cursor" aria-hidden="true"></span></span></li>`;
  const sideButtons = COMMANDS.map((command, i) => (command.group === 'side' ? `<button class="stm-menu-btn stm-side-btn${i === 0 ? ' is-on' : ''}${command.search ? ' env-search' : ''}" type="button" data-menu="${i}"${command.search ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${command.icon}<span class="stm-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>` : '')).join('');
  const topButtons = COMMANDS.map((command, i) => (command.group === 'top' ? `<button class="stm-menu-btn stm-top-btn" type="button" data-menu="${i}" aria-pressed="false">${command.icon}<span class="stm-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>` : '')).join('');

  root.innerHTML = `
    <div class="console-env env-steam" tabindex="-1">
      <div class="stm-room">
        <div class="stm-grid" aria-hidden="true"></div>
        <div class="stm-ambient-glow" aria-hidden="true"></div>
        <div class="stm-frame">
          <header class="stm-top">
            <div class="stm-brand">${MARK}<span><span class="stm-wordmark">STEAM</span><small>VALVE \u00b7 DESKTOP CLIENT</small></span></div>
            <div class="stm-top-side"><span class="stm-top-note">LIBRARY \u00b7 STORE \u00b7 COMMUNITY</span><span class="stm-status-side"><time class="env-clock"></time></span></div>
          </header>
          <div class="stm-body">
            <aside class="stm-menu" aria-label="Steam library sidebar">
              <div class="stm-menu-head"><span class="stm-menu-title">LIBRARY</span><span class="stm-menu-count">0 GAMES</span></div>
              <div class="stm-search-strip"><span class="stm-search-label">SEARCH LIBRARY</span><span class="stm-search-key">/</span></div>
              <nav class="stm-menu-nav" aria-label="Steam library filters">${sideButtons}</nav>
              <div class="stm-cyan-panel"><span class="stm-cyan-title">LIBRARY</span><span class="stm-cyan-note">0 GAMES \u00b7 0 READY \u00b7 0 FAVOURITES</span></div>
              <div class="stm-menu-foot"><span class="stm-status" id="stmStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span><span class="stm-fine">CHARCOAL-BLUE CLIENT \u00b7 2003</span></div>
            </aside>
            <main class="stm-main">
              <nav class="stm-tile-row" aria-label="Steam desktop navigation">${topButtons}</nav>
              <section class="stm-library" aria-label="Steam library">
                <div class="stm-library-head"><span class="stm-library-title">LIBRARY</span><span class="stm-library-sort">ALL GAMES \u00b7 0</span></div>
                <ul class="stm-list" role="list" aria-label="Steam game list">${listRows}</ul>
                <div class="stm-library-foot"><span class="stm-promo">NO GAMES IN YOUR LIBRARY YET</span><span class="stm-promo-sub">STORE \u00b7 LIBRARY \u00b7 COMMUNITY</span></div>
              </section>
            </main>
          </div>
        </div>
        <p class="env-hint">F1 all games \u00b7 F2 ready to play \u00b7 F3 search \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-steam');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.stm-menu-btn'));
  const searchIndex = buttons.findIndex((button) => button.dataset.kit === 'search');
  const status = host.querySelector('#stmStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} GAME${games.length === 1 ? '' : 'S'} IN LIBRARY`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'LIBRARY \u00b7 NO GAMES IN YOUR LIBRARY YET';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.stm-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.stm-game.is-selected') : buttons[menuIndex];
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
    if (which === searchIndex) {
      zone = 'menu';
      apply();
      updateStatus();
      if (focus) focusActive();
      kit.openSearch();
      return;
    }
    zone = 'menu';
    apply();
    updateStatus();
    if (focus) focusActive();
  }

  function handleClick(event) {
    if (destroyed || kit.overlay) return;
    const gameButton = event.target.closest ? event.target.closest('.stm-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.stm-menu-btn') : null;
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
      runMenu(searchIndex, true);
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
      if (menuIndex === searchIndex) {
        runMenu(searchIndex, true);
        return;
      }
      apply();
      updateStatus();
      kit.toast(status ? status.textContent : 'NO GAMES IN YOUR LIBRARY YET');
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
