// Game Boy Color environment: the 1998 handheld — a dark LCD bezel around
// a compact colour field, a grey shell, coloured Game Pak label bars and
// the real A/B/START/SELECT controls. No Game Pak is inserted in the fixture.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const MARK = `<svg class="cgb-mark" viewBox="0 0 28 20" width="30" height="22" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="1" y="2" width="26" height="16"/><rect x="4" y="5" width="20" height="10" fill="#0a1a3e"/><rect x="6" y="7" width="6" height="2" fill="#f4f4f4"/><rect x="14" y="7" width="6" height="2" fill="#f4f4f4"/><rect x="6" y="11" width="4" height="2" fill="#ffd23b"/></svg>`;
const ICON_PAK = `<svg class="cgb-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="3" y="2" width="14" height="16"/><rect x="5" y="4" width="10" height="4" fill="#e63946"/><rect x="5" y="10" width="10" height="2"/><rect x="5" y="13" width="7" height="2" fill="#ffd23b"/></svg>`;
const ICON_ARROW = `<svg class="cgb-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="9" y="3" width="2" height="8"/><rect x="6" y="8" width="2" height="2"/><rect x="12" y="8" width="2" height="2"/><rect x="9" y="12" width="2" height="4"/><rect x="4" y="16" width="12" height="2"/></svg>`;
const ICON_SEARCH = `<svg class="cgb-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><rect x="2" y="2" width="8" height="2"/><rect x="2" y="2" width="2" height="8"/><rect x="10" y="2" width="2" height="8"/><rect x="2" y="10" width="8" height="2"/><rect x="12" y="12" width="2" height="2"/><rect x="14" y="14" width="3" height="2"/></svg>`;

const CONTROLS = [
  { key: 'A', title: 'A', hint: 'OPEN PAK', status: 'NO GAME PAK INSERTED' },
  { key: 'B', title: 'B', hint: 'HOME', status: 'NO GAME PAK \u00b7 BACK TO HOME' },
  { key: 'START', title: 'START', hint: 'SYSTEM', status: 'GAME BOY COLOR \u00b7 1998 \u00b7 SYSTEM' },
  { key: 'SELECT', title: 'SELECT', hint: 'SEARCH', status: 'DIRECTORY \u00b7 0 GAMES' },
];

