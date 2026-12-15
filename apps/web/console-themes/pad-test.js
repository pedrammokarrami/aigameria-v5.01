// Controller test and remap screen: a live diagram of the connected pad, the
// pad's name, and the six navigation actions, each assignable to a button
// and saved per pad id. Keyboard navigation is untouched.

import {
  PAD_ACTIONS,
  padKey,
  padMapFor,
  setPadButton,
  resetPadMap,
  buttonLabel,
} from './padmap.js';

const ACTION_LABELS = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  a: 'Confirm',
  b: 'Back',
};

const DIAGRAM = `<svg class="padtest-svg" viewBox="0 0 320 200" role="img" aria-label="Controller diagram">
  <path class="pad-shell" d="M96 34 H224 C266 34 298 58 301 100 C304 142 282 176 256 176 C230 176 216 146 200 132 H120 C104 146 90 176 64 176 C38 176 16 142 19 100 C22 58 54 34 96 34 Z"/>
  <g class="pad-part" data-btn="6"><rect x="70" y="8" width="46" height="13" rx="6.5"/></g>
  <g class="pad-part" data-btn="7"><rect x="204" y="8" width="46" height="13" rx="6.5"/></g>
  <g class="pad-part" data-btn="4"><rect x="62" y="25" width="56" height="17" rx="8.5"/></g>
  <g class="pad-part" data-btn="5"><rect x="202" y="25" width="56" height="17" rx="8.5"/></g>
  <g class="pad-part" data-btn="12"><rect x="70" y="62" width="18" height="18" rx="4"/></g>
  <g class="pad-part" data-btn="13"><rect x="70" y="98" width="18" height="18" rx="4"/></g>
  <g class="pad-part" data-btn="14"><rect x="50" y="80" width="20" height="18" rx="4"/></g>
  <g class="pad-part" data-btn="15"><rect x="88" y="80" width="20" height="18" rx="4"/></g>
  <rect class="pad-center" x="70" y="80" width="18" height="18" rx="4"/>
  <g class="pad-part" data-btn="3"><circle cx="244" cy="66" r="10"/><text class="pad-label" x="244" y="66">Y</text></g>
  <g class="pad-part" data-btn="2"><circle cx="224" cy="86" r="10"/><text class="pad-label" x="224" y="86">X</text></g>
  <g class="pad-part" data-btn="1"><circle cx="264" cy="86" r="10"/><text class="pad-label" x="264" y="86">B</text></g>
  <g class="pad-part" data-btn="0"><circle cx="244" cy="106" r="10"/><text class="pad-label" x="244" y="106">A</text></g>
  <g class="pad-part" data-btn="8"><rect x="134" y="58" width="22" height="9" rx="4.5"/></g>
  <g class="pad-part" data-btn="9"><rect x="166" y="58" width="22" height="9" rx="4.5"/></g>
  <g class="pad-stick" data-stick="left"><circle class="pad-stick-ring" cx="124" cy="120" r="17"/><circle class="pad-knob" cx="124" cy="120" r="9"/></g>
  <g class="pad-stick" data-stick="right"><circle class="pad-stick-ring" cx="196" cy="120" r="17"/><circle class="pad-knob" cx="196" cy="120" r="9"/></g>
</svg>`;

