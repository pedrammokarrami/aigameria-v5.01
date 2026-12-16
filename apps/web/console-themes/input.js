// Gamepad navigation shared by the wall, a console environment and the
// player: totals the buttons and sticks of every connected pad into named
// presses, with a hold-to-repeat for the four directions. The six navigation
// actions come from the pad's saved map (padmap.js); the other buttons keep
// their standard positions.

import { padKey, padMapFor, PAD_ACTIONS } from './padmap.js';
import { playCue } from '../console-boot/sound.js';

const FIXED_BUTTONS = {
  x: [2],
  y: [3],
  lb: [4],
  rb: [5],
  back: [8],
  start: [9],
};

const REPEATING = new Set(['up', 'down', 'left', 'right']);
const REPEAT_DELAY = 380;
const REPEAT_RATE = 115;

function connectedPads() {
  if (typeof navigator.getGamepads !== 'function') return [];
  const pads = navigator.getGamepads() || [];
  const list = [];
  for (const pad of Array.from(pads)) {
    if (pad && pad.connected) list.push(pad);
  }
  return list;
}

export function padName() {
  const pad = connectedPads()[0];
  if (!pad) return '';
  return pad.id ? pad.id.split(' (')[0].slice(0, 42) : 'Gamepad';
}

export function createGamepadNav(onEvent, { interval = 55 } = {}) {
  const held = new Map();
  let timer = 0;

  function activeButtons() {
    const active = new Set();
    for (const pad of connectedPads()) {
      const map = padMapFor(padKey(pad));
      for (const name of PAD_ACTIONS) {
        const index = map[name];
        if (pad.buttons[index] && pad.buttons[index].pressed) active.add(name);
      }
      for (const [name, indices] of Object.entries(FIXED_BUTTONS)) {
        if (indices.some((index) => pad.buttons[index] && pad.buttons[index].pressed)) {
          active.add(name);
        }
      }
      const axisX = pad.axes[0] || 0;
      const axisY = pad.axes[1] || 0;
      if (axisX < -0.55) active.add('left');
      if (axisX > 0.55) active.add('right');
      if (axisY < -0.55) active.add('up');
      if (axisY > 0.55) active.add('down');
    }
    return active;
  }

  function poll() {
    const active = activeButtons();
    const now = performance.now();
    for (const name of active) {
      const state = held.get(name);
      if (!state) {
        held.set(name, { at: now, repeated: false });
        onEvent({ type: 'press', name });
        // A pad button inside a console's home plays its cue; the wall has
        // no active console, so the wall stays silent here.
        if (name === 'a' || name === 'start') playCue('select');
        else if (name === 'b' || name === 'back') playCue('back');
        else if (REPEATING.has(name)) playCue('move');
      } else if (REPEATING.has(name)) {
        const wait = state.repeated ? REPEAT_RATE : REPEAT_DELAY;
        if (now - state.at >= wait) {
          state.at = now;
          state.repeated = true;
          onEvent({ type: 'press', name });
        }
      }
    }
    for (const [name, state] of Array.from(held.entries())) {
      if (!active.has(name)) {
        held.delete(name);
        onEvent({ type: 'release', name });
      }
    }
    return active;
  }

  return {
    start() {
      if (timer) return;
      timer = setInterval(poll, interval);
    },
    stop() {
      clearInterval(timer);
      timer = 0;
      held.clear();
    },
  };
}
