// The wall's settings drawer: startup sound, reduced motion, the player's
// touch controls and the two clear actions, as a right-side glass sheet.
// Each toggle writes its preference at once; Esc or the backdrop closes it.

import {
  soundOn,
  setSound,
  soundVolume,
  setSoundVolume,
  reducedMotion,
  setReducedMotion,
  touchControlsOn,
  setTouchControls,
  attractModeOn,
  setAttractMode,
  clearRecentGames,
  clearSaveData,
} from './settings.js';
import { downloadBackup, readBackupFile } from './backup.js';

export function createWallSettings({ root, onChange, onTestPad, onRestore }) {
  let active = false;
  let lastFocus = null;

  const overlay = document.createElement('div');
  overlay.className = 'wall-settings';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wall-settings-backdrop" data-wsg="close"></div>
    <aside class="wall-settings-drawer" role="dialog" aria-modal="true" aria-label="Settings">
      <header class="wall-settings-head">
        <h2>Settings</h2>
        <button class="wall-settings-close" type="button" data-wsg="close" aria-label="Close settings">Esc</button>
      </header>
      <div class="wall-settings-body">
        <section class="wsg-group" aria-label="Console">
          <h3>Console</h3>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Startup sound</strong>
              <span>Play each console's startup chime</span>
            </div>
            <button class="wsg-switch" type="button" role="switch" data-wsg-toggle="sound" aria-checked="false">
              <span class="wsg-switch-track" aria-hidden="true"><i></i></span>
              <span class="wsg-switch-label">Off</span>
            </button>
          </div>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Volume</strong>
              <span>Master level for every console sound</span>
            </div>
            <div class="wsg-volume">
              <input class="wsg-range" type="range" min="0" max="100" step="1" value="65" data-wsg-volume="master" aria-label="Sound volume">
              <span class="wsg-volume-value" data-wsg-volume-value>65%</span>
            </div>
          </div>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Reduced motion</strong>
              <span>Shorten startups and skip long transitions</span>
            </div>
            <button class="wsg-switch" type="button" role="switch" data-wsg-toggle="motion" aria-checked="false">
              <span class="wsg-switch-track" aria-hidden="true"><i></i></span>
              <span class="wsg-switch-label">Off</span>
            </button>
          </div>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Attract mode</strong>
              <span>Drift through the consoles when the wall sits idle</span>
            </div>
            <button class="wsg-switch" type="button" role="switch" data-wsg-toggle="attract" aria-checked="false">
              <span class="wsg-switch-track" aria-hidden="true"><i></i></span>
              <span class="wsg-switch-label">Off</span>
            </button>
          </div>
        </section>
        <section class="wsg-group" aria-label="Player">
          <h3>Player</h3>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Touch controls</strong>
              <span>Show the on-screen pad and buttons by default</span>
            </div>
            <button class="wsg-switch" type="button" role="switch" data-wsg-toggle="touch" aria-checked="false">
              <span class="wsg-switch-track" aria-hidden="true"><i></i></span>
              <span class="wsg-switch-label">Off</span>
            </button>
          </div>
        </section>
        <section class="wsg-group" aria-label="Controller">
          <h3>Controller</h3>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Test and remap</strong>
              <span>Check every button and assign the six navigation actions</span>
            </div>
            <button class="wsg-action" type="button" data-wsg-action="padtest">Test</button>
          </div>
        </section>
        <section class="wsg-group wsg-group--danger" aria-label="Data">
          <h3>Data</h3>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Export</strong>
              <span>Download settings, maps, favourites and saves as one JSON file</span>
            </div>
            <button class="wsg-action" type="button" data-wsg-action="export">Export</button>
          </div>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Import</strong>
              <span>Restore a backup file, keeping what it does not cover</span>
            </div>
            <button class="wsg-action" type="button" data-wsg-action="import">Import</button>
          </div>
          <input class="wsg-file" type="file" accept="application/json,.json" hidden>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Clear recent games</strong>
              <span>Empty the recently played shelf in every console</span>
            </div>
            <button class="wsg-action" type="button" data-wsg-action="recent">Clear</button>
          </div>
          <div class="wsg-row">
            <div class="wsg-text">
              <strong>Clear all save data</strong>
              <span>Delete every saved state kept on this device</span>
            </div>
            <button class="wsg-action wsg-action--danger" type="button" data-wsg-action="saves">Clear</button>
          </div>
          <p class="wsg-status" aria-live="polite"></p>
        </section>
      </div>
    </aside>`;
  root.appendChild(overlay);

  const statusEl = overlay.querySelector('.wsg-status');
  const fileInput = overlay.querySelector('.wsg-file');
  const volumeInput = overlay.querySelector('[data-wsg-volume]');
  const volumeValue = overlay.querySelector('[data-wsg-volume-value]');
  const switches = {
    sound: overlay.querySelector('[data-wsg-toggle="sound"]'),
    motion: overlay.querySelector('[data-wsg-toggle="motion"]'),
    touch: overlay.querySelector('[data-wsg-toggle="touch"]'),
    attract: overlay.querySelector('[data-wsg-toggle="attract"]'),
  };
  const readers = {
    sound: soundOn,
    motion: reducedMotion,
    touch: touchControlsOn,
    attract: attractModeOn,
  };
  const writers = {
    sound: setSound,
    motion: setReducedMotion,
    touch: setTouchControls,
    attract: setAttractMode,
  };

  function paintSwitch(name) {
    const button = switches[name];
    if (!button) return;
    const on = Boolean(readers[name]());
    button.setAttribute('aria-checked', String(on));
    button.classList.toggle('is-on', on);
    const label = button.querySelector('.wsg-switch-label');
    if (label) label.textContent = on ? 'On' : 'Off';
  }

  function paintVolume() {
    if (!volumeInput) return;
    const percent = Math.round(Math.max(0, Math.min(1, Number(soundVolume()) || 0)) * 100);
    volumeInput.value = String(percent);
    if (volumeValue) volumeValue.textContent = `${percent}%`;
  }

  function refresh() {
    Object.keys(switches).forEach(paintSwitch);
    paintVolume();
    statusEl.textContent = '';
  }

  function toggle(name) {
    if (!readers[name] || !writers[name]) return;
    const next = !readers[name]();
    writers[name](next);
    paintSwitch(name);
    if (typeof onChange === 'function') onChange(name, next);
  }

  function runAction(action) {
    if (action === 'export') {
      try {
        const name = downloadBackup();
        statusEl.textContent = `Exported ${name}.`;
      } catch (error) {
        statusEl.textContent = 'Could not export the backup.';
      }
    } else if (action === 'import') {
      fileInput.value = '';
      fileInput.click();
    } else if (action === 'recent') {
      const count = clearRecentGames();
      statusEl.textContent = count
        ? `Recent games cleared on ${count} ${count === 1 ? 'console' : 'consoles'}.`
        : 'There were no recent games to clear.';
    } else if (action === 'saves') {
      const count = clearSaveData();
      statusEl.textContent = count
        ? `Cleared ${count} saved ${count === 1 ? 'state' : 'states'}.`
        : 'There were no saved states to clear.';
    } else if (action === 'padtest') {
      if (typeof onTestPad === 'function') onTestPad();
    }
  }

  function open() {
    if (active) return;
    active = true;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    root.classList.add('wall--settings');
    refresh();
    window.setTimeout(() => {
      const first = switches.sound;
      if (!first || !active) return;
      try {
        first.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function close() {
    if (!active) return;
    active = false;
    overlay.hidden = true;
    root.classList.remove('wall--settings');
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      try {
        lastFocus.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }
    lastFocus = null;
  }

  function handleKey(event) {
    if (!active) return false;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    return true;
  }

  function handlePad(name) {
    if (!active) return false;
    if (name === 'b' || name === 'back' || name === 'start') close();
    return true;
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    statusEl.textContent = 'Reading backup\u2026';
    const result = await readBackupFile(file);
    if (!result.ok) {
      statusEl.textContent = result.error || 'That file could not be imported.';
      return;
    }
    refresh();
    if (typeof onRestore === 'function') onRestore();
    const skipped = result.skipped ? `, ${result.skipped} skipped` : '';
    statusEl.textContent = `Restored ${result.restored} ${result.restored === 1 ? 'item' : 'items'}${skipped}.`;
  });

  if (volumeInput) {
    volumeInput.addEventListener('input', () => {
      const percent = Math.round(Math.max(0, Math.min(100, Number(volumeInput.value) || 0)));
      const level = setSoundVolume(percent / 100);
      if (volumeValue) volumeValue.textContent = `${Math.round(level * 100)}%`;
      if (typeof onChange === 'function') onChange('volume', level);
    });
  }

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-wsg="close"]')) {
      close();
      return;
    }
    const toggleButton = target.closest('[data-wsg-toggle]');
    if (toggleButton) {
      toggle(toggleButton.dataset.wsgToggle);
      return;
    }
    const actionButton = target.closest('[data-wsg-action]');
    if (actionButton) runAction(actionButton.dataset.wsgAction);
  });

  return {
    open,
    close,
    refresh,
    handleKey,
    handlePad,
    get isOpen() {
      return active;
    },
  };
}
