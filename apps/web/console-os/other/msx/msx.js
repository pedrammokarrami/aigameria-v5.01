// MSX environment: the deep blue MSX BASIC screen with a cyan border and
// cartridge slots. No cartridge is inserted in the fixture, so slot 1 and
// slot 2 both say NO CARTRIDGE in the terminal.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="mx-mark" viewBox="0 0 34 16" width="36" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="0" y="0" width="4" height="16"/><rect x="6" y="2" width="4" height="12"/><rect x="12" y="0" width="10" height="4"/><rect x="14" y="6" width="10" height="4"/><rect x="12" y="12" width="10" height="4"/><rect x="24" y="2" width="4" height="12"/><rect x="30" y="0" width="4" height="16"/></svg>`;
const ICON_SLOT = `<svg class="mx-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="1" y="3" width="16" height="12"/><rect x="3" y="5" width="12" height="2" fill="#25d8ff"/><rect x="4" y="9" width="10" height="2"/><rect x="4" y="12" width="6" height="2"/></svg>`;
const ICON_SEARCH = `<svg class="mx-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="7" height="2"/><rect x="2" y="2" width="2" height="7"/><rect x="9" y="2" width="2" height="7"/><rect x="2" y="9" width="7" height="2"/><rect x="11" y="11" width="2" height="2"/><rect x="13" y="13" width="3" height="2"/></svg>`;

const COMMANDS = [
  { title: 'SLOT 1', hint: 'CARTRIDGE', status: 'SLOT 1 \u00b7 NO CARTRIDGE' },
  { title: 'SLOT 2', hint: 'CARTRIDGE', status: 'SLOT 2 \u00b7 NO CARTRIDGE' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'MSX BASIC \u00b7 0 GAMES' },
];

export function mountMsx({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="mx-row mx-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="mx-row-num">${String(position + 1).padStart(2, '0')}</span><span class="mx-row-name">"${esc(String(game.title || game.id).toUpperCase().slice(0, 16))}"</span><span class="mx-row-ext">ROM</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="mx-row mx-empty"><span class="mx-empty-title">SLOT 1: NO CARTRIDGE</span><span class="mx-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="mx-prompt">READY.<span class="mx-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-msx" tabindex="-1">
      <div class="mx-room">
        <div class="mx-scan" aria-hidden="true"></div>
        <div class="mx-ambient-glow" aria-hidden="true"></div>
        <aside class="mx-menu" aria-label="MSX cartridge slots">
          <div class="mx-menu-head">
            <span class="mx-brand">${MARK}<span class="mx-wordmark">MSX</span></span>
            <span class="mx-kicker">BASIC V1.0 \u00b7 1983</span>
          </div>
          <nav class="mx-menu-nav" aria-label="MSX controls">
            ${COMMANDS.map((command, i) => `<button class="mx-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${i === 2 ? ICON_SEARCH : ICON_SLOT}<span class="mx-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
          </nav>
          <div class="mx-label"><span class="mx-label-mark">${MARK}</span><span><strong>MSX</strong><small>CARTRIDGE SLOT LABEL</small></span></div>
          <div class="mx-menu-foot">
            <span class="mx-status" id="mxStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</span>
            <span class="mx-fine">16K RAM \u00b7 1983 \u00b7 SLOT 1 / SLOT 2</span>
          </div>
        </aside>
        <main class="mx-terminal">
          <header class="mx-terminal-bar"><span class="mx-terminal-title">MSX BASIC \u00b7 DISK 1</span><span class="mx-status-side"><time class="env-clock"></time></span></header>
          <div class="mx-screen" aria-label="MSX BASIC screen">
            <p class="mx-boot">MSX BASIC V1.0</p>
            <p class="mx-line">16K RAM \u00b7 1983</p>
            <p class="mx-line">SLOT 1: NO CARTRIDGE</p>
            <p class="mx-line">CALL SLOT(1) \u00b7 0 GAMES</p>
            <ul class="mx-list" role="list" aria-label="MSX cartridge list">${listRows}</ul>
            <p class="mx-ready">READY.<span class="mx-cursor" aria-hidden="true"></span></p>
            <span class="mx-scanline" aria-hidden="true"></span>
          </div>
          <div class="mx-terminal-foot"><span class="mx-term-note">SLOT 1 \u00b7 SLOT 2 \u00b7 CYAN BORDER \u00b7 MSX BASIC</span></div>
        </main>
        <p class="env-hint">F1 slot 1 \u00b7 F2 slot 2 \u00b7 F3 search \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-msx');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.mx-menu-btn'));
  const status = host.querySelector('#mxStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} CARTRIDGE${games.length === 1 ? '' : 'S'} IN SLOT 1`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'SLOT 1 \u00b7 NO CARTRIDGE';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.mx-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.mx-game.is-selected') : buttons[menuIndex];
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
    const gameButton = event.target.closest ? event.target.closest('.mx-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.mx-menu-btn') : null;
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
