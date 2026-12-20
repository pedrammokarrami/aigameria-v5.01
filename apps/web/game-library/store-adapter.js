// The game catalog adapter: the one place the console stores read their
// games from. It reads the AIGAMERIA server's own game list
// (/api/v1/games) and maps the server's fields into the stores and their
// detail pages: a field the server does not give stays empty and hidden,
// never made up. The local mock games are used only as development
// fixtures (?fixtures=1). A failed read is reported, and an empty answer
// is an honest empty store.

import { gamesFor } from './library.js';
import { coverFor } from './cover-art.js';
import { canonicalGames } from './catalog-integrity.js';
import { genreLabel } from './genres.js';
import { makerOfConsole } from '../console-catalog/makers.js';
import { MOBILE_GROUP, isMobileOnly, platformsOf as consolePlatformsOf, platformsForGame } from './platforms.js';

const API_ROOT = '/api/v1/games';
const FIXTURE_FLAG = 'aigameria.console.fixtures';
const CACHE_MS = 5 * 60 * 1000;
const RETRY_MS = 30 * 1000;
const TIMEOUT_MS = 7000;

// Each console's own platform, from the one vocabulary every console of the
// wall shares (platforms.js): a console is its own platform, and the five PC
// stores are the PC.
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

// Development fixtures: the local mock games are used only when asked for
// by the address (?fixtures=1) or by the stored flag.
export function fixturesEnabled() {
  try {
    if (typeof window !== 'undefined') {
      const query = new URLSearchParams(window.location.search);
      if (query.get('fixtures') === '1') return true;
      if (window.localStorage && localStorage.getItem(FIXTURE_FLAG) === 'on') return true;
    }
  } catch (error) {
    /* no window here: no fixtures are shown */
  }
  return false;
}

function motifFor(genre) {
  const list = ['shooter', 'fps', 'battle_royale'];
  const text = String(genre || '').toLowerCase();
  if (list.some((token) => text.includes(token))) return 'shards';
  if (text.includes('racing') || text.includes('sports')) return 'orbit';
  if (text.includes('strategy') || text.includes('moba') || text.includes('card')) return 'grid';
  if (text.includes('horror') || text.includes('survival')) return 'ridge';
  return 'rings';
}

function paletteFor(game, entry) {
  const accent = String(game.accent_color || game.accent || entry.accent || '#3d7dff');
  return ['#081226', accent, '#eaf4ff'];
}

// The server's own game, mapped into a store game. Only the fields the
// server gives are filled: the rest stay undefined and are hidden.
function fromServer(game, entry) {
  const id = String(game.game_id || game.id || '');
  if (!id) return null;
  return {
    id,
    title: String(game.name || game.title || id),
    // The consoles this game is really on, and the other ids the server kept
    // the same game under, so a link made with either id still finds it.
    platforms: platformsForGame(id, game.platforms),
    aliases: Array.isArray(game.aliases) ? game.aliases.map(String) : [id],
    genre: genreLabel(game.genre || ''),
    // The store's shelf is the game's genre, never its coaching realm: a
    // visitor browsing a shelf is looking at what kind of game it is.
    category: genreLabel(game.genre || ''),
    realm: game.realm ? genreLabel(game.realm) : '',
    developer: game.developer ? String(game.developer) : '',
    publisher: game.publisher ? String(game.publisher) : '',
    releaseDate: game.release_date ? String(game.release_date) : '',
    year: game.release_date ? String(game.release_date).slice(0, 4) : undefined,
    description: game.description ? String(game.description) : '',
    price: game.price !== undefined && game.price !== null ? String(game.price) : '',
    availability: game.availability ? String(game.availability) : '',
    languages: Array.isArray(game.languages) ? game.languages.map(String).filter(Boolean) : [],
    screenshots: Array.isArray(game.screenshots) ? game.screenshots.filter((shot) => typeof shot === 'string' && shot) : [],
    ratingLabel: game.rating_label ? String(game.rating_label) : '',
    ratingValue: game.rating_value !== undefined && game.rating_value !== null ? String(game.rating_value) : '',
    palette: paletteFor(game, entry),
    motif: motifFor(game.genre),
  };
}

let serverCache = null;
let serverPending = null;

// The honest sentence every screen shows when a console's catalog is empty:
// the server error when the read failed, otherwise that the server has no
// games for this console yet. No screen invents games to fill the gap.
export function emptyMessage(entry, catalog) {
  if (catalog && catalog.error) return catalog.error;
  return `No ${entry && entry.name ? entry.name : 'console'} games are on the AIGAMERIA server yet.`;
}

