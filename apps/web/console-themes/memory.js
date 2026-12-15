// Where the visitor left off, kept in localStorage so the wall and every
// console pick up where they stopped: the last console opened, the focused
// item in it and the last selected game of each console. Every read and
// write is guarded, so private mode simply forgets the visit.

const KEY = 'aigameria.console.resume';

function empty() {
  return { console: null, focus: null, games: {} };
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty();
    const games = {};
    if (parsed.games && typeof parsed.games === 'object') {
      Object.keys(parsed.games).forEach((id) => {
        if (typeof parsed.games[id] === 'string' && parsed.games[id]) games[id] = parsed.games[id];
      });
    }
    return {
      console: typeof parsed.console === 'string' && parsed.console ? parsed.console : null,
      focus: typeof parsed.focus === 'string' && parsed.focus ? parsed.focus : null,
      games,
    };
  } catch (error) {
    return empty();
  }
}

function write(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    /* private mode: the visit is simply not remembered */
  }
}

let cached = null;

function state() {
  if (!cached) cached = read();
  return cached;
}

// Called after a backup import rewrites the stored visit.
export function resetMemory() {
  cached = null;
}

export function resumeState() {
  const now = state();
  return { console: now.console, focus: now.focus, games: { ...now.games } };
}

export function lastConsole() {
  return state().console;
}

export function lastGame(consoleId) {
  if (typeof consoleId !== 'string') return null;
  return state().games[consoleId] || null;
}

// A console was powered on: it becomes the last console, and its focused
// item is the game it was opened onto (when one was given or remembered).
export function rememberConsole(consoleId, gameId = null) {
  if (typeof consoleId !== 'string' || !consoleId) return;
  const now = state();
  now.console = consoleId;
  const focused = typeof gameId === 'string' && gameId ? gameId : now.games[consoleId] || null;
  if (focused) {
    now.games[consoleId] = focused;
    now.focus = focused;
  } else {
    now.focus = null;
  }
  write(now);
}

// A game was focused or launched inside a console: remember it for that
// console, and as the focused item while it is the last console.
export function rememberGame(consoleId, gameId) {
  if (typeof consoleId !== 'string' || !consoleId) return;
  if (typeof gameId !== 'string' || !gameId) return;
  const now = state();
  now.games[consoleId] = gameId;
  if (now.console === consoleId) now.focus = gameId;
  write(now);
}
