// The one source of truth for Console TV: the AIGAMERIA HTML5 & WASM Game
// Archive. Every console, game, genre, screenshot, description and
// playability flag the TV shows is read from AIGAMERIA's own validated
// snapshot of the archive (GET /api/catalog/archive), which is generated from
// the archive's catalog. When that endpoint is unavailable the last-known-good
// snapshot kept on the device answers, and the archive's static API on GitHub
// is only the last resort. Nothing is typed into the frontend, no second
// catalog is kept here, and a failed read is an honest empty screen rather
// than invented games.
//
// The archive is the only data source: a game that is not in it is not shown,
// a console that the archive does not hold has an empty catalog, and a web
// port is only presented as playable when the archive's own probe marked it
// PLAYABLE or PARTIALLY_PLAYABLE and gave it a launch URL.

import { coverFor } from './cover-art.js';
import { genreLabel } from './genres.js';
import { archivePlatformsOf } from './platforms.js';
import { mergeInxanity } from './inxanity-source.js';

export const ARCHIVE_REPO = 'https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive';
export const ARCHIVE_BASE =
  'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/main/api/v1';

const TIMEOUT_MS = 8000;
const CACHE_MS = 5 * 60 * 1000;
const RETRY_MS = 30 * 1000;

// The archive's own status vocabulary, in the order a port is preferred when a
// game has several browser builds: a probed build first, an unprobed one last.
const PLAYABLE_STATUSES = ['PLAYABLE', 'PARTIALLY_PLAYABLE'];
const STATUS_ORDER = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
];

export const STATUS_TEXT = {
  PLAYABLE: 'Playable in the browser',
  PARTIALLY_PLAYABLE: 'Partly playable in the browser',
  EXTERNAL_ONLY: 'Playable on its own site',
  NEEDS_ASSETS: 'Needs the game files',
  UNVERIFIED: 'Not verified yet',
  BROKEN: 'The browser build failed its probe',
  UNAVAILABLE: 'The source is unavailable',
};

// The sentence a screen shows when a console has no games in the archive.
export function archiveEmptyNote(entry, archive) {
  if (archive && archive.error) return `The Game Archive could not be read (${archive.error}).`;
  const name = entry && entry.name ? entry.name : 'this console';
  return `No ${name} games are in the Game Archive yet.`;
}

let cache = null;
let pending = null;

const SNAPSHOT_URL = '/api/catalog/archive';
const SNAPSHOT_KEY = 'aigameria.archive.snapshot.v1';

// A Retry button forgets the cached answer so the next read asks the archive
// again.
export function retryArchive() {
  cache = null;
  pending = null;
}

function warn(message) {
  if (typeof console !== 'undefined' && console.warn) console.warn('AIGAMERIA archive source:', message);
}

function snapshotDatasetsOk(datasets) {
  if (!datasets || typeof datasets !== 'object') return false;
  const platforms = list(datasets.platforms && datasets.platforms.platforms);
  const games = list(datasets.games && datasets.games.games);
  if (!platforms.length || !games.length) return false;
  if (platforms.some((one) => !text(one && one.id))) return false;
  return games.every((one) => text(one && one.id));
}

function snapshotStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

// The last snapshot this browser read successfully, kept on the device so an
// unavailable snapshot endpoint never empties the TV.
function readStoredSnapshot() {
  const store = snapshotStorage();
  if (!store) return null;
  try {
    const raw = store.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return null;
    if (!snapshotDatasetsOk(saved.datasets)) return null;
    return saved;
  } catch {
    return null;
  }
}

