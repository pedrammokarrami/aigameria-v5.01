// Commodore Amiga environment: the Workbench 1.3 desktop. A grey dithered
// field, blue menu bar, drawer icons and a white window for DF0: — with no
// disk in the fixture, DF0: honestly says NO DISK.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="wbm-mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M3 4 H21 V20 H3 Z M7 8 H17 V10 H7 Z M7 13 H12 V15 H7 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_DISK = `<svg class="wbm-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 3 H15 L17 5 V17 H3 Z M6 3 V8 H13 V3 M6 11 H14 V15 H6 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_RAM = `<svg class="wbm-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 5 H18 V15 H2 Z M5 8 H7 M9 8 H11 M13 8 H15 M5 12 H7 M9 12 H11 M13 12 H15" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="wbm-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 3 H9 V9 H3 Z M11 3 H17 V9 H11 Z M3 11 H9 V17 H3 Z M14 13 H17 M15 11 V17" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'DF0:', hint: 'NO DISK', status: 'DF0: NO DISK', view: 'DF0: NO DISK' },
  { title: 'RAM:', hint: 'NO FILES', status: 'RAM: NO FILES', view: 'RAM: NO FILES' },
  { title: 'SEARCH', hint: 'WORKBENCH', status: 'WORKBENCH \u00b7 0 GAMES', view: 'DF0: NO DISK' },
];

export function mountAmiga({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="wbm-row wbm-drawer" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="wbm-drawer-icon">${ICON_DISK}</span><span class="wbm-drawer-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 20))}</span><span class="wbm-drawer-size">${position + 1}</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="wbm-row wbm-empty"><span class="wbm-empty-title">DF0: NO DISK</span><span class="wbm-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="wbm-empty-prompt">SELECT A DRAWER<span class="wbm-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-amiga" tabindex="-1">
      <div class="wbm-room">
        <div class="wbm-grid wbm-dither" aria-hidden="true"></div>
        <div class="wbm-ambient-glow" aria-hidden="true"></div>
        <div class="wbm-screen">
          <aside class="wbm-menu" aria-label="Amiga Workbench drawers">
            <div class="wbm-menu-head">
              <span class="wbm-brand">${MARK}<span><span class="wbm-wordmark">WORKBENCH</span><small>COMMODORE AMIGA</small></span></span>
              <span class="wbm-badge">1.3</span>
            </div>
            <nav class="wbm-menu-nav" aria-label="Workbench drawers">
              ${COMMANDS.map((command, i) => `<button class="wbm-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_DISK, ICON_RAM, ICON_SEARCH][i]}<span class="wbm-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
            </nav>
            <div class="wbm-menu-foot">
              <span class="wbm-power"><i class="wbm-led" aria-hidden="true"></i>POWER</span>
              <span class="wbm-status" id="wbmStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
              <span class="wbm-fine">WORKBENCH 1.3 \u00b7 1985 \u00b7 512K</span>
            </div>
          </aside>
          <main class="wbm-dashboard">
            <header class="wbm-topbar">
              <div class="wbm-topbar-left"><span class="wbm-top-item">Workbench 1.3</span><span class="wbm-top-item">Disk</span><span class="wbm-top-item">Special</span></div>
              <div class="wbm-status-side"><span class="wbm-topbar-note">AMIGA 500</span><time class="env-clock"></time></div>
            </header>
            <section class="wbm-window" aria-label="Workbench window">
              <div class="wbm-window-bar"><span class="wbm-window-title" id="wbmView">DF0: NO DISK</span><span class="wbm-window-gadgets" aria-hidden="true"><i></i><i></i><i></i></span></div>
              <div class="wbm-window-body">
                <div class="wbm-icons" aria-hidden="true"><span class="wbm-icon-box">${ICON_DISK}</span><span class="wbm-icon-box">${ICON_RAM}</span><span class="wbm-icon-box">${ICON_DISK}</span></div>
                <p class="wbm-prompt">WORKBENCH 1.3 \u00b7 DF0: NO DISK \u00b7 0 GAMES</p>
                <ul class="wbm-list" role="list" aria-label="Workbench drawer list">${listRows}</ul>
                <p class="wbm-window-note">INSERT A DISK IN DF0: OR SELECT ANOTHER DRAWER</p>
              </div>
            </section>
          </main>
        </div>
        <div class="wbm-chassis"><span class="wbm-chassis-brand">COMMODORE AMIGA</span><span class="wbm-chassis-note">1985 \u00b7 WORKBENCH DESKTOP \u00b7 4096 COLOURS</span></div>
      </div>
    </div>`;

  const host = root.querySelector('.env-amiga');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.wbm-menu-btn'));
  const status = host.querySelector('#wbmStatus');
  const view = host.querySelector('#wbmView');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} GAME${games.length === 1 ? '' : 'S'} IN DF0:`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'DF0: NO DISK';
    if (view && (zone !== 'games' || !games.length)) view.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].view : 'DF0: NO DISK';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.wbm-drawer').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.wbm-drawer.is-selected') : buttons[menuIndex];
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
    const drawer = event.target.closest ? event.target.closest('.wbm-drawer') : null;
    if (drawer) {
      zone = 'games';
      const next = Number(drawer.dataset.index);
      if (next === index) {
        apply();
        updateStatus();
        kit.openDetails(games[index]);
      } else select(next, false, false);
      return;
    }
    const button = event.target.closest ? event.target.closest('.wbm-menu-btn') : null;
    if (!button || button.dataset.kit === 'search') return;
    const next = buttons.indexOf(button);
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
      kit.toast(status ? status.textContent : 'DF0: NO DISK');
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
