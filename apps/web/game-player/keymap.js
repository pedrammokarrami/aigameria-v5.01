// The player's keyboard map: one key for each of its six actions, stored in
// localStorage. The player reads it on every key press, so a remap in the
// test panel takes effect at once. Defaults keep the familiar arrow keys,
// Enter and Esc.

const KEY = 'aigameria.console.keys';

export const PLAYER_ACTIONS = ['left', 'right', 'up', 'down', 'action', 'pause'];

export const KEY_DEFAULTS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  action: 'Enter',
  pause: 'Escape',
};

const LABELS = {
  ArrowLeft: '\u2190',
  ArrowRight: '\u2192',
  ArrowUp: '\u2191',
  ArrowDown: '\u2193',
  Enter: 'Enter',
  NumpadEnter: 'Num Enter',
  Space: 'Space',
  Escape: 'Esc',
  Backspace: 'Bksp',
  Tab: 'Tab',
  CapsLock: 'Caps',
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
  ControlLeft: 'L Ctrl',
  ControlRight: 'R Ctrl',
  AltLeft: 'L Alt',
  AltRight: 'R Alt',
  MetaLeft: 'Cmd',
  MetaRight: 'Cmd',
  Delete: 'Del',
  Insert: 'Ins',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backquote: '`',
};

export function keyLabel(code) {
  if (!code) return '—';
  if (LABELS[code]) return LABELS[code];
  const letter = /^Key([A-Z])$/.exec(code);
  if (letter) return letter[1];
  const digit = /^Digit(\d)$/.exec(code);
  if (digit) return digit[1];
  if (/^F\d{1,2}$/.test(code)) return code;
  return code;
}

function readStored() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    return {};
  }
}

function writeStored(map) {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch (error) {
    /* private mode: the mapping simply does not persist */
  }
}

export function keymap() {
  const stored = readStored();
  const map = { ...KEY_DEFAULTS };
  PLAYER_ACTIONS.forEach((action) => {
    const value = stored[action];
    if (typeof value === 'string' && value) map[action] = value;
  });
  return map;
}

// Assigns a key to one action; if another action already uses that key the
// two swap, so every action always keeps a key of its own.
export function setKey(action, code) {
  if (!PLAYER_ACTIONS.includes(action) || typeof code !== 'string' || !code) return keymap();
  const map = keymap();
  const previous = map[action];
  const holder = PLAYER_ACTIONS.find((name) => name !== action && map[name] === code);
  if (holder) map[holder] = previous;
  map[action] = code;
  const stored = {};
  PLAYER_ACTIONS.forEach((name) => {
    if (map[name] !== KEY_DEFAULTS[name]) stored[name] = map[name];
  });
  writeStored(stored);
  return map;
}

export function resetKeymap() {
  try {
    localStorage.removeItem(KEY);
  } catch (error) {
    /* nothing stored, nothing to clear */
  }
  return { ...KEY_DEFAULTS };
}

// The action a key press drives, pause excluded because the player handles
// its own pause key.
export function actionForCode(code, map = keymap()) {
  if (!code) return null;
  for (const action of PLAYER_ACTIONS) {
    if (action !== 'pause' && map[action] === code) return action;
  }
  return null;
}
