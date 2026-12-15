// Keyboard test and remap panel for the player: a stylised keyboard that
// lights up every key as it is pressed, and the six player actions, each
// assignable to a different key and saved at once in localStorage.

import { PLAYER_ACTIONS, keymap, setKey, resetKeymap, keyLabel } from './keymap.js';

const ACTION_LABELS = {
  left: 'Left',
  right: 'Right',
  up: 'Up',
  down: 'Down',
  action: 'Action',
  pause: 'Pause',
};

const MODIFIERS = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'CapsLock',
]);

const KEY_ROWS = [
  [
    ['Escape', 'Esc', 1.4],
    ['Digit1', '1'],
    ['Digit2', '2'],
    ['Digit3', '3'],
    ['Digit4', '4'],
    ['Digit5', '5'],
    ['Digit6', '6'],
    ['Digit7', '7'],
    ['Digit8', '8'],
    ['Digit9', '9'],
    ['Digit0', '0'],
    ['Minus', '-'],
    ['Equal', '='],
    ['Backspace', 'Bksp', 1.8],
  ],
  [
    ['Tab', 'Tab', 1.5],
    ['KeyQ', 'Q'],
    ['KeyW', 'W'],
    ['KeyE', 'E'],
    ['KeyR', 'R'],
    ['KeyT', 'T'],
    ['KeyY', 'Y'],
    ['KeyU', 'U'],
    ['KeyI', 'I'],
    ['KeyO', 'O'],
    ['KeyP', 'P'],
    ['BracketLeft', '['],
    ['BracketRight', ']'],
    ['Backslash', '\\', 1.3],
  ],
  [
    ['CapsLock', 'Caps', 1.8],
    ['KeyA', 'A'],
    ['KeyS', 'S'],
    ['KeyD', 'D'],
    ['KeyF', 'F'],
    ['KeyG', 'G'],
    ['KeyH', 'H'],
    ['KeyJ', 'J'],
    ['KeyK', 'K'],
    ['KeyL', 'L'],
    ['Semicolon', ';'],
    ['Quote', "'"],
    ['Enter', 'Enter', 1.9],
  ],
  [
    ['ShiftLeft', 'Shift', 2.2],
    ['KeyZ', 'Z'],
    ['KeyX', 'X'],
    ['KeyC', 'C'],
    ['KeyV', 'V'],
    ['KeyB', 'B'],
    ['KeyN', 'N'],
    ['KeyM', 'M'],
    ['Comma', ','],
    ['Period', '.'],
    ['Slash', '/'],
    ['ShiftRight', 'Shift', 2.2],
  ],
  [
    ['ControlLeft', 'Ctrl', 1.4],
    ['AltLeft', 'Alt', 1.3],
    ['Space', 'Space', 5],
    ['AltRight', 'Alt', 1.3],
    ['ArrowLeft', '\u2190'],
    ['ArrowUp', '\u2191'],
    ['ArrowDown', '\u2193'],
    ['ArrowRight', '\u2192'],
  ],
];

const KEYBOARD_MARKUP = KEY_ROWS.map(
  (row) =>
    `<div class="kt-row">${row
      .map(
        ([code, label, width]) =>
          `<span class="kt-key" data-code="${code}" style="--w:${width || 1}">${label}</span>`
      )
      .join('')}</div>`
).join('');

