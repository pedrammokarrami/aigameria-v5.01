// The game catalog adapter: the one place every Console TV screen reads its
// games from. The data comes from the AIGAMERIA HTML5 Game Archive through
// archive-source.js: a console's store, its details card, its search, History,
// Favourites and the wall's search all read the same archive answer, so no two
// screens of one console can disagree, and no game is typed into the frontend.
// A failed read is reported and an empty console is an honest empty screen.

import { archiveConsoleCatalog, loadArchive, retryArchive } from './archive-source.js';
import { auditCatalogFilter } from './playability-audit.js';
import { MOBILE_GROUP, platformsOf as consolePlatformsOf } from './platforms.js';
import { makerOfConsole } from '../console-catalog/makers.js';

// Each console's own platform, from the one vocabulary every console of the
// wall shares (platforms.js).
export function platformsOf(entry) {
  return consolePlatformsOf(entry);
}

const STORE_BY_BRAND = {
  sony: 'playstation',
  xbox: 'xbox',
  nintendo: 'nintendo',
  steam: 'steam',
  pc: 'steam',
  sega: 'sega',
  atari: 'atari',
  other: 'legacy',
};

const STORE_NAMES = {
  playstation: 'PlayStation Store',
  xbox: 'Xbox Store',
  nintendo: 'Nintendo eShop',
  steam: 'Steam Store',
  sega: 'SEGA Legacy Catalog',
  atari: 'Atari Catalog',
  legacy: 'Platform Catalog',
};

const CARRIERS = ['ps4', 'ps5', 'switch', 'pc', 'xbox'];

// The store is the console's own: a brand that is not one of the five shops
// above keeps its own title from its manufacturer, never another company's.
export function storeKindFor(entry) {
  return STORE_BY_BRAND[entry && entry.brand] || 'legacy';
}

export function brandTitleFor(entry) {
  const kind = storeKindFor(entry);
  if (STORE_NAMES[kind] && kind !== 'sega' && kind !== 'atari' && kind !== 'legacy') return STORE_NAMES[kind];
  const maker = makerOfConsole(entry && entry.id);
  if (maker && maker.storeTitle) return maker.storeTitle;
  if (kind === 'sega') return 'SEGA';
  if (kind === 'atari') return 'ATARI';
  const name = String((entry && (entry.maker || entry.name)) || 'Aigameria').trim();
  return name.toUpperCase();
}

export function storeNameFor(entry) {
  const kind = storeKindFor(entry);
  if (STORE_NAMES[kind] && kind !== 'sega' && kind !== 'atari' && kind !== 'legacy') return STORE_NAMES[kind];
  return `${brandTitleFor(entry)} Legacy Catalog`;
}

// Console TV reads the archive only: the local mock games are development
// fixtures for the standalone preview harness and are never a fallback here.
export function fixturesEnabled() {
  return false;
}

// The honest sentence every screen shows when a console's catalog is empty:
// the read error when the archive failed, otherwise that the archive holds no
// games for this console yet. No screen invents games to fill the gap.
export function emptyMessage(entry, catalog) {
  if (catalog && catalog.note) return catalog.note;
  if (catalog && catalog.error) return catalog.error;
  return `No ${entry && entry.name ? entry.name : 'console'} games are in the Game Archive yet.`;
}

// Forget the cached archive answer so the next read asks it again — what a
// screen's Retry button calls before loading again.
export function retryStore() {
  retryArchive();
}

function build(entry, catalog) {
  // A game that the parallel audit measured as not playing inside AIGAMERIA is
  // not shown in the showable TV catalog: the audit hides it here, and its
  // audit row stays in docs/game-playability. Before the audit has run this
  // keeps every archive game, so nothing is claimed ahead of evidence.
  const filtered = auditCatalogFilter(catalog.games || []);
  const games = filtered.games;
  const categories = [];
  games.forEach((game) => {
    if (game.category && !categories.includes(game.category)) categories.push(game.category);
  });
  const featured = games
    .slice()
    .sort((a, b) => Number(Boolean(b.playable)) - Number(Boolean(a.playable)) || (Number(b.year) || 0) - (Number(a.year) || 0))
    .slice(0, 6);
  const hiddenNote = filtered.hidden
    ? `${filtered.hidden} more archive game${filtered.hidden === 1 ? '' : 's'} ${filtered.hidden === 1 ? 'is' : 'are'} hidden from the Console TV until they play inside AIGAMERIA (see docs/game-playability/AUDIT-REPORT.md).`
    : '';
  return {
    entry,
    kind: storeKindFor(entry),
    name: storeNameFor(entry),
    games,
    covers: catalog.covers || new Map(),
    categories,
    featured,
    hidden: filtered.hidden,
    empty: games.length === 0,
    error: catalog.error || '',
    note: [catalog.note || '', hiddenNote].filter(Boolean).join(' '),
    source: 'archive',
    total: catalog.total || 0,
  };
}

// A console's catalog as its store reads it, straight from the archive.
export async function loadStore(entry) {
  const catalog = await archiveConsoleCatalog(entry);
  return build(entry, catalog);
}

// The games that are on phones only: the archive records no mobile-only
// platform yet, so this group is honestly empty until it does.
export async function loadMobileGames() {
  const archive = await loadArchive();
  return {
    entry: MOBILE_GROUP,
    games: [],
    covers: new Map(),
    empty: true,
    error: archive.error || '',
    note: archive.error
      ? `The Game Archive could not be read (${archive.error}).`
      : 'The Game Archive holds no mobile-only games yet.',
    source: 'archive',
  };
}

export function isCarrier(entry) {
  return Boolean(entry && CARRIERS.includes(platformsOf(entry)[0]));
}
