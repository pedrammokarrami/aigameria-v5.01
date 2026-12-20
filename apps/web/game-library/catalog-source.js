// The one source of truth for a console's games. The home screen, the
// store, the wall's search, History, Favourites and the Continue card all
// read through here, so two screens of the same console can never disagree
// about which games exist.
//
// Where the games come from is decided in one place only, loadStore(): the
// AIGAMERIA server's /api/v1/games, or the local development fixtures
// only when ?fixtures=1 or the stored flag asks for them. A fixture id
// therefore cannot appear in production on any screen.
//
// Some consoles have no platform on the server yet (PS1, PS2, PS3, Wii, …).
// For them the catalog is honestly empty and every screen says so; nothing
// is filled in from the local fixtures to make a screen look full.

import { loadStore, loadMobileGames, fixturesEnabled, emptyMessage, retryStore } from './store-adapter.js';

export { fixturesEnabled, retryStore };

const notes = new Map();
let openHandler = null;
let retryHandler = null;

// The console's games: the source's own list, whether it is empty, the
// error if the read failed, and the honest sentence for an empty screen.
export async function loadConsoleCatalog(entry) {
  const catalog = await loadStore(entry);
  const note = catalog.empty ? emptyMessage(entry, catalog) : '';
  notes.set(entry.id, note);
  return {
    entry,
    games: catalog.games,
    covers: catalog.covers,
    categories: catalog.categories,
    featured: catalog.featured,
    empty: catalog.empty,
    error: catalog.error || '',
    source: catalog.source,
    fixtures: catalog.source === 'fixtures',
    note,
  };
}

// One game of one console, from the same source its home uses. The id the
// server kept a game under is found too, so an older link still opens it.
export async function findGame(entry, gameId) {
  if (!entry || !gameId) return null;
  const catalog = await loadConsoleCatalog(entry);
  return (
    catalog.games.find((game) => game.id === gameId) ||
    catalog.games.find((game) => Array.isArray(game.aliases) && game.aliases.includes(String(gameId))) ||
    null
  );
}

// Every console's games, for the wall-wide screens (search and the lists
// built from what was played or favourited). A console whose read fails
// contributes nothing and carries its error; it never falls back to fixtures.
export async function loadEveryConsole(entries) {
  const out = [];
  for (const entry of entries) {
    try {
      out.push(await loadConsoleCatalog(entry));
    } catch (error) {
      out.push({
        entry,
        games: [],
        covers: new Map(),
        categories: [],
        featured: [],
        empty: true,
        error: String((error && error.message) || error),
        source: 'server',
        fixtures: false,
        note: `The AIGAMERIA server could not be read (${(error && error.message) || error}).`,
      });
    }
  }
  return out;
}

// The mobile-only games, as the wall's own screens read them: the same single
// source the consoles read, so no screen holds a catalog of its own.
export async function loadMobileCatalog() {
  const mobile = await loadMobileGames();
  return {
    entry: mobile.entry,
    games: mobile.games,
    covers: mobile.covers,
    empty: mobile.empty,
    error: mobile.error || '',
    source: mobile.source,
    note: mobile.error ? `The AIGAMERIA server could not be read (${mobile.error}).` : '',
  };
}

// The note an empty home shows for a console that was just loaded. Empty
// when the catalog has games or was never loaded.
export function emptyNoteFor(entry) {
  const id = typeof entry === 'string' ? entry : entry && entry.id;
  return notes.get(id) || '';
}

// The app registers how a screen asks for a retry: it reads the server
// again and remounts the console. Every Retry button goes through this.
export function registerRetry(handler) {
  retryHandler = handler;
}

export function requestRetry(entry) {
  retryStore();
  if (typeof retryHandler === 'function') retryHandler(entry);
}

export function registerOpen(handler) {
  openHandler = handler;
}

export function requestOpen(entry, game) {
  if (typeof openHandler === 'function') openHandler(entry, game);
}
