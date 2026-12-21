// Phase 8 input abstraction. The bridge names one common set of actions and
// maps the keyboard, the browser Gamepad API and touch profiles onto them.
// Nothing here claims a physical gamepad was tested: synthetic Gamepad API
// tests live in tests/phase8/runtime-audit.cjs and are kept apart from the
// physical-hardware status, which is NOT VERIFIED on the CI runner.

export const ACTIONS = ['left', 'right', 'up', 'down', 'action', 'secondary', 'start', 'pause', 'back'];

export const RUNTIME_PROFILES = {
  'html5-native': {
    keyboard: {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      up: 'ArrowUp',
      down: 'ArrowDown',
      action: 'Space',
      secondary: 'Enter',
      pause: 'KeyP',
      back: 'Escape',
    },
    gamepad: {
      action: 'Space',
      secondary: 'Enter',
      start: 'Enter',
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    },
    pointer: 'native game controls in the frame',
    touch: 'native game controls in the frame',
    note: 'A Dark Room uses its DOM buttons; Chrome Dino reads Space/ArrowUp in its canvas.',
  },
  wasm4: {
    keyboard: {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      up: 'ArrowUp',
      down: 'ArrowDown',
      action: 'KeyZ',
      secondary: 'KeyX',
      start: 'KeyZ',
      pause: 'KeyP',
      back: 'Escape',
    },
    gamepad: {
      action: 'KeyZ',
      secondary: 'KeyX',
      start: 'KeyZ',
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    },
    pointer: 'the page exposes on-screen WASM-4 buttons where present',
    touch: 'tap the on-screen X/Z buttons (real touch input)',
    note: 'WASM-4 standard controls: arrows for the d-pad, Z/X for buttons 1/2.',
  },
  melonjs: {
    keyboard: {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      up: 'ArrowUp',
      down: 'ArrowDown',
      action: 'Space',
      secondary: 'ArrowUp',
      start: 'Space',
      pause: 'KeyP',
      back: 'Escape',
    },
    gamepad: {
      action: 'Space',
      secondary: 'ArrowUp',
      start: 'Space',
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    },
    pointer: 'click/tap the canvas to flap',
    touch: 'tap the canvas to flap',
    note: 'Clumsy Bird reads Space and pointer/touch input.',
  },
  'blockly-games': {
    keyboard: {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      up: 'ArrowUp',
      down: 'ArrowDown',
      action: 'Enter',
      secondary: 'Enter',
      start: 'Enter',
      pause: 'KeyP',
      back: 'Escape',
    },
    gamepad: {
      action: 'Enter',
      secondary: 'Enter',
      start: 'Enter',
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    },
    pointer: 'click the Run Program button',
    touch: 'tap the Run Program button',
    note: 'Blockly Maze runs the block program with its Run Program control.',
  },
};

export function profileFor(runtimeId) {
  return RUNTIME_PROFILES[runtimeId] || RUNTIME_PROFILES['html5-native'];
}

// The Gamepad API's standard mapping normalised to the common actions.
// buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 8 Back, 9 Start, 12-15 d-pad.
export function normalizeGamepad(pad) {
  const actions = [];
  if (!pad || typeof pad !== 'object') return actions;
  const pressed = (index) => Boolean(pad.buttons && pad.buttons[index] && pad.buttons[index].pressed);
  if (pressed(12)) actions.push('up');
  if (pressed(13)) actions.push('down');
  if (pressed(14)) actions.push('left');
  if (pressed(15)) actions.push('right');
  const axes = Array.isArray(pad.axes) ? pad.axes : [];
  const axisX = Number(axes[0]) || 0;
  const axisY = Number(axes[1]) || 0;
  if (axisX < -0.55 && !actions.includes('left')) actions.push('left');
  if (axisX > 0.55 && !actions.includes('right')) actions.push('right');
  if (axisY < -0.55 && !actions.includes('up')) actions.push('up');
  if (axisY > 0.55 && !actions.includes('down')) actions.push('down');
  if (pressed(0)) actions.push('action');
  if (pressed(1)) actions.push('secondary');
  if (pressed(2)) actions.push('secondary');
  if (pressed(3)) actions.push('start');
  if (pressed(9)) actions.push('start');
  if (pressed(8)) actions.push('back');
  return Array.from(new Set(actions));
}

export function connectedPads() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return [];
    return Array.from(navigator.getGamepads() || []).filter((pad) => pad && pad.connected);
  } catch (error) {
    return [];
  }
}

export function padSummary() {
  const pads = connectedPads();
  const pad = pads[0] || null;
  return {
    api: typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function',
    connected: pads.length,
    id: pad ? String(pad.id || 'Gamepad').slice(0, 48) : '',
    mapping: pad ? String(pad.mapping || 'standard') : '',
    physicalHardwareVerified: false,
    note: 'The bridge reads navigator.getGamepads. No physical gamepad is attached to the CI runner.',
  };
}

// A small poller that reports press/release edges for the bridge UI. Tests may
// inject a synthetic pad; that is a Gamepad API test, never a physical one.
export function createGamepadPoller(onEvent, { interval = 80 } = {}) {
  let timer = 0;
  let held = new Set();
  function poll() {
    const pad = connectedPads()[0] || null;
    const active = new Set(normalizeGamepad(pad));
    for (const name of active) {
      if (!held.has(name)) {
        if (held.size === 0 || !Array.from(held).some((old) => active.has(old))) {
          onEvent({ type: 'press', name, mapping: pad ? pad.mapping || '' : '' });
        }
      }
    }
    for (const name of Array.from(held)) {
      if (!active.has(name)) onEvent({ type: 'release', name });
    }
    held = active;
  }
  return {
    start() {
      if (timer) return;
      timer = setInterval(poll, interval);
      poll();
    },
    stop() {
      clearInterval(timer);
      timer = 0;
      held = new Set();
    },
    poll,
  };
}