// Forget the cached answer so the next read asks the server again — what a
// screen's Retry button calls before it loads again.
export function retryStore() {
  serverCache = null;
  serverPending = null;
}

function warn(message) {
  if (typeof console !== 'undefined' && console.warn) console.warn('AIGAMERIA store adapter:', message);
}

async function readServer() {
  const now = Date.now();
  if (serverCache && now - serverCache.at < (serverCache.error ? RETRY_MS : CACHE_MS)) return serverCache;
  if (serverPending) return serverPending;
  serverPending = (async () => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : 0;
    let next;
    try {
      const response = await fetch(API_ROOT, {
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.json();
      const list = body && body.data && Array.isArray(body.data.games) ? body.data.games : null;
      if (!list) throw new Error('the answer held no game list');
      // One game is one game: the same title under two ids of the server is
      // merged before any screen sees it, and every id it had still finds it.
      const merged = canonicalGames(list);
      next = { at: Date.now(), games: merged.games, byId: merged.byId, total: list.length, error: '' };
    } catch (error) {
      const message =
        error && error.name === 'AbortError'
          ? 'the request timed out'
          : String((error && error.message) || error || 'the request failed');
      next = { at: Date.now(), games: [], error: message };
      warn(message);
    } finally {
      if (timer) clearTimeout(timer);
      serverPending = null;
    }
    serverCache = next;
    return next;
  })();
  return serverPending;
}

function build(entry, games, covers, extra) {
  const categories = [];
  games.forEach((game) => {
    const name = game.category || game.genre;
    if (name && !categories.includes(name)) categories.push(name);
  });
  const featured = games
    .slice()
    .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0))
    .slice(0, 4);
  return {
    entry,
    kind: storeKindFor(entry),
    name: storeNameFor(entry),
    games,
    covers,
    categories,
    featured,
    empty: games.length === 0,
    source: extra.source,
    error: extra.error || '',
    total: extra.total || games.length,
  };
}

async function fixtureStore(entry, provider) {
  const given = Array.isArray(provider.games);
  let games = given ? provider.games.slice() : [];
  if (!given) {
    try {
      games = await gamesFor(entry.id);
    } catch (error) {
      games = [];
    }
  }
  const covers =
    provider.covers instanceof Map ? provider.covers : new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  return build(entry, games, covers, { source: 'fixtures', total: games.length });
}

// A console's catalog as its store reads it: the AIGAMERIA server's own
// games when it answers, the local fixtures only in development.
export async function loadStore(entry, provider = {}) {
  if (Array.isArray(provider.games) || fixturesEnabled()) return fixtureStore(entry, provider);
  const result = await readServer();
  if (result.error) {
    return build(entry, [], new Map(), {
      source: 'server',
      total: 0,
      error: `The AIGAMERIA server could not be read (${result.error}).`,
    });
  }
  const tokens = platformsOf(entry);
  const picked = tokens.length
    ? result.games.filter((game) => {
        // The console's own platform decides: a game on another console is
        // never in this store, whatever else the list says about it.
        const on = platformsForGame(game.game_id || game.id, game.platforms);
        return on.some((name) => tokens.includes(name));
      })
    : [];
  const games = picked.map((game) => fromServer(game, entry)).filter(Boolean);
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  return build(entry, games, covers, { source: 'server', total: result.games.length });
}

// The games that are on phones only. They belong to no console of the wall, so
// no console store ever lists them; the wall search names them under their own
// group with their real platforms. Nothing is invented for them.
export async function loadMobileGames() {
  const entry = MOBILE_GROUP;
  if (fixturesEnabled()) return { entry, games: [], covers: new Map(), empty: true, error: '', source: 'fixtures' };
  const result = await readServer();
  if (result.error) {
    return { entry, games: [], covers: new Map(), empty: true, source: 'server', error: result.error };
  }
  const picked = result.games.filter((game) =>
    isMobileOnly(platformsForGame(game.game_id || game.id, game.platforms))
  );
  const games = picked.map((game) => fromServer(game, entry)).filter(Boolean);
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  return { entry, games, covers, empty: games.length === 0, error: '', source: 'server' };
}

export function isCarrier(entry) {
  return Boolean(entry && CARRIERS.includes(platformsOf(entry)[0]));
}
