// Per-controller button maps for the six navigation actions. Each mapping is
// stored under the pad's own id, so two pads can keep different layouts, and
// is read by input.js for the wall, every console environment and the
// player. Keyboard navigation never goes through here.

const KEY = 'aigameria.console.padmap';

export const PAD_ACTIONS = ['up', 'down', 'left', 'right', 'a', 'b'];

export const PAD_DEFAULTS = { up: 12, down: 13, left: 14, right: 15, a: 0, b: 1 };

const BUTTON_LABELS = [
  'A / Cross',
  'B / Circle',
  'X / Square',
  'Y / Triangle',
  'LB / L1',
  'RB / R1',
  'LT / L2',
  'RT / R2',
  'Back',
  'Start',
  'L3',
  'R3',
  'D-pad Up',
  'D-pad Down',
  'D-pad Left',
  'D-pad Right',
];

export function buttonLabel(index) {
  return BUTTON_LABELS[index] || `Button ${index + 1}`;
}

export function padKey(pad) {
  if (!pad) return '';
  return String(pad.id || 'gamepad');
}

function cleanMap(source) {
  const map = { ...PAD_DEFAULTS };
  if (!source || typeof source !== 'object') return map;
  PAD_ACTIONS.forEach((action) => {
    const value = source[action];
    if (Number.isInteger(value) && value >= 0 && value < 32) map[action] = value;
  });
  return map;
}

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    return {};
  }
}

function writeAll(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch (error) {
    /* private mode: the mapping simply does not persist */
  }
}

export function padMapFor(padId) {
  if (typeof padId !== 'string' || !padId) return { ...PAD_DEFAULTS };
  const all = readAll();
  return cleanMap(all[padId]);
}

// Assigns a button to one action. When another action already uses that
// button the two swap, so every action always keeps a button of its own.
export function setPadButton(padId, action, button) {
  if (typeof padId !== 'string' || !padId) return { ...PAD_DEFAULTS };
  if (!PAD_ACTIONS.includes(action)) return padMapFor(padId);
  if (!Number.isInteger(button) || button < 0 || button > 31) return padMapFor(padId);
  const all = readAll();
  const map = cleanMap(all[padId]);
  const previous = map[action];
  const holder = PAD_ACTIONS.find((name) => name !== action && map[name] === button);
  map[action] = button;
  if (holder) map[holder] = previous;
  all[padId] = map;
  writeAll(all);
  return map;
}

export function resetPadMap(padId) {
  if (typeof padId !== 'string' || !padId) return;
  const all = readAll();
  if (!Object.prototype.hasOwnProperty.call(all, padId)) return;
  delete all[padId];
  writeAll(all);
}
