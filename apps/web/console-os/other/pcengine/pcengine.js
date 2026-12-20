// NEC PC Engine environment: the compact white 1987 console with the orange
// HuCard door, a dark technical screen and the compact label strip. The
// fixture has no HuCard, so the slot honestly says NO HUCARD INSERTED.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="hu-mark" viewBox="0 0 30 16" width="32" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="0" y="1" width="8" height="3"/><rect x="0" y="1" width="3" height="14"/><rect x="0" y="12" width="8" height="3"/><rect x="11" y="1" width="8" height="3"/><rect x="11" y="1" width="3" height="6"/><rect x="11" y="7" width="8" height="3"/><rect x="16" y="10" width="3" height="5"/><rect x="11" y="12" width="8" height="3"/><rect x="22" y="1" width="8" height="3"/><rect x="22" y="1" width="3" height="14"/><rect x="22" y="12" width="8" height="3"/></svg>`;
const ICON_HUCARD = `<svg class="hu-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="16" height="16"/><rect x="5" y="4" width="10" height="3" fill="#ff7a1a"/><rect x="5" y="9" width="10" height="2"/><rect x="5" y="12" width="6" height="2"/></svg>`;
const ICON_SYSTEM = `<svg class="hu-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="4" width="16" height="12"/><rect x="5" y="7" width="4" height="4" fill="#ff7a1a"/><rect x="11" y="7" width="4" height="2"/><rect x="11" y="11" width="4" height="2"/></svg>`;
const ICON_SEARCH = `<svg class="hu-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="3" y="3" width="6" height="2"/><rect x="3" y="3" width="2" height="6"/><rect x="9" y="3" width="2" height="6"/><rect x="3" y="9" width="6" height="2"/><rect x="12" y="11" width="2" height="2"/><rect x="14" y="13" width="3" height="2"/></svg>`;

const COMMANDS = [
  { title: 'HUCARD', hint: 'SLOT', status: 'HUCARD SLOT \u00b7 NO HUCARD INSERTED' },
  { title: 'SYSTEM', hint: '1987', status: 'PC ENGINE \u00b7 NEC \u00b7 1987' },
  { title: 'SEARCH', hint: 'DIRECTORY', status: 'PC ENGINE \u00b7 0 GAMES' },
];

export function mountPcEngine({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="hu-row hu-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="hu-row-num">${String(position + 1).padStart(2, '0')}</span><span class="hu-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 18))}</span><span class="hu-row-ext">HUCARD</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="hu-row hu-empty"><span class="hu-empty-title">NO HUCARD INSERTED</span><span class="hu-empty-sub">0 GAMES IN THE ARCHIVE</span><span class="hu-prompt">HUCARD SLOT READY<span class="hu-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-pcengine" tabindex="-1">
      <div class="hu-room">
        <div class="hu-grid" aria-hidden="true"></div>
        <div class="hu-ambient-glow" aria-hidden="true"></div>
        <div class="hu-shell">
          <header class="hu-top-strip">
            <div class="hu-brand">${MARK}<span><span class="hu-wordmark">PC ENGINE</span><small>NEC \u00b7 1987 \u00b7 HUCARD</small></span></div>
            <div class="hu-strip-right"><span class="hu-strip-note">COMPACT CONSOLE LABEL STRIP</span><span class="hu-status-side"><time class="env-clock"></time></span></div>
          </header>
          <nav class="hu-menu" aria-label="PC Engine system controls">
            ${COMMANDS.map((command, i) => `<button class="hu-menu-btn${i === 0 ? ' is-on' : ''}${i === 2 ? ' env-search' : ''}" type="button" data-menu="${i}"${i === 2 ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${[ICON_HUCARD, ICON_SYSTEM, ICON_SEARCH][i]}<span class="hu-menu-copy"><strong>${esc(command.title)}</strong><em>${esc(command.hint)}</em></span></button>`).join('')}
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
              <div class="hu-card-door" aria-hidden="true"><span class="hu-card-mouth"></span><span class="hu-card-tab"></span></div>
              <div class="hu-orange-plate"><span class="hu-orange-title">HUCARD</span><span class="hu-orange-note">NO CARD INSERTED</span></div>
              <ul class="hu-list" role="list" aria-label="PC Engine HuCard list">${listRows}</ul>
              <p class="hu-status" id="huStatus" role="status" aria-live="polite">${esc(COMMANDS[0].status)}</p>
            </aside>
          </main>
          <div class="hu-shell-foot"><span class="hu-power"><i class="hu-led" aria-hidden="true"></i>POWER</span><span class="hu-foot-note">WHITE PC ENGINE SHELL \u00b7 ORANGE HUCARD \u00b7 DARK SCREEN</span></div>
        </div>
        <p class="env-hint">F1 HuCard \u00b7 F2 system \u00b7 F3 search \u00b7 arrows select \u00b7 Enter confirm \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-pcengine');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.hu-menu-btn'));
  const status = host.querySelector('#huStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} HUCARD${games.length === 1 ? '' : 'S'} IN SLOT`;
    else status.textContent = COMMANDS[menuIndex] ? COMMANDS[menuIndex].status : 'NO HUCARD INSERTED';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.hu-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.hu-game.is-selected') : buttons[menuIndex];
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
    const gameButton = event.target.closest ? event.target.closest('.hu-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.hu-menu-btn') : null;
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
      kit.toast(status ? status.textContent : 'NO HUCARD INSERTED');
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