export function createKeyTest({ root, onClose }) {
  let active = false;
  let capturing = null;

  const overlay = document.createElement('div');
  overlay.className = 'player-keytest';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="kt-backdrop" data-kt="close"></div>
    <section class="kt-panel" role="dialog" aria-modal="true" aria-label="Keyboard test and remap" tabindex="-1">
      <header class="kt-head">
        <div class="kt-heading">
          <h2>Keyboard Test</h2>
          <p class="kt-last">Press any key to see it light up</p>
        </div>
        <button class="kt-close" type="button" data-kt="close" aria-label="Close keyboard test">Esc</button>
      </header>
      <div class="kt-keyboard" aria-hidden="true">${KEYBOARD_MARKUP}</div>
      <p class="kt-note">Choose an action, then press the key it should use. Esc cancels a capture or closes the panel.</p>
      <ul class="kt-list" role="list">
        ${PLAYER_ACTIONS.map(
          (action) => `<li class="kt-item" data-row="${action}">
            <span class="kt-act">${ACTION_LABELS[action]}</span>
            <button class="kt-bind" type="button" data-kt-bind="${action}">—</button>
          </li>`
        ).join('')}
      </ul>
      <div class="kt-foot">
        <button class="kt-reset" type="button" data-kt="reset">Reset to defaults</button>
        <button class="kt-done" type="button" data-kt="close">Done</button>
        <p class="kt-status" aria-live="polite"></p>
      </div>
    </section>`;
  root.appendChild(overlay);

  const panel = overlay.querySelector('.kt-panel');
  const lastEl = overlay.querySelector('.kt-last');
  const statusEl = overlay.querySelector('.kt-status');

  const keyEls = new Map();
  overlay.querySelectorAll('.kt-key[data-code]').forEach((el) => {
    keyEls.set(el.dataset.code, el);
  });

  const bindButtons = {};
  overlay.querySelectorAll('[data-kt-bind]').forEach((button) => {
    bindButtons[button.dataset.ktBind] = button;
  });

  function unlight() {
    keyEls.forEach((el) => el.classList.remove('is-down'));
  }

  function renderBindings() {
    const map = keymap();
    PLAYER_ACTIONS.forEach((action) => {
      const button = bindButtons[action];
      if (!button) return;
      const isCapture = capturing === action;
      button.classList.toggle('is-capturing', isCapture);
      button.setAttribute('aria-pressed', isCapture ? 'true' : 'false');
      button.textContent = isCapture ? 'Press a key\u2026' : keyLabel(map[action]);
    });
  }

  function startCapture(action) {
    capturing = action;
    renderBindings();
    statusEl.textContent = `Press the key for ${ACTION_LABELS[action]}.`;
  }

  function cancelCapture(message = 'Remapping cancelled.') {
    capturing = null;
    renderBindings();
    statusEl.textContent = message;
  }

  function assign(action, code) {
    setKey(action, code);
    capturing = null;
    renderBindings();
    statusEl.textContent = `${ACTION_LABELS[action]} is now ${keyLabel(code)}.`;
  }

  function resetKeys() {
    resetKeymap();
    capturing = null;
    renderBindings();
    statusEl.textContent = 'Keys reset to their defaults.';
  }

  function open() {
    if (active) return;
    active = true;
    capturing = null;
    overlay.hidden = false;
    lastEl.textContent = 'Press any key to see it light up';
    statusEl.textContent = '';
    unlight();
    renderBindings();
    window.setTimeout(() => {
      if (!active) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function close() {
    if (!active) return;
    active = false;
    capturing = null;
    unlight();
    overlay.hidden = true;
    if (typeof onClose === 'function') onClose();
  }

  function handleKey(event) {
    if (!active) return false;
    const code = event.code || event.key;
    const keyEl = keyEls.get(code);
    if (keyEl) keyEl.classList.add('is-down');
    lastEl.textContent = `Last key: ${keyLabel(code)}`;

    if (code === 'Escape') {
      event.preventDefault();
      if (capturing) cancelCapture();
      else close();
      return true;
    }

    if (capturing) {
      event.preventDefault();
      if (event.repeat) return true;
      if (MODIFIERS.has(code)) {
        statusEl.textContent = 'Modifier keys cannot be assigned. Press another key.';
      } else {
        assign(capturing, code);
      }
      return true;
    }

    if (code !== 'Tab') event.preventDefault();
    return true;
  }

  function handleKeyUp(event) {
    if (!active) return false;
    const code = event.code || event.key;
    const keyEl = keyEls.get(code);
    if (keyEl) keyEl.classList.remove('is-down');
    return true;
  }

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-kt="close"]')) {
      close();
      return;
    }
    if (target.closest('[data-kt="reset"]')) {
      resetKeys();
      return;
    }
    const bind = target.closest('[data-kt-bind]');
    if (!bind) return;
    const action = bind.dataset.ktBind;
    if (capturing === action) cancelCapture('');
    else startCapture(action);
  });

  return {
    open,
    close,
    handleKey,
    handleKeyUp,
    get isOpen() {
      return active;
    },
  };
}