function writeStoredSnapshot(saved) {
  const store = snapshotStorage();
  if (!store) return;
  try {
    store.setItem(SNAPSHOT_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be full or blocked; the catalog still works from memory.
  }
}

// Every archive answer passes through the INXANITY source first: the archive's
// own games are kept and the INXANITY catalog of apps/web/game-library/inxanity
// is merged into it (only new games, new source ports of matched games and
// the real probe evidence are added; an archive error stays an error).
function annotate(archive, source, stale, extra) {
  return {
    ...mergeInxanity(archive),
    source,
    stale: Boolean(stale),
    ...(extra || {}),
  };
}

async function attempt(read) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : 0;
  try {
    return await read(controller ? controller.signal : undefined);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function failureMessage(error) {
  return error && error.name === 'AbortError'
    ? 'the request timed out'
    : text(error && error.message) || 'the request failed';
}

function emptyArchive(message) {
  return {
    at: Date.now(),
    platforms: [],
    platformsById: new Map(),
    games: [],
    gamesById: new Map(),
    playableIds: new Set(),
    genres: [],
    totalGames: 0,
    totalPorts: 0,
    error: message,
  };
}

// The first choice: AIGAMERIA's own validated snapshot of the Game Archive.
// A good answer is kept on the device as the last-known-good snapshot.
async function readSnapshot(signal) {
  const response = await fetch(SNAPSHOT_URL, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`snapshot HTTP ${response.status}`);
  const body = await response.json();
  const datasets = body && body.datasets ? body.datasets : body;
  if (!snapshotDatasetsOk(datasets)) throw new Error('the snapshot holds no archive data');
  writeStoredSnapshot({
    sha256: text(body && body.sha256),
    fetchedAt: text(body && body.fetchedAt),
    savedAt: Date.now(),
    datasets,
  });
  return {
    archive: buildArchive(datasets),
    extra: {
      snapshotSha256: text(body && body.sha256),
      snapshotFetchedAt: text(body && body.fetchedAt),
      snapshotAgeMs: Number(body && body.ageMs) || 0,
    },
  };
}

// The last resort: the archive's four static files on GitHub, read by the
// browser itself. A good read is kept as the snapshot for the next visit.
async function readLiveArchive(signal) {
  const [platforms, games, playable, genres] = await Promise.all([
    readJson('platforms.json', signal),
    readJson('games.json', signal),
    readJson('playable-games.json', signal).catch(() => null),
    readJson('genres.json', signal).catch(() => null),
  ]);
  const datasets = { platforms, games, playable, genres };
  if (snapshotDatasetsOk(datasets)) {
    writeStoredSnapshot({
      sha256: '',
      fetchedAt: new Date().toISOString(),
      savedAt: Date.now(),
      datasets,
    });
  }
  return { archive: buildArchive(datasets), extra: {} };
}

async function readJson(file, signal) {
  const response = await fetch(`${ARCHIVE_BASE}/${file}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`${file} HTTP ${response.status}`);
  return response.json();
}

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeGame(game) {
  const id = text(game && game.id);
  if (!id) return null;
  return {
    ...game,
    id,
    title: text(game.title) || id,
    aliases: list(game.aliases).map(text).filter(Boolean),
    genre: list(game.genre).map(text).filter(Boolean),
    platform_releases: list(game.platform_releases),
    web_ports: list(game.web_ports),
    artwork: list(game.artwork).filter((shot) => typeof shot === 'string' && shot),
    notes: list(game.notes).map(text).filter(Boolean),
  };
}

// The platforms a game shipped on, as the archive records them: its original
// platform and every release line.
export function gamePlatforms(game) {
  const out = [];
  const add = (value) => {
    const id = text(value);
    if (id && !out.includes(id)) out.push(id);
  };
  add(game && game.original_platform);
  list(game && game.platform_releases).forEach((release) => add(release && release.platform));
  return out;
}

function statusOf(port) {
  const status = text(port && port.verification_status).toUpperCase();
  return STATUS_ORDER.includes(status) ? status : 'UNVERIFIED';
}

function rank(port) {
  const status = statusOf(port);
  const at = STATUS_ORDER.indexOf(status);
  // A port with no launch URL comes after one that has one.
  return at * 2 + (text(port && port.launch_url) ? 0 : 1);
}

// The one web port the TV opens: the probed build first, then the others.
export function bestPort(game) {
  const ports = list(game && game.web_ports);
  if (!ports.length) return null;
  return ports.slice().sort((a, b) => rank(a) - rank(b))[0];
}

function mapPort(port) {
  if (!port) return null;
  const status = statusOf(port);
  const launchUrl = text(port.launch_url);
  return {
    name: text(port.name),
    sourceUrl: text(port.source_url),
    sourceRepository: text(port.source_repository),
    technology: list(port.technology).map(text).filter(Boolean),
    engine: text(port.engine),
    launchUrl,
    launchMethod: text(port.launch_method) || 'external',
    iframeSupported: port.iframe_supported === true ? true : port.iframe_supported === false ? false : null,
    controllerSupport: list(port.controller_support).map(text).filter(Boolean),
    keyboardSupport: port.keyboard_support === true,
    gamepadSupport: port.gamepad_support === true,
    touchSupport: port.touch_support === true,
    fullscreenSupported: port.fullscreen_supported === true,
    mobileSupport: port.mobile_support === true,
    desktopSupport: port.desktop_support === true,
    requiresInternet: port.requires_internet === true,
    license: text(port.license),
    legalStatus: text(port.legal_status),
    status,
    statusText: STATUS_TEXT[status] || STATUS_TEXT.UNVERIFIED,
    playable: PLAYABLE_STATUSES.includes(status) && Boolean(launchUrl),
    lastVerified: text(port.last_verified),
    testReport: text(port.test_report),
    knownIssues: list(port.known_issues).map(text).filter(Boolean),
    assetRequirements: list(port.asset_requirements).map(text).filter(Boolean),
    releaseYear: port.web_port_release_year || null,
    notes: list(port.notes).map(text).filter(Boolean),
  };
}

// One archive game as every Console TV screen reads it. Only the fields the
// archive holds are filled; a field the archive does not carry stays empty and
// is hidden, never filled with an invented value.
export function fromArchive(game, entry) {
  if (!game || !game.id) return null;
  const port = mapPort(bestPort(game));
  const status = port ? port.status : 'UNVERIFIED';
  const accent = (entry && entry.accent) || '#3d7dff';
  return {
    id: game.id,
    title: game.title,
    aliases: game.aliases,
    year: game.original_release_year || undefined,
    releaseDate: '',
    genres: game.genre,
    genre: game.genre.map(genreLabel).join(' · '),
    category: game.genre.length ? genreLabel(game.genre[0]) : '',
    developer: text(game.developer),
    publisher: text(game.publisher),
    // The archive holds no prose description or screenshots of copyrighted
    // games: the field stays empty and the details card hides it.
    description: '',
    screenshots: game.artwork,
    platforms: gamePlatforms(game),
    originalPlatform: text(game.original_platform),
    platformReleases: game.platform_releases,
    webPorts: game.web_ports.map((one) => mapPort(one)).filter(Boolean),
    port,
    playable: Boolean(port && port.playable),
    status,
    statusText: STATUS_TEXT[status] || STATUS_TEXT.UNVERIFIED,
    launchUrl: port ? port.launchUrl : '',
    launchMethod: port ? port.launchMethod : '',
    technology: port ? port.technology : [],
    license: port ? port.license : '',
    legalStatus: text(game.legal_status),
    knownIssues: port ? port.knownIssues : [],
    assetRequirements: port ? port.assetRequirements : [],
    requiresInternet: port ? port.requiresInternet : false,
    lastVerified: port ? port.lastVerified : '',
    testReport: port ? port.testReport : '',
    sourceUrl: port ? port.sourceUrl : '',
    palette: ['#081226', accent, '#eaf4ff'],
    motif: 'rings',
    archiveUrl: `${ARCHIVE_REPO}/blob/main/catalog/games.json`,
  };
}

export function buildArchive(datasets) {
  const platformList = list(datasets.platforms && datasets.platforms.platforms).map((one) => ({
    ...one,
    id: text(one.id),
    name: text(one.name) || text(one.id),
    stats: one.stats || {},
  }));
  const platformsById = new Map(platformList.map((one) => [one.id, one]));
  const games = list(datasets.games && datasets.games.games).map(normalizeGame).filter(Boolean);
  const gamesById = new Map(games.map((game) => [game.id, game]));
  const playableIds = new Set(
    list(datasets.playable && datasets.playable.games)
      .map((game) => text(game && game.id))
      .filter(Boolean)
  );
  const genres = list(datasets.genres && datasets.genres.genres)
    .map((one) => (typeof one === 'string' ? one : text(one && one.id) || text(one && one.name)))
    .filter(Boolean);
  return {
    at: Date.now(),
    platforms: platformList,
    platformsById,
    games,
    gamesById,
    playableIds,
    genres,
    totalGames: list(datasets.games && datasets.games.games).length,
    totalPorts: games.reduce((sum, game) => sum + game.web_ports.length, 0),
    error: '',
  };
}

// The archive, read once and kept for a few minutes: one network round for
// every screen of the TV, and a failed read is remembered briefly so the next
// screen does not storm the archive.
//
// Order of reads: AIGAMERIA's own snapshot endpoint, then the last-known-good
// snapshot kept on this device when that endpoint fails, and only then the
// archive's own static API on GitHub. A failed read is reported and never
// filled with invented games.
export async function loadArchive() {
  const now = Date.now();
  if (cache && now - cache.at < (cache.error ? RETRY_MS : CACHE_MS)) return cache;
  if (pending) return pending;
  pending = (async () => {
    let next;
    try {
      const live = await attempt(readSnapshot);
      next = annotate(live.archive, 'snapshot', false, live.extra);
    } catch (snapshotError) {
      const snapshotMessage = failureMessage(snapshotError);
      const saved = readStoredSnapshot();
      if (saved) {
        next = annotate(buildArchive(saved.datasets), 'local-snapshot', true, {
          snapshotSha256: text(saved.sha256),
          snapshotFetchedAt: text(saved.fetchedAt),
          snapshotAgeMs: 0,
          snapshotError: snapshotMessage,
        });
      } else {
        try {
          const live = await attempt(readLiveArchive);
          next = annotate(live.archive, 'archive-live', false, {
            snapshotError: snapshotMessage,
          });
        } catch (liveError) {
          const message = failureMessage(liveError);
          warn(message);
          next = annotate(emptyArchive(message), 'empty', true, {
            snapshotError: snapshotMessage,
          });
        }
      }
    } finally {
      pending = null;
    }
    cache = next;
    return next;
  })();
  return pending;
}

function emptyStore(entry, archive) {
  return {
    entry,
    games: [],
    covers: new Map(),
    categories: [],
    featured: [],
    empty: true,
    error: archive && archive.error ? archiveEmptyNote(entry, archive) : '',
    note: archiveEmptyNote(entry, archive),
    source: 'archive',
    total: archive ? archive.totalGames : 0,
  };
}

// One console's catalog: only the archive games of that console's own
// platforms, each mapped from the archive's own record.
export async function archiveConsoleCatalog(entry) {
  const archive = await loadArchive();
  if (archive.error) return emptyStore(entry, archive);
  const wanted = archivePlatformsOf(entry);
  if (!wanted.length) return emptyStore(entry, archive);
  const games = archive.games
    .filter((game) => gamePlatforms(game).some((id) => wanted.includes(id)))
    .map((game) => fromArchive(game, entry))
    .filter(Boolean);
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const categories = [];
  games.forEach((game) => {
    if (game.category && !categories.includes(game.category)) categories.push(game.category);
  });
  const featured = games
    .slice()
    .sort((a, b) => Number(Boolean(b.playable)) - Number(Boolean(a.playable)) || (Number(b.year) || 0) - (Number(a.year) || 0))
    .slice(0, 6);
  return {
    entry,
    games,
    covers,
    categories,
    featured,
    empty: games.length === 0,
    error: '',
    note: games.length ? '' : archiveEmptyNote(entry, archive),
    source: 'archive',
    total: archive.totalGames,
  };
}

// Every console's catalog in one read of the archive, for the wall-wide
// screens: the archive is fetched once, not once per console.
export async function archiveEveryConsole(entries) {
  const archive = await loadArchive();
  const out = [];
  for (const entry of entries) {
    if (archive.error) {
      out.push(emptyStore(entry, archive));
      continue;
    }
    const wanted = archivePlatformsOf(entry);
    const games = wanted.length
      ? archive.games
          .filter((game) => gamePlatforms(game).some((id) => wanted.includes(id)))
          .map((game) => fromArchive(game, entry))
          .filter(Boolean)
      : [];
    const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
    const categories = [];
    games.forEach((game) => {
      if (game.category && !categories.includes(game.category)) categories.push(game.category);
    });
    out.push({
      entry,
      games,
      covers,
      categories,
      featured: games.slice(0, 6),
      empty: games.length === 0,
      error: '',
      note: games.length ? '' : archiveEmptyNote(entry, archive),
      source: 'archive',
      total: archive.totalGames,
    });
  }
  return out;
}

// The consoles the archive holds that the wall's own roster does not name: they
// are given their own group so every platform of the archive is reachable and
// none of its games is left without its console. Their names, makers, years and
// counts come from the archive's platforms.json, never typed here.
export function archiveOnlyConsoles(archive, knownConsoles) {
  const covered = new Set();
  knownConsoles.forEach((entry) => archivePlatformsOf(entry).forEach((id) => covered.add(id)));
  return archive.platforms
    .filter((platform) => platform.id && !covered.has(platform.id))
    .map((platform) => ({
      id: platform.id,
      name: platform.name,
      label: platform.name,
      wordmark: platform.name,
      badge: '',
      family: 'other',
      familyLabel: 'Archive',
      year: platform.release_year || 0,
      maker: text(platform.manufacturer) || text(platform.family) || 'Archive',
      style: 'other',
      os: '',
      boot: '',
      brand: 'other',
      accent: '#8ec5ff',
      side: 'right',
      archivePlatform: platform.id,
      archiveOnly: true,
    }));
}

export const ARCHIVE_MAKER = {
  id: 'archive',
  name: 'Archive Platforms',
  accent: '#8ec5ff',
  mark:
    '<svg viewBox="0 0 240 80" fill="none" aria-hidden="true" focusable="false">' +
    '<rect x="74" y="14" width="92" height="14" rx="3" stroke="currentColor" stroke-width="3"/>' +
    '<rect x="92" y="33" width="56" height="14" rx="3" stroke="currentColor" stroke-width="3"/>' +
    '<rect x="106" y="52" width="28" height="14" rx="3" stroke="currentColor" stroke-width="3"/>' +
    '</svg>',
};

// The archive's own platforms, grouped by the family the archive records
// (Nintendo, Sony, Sega, Atari, Microsoft, Arcade, PC & Browser Native), with
// the counts the archive's stats.json computed. Used by the archive summary and
// the tests; the TV's own consoles read through archiveConsoleCatalog().
export function archiveFamilies(archive) {
  const byFamily = new Map();
  archive.platforms.forEach((platform) => {
    const family = text(platform.family) || 'Other';
    if (!byFamily.has(family)) byFamily.set(family, []);
    byFamily.get(family).push({
      id: platform.id,
      name: platform.name,
      manufacturer: text(platform.manufacturer),
      releaseYear: platform.release_year || null,
      track: text(platform.browser_track),
      games: Number(platform.stats && platform.stats.game_count) || 0,
      playable: Number(platform.stats && platform.stats.browser_playable_games) || 0,
    });
  });
  return Array.from(byFamily, ([family, platforms]) => ({ family, platforms }));
}
