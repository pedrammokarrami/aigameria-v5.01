// The game player: fullscreen mock gameplay, save and load states, touch
// controls, controller settings, fullscreen and exit. The player talks to
// the mock scene through one small interface, so a real emulator engine can
// replace game-player/mock-game.js later without touching this shell.

import { createMockGame } from './mock-game.js';
import { createGamepadNav, padName } from '../console-themes/input.js';
import { touchControlsOn, setTouchControls } from '../console-themes/settings.js';
import {
  getVolumes,
  isSoundMuted,
  toggleSoundMuted,
  setVolume,
} from '../console-boot/console-audio.js';
import { coverFor } from '../game-library/cover-art.js';
import { keymap, actionForCode, keyLabel } from './keymap.js';
import { createKeyTest } from './keytest.js';
import { createPhotoMode } from './photo.js';
import { createAmbience } from './ambience.js';

const SLOTS = [1, 2, 3];
const SAVE_PREFIX = 'aigameria.console.save.';

const PAD_ACTIONS = { left: 'left', right: 'right', up: 'up', down: 'down', a: 'action' };

function formatSaved(timestamp) {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.toLocaleDateString()} ${hours}:${minutes}`;
}

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);
}

export class Player {
  constructor({ root, entry, game, onExit }) {
    this.root = root;
    this.entry = entry;
    this.game = game;
    this.onExit = onExit;
    this.input = { left: false, right: false, up: false, down: false, action: false };
    this.heldKeys = new Map();
    this.panel = null;
    this.destroyed = false;
    this.mock = null;
    this.nav = null;
    this.toastTimer = 0;
    this.statusTimer = 0;
    this.touchOn = touchControlsOn();
    this.touchForced = false;
    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onBlur = this.releaseAll.bind(this);
  }

  start() {
    const cover = coverFor(this.game, this.entry);
    this.root.innerHTML = `
      <div class="player" tabindex="-1">
        <div class="player-stage">
          <canvas class="player-canvas" aria-label="${esc(this.game.title)} mock gameplay"></canvas>
          <span class="player-watermark">Mock gameplay &#183; no emulator connected</span>
        </div>
        <header class="player-bar">
          <div class="player-id">
            <img src="${cover}" alt="" draggable="false">
            <div>
              <strong>${esc(this.game.title)}</strong>
              <span>${esc(this.entry.name)} &#183; ${esc(this.game.genre)}</span>
            </div>
          </div>
          <div class="player-actions">
            <button type="button" data-act="save">Save State</button>
            <button type="button" data-act="load">Load State</button>
            <button type="button" data-act="mute" aria-pressed="false">Sound on</button>
            <button type="button" data-act="settings">Controller</button>
            <button type="button" data-act="photo" aria-label="Photo mode">Camera</button>
            <button type="button" data-act="fullscreen" aria-label="Toggle fullscreen">Fullscreen</button>
            <button type="button" data-act="exit" class="player-exit">Exit Game</button>
          </div>
        </header>
        <div class="player-touch" hidden>
          <div class="touch-dpad">
            <button type="button" class="touch-btn touch-up" data-dir="up" aria-label="Direction up">&#9650;</button>
            <button type="button" class="touch-btn touch-left" data-dir="left" aria-label="Direction left">&#9664;</button>
            <button type="button" class="touch-btn touch-right" data-dir="right" aria-label="Direction right">&#9654;</button>
            <button type="button" class="touch-btn touch-down" data-dir="down" aria-label="Direction down">&#9660;</button>
          </div>
          <div class="touch-face">
            <button type="button" class="touch-btn touch-b" data-press="pause" aria-label="Pause">&#10074;&#10074;</button>
            <button type="button" class="touch-btn touch-a" data-press="action" aria-label="Action">A</button>
          </div>
        </div>
        <aside class="player-panel" hidden aria-live="polite"></aside>
        <div class="player-toast" hidden role="status"></div>
      </div>`;

    this.el = {
      root: this.root.querySelector('.player'),
      canvas: this.root.querySelector('.player-canvas'),
      touch: this.root.querySelector('.player-touch'),
      panel: this.root.querySelector('.player-panel'),
      toast: this.root.querySelector('.player-toast'),
      actions: this.root.querySelector('.player-actions'),
    };

    this.mock = createMockGame(this.el.canvas, { input: this.input, game: this.game });
    this.mock.start();
    this.bindControls();
    this.syncSoundButton();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    this.nav = createGamepadNav((event) => this.handlePad(event));
    this.nav.start();
    this.applyTouchVisibility();
    this.keyTest = createKeyTest({ root: this.el.root, onClose: () => this.handleKeyTestClosed() });
    this.ambience = createAmbience({ root: this.el.root, game: this.game, isSilent: () => Boolean(this.panel) || (this.photo && this.photo.isOpen) || (this.keyTest && this.keyTest.isOpen) });
    this.photo = createPhotoMode({ root: this.el.root, canvas: this.el.canvas, entry: this.entry, game: this.game, onOpen: () => { this.releaseAll(); if (this.panel) { this.panel = null; this.el.panel.hidden = true; this.el.panel.innerHTML = ''; } this.mock.setPaused(true); }, onClose: () => { if (!this.destroyed) { this.mock.setPaused(false); this.releaseAll(); } } });
    this.statusTimer = window.setInterval(() => this.refreshPanelStatus(), 800);
  }

  // ------------------------------------------------------------- controls

  bindControls() {
    this.el.actions.addEventListener('click', (event) => {
      const button = event.target.closest('[data-act]');
      if (!button) return;
      const act = button.dataset.act;
      if (act === 'fullscreen') this.toggleFullscreen();
      else if (act === 'photo' && this.photo) this.photo.toggle();
      else if (act === 'mute') this.toggleSound();
      else if (act === 'exit') this.openPanel('exit');
      else this.openPanel(act);
    });

    this.el.panel.addEventListener('click', (event) => {
      const button = event.target.closest('[data-panel-act]');
      if (!button) return;
      this.handlePanelAction(button.dataset.panelAct, button.dataset.slot);
    });

    this.el.panel.addEventListener('input', (event) => {
      const range = event.target.closest && event.target.closest('[data-panel-volume]');
      if (!range) return;
      const percent = Math.max(0, Math.min(100, Number(range.value) || 0));
      const level = setVolume('master', percent / 100).master;
      const label = this.el.panel.querySelector('[data-panel-volume-value]');
      if (label) label.textContent = `${Math.round(level * 100)}%`;
      this.syncSoundButton();
    });

    this.el.touch.addEventListener('pointerdown', (event) => {
      const button = event.target.closest('.touch-btn');
      if (!button) return;
      event.preventDefault();
      this.setTouchButton(button, true);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
      this.el.touch.addEventListener(type, (event) => {
        const button = event.target.closest('.touch-btn');
        if (!button) return;
        this.setTouchButton(button, false);
      });
    });
  }

  setTouchButton(button, pressed) {
    const dir = button.dataset.dir;
    const press = button.dataset.press;
    button.classList.toggle('is-pressed', pressed);
    if (dir) this.input[dir] = pressed;
    else if (press === 'action') this.input.action = pressed;
    else if (press === 'pause' && pressed) this.togglePause();
  }

  handleKeyDown(event) {
    if (this.destroyed) return;
    if (this.keyTest && this.keyTest.isOpen) {
      this.keyTest.handleKey(event);
      return;
    }
    if (this.photo && this.photo.isOpen) {
      this.photo.handleKey(event);
      return;
    }
    if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
    if (event.code === 'KeyP' && !event.repeat) {
      event.preventDefault();
      if (this.photo) this.photo.toggle();
      return;
    }
    const keys = keymap();
    if (event.code === keys.pause) {
      event.preventDefault();
      this.togglePause();
      return;
    }
    if (event.code === 'Escape' && this.panel) {
      event.preventDefault();
      this.closePanel();
      return;
    }
    const action = actionForCode(event.code, keys);
    if (!action) return;
    event.preventDefault();
    this.input[action] = true;
    this.heldKeys.set(event.code, action);
  }

  handleKeyUp(event) {
    if (this.photo && this.photo.isOpen) return;
    if (this.keyTest && this.keyTest.isOpen) {
      this.keyTest.handleKeyUp(event);
      return;
    }
    const action = this.heldKeys.get(event.code);
    if (!action) return;
    this.heldKeys.delete(event.code);
    const stillHeld = Array.from(this.heldKeys.values()).includes(action);
    this.input[action] = stillHeld;
  }

  releaseAll() {
    this.heldKeys.clear();
    Object.keys(this.input).forEach((key) => {
      this.input[key] = false;
    });
  }

  handlePad(event) {
    if (this.destroyed) return;
    if (this.keyTest && this.keyTest.isOpen) {
      if (event.type === 'press' && (event.name === 'b' || event.name === 'back' || event.name === 'start')) {
        this.keyTest.close();
      }
      return;
    }
    if (this.photo && this.photo.isOpen) {
      this.photo.handlePad(event);
      return;
    }
    if (this.panel) {
      if (event.type === 'press' && (event.name === 'b' || event.name === 'start')) this.closePanel();
      else if (event.type === 'press' && event.name === 'a') this.closePanel();
      return;
    }
    if (event.type === 'press' && event.name === 'x') {
      if (this.photo) this.photo.toggle();
      return;
    }
    if (event.type === 'press' && (event.name === 'b' || event.name === 'start')) {
      this.togglePause();
      return;
    }
    const field = PAD_ACTIONS[event.name];
    if (field) this.input[field] = event.type === 'press';
  }

  // --------------------------------------------------------------- panels

  slotKey(slot) {
    return `${SAVE_PREFIX}${this.entry.id}.${this.game.id}.${slot}`;
  }

  readSlot(slot) {
    try {
      const raw = localStorage.getItem(this.slotKey(slot));
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  openPanel(kind) {
    this.panel = kind;
    this.releaseAll();
    this.mock.setPaused(true);
    this.el.panel.hidden = false;
    this.el.panel.dataset.kind = kind;
    this.el.panel.innerHTML = this.panelMarkup(kind);
    if (kind === 'settings') this.refreshPanelStatus();
  }

  closePanel() {
    if (!this.panel) return;
    this.panel = null;
    this.el.panel.hidden = true;
    this.el.panel.innerHTML = '';
    this.mock.setPaused(false);
    this.releaseAll();
  }

  togglePause() {
    if (this.panel) this.closePanel();
    else this.openPanel('pause');
  }

  panelMarkup(kind) {
    const close = '<button type="button" class="panel-close" data-panel-act="close">Back</button>';
    if (kind === 'save' || kind === 'load') {
      const rows = SLOTS.map((slot) => {
        const saved = this.readSlot(slot);
        const disabled = kind === 'load' && !saved ? ' disabled' : '';
        return `<li>
          <div><strong>Slot ${slot}</strong><span>${saved ? formatSaved(saved.savedAt) : 'Empty slot'}</span></div>
          <button type="button" data-panel-act="${kind}" data-slot="${slot}"${disabled}>${kind === 'save' ? 'Save here' : 'Load'}</button>
        </li>`;
      }).join('');
      return `<div class="panel-head"><h2>${kind === 'save' ? 'Save State' : 'Load State'}</h2>${close}</div>
        <p class="panel-note">States are mock snapshots kept on this device.</p>
        <ul class="save-slots">${rows}</ul>`;
    }
    if (kind === 'settings') {
      const keys = keymap();
      const muted = isSoundMuted();
      const volume = Math.round(getVolumes().master * 100);
      return `<div class="panel-head"><h2>Controller Settings</h2>${close}</div>
        <div class="panel-row">
          <div><strong>Sound</strong><span>Console and game sounds</span></div>
          <button type="button" class="panel-toggle${muted ? '' : ' is-on'}" data-panel-act="mute" aria-pressed="${muted}">${muted ? 'Off' : 'On'}</button>
        </div>
        <div class="panel-row">
          <div><strong>Volume</strong><span>Master level of every sound</span></div>
          <input class="panel-range" type="range" min="0" max="100" step="1" value="${volume}" data-panel-volume aria-label="Sound volume">
          <span class="panel-value" data-panel-volume-value>${volume}%</span>
        </div>
        <div class="panel-row">
          <div><strong>Touch controls</strong><span>On-screen pad and buttons</span></div>
          <button type="button" class="panel-toggle${this.touchOn ? ' is-on' : ''}" data-panel-act="touch" aria-pressed="${this.touchOn}">${this.touchOn ? 'On' : 'Off'}</button>
        </div>
        <div class="panel-row">
          <div><strong>Keyboard</strong><span>Test every key and remap the actions</span></div>
          <button type="button" class="panel-toggle" data-panel-act="keytest">Remap</button>
        </div>
        <div class="panel-row">
          <div><strong>Gamepad</strong><span class="panel-pad">${padName() || 'No gamepad connected'}</span></div>
        </div>
        <div class="panel-legend">
          <p><strong>Keyboard</strong> ${esc(keyLabel(keys.left))} ${esc(keyLabel(keys.right))} ${esc(keyLabel(keys.up))} ${esc(keyLabel(keys.down))} move &#183; ${esc(keyLabel(keys.action))} acts &#183; ${esc(keyLabel(keys.pause))} pauses</p>
          <p><strong>Gamepad</strong> D-pad or left stick moves &#183; A acts &#183; B or Start pauses</p>
          <p><strong>Touch</strong> D-pad left &#183; A acts &#183; B pauses</p>
        </div>`;
    }
    if (kind === 'exit') {
      return `<div class="panel-head"><h2>Exit Game</h2></div>
        <p class="panel-note">Leave ${esc(this.game.title)} and return to ${esc(this.entry.name)}?</p>
        <div class="panel-actions">
          <button type="button" class="panel-primary" data-panel-act="confirm-exit">Exit Game</button>
          <button type="button" data-panel-act="close">Stay</button>
        </div>`;
    }
    return `<div class="panel-head"><h2>Paused</h2></div>
      <div class="panel-actions panel-actions--column">
        <button type="button" class="panel-primary" data-panel-act="close">Resume</button>
        <button type="button" data-panel-act="open-save">Save State</button>
        <button type="button" data-panel-act="open-load">Load State</button>
        <button type="button" data-panel-act="open-settings">Controller Settings</button>
        <button type="button" data-panel-act="open-exit">Exit Game</button>
      </div>`;
  }

  refreshPanelStatus() {
    if (this.panel !== 'settings' || !this.el.panel) return;
    const pad = this.el.panel.querySelector('.panel-pad');
    if (pad) pad.textContent = padName() || 'No gamepad connected';
    const muted = isSoundMuted();
    const mute = this.el.panel.querySelector('[data-panel-act="mute"]');
    if (mute) {
      mute.classList.toggle('is-on', !muted);
      mute.setAttribute('aria-pressed', String(muted));
      mute.textContent = muted ? 'Off' : 'On';
    }
    const volume = Math.round(getVolumes().master * 100);
    const range = this.el.panel.querySelector('[data-panel-volume]');
    if (range && document.activeElement !== range) range.value = String(volume);
    const label = this.el.panel.querySelector('[data-panel-volume-value]');
    if (label) label.textContent = `${volume}%`;
  }

  syncSoundButton() {
    const button = this.el && this.el.actions ? this.el.actions.querySelector('[data-act="mute"]') : null;
    if (!button) return;
    const muted = isSoundMuted();
    button.textContent = muted ? 'Sound off' : 'Sound on';
    button.setAttribute('aria-pressed', String(muted));
  }

  toggleSound() {
    toggleSoundMuted();
    this.syncSoundButton();
    if (this.panel === 'settings') this.refreshPanelStatus();
  }

  handlePanelAction(action, slot) {
    if (action === 'close') this.closePanel();
    else if (action === 'mute') this.toggleSound();
    else if (action === 'touch') {
      this.touchOn = !this.touchOn;
      this.touchForced = this.touchOn;
      setTouchControls(this.touchOn);
      this.applyTouchVisibility();
      this.el.panel.innerHTML = this.panelMarkup('settings');
    } else if (action === 'save') this.saveSlot(Number(slot));
    else if (action === 'load') this.loadSlot(Number(slot));
    else if (action === 'confirm-exit') this.exit();
    else if (action === 'open-save') this.openPanel('save');
    else if (action === 'open-load') this.openPanel('load');
    else if (action === 'open-settings') this.openPanel('settings');
    else if (action === 'open-exit') this.openPanel('exit');
    else if (action === 'keytest') this.openKeyTest();
  }

  openKeyTest() {
    if (!this.keyTest || this.keyTest.isOpen) return;
    this.releaseAll();
    this.mock.setPaused(true);
    if (this.panel) { this.panel = null; this.el.panel.hidden = true; this.el.panel.innerHTML = ''; }
    this.keyTest.open();
  }

  handleKeyTestClosed() {
    if (this.destroyed) return;
    this.openPanel('settings');
  }

  saveSlot(slot) {
    if (!SLOTS.includes(slot)) return;
    try {
      localStorage.setItem(this.slotKey(slot), JSON.stringify({ savedAt: Date.now(), state: this.mock.snapshot() }));
      this.toast(`State saved to slot ${slot}`);
    } catch (error) {
      this.toast('This browser refused to store the save');
    }
    this.el.panel.innerHTML = this.panelMarkup('save');
  }

  loadSlot(slot) {
    if (!SLOTS.includes(slot)) return;
    const saved = this.readSlot(slot);
    if (!saved || !saved.state) {
      this.toast('That slot is empty');
      return;
    }
    this.mock.restore(saved.state);
    this.closePanel();
    this.toast(`State loaded from slot ${slot}`);
  }

  /* The pad is for a finger. On a machine with no touch screen — a mouse and a
     keyboard — it would sit over the game for nothing, so it stays out of the
     way there; the setting still opens it when the visitor asks for it. */
  applyTouchVisibility() {
    const touchable =
      (typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: coarse)').matches) ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
    this.el.touch.hidden = !(this.touchOn && (touchable || this.touchForced));
  }

  toast(text) {
    this.el.toast.textContent = text;
    this.el.toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.el.toast.hidden = true;
    }, 1900);
  }

  toggleFullscreen() {
    const doc = document;
    const active = doc.fullscreenElement || doc.webkitFullscreenElement;
    try {
      if (active) {
        const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
        if (exit) exit.call(doc);
      } else {
        const request = this.el.root.requestFullscreen || this.el.root.webkitRequestFullscreen;
        if (request) {
          const result = request.call(this.el.root);
          if (result && typeof result.catch === 'function') result.catch(() => {});
        }
      }
    } catch (error) {
      /* fullscreen is a convenience, not a requirement */
    }
  }

  exit() {
    if (this.destroyed) return;
    const callback = this.onExit;
    this.destroy();
    if (typeof callback === 'function') callback();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.keyTest) this.keyTest.close();
    if (this.photo) this.photo.close({ notify: false });
    if (this.ambience) this.ambience.destroy();
    if (this.nav) this.nav.stop();
    if (this.mock) this.mock.stop();
    clearTimeout(this.toastTimer);
    clearInterval(this.statusTimer);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.root.innerHTML = '';
  }
}
