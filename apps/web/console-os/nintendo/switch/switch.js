// Nintendo Switch environment: the dark HOME screen with one row of square
// tiles, a compact status bar, the red left and blue right Joy-Con rails and
// the bottom system icon bar. The fixture has no Switch games, so HOME says
// NO GAMES ON THIS CONSOLE YET.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="swh-mark" viewBox="0 0 28 24" width="28" height="24" aria-hidden="true" focusable="false"><rect x="2" y="2" width="9" height="20" rx="4" fill="currentColor"/><rect x="17" y="2" width="9" height="20" rx="4" fill="currentColor"/><circle cx="6.5" cy="8" r="2" fill="#0e0e12"/><circle cx="21.5" cy="16" r="2" fill="#0e0e12"/></svg>`;
const ICON_ALBUM = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><rect x="3" y="4" width="16" height="14" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="9" r="1.8" fill="currentColor"/><path d="M6 16 L10 12 L13 15 L16 11 L18 14" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_CONTROLLER = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><path d="M3 8 H19 L18 17 H13 L11 14 L9 17 H4 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10 H8 M7 9 V11 M14 10 H15 M17 10 H18" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SETTINGS = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 2 V5 M11 17 V20 M2 11 H5 M17 11 H20 M4.5 4.5 L6.5 6.5 M15.5 15.5 L17.5 17.5 M17.5 4.5 L15.5 6.5 M6.5 15.5 L4.5 17.5" stroke="currentColor" stroke-width="2"/></svg>`;
const ICON_SEARCH = `<svg class="swh-icon" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13 L19 19" stroke="currentColor" stroke-width="2"/></svg>`;

const COMMANDS = [
  { title: 'ALBUM', hint: 'CAPTURES', status: 'ALBUM \u00b7 NO SCREENSHOTS YET' },
  { title: 'CONTROLLERS', hint: 'JOY-CON', status: 'CONTROLLERS \u00b7 JOY-CON (L) + (R)' },
  { title: 'SYSTEM', hint: 'SETTINGS', status: 'SYSTEM SETTINGS \u00b7 NINTENDO SWITCH' },
  { title: 'SEARCH', hint: 'HOME', status: 'HOME \u00b7 NO GAMES ON THIS CONSOLE YET' },
];

export function mountSwitch({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameTiles = games
    .map((game, position) => `<button class="swh-tile swh-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="swh-tile-art"><img alt="" draggable="false" src="${esc(covers.get(game.id) || '')}"></span><span class="swh-tile-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 14))}</span></button>`)
    .join('');
  const tileRow =
    gameTiles ||
    `<div class="swh-empty-tile"><span class="swh-tile-kicker">NINTENDO SWITCH</span><span class="swh-empty-title">NO GAMES ON THIS CONSOLE YET</span><ul class="swh-list" role="list"><li class="swh-row"><span class="swh-row-title">0 GAMES IN THE ARCHIVE</span><span class="swh-row-sub">HOME \u00b7 READY</span></li></ul><span class="swh-cursor" aria-hidden="true"></span></div>`;

  root.innerHTML = `
    <div class="console-env env-switch" tabindex="-1">
      <div class="swh-room">
        <div class="swh-rail-red" aria-hidden="true"></div>
        <div class="swh-rail-blue" aria-hidden="true"></div>
        <div class="swh-ambient-glow" aria-hidden="true"></div>
        <div class="swh-home-grid" role="main">
          <header class="swh-top">
            <div class="swh-brand">${MARK}<span><span class="swh-wordmark">NINTENDO SWITCH</span><small>HOME \u00b7 2017</small></span></div>
            <div class="swh-top-side"><span class="swh-profile">Aigameria</span><span class="swh-status-side"><time class="env-clock"></time></span></div>
          </header>
          <div class="swh-status-bar"><span class="swh-status-bar-left">HOME</span><span class="swh-status-bar-right">SOFTWARE \u00b7 SYSTEM \u00b7 2017</span></div>
          <div class="swh-tile-row swh-channel-grid" role="region" aria-label="Switch game tiles">${tileRow}</div>
          <ul class="swh-list swh-panel-list" role="list" aria-label="Switch panel list">
            <li class="swh-row"><span class="swh-row-title">NINTENDO SWITCH HOME</span><span class="swh-row-sub">NO GAMES ON THIS CONSOLE YET</span></li>
            <li class="swh-row"><span class="swh-row-title">ALBUM \u00b7 CONTROLLERS \u00b7 SYSTEM</span><span class="swh-row-sub">BOTTOM SYSTEM ICON BAR</span></li>
          </ul>
          <p class="swh-status" id="swhStatus" role="status" aria-live="polite">HOME \u00b7 NO GAMES ON THIS CONSOLE YET</p>
          <nav class="swh-bar" aria-label="Nintendo Switch system bar">
            ${COMMANDS.map((command, i) => `<button class="swh-menu-btn${i === 0 ? ' is-on' : ''}${i === 3 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 3 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_ALBUM, ICON_CONTROLLER, ICON_SETTINGS, ICON_SEARCH][i]}<span class="swh-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
        </div>
        <p class="env-hint">F1 album \u00b7 F2 controllers \u00b7 F3 settings \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-switch');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.swh-menu-btn'));
  const status = host.querySelector('#swhStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} GAME${games.length === 1 ? '' : 'S'} ON THIS CONSOLE`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'HOME \u00b7 NO GAMES ON THIS CONSOLE YET';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.swh-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.swh-game.is-selected') : buttons[menuIndex];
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
    if (which === 3) {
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
    const gameButton = event.target.closest ? event.target.closest('.swh-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.swh-menu-btn') : null;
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
      if (zone === 'games' && games.length && (direction === 'left' || direction === 'right')) {
        select(index + (direction === 'left' ? -1 : 1), true, true);
        return;
      }
      if ((direction === 'up' || direction === 'down') && games.length) {
        zone = zone === 'games' ? 'menu' : 'games';
        apply();
        updateStatus();
        focusActive();
        return;
      }
      menuIndex = (menuIndex + (direction === 'left' || direction === 'up' ? -1 : 1) + buttons.length) % buttons.length;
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
      if (menuIndex === 3) {
        runMenu(3, true);
        return;
      }
      apply();
      updateStatus();
      kit.toast(status ? status.textContent : 'NO GAMES ON THIS CONSOLE YET');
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
