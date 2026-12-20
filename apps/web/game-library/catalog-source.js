// The one source of truth for a console's games. The home screen, the store,
// the wall's search, History, Favourites and the Continue card all read through
// here, so two screens of the same console can never disagree about which
// games exist.
//
// Every game comes from the AIGAMERIA HTML5 Game Archive (archive-source.js):
// no local mock list and no second catalog stands in for it, and a console the
// archive has no games for says so honestly on every screen.

import { loadStore, loadMobileGames, fixturesEnabled, emptyMessage, retryStore } from './store-adapter.js';
import { archiveEveryConsole, loadArchive } from './archive-source.js';
import { auditCatalogFilter } from './playability-audit.js';

export { fixturesEnabled, retryStore };

const notes = new Map();
let openHandler = null;
let retryHandler = null;

// The console's games: the archive's own list, whether it is empty, the error
// if the read failed, and the honest sentence for an empty screen.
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
    note,
    source: 'archive',
  };
}

// One game of one console, from the same archive answer its home uses. The id
// the archive listed a game under is found too, so an older link still opens it.
export async function findGame(entry, gameId) {
  if (!entry || !gameId) return null;
  const catalog = await loadConsoleCatalog(entry);
  return (
    catalog.games.find((game) => game.id === gameId) ||
    catalog.games.find((game) => Array.isArray(game.aliases) && game.aliases.includes(String(gameId))) ||
    null
  );
}

// Every console's games, for the wall-wide screens (search and the lists made
// from what was played or favourited). The archive is fetched once for all of
// them; a failed read is reported on every console and never filled in. The
// games the audit measured as not playing inside AIGAMERIA are hidden from the
// showable catalog as well, with the same count the store shows.
export async function loadEveryConsole(entries) {
  const stores = await archiveEveryConsole(entries);
  return stores.map((store) => {
    const filtered = auditCatalogFilter(store.games);
    const shownIds = new Set(filtered.games.map((game) => game && game.id));
    return {
      ...store,
      games: filtered.games,
      featured: (store.featured || []).filter((game) => shownIds.has(game && game.id)),
      hidden: filtered.hidden,
      empty: filtered.games.length === 0,
      note: filtered.hidden
        ? [store.note || '', `${filtered.hidden} archive game${filtered.hidden === 1 ? '' : 's'} ${filtered.hidden === 1 ? 'is' : 'are'} hidden until they play inside AIGAMERIA (see docs/game-playability/AUDIT-REPORT.md).`]
            .filter(Boolean)
            .join(' ')
        : store.note,
    };
  });
}

// The mobile-only games, as the wall's own screens read them: the archive
// records no mobile-only platform yet, so this group is honestly empty.
export async function loadMobileCatalog() {
  const mobile = await loadMobileGames();
  const archive = await loadArchive();
  return {
    entry: mobile.entry,
    games: mobile.games,
    covers: mobile.covers,
    empty: mobile.empty,
    error: mobile.error || '',
    source: 'archive',
    note: mobile.note || '',
    total: archive.totalGames,
  };
}

// The note an empty home shows for a console that was just loaded. Empty when
// the catalog has games or was never loaded.
export function emptyNoteFor(entry) {
  const id = typeof entry === 'string' ? entry : entry && entry.id;
  return notes.get(id) || '';
}

// The app registers how a screen asks for a retry: it reads the archive again
// and remounts the console. Every Retry button goes through this.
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
