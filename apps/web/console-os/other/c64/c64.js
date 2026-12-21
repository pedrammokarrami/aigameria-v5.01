// Commodore 64 environment: a 1982 breadbin 64 under a 1702 monitor with
// its 1541 disk drive, showing the real blue BASIC screen and the disk
// directory. The sidebar carries the directory commands and the screen
// stays the BASIC screen with its READY. prompt and blinking cursor.
// prefers-reduced-motion still drives the same steps, without the motion.

import { coverFor } from '../../../game-library/cover-art.js';
import { esc, createConsoleKit, attachConsole } from '../../../console-themes/console-kit.js';

const BRAND_MARK = `<svg class="c64-brandmark" viewBox="0 0 24 16" width="30" height="20" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="0" y="0" width="7" height="3"/><rect x="0" y="0" width="3" height="12"/><rect x="0" y="9" width="7" height="3"/>
  <rect x="10" y="4" width="14" height="3"/><rect x="10" y="9" width="14" height="3"/>
</svg>`;

const ICON_DIRECTORY = `<svg class="c64-icon" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="1" y="2" width="4" height="3"/><rect x="7" y="2" width="8" height="3"/>
  <rect x="1" y="7" width="4" height="3"/><rect x="7" y="7" width="8" height="3"/>
  <rect x="1" y="12" width="4" height="3"/><rect x="7" y="12" width="8" height="3"/>
</svg>`;

const ICON_LOAD = `<svg class="c64-icon" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="6" y="1" width="4" height="7"/>
  <rect x="3" y="7" width="3" height="3"/><rect x="10" y="7" width="3" height="3"/>
  <rect x="6" y="10" width="4" height="3"/>
  <rect x="1" y="14" width="14" height="2"/>
</svg>`;

const ICON_SEARCH = `<svg class="c64-icon" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="2" y="2" width="8" height="2"/><rect x="2" y="10" width="8" height="2"/>
  <rect x="2" y="4" width="2" height="6"/><rect x="10" y="4" width="2" height="6"/>
  <rect x="11" y="11" width="2" height="2"/><rect x="13" y="13" width="2" height="2"/>
</svg>`;

const DISK_MARK = `<svg class="c64-diskmark" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
  <rect x="1" y="1" width="14" height="14"/>
  <rect x="4" y="2" width="8" height="3" fill="#b8b5ac"/>
  <rect x="3" y="7" width="10" height="7" fill="#f2f2f2"/>
  <rect x="5" y="8" width="6" height="1" fill="#2a2833"/><rect x="5" y="10" width="6" height="1" fill="#2a2833"/>
</svg>`;

const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'DEL'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'RETURN'],
  ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', 'SHIFT'],
];

function countLabel(total) {
  return `${total} FILE${total === 1 ? '' : 'S'}`;
}