export function createPadTest({ root }) {
  let active = false;
  let capturing = null;
  let prevPressed = new Set();
  let frame = 0;
  let lastFocus = null;
  let shownKey = '';

  const overlay = document.createElement('div');
  overlay.className = 'wall-padtest';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wall-padtest-backdrop" data-pt="close"></div>
    <section class="padtest-panel" role="dialog" aria-modal="true" aria-label="Controller test and remap" tabindex="-1">
      <header class="padtest-head">
        <div class="padtest-heading">
          <h2>Controller Test</h2>
          <p class="padtest-padname">No gamepad connected</p>
        </div>
        <button class="padtest-close" type="button" data-pt="close" aria-label="Close controller test">Esc</button>
      </header>
      <div class="padtest-body">
        <div class="padtest-diagram">${DIAGRAM}</div>
        <div class="padtest-side">
          <p class="padtest-note">Buttons and sticks light up as you press them. To remap, choose an action and press a button on the controller.</p>
          <ul class="padtest-list" role="list">
            ${PAD_ACTIONS.map(
              (action) => `<li class="padtest-row" data-row="${action}">
                <span class="padtest-act">${ACTION_LABELS[action]}</span>
                <button class="padtest-bind" type="button" data-pt-bind="${action}">No gamepad</button>
              </li>`
            ).join('')}
          </ul>
          <div class="padtest-foot">
            <button class="padtest-reset" type="button" data-pt="reset">Reset to defaults</button>
            <p class="padtest-status" aria-live="polite"></p>
          </div>
        </div>
      </div>
    </section>`;
  root.appendChild(overlay);

  const panel = overlay.querySelector('.padtest-panel');
  const nameEl = overlay.querySelector('.padtest-padname');
  const statusEl = overlay.querySelector('.padtest-status');
  const resetBtn = overlay.querySelector('[data-pt="reset"]');

  const buttonEls = new Map();
  overlay.querySelectorAll('.pad-part[data-btn]').forEach((el) => {
    buttonEls.set(Number(el.dataset.btn), el);
  });

  const stickEls = {};
  overlay.querySelectorAll('.pad-stick[data-stick]').forEach((group) => {
    const knob = group.querySelector('.pad-knob');
    const ring = group.querySelector('.pad-stick-ring');
    stickEls[group.dataset.stick] = {
      group,
      knob,
      baseX: Number(knob.getAttribute('cx')),
      baseY: Number(knob.getAttribute('cy')),
      ring,
    };
  });

  const bindButtons = {};
  overlay.querySelectorAll('[data-pt-bind]').forEach((button) => {
    bindButtons[button.dataset.ptBind] = button;
  });

  function firstPad() {
    if (typeof navigator.getGamepads !== 'function') return null;
    const pads = navigator.getGamepads() || [];
    for (const pad of Array.from(pads)) {
      if (pad && pad.connected) return pad;
    }
    return null;
  }

  function pressedSet(pad) {
    const pressed = new Set();
    if (!pad) return pressed;
    const buttons = pad.buttons || [];
    for (let index = 0; index < buttons.length; index += 1) {
      if (buttons[index] && buttons[index].pressed) pressed.add(index);
    }
    return pressed;
  }

  function paintStick(stick, axisX, axisY, pressButton) {
    if (!stick) return;
    const x = Math.max(-1, Math.min(1, Number(axisX) || 0));
    const y = Math.max(-1, Math.min(1, Number(axisY) || 0));
    const offset = 5;
    stick.knob.setAttribute('cx', String(stick.baseX + x * offset));
    stick.knob.setAttribute('cy', String(stick.baseY + y * offset));
    const pushed = Math.hypot(x, y) > 0.45 || Boolean(pressButton && pressButton.pressed);
    stick.group.classList.toggle('is-pressed', pushed);
  }

  function paint(pad) {
    if (!pad) {
      nameEl.textContent = 'No gamepad connected';
      buttonEls.forEach((el) => el.classList.remove('is-pressed'));
      paintStick(stickEls.left, 0, 0, null);
      paintStick(stickEls.right, 0, 0, null);
      return;
    }
    const key = padKey(pad);
    if (key !== shownKey) {
      shownKey = key;
      renderBindings();
    }
    nameEl.textContent = pad.id ? pad.id.split(' (')[0].slice(0, 46) : 'Gamepad';
    const buttons = pad.buttons || [];
    buttonEls.forEach((el, index) => {
      const pressed = Boolean(buttons[index] && buttons[index].pressed);
      el.classList.toggle('is-pressed', pressed);
    });
    const axes = pad.axes || [];
    paintStick(stickEls.left, axes[0], axes[1], buttons[10]);
    paintStick(stickEls.right, axes[2], axes[3], buttons[11]);
  }

  function renderBindings() {
    const pad = firstPad();
    const key = pad ? padKey(pad) : '';
    const map = key ? padMapFor(key) : null;
    if (resetBtn) resetBtn.disabled = !key;
    PAD_ACTIONS.forEach((action) => {
      const button = bindButtons[action];
      if (!button) return;
      button.disabled = !key;
      const isCapture = capturing === action;
      button.classList.toggle('is-capturing', isCapture);
      button.setAttribute('aria-pressed', isCapture ? 'true' : 'false');
      if (isCapture) button.textContent = 'Press a button\u2026';
      else if (map) button.textContent = buttonLabel(map[action]);
      else button.textContent = 'No gamepad';
    });
  }

  function startCapture(action) {
    const pad = firstPad();
    if (!pad) {
      statusEl.textContent = 'Connect a controller, then press one of its buttons.';
      return;
    }
    capturing = action;
    prevPressed = pressedSet(pad);
    renderBindings();
    statusEl.textContent = `Press a button on the controller to assign it to ${ACTION_LABELS[action]}.`;
  }

  function assign(action, button) {
    const pad = firstPad();
    const key = pad ? padKey(pad) : '';
    if (!key) return;
    setPadButton(key, action, button);
    capturing = null;
    renderBindings();
    statusEl.textContent = `${ACTION_LABELS[action]} is now on ${buttonLabel(button)}.`;
  }

  function resetMapping() {
    const pad = firstPad();
    const key = pad ? padKey(pad) : '';
    if (!key) return;
    resetPadMap(key);
    capturing = null;
    renderBindings();
    statusEl.textContent = 'Buttons reset to their defaults for this controller.';
  }

  function tick() {
    if (!active) return;
    frame = window.requestAnimationFrame(tick);
    const pad = firstPad();
    paint(pad);
    const pressed = pressedSet(pad);
    if (capturing && pad) {
      for (const index of pressed) {
        if (!prevPressed.has(index)) {
          assign(capturing, index);
          break;
        }
      }
    }
    prevPressed = pressed;
  }

  function open() {
    if (active) return;
    active = true;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    root.classList.add('wall--padtest');
    shownKey = '';
    capturing = null;
    prevPressed = new Set();
    statusEl.textContent = '';
    const pad = firstPad();
    renderBindings();
    paint(pad);
    if (!pad) statusEl.textContent = 'Connect a controller to test it. Keyboard navigation keeps working.';
    frame = window.requestAnimationFrame(tick);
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
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    capturing = null;
    overlay.hidden = true;
    root.classList.remove('wall--padtest');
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
      if (capturing) {
        capturing = null;
        renderBindings();
        statusEl.textContent = 'Remapping cancelled.';
      } else {
        close();
      }
    }
    return true;
  }

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-pt="close"]')) {
      close();
      return;
    }
    if (target.closest('[data-pt="reset"]')) {
      resetMapping();
      return;
    }
    const bind = target.closest('[data-pt-bind]');
    if (!bind) return;
    const action = bind.dataset.ptBind;
    if (capturing === action) {
      capturing = null;
      renderBindings();
      statusEl.textContent = '';
    } else {
      startCapture(action);
    }
  });

  return {
    open,
    close,
    handleKey,
    get isOpen() {
      return active;
    },
  };
}
