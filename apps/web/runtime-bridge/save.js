// Phase 8 save/lifecycle storage for the bridge's own local state. A hosted
// game's save data belongs to that game's own origin and is verified inside
// its frame by the probe; the bridge never claims to read or write that storage
// directly.

const KEY = 'aigameria.phase8.bridge';

export function readBridgeState() {
  const empty = { lastGameId: '', plays: 0, audioVolume: 1, settings: {}, updatedAt: '' };
  try {
    if (typeof localStorage === 'undefined') return empty;
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return empty;
    return { ...empty, ...value };
  } catch (error) {
    return empty;
  }
}

export function writeBridgeState(patch) {
  const next = { ...readBridgeState(), ...(patch || {}), updatedAt: new Date().toISOString() };
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(next));
  } catch (error) {
    /* a browser that refuses storage keeps the bridge working */
  }
  return next;
}

export function clearBridgeState() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(KEY);
  } catch (error) {
    /* ignored */
  }
  return readBridgeState();
}

// What the bridge says about a game's save support from the manifest. It is a
// declaration, not a measured save: the measured persistence is in the probe's
// per-game audit row.
export function saveInfo(game) {
  return {
    declared: Boolean(game && game.saveExpected),
    pauseSupported: Boolean(game && game.pauseSupported),
    audioExpected: Boolean(game && game.audioExpected),
    note: game && game.saveExpected
      ? 'The game is expected to keep its own save in its own origin; the probe measures whether its localStorage keys survive a bridge Restart.'
      : 'No save data is expected from this game; if the game writes its own localStorage keys the probe records them without requiring them.',
  };
}