export function mountC64({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  let index = 0;
  let menuIndex = 0;
  let zone = games.length ? 'directory' : 'menu';
  let seekTimer = 0;
  let destroyed = false;

  const gameRows = games
    .map((game, position) => {
      const title = String(game.title || game.id || '').toUpperCase();
      const shown = title.length > 16 ? title.slice(0, 16) : title;
      return `<li><button class="c64-game" type="button" data-index="${position}" aria-label="${esc(game.title || game.id || '')}">
        <span class="c64-size">${20 + position * 14}</span>
        <span class="c64-name">"${esc(shown)}"</span>
        <span class="c64-ext">PRG</span>
      </button></li>`;
    })
    .join('');
  const directoryRows =
    gameRows ||
    `<li class="c64-row c64-row-empty">
      <span class="c64-empty-message">0 FILES ON THIS DISK</span>
      <span class="c64-empty-free">664 BLOCKS FREE.</span>
    </li>`;

  const keyboardRows = KEY_ROWS.map(
    (row) =>
      `<div class="c64-keyrow">${row
        .map((key) => `<span class="c64-key${key === 'SHIFT' ? ' c64-key-wide' : ''}">${esc(key)}</span>`)
        .join('')}</div>`
  ).join('');

  const filesLine = games.length ? `${countLabel(games.length)} ON THIS DISK` : '0 FILES ON THIS DISK';
  const directoryLine = games.length ? `DIRECTORY \u00b7 ${countLabel(games.length)}` : 'DIRECTORY \u00b7 0 FILES';

  root.innerHTML = `
    <div class="console-env env-c64" tabindex="-1">
      <div class="c64-room">
        <div class="c64-room-glow" aria-hidden="true"></div>
        <aside class="c64-menu" aria-label="Commodore 64 disk commands">
          <div class="c64-menu-head">
            <span class="c64-menu-brand">${BRAND_MARK}<span class="c64-wordmark">COMMODORE 64</span></span>
            <span class="c64-menu-kicker">DISK COMMANDS</span>
            <span class="c64-menu-model">1541 \u00b7 SERIAL 8 \u00b7 1982</span>
          </div>
          <nav class="c64-menu-nav" aria-label="Disk commands">
            <button class="c64-menu-btn is-on" type="button" data-menu="0" aria-pressed="true">
              ${ICON_DIRECTORY}
              <span class="c64-menu-copy"><strong>DIRECTORY</strong><em>F1 \u00b7 LIST</em></span>
            </button>
            <button class="c64-menu-btn" type="button" data-menu="1" aria-pressed="false">
              ${ICON_LOAD}
              <span class="c64-menu-copy"><strong>LOAD "$",8</strong><em>F3 \u00b7 LOAD</em></span>
            </button>
            <button class="env-search c64-menu-btn c64-menu-search" type="button" data-menu="2" data-kit="search" aria-pressed="false" aria-label="Search the disk directory">
              ${ICON_SEARCH}
              <span class="c64-menu-copy"><strong>SEARCH</strong><em>/ \u00b7 FIND</em></span>
            </button>
          </nav>
          <div class="c64-menu-foot">
            <span class="c64-power"><i class="c64-led" aria-hidden="true"></i>POWER</span>
            <span class="c64-menu-state" id="c64MenuState" role="status" aria-live="polite">DEVICE 8 \u00b7 READY.</span>
            <span class="c64-menu-fine">1541 \u00b7 170 KB \u00b7 5.25 IN</span>
          </div>
        </aside>
        <main class="c64-stage">
          <div class="c64-hardware">
            <section class="c64-computer" aria-label="Commodore 64 with 1702 monitor">
              <div class="c64-monitor">
                <div class="c64-monitor-top">
                  <span class="c64-monitor-brand">${BRAND_MARK}<span class="c64-brandname">commodore</span></span>
                  <span class="c64-monitor-model">COLOR MONITOR \u00b7 1982</span>
                </div>
                <div class="c64-crt">
                  <div class="c64-screen" aria-label="Commodore 64 BASIC screen">
                    <div class="c64-boot" role="presentation">
                      <p class="c64-boot-line">**** COMMODORE 64 BASIC V2 ****</p>
                      <p class="c64-boot-line">64K RAM SYSTEM <b>38911</b> BASIC BYTES FREE</p>
                    </div>
                    <p class="c64-cmd">LOAD "$",8</p>
                    <p class="c64-cmd c64-cmd-dim" id="c64LoadLine">SEARCHING FOR $</p>
                    <p class="c64-dirhead">0 "GAME ARCHIVE"</p>
                    <ul class="c64-list" role="list" aria-label="Disk directory">
                      ${directoryRows}
                    </ul>
                    <p class="c64-ready">READY.<span class="c64-cursor" aria-hidden="true"></span></p>
                    <span class="c64-scanline" aria-hidden="true"></span>
                  </div>
                </div>
                <div class="c64-monitor-foot">
                  <span class="c64-monitor-power"><i class="c64-led" aria-hidden="true"></i>POWER</span>
                  <span class="c64-monitor-name">1702</span>
                  <span class="c64-status-side"><time class="env-clock"></time></span>
                </div>
              </div>
              <div class="c64-breadbin" aria-label="Commodore 64 breadbin case">
                <div class="c64-case-top">
                  <span class="c64-case-brand">${BRAND_MARK}<span class="c64-wordmark">commodore 64</span></span>
                  <span class="c64-case-note">64K \u00b7 38911 BASIC BYTES FREE</span>
                </div>
                <div class="c64-keyboard" aria-hidden="true">
                  ${keyboardRows}
                  <div class="c64-keyrow"><span class="c64-key c64-key-space">SPACE</span></div>
                </div>
              </div>
            </section>
            <aside class="c64-drive" aria-label="Commodore 1541 disk drive">
              <div class="c64-drive-top">
                <span class="c64-drive-title">${DISK_MARK}<span>commodore 1541</span></span>
                <i class="c64-drive-led" aria-hidden="true"></i>
              </div>
              <div class="c64-drive-slot" aria-hidden="true">
                <span class="c64-drive-latch"></span>
                <span class="c64-drive-mouth"></span>
              </div>
              <div class="c64-label">
                <p class="c64-label-title">DISK DIRECTORY</p>
                <p class="c64-label-line" id="c64DriveStatus">DEVICE 8 \u00b7 READY.</p>
                <p class="c64-label-line" id="c64DriveFiles">${esc(filesLine)}</p>
                <p class="c64-label-line" id="c64DriveTrack">TRACK 18 \u00b7 SECTOR 01</p>
                <p class="c64-label-fine">5.25 IN \u00b7 SINGLE SIDED \u00b7 170 KB</p>
              </div>
              <div class="c64-drive-vent" aria-hidden="true"></div>
              <p class="c64-drive-foot" id="c64DriveFoot">${esc(directoryLine)}</p>
            </aside>
          </div>
          <p class="env-hint">F1 directory \u00b7 F3 load \u00b7 / search \u00b7 Enter open \u00b7 Esc back</p>
        </main>
      </div>
    </div>`;

  const host = root.querySelector('.env-c64');
  const kit = createConsoleKit({ host, entry, games, covers, onLaunch });
  const drive = host.querySelector('.c64-drive');
  const driveStatus = host.querySelector('#c64DriveStatus');
  const driveFiles = host.querySelector('#c64DriveFiles');
  const driveTrack = host.querySelector('#c64DriveTrack');
  const driveFoot = host.querySelector('#c64DriveFoot');
  const menuState = host.querySelector('#c64MenuState');
  const loadLine = host.querySelector('#c64LoadLine');
  const menuButtons = Array.from(host.querySelectorAll('.c64-menu-btn'));
  const reducedQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReduced() {
    return Boolean(reducedQuery && reducedQuery.matches);
  }

  function updateReadouts() {
    if (!driveFiles) return;
    const total = games.length;
    driveFiles.textContent = total ? `${countLabel(total)} ON THIS DISK` : '0 FILES ON THIS DISK';
    if (driveFoot) driveFoot.textContent = total ? `DIRECTORY \u00b7 ${countLabel(total)}` : 'DIRECTORY \u00b7 0 FILES';
    if (menuState) menuState.textContent = zone === 'directory' && total ? `${countLabel(total)} ON THIS DISK` : 'DEVICE 8 \u00b7 READY.';
  }

  function apply() {
    menuButtons.forEach((button, position) => {
      const on = position === menuIndex;
      button.classList.toggle('is-on', on);
      if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    host.querySelectorAll('.c64-game').forEach((button, position) => {
      const on = games.length > 0 && position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (driveTrack) driveTrack.textContent = `TRACK ${18 + (games.length ? index * 2 : 0)} \u00b7 SECTOR 01`;
  }

  function focusActive() {
    if (zone === 'menu') {
      const button = menuButtons[menuIndex];
      if (button) button.focus({ preventScroll: true });
      return;
    }
    const selected = host.querySelector('.c64-game.is-selected');
    if (selected) selected.focus({ preventScroll: true });
  }

  function select(next, wrap, focus) {
    if (!games.length) return;
    index = wrap
      ? ((next % games.length) + games.length) % games.length
      : Math.max(0, Math.min(games.length - 1, next));
    apply();
    updateReadouts();
    if (focus) focusActive();
  }

  function clearLoad() {
    if (seekTimer) {
      window.clearTimeout(seekTimer);
      seekTimer = 0;
    }
    if (drive) drive.classList.remove('is-busy');
    if (loadLine) loadLine.textContent = 'SEARCHING FOR $';
    if (driveStatus) driveStatus.textContent = 'DEVICE 8 \u00b7 READY.';
  }

  function runMenu(which, focus) {
    if (destroyed || !menuButtons[which]) return;
    if (which === 2) {
      menuIndex = 2;
      zone = 'menu';
      apply();
      updateReadouts();
      if (focus) focusActive();
      kit.openSearch();
      return;
    }
    clearLoad();
    menuIndex = which;
    if (which === 0) {
      zone = games.length ? 'directory' : 'menu';
      apply();
      updateReadouts();
      if (focus) focusActive();
      kit.toast(games.length ? `${countLabel(games.length)} ON THIS DISK` : '0 FILES ON THIS DISK');
      return;
    }
    zone = 'menu';
    apply();
    if (loadLine) loadLine.textContent = 'LOADING';
    if (driveStatus) driveStatus.textContent = 'DEVICE 8 \u00b7 SEARCHING';
    if (driveFoot) driveFoot.textContent = 'SEARCHING FOR $';
    if (menuState) menuState.textContent = 'SEARCHING FOR $';
    if (drive) drive.classList.add('is-busy');
    if (focus) focusActive();
    const delay = prefersReduced() ? 90 : 720;
    seekTimer = window.setTimeout(() => {
      seekTimer = 0;
      if (destroyed) return;
      if (drive) drive.classList.remove('is-busy');
      if (loadLine) loadLine.textContent = 'SEARCHING FOR $';
      if (driveStatus) driveStatus.textContent = 'DEVICE 8 \u00b7 READY.';
      zone = games.length ? 'directory' : 'menu';
      apply();
      updateReadouts();
      if (focus) focusActive();
      kit.toast(games.length ? `LOADED ${countLabel(games.length)}` : '0 FILES ON THIS DISK');
    }, delay);
  }

  function onHostClick(event) {
    if (destroyed || kit.overlay) return;
    const target = event.target && event.target.closest ? event.target : null;
    if (!target) return;
    const gameButton = target.closest('.c64-game');
    if (gameButton) {
      zone = 'directory';
      const next = Number(gameButton.dataset.index);
      if (next === index) {
        apply();
        updateReadouts();
        kit.openDetails(games[index]);
      } else {
        select(next, false, false);
      }
      return;
    }
    const menuButton = target.closest('.c64-menu-btn');
    if (!menuButton || menuButton.dataset.kit === 'search') return;
    const next = menuButtons.indexOf(menuButton);
    if (next >= 0) runMenu(next, false);
  }

  function onKeyDown(event) {
    if (destroyed || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (kit.overlay) return;
    if (event.key === 'F1') {
      event.preventDefault();
      runMenu(0, true);
    } else if (event.key === 'F3') {
      event.preventDefault();
      runMenu(1, true);
    } else if (event.key === 'F5') {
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
      if (direction === 'left') {
        if (zone === 'directory' && games.length) {
          zone = 'menu';
          apply();
          updateReadouts();
          focusActive();
        }
        return;
      }
      if (direction === 'right') {
        if (zone === 'menu' && games.length) {
          zone = 'directory';
          apply();
          updateReadouts();
          focusActive();
        }
        return;
      }
      if (zone === 'menu') {
        menuIndex = (menuIndex + (direction === 'up' ? -1 : 1) + menuButtons.length) % menuButtons.length;
        apply();
        updateReadouts();
        focusActive();
      } else if (games.length) {
        select(index + (direction === 'up' ? -1 : 1), true, true);
      }
    },
    confirm() {
      if (destroyed) return;
      if (zone === 'menu') {
        runMenu(menuIndex, true);
        return;
      }
      if (games.length) {
        kit.openDetails(games[index]);
        return;
      }
      apply();
      updateReadouts();
      focusActive();
      kit.toast('0 FILES ON THIS DISK');
    },
  });

  host.addEventListener('click', onHostClick);
  document.addEventListener('keydown', onKeyDown);
  apply();
  updateReadouts();

  return {
    setActive(active) {
      ctl.setActive(active);
    },
    refocus() {
      kit.closeAll();
      ctl.resume();
      apply();
      updateReadouts();
      focusActive();
    },
    destroy() {
      destroyed = true;
      clearLoad();
      document.removeEventListener('keydown', onKeyDown);
      host.removeEventListener('click', onHostClick);
      ctl.destroy();
      kit.destroy();
      root.innerHTML = '';
    },
  };
}