export function mountGbc({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'games' : 'menu';
  let destroyed = false;

  const gameRows = games
    .map((game, position) => `<li><button class="cgb-row cgb-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id)}"><span class="cgb-row-num">${String(position + 1).padStart(2, '0')}</span><span class="cgb-row-name">${esc(String(game.title || game.id).toUpperCase().slice(0, 16))}</span><span class="cgb-row-ext">PAK</span></button></li>`)
    .join('');
  const listRows =
    gameRows ||
    `<li class="cgb-row cgb-empty"><span class="cgb-empty-title">NO GAME PAK INSERTED</span><span class="cgb-empty-sub">1998 \u00b7 0 GAMES IN THE ARCHIVE</span><span class="cgb-prompt">INSERT GAME PAK<span class="cgb-cursor" aria-hidden="true"></span></span></li>`;

  root.innerHTML = `
    <div class="console-env env-gbc" tabindex="-1">
      <div class="cgb-room">
        <div class="cgb-tile-grid" aria-hidden="true"></div>
        <div class="cgb-ambient-glow" aria-hidden="true"></div>
        <header class="cgb-top">
          <div class="cgb-brand">${MARK}<span><span class="cgb-wordmark">GAME BOY COLOR</span><small>NINTENDO \u00b7 GBC \u00b7 1998</small></span></div>
          <div class="cgb-top-side"><span class="cgb-top-note">HANDHELD LCD \u00b7 PIXEL SYSTEM</span><span class="cgb-status-side"><time class="env-clock"></time></span></div>
        </header>
        <main class="cgb-main">
          <section class="cgb-panel" aria-label="Game Boy Color Game Pak">
            <div class="cgb-panel-head"><span class="cgb-panel-title">GAME PAK</span><span class="cgb-panel-code">GBC-98</span></div>
            <div class="cgb-pak"><span class="cgb-pak-bar-red" aria-hidden="true"></span><span class="cgb-pak-bar-blue" aria-hidden="true"></span><span class="cgb-pak-bar-yellow" aria-hidden="true"></span><span class="cgb-pak-label">NO GAME PAK</span></div>
            <ul class="cgb-list" role="list" aria-label="Game Boy Color cartridge list">${listRows}</ul>
            <p class="cgb-status" id="cgbStatus" role="status" aria-live="polite">${esc(CONTROLS[0].status)}</p>
          </section>
          <section class="cgb-handheld" aria-label="Game Boy Color handheld">
            <div class="cgb-bezel">
              <div class="cgb-lcd" aria-label="Game Boy Color LCD">
                <p class="cgb-lcd-top">GAME BOY COLOR</p>
                <p class="cgb-lcd-line">NO GAME PAK</p>
                <p class="cgb-lcd-line">0 GAMES IN THE ARCHIVE</p>
                <p class="cgb-lcd-line">1998</p>
                <p class="cgb-lcd-ready">READY.<span class="cgb-cursor" aria-hidden="true"></span></p>
                <span class="cgb-scanline" aria-hidden="true"></span>
              </div>
            </div>
            <div class="cgb-controls" role="group" aria-label="Game Boy Color controls">
              <span class="cgb-dpad" aria-hidden="true"><i></i></span>
              ${CONTROLS.map((control, i) => `<button class="cgb-menu-btn${i === 0 ? ' is-on' : ''}${control.key === 'SELECT' ? ' env-search' : ''} cgb-btn-${control.key.toLowerCase()}" type="button" data-menu="${i}"${control.key === 'SELECT' ? ' data-kit="search"' : ''} aria-pressed="${i === 0 ? 'true' : 'false'}">${control.key === 'SELECT' ? ICON_SEARCH : ICON_PAK}<span class="cgb-btn-copy"><strong>${esc(control.title)}</strong><em>${esc(control.hint)}</em></span></button>`).join('')}
            </div>
            <div class="cgb-shell-foot"><span class="cgb-power"><i class="cgb-led" aria-hidden="true"></i>POWER</span><span class="cgb-shell-note">GAME BOY COLOR \u00b7 1998 \u00b7 LIMITED COLOUR TILES</span></div>
          </section>
          <aside class="cgb-info" aria-label="Game Boy Color system information">
            <p class="cgb-info-kicker">HANDHELD SYSTEM</p>
            <p class="cgb-info-title">GBC</p>
            <dl class="cgb-info-grid"><div><dt>CPU</dt><dd>8-BIT SHARP</dd></div><div><dt>SCREEN</dt><dd>LCD COLOUR</dd></div><div><dt>YEAR</dt><dd>1998</dd></div><div><dt>PAK</dt><dd>NO GAME PAK</dd></div></dl>
            <p class="cgb-info-note">DARK HANDHELD BEZEL \u00b7 PIXEL CURSOR \u00b7 NINTENDO</p>
          </aside>
        </main>
        <p class="env-hint">Arrows move \u00b7 A open pak \u00b7 B home \u00b7 Start system \u00b7 Select search \u00b7 Esc back</p>
      </div>
    </div>`;

  const host = root.querySelector('.env-gbc');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const buttons = Array.from(host.querySelectorAll('.cgb-menu-btn'));
  const status = host.querySelector('#cgbStatus');

  function updateStatus() {
    if (!status) return;
    if (zone === 'games' && games.length) status.textContent = `${games.length} GAME PAK${games.length === 1 ? '' : 'S'} IN SLOT`;
    else status.textContent = CONTROLS[menuIndex] ? CONTROLS[menuIndex].status : 'NO GAME PAK INSERTED';
  }

  function apply() {
    buttons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.cgb-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function focusActive() {
    const target = zone === 'games' ? host.querySelector('.cgb-game.is-selected') : buttons[menuIndex];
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
    zone = games.length && which === 0 ? 'games' : 'menu';
    apply();
    updateStatus();
    if (focus) focusActive();
  }

  function handleClick(event) {
    if (destroyed || kit.overlay) return;
    const gameButton = event.target.closest ? event.target.closest('.cgb-game') : null;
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
    const menuButton = event.target.closest ? event.target.closest('.cgb-menu-btn') : null;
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
      runMenu(3, true);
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
      if (menuIndex === 3) {
        runMenu(3, true);
        return;
      }
      apply();
      updateStatus();
      kit.toast(status ? status.textContent : 'NO GAME PAK INSERTED');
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
