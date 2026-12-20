// The AIGAMERIA catalog snapshot store: one owner of the network read of
// the AIGAMERIA HTML5 & WASM Game Archive, on AIGAMERIA's own side, with
// validation, an atomic last-known-good snapshot and a rollback pointer.
// The Console TV page reads GET /api/catalog/archive from here, never from
// raw.githubusercontent.com directly at runtime.
//
// Rules:
// - A snapshot is only activated after it passes the archive's own catalog
//   rules (validateDatasets); a corrupt or invalid file is never served.
// - The last 3 good snapshots are kept; a failed read keeps serving the
//   last-known-good one and never invents data.
// - Everything is written atomically; nothing is edited by hand.

import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJsonAtomic } from '../util.js';

export const ARCHIVE_REPO = 'https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive';
export const ARCHIVE_BASE =
  'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/main/api/v1';

export const SNAPSHOT_SCHEMA = 'aigameria.archive-snapshot/1';
export const HISTORY_SCHEMA = 'aigameria.snapshot-history/1';

export const SNAPSHOT_FILES = {
  platforms: 'platforms.json',
  games: 'games.json',
  playable: 'playable-games.json',
  genres: 'genres.json',
};

const STATUSES = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
];

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_STALE_AFTER_MS = 60 * 60 * 1000;
const DEFAULT_MAX_AGE_MS = 15 * 60 * 1000;
const DEFAULT_KEEP = 3;

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

// Deterministic JSON so the same data always has the same sha256.
function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value === undefined ? null : value);
}

export function digestDatasets(datasets) {
  return crypto.createHash('sha256').update(stableStringify(datasets)).digest('hex');
}

export function datasetCounts(datasets) {
  return {
    platforms: list(datasets && datasets.platforms && datasets.platforms.platforms).length,
    games: list(datasets && datasets.games && datasets.games.games).length,
    playable: list(datasets && datasets.playable && datasets.playable.games).length,
    genres: list(datasets && datasets.genres && datasets.genres.genres).length,
  };
}

// The archive's own catalog rules, checked on the server before a snapshot can
// be published. A clean catalog gives no problems.
export function validateDatasets(datasets) {
  const problems = [];
  const platformsDoc = datasets && datasets.platforms;
  const gamesDoc = datasets && datasets.games;
  if (!platformsDoc || !Array.isArray(platformsDoc.platforms)) {
    problems.push('platforms.json has no platforms list');
  }
  if (!gamesDoc || !Array.isArray(gamesDoc.games)) {
    problems.push('games.json has no games list');
  }
  if (problems.length) return problems;
  const platforms = platformsDoc.platforms;
  const games = gamesDoc.games;
  if (!platforms.length) problems.push('the archive names no platforms');
  if (!games.length) problems.push('the archive lists no games');
  const platformIds = new Set();
  for (const platform of platforms) {
    const id = text(platform && platform.id);
    if (!id) problems.push('a platform has no id');
    else if (platformIds.has(id)) problems.push(`platform ${id} is listed twice`);
    platformIds.add(id);
  }
  const seen = new Set();
  for (const game of games) {
    const id = text(game && game.id);
    if (!id) {
      problems.push('a game has no id');
      continue;
    }
    if (seen.has(id)) problems.push(`${id} is listed twice`);
    seen.add(id);
    if (!text(game.title)) problems.push(`${id} has no title`);
    if (!list(game.genre).length) problems.push(`${id} has no genre`);
    if (!text(game.original_platform)) problems.push(`${id} has no original platform`);
    const on = [];
    const add = (value) => {
      const one = text(value);
      if (one && !on.includes(one)) on.push(one);
    };
    add(game.original_platform);
    list(game.platform_releases).forEach((release) => add(release && release.platform));
    if (!on.length) problems.push(`${id} names no platform`);
    for (const platform of on) {
      if (!platformIds.has(platform)) {
        problems.push(`${id} names platform ${platform}, which the archive does not list`);
      }
    }
    for (const port of list(game.web_ports)) {
      const status = text(port && port.verification_status).toUpperCase();
      if (!STATUSES.includes(status)) {
        problems.push(`${id} has a port with status ${status || '(none)'}`);
      }
      if (
        (status === 'PLAYABLE' || status === 'PARTIALLY_PLAYABLE') &&
        !text(port && port.launch_url)
      ) {
        problems.push(`${id} claims ${status} with no launch URL`);
      }
      if (status === 'PLAYABLE' && !text(port && port.last_verified)) {
        problems.push(`${id} claims PLAYABLE with no verification date`);
      }
      if (status === 'PLAYABLE' && !text(port && port.test_report)) {
        problems.push(`${id} claims PLAYABLE with no test report`);
      }
      if (status === 'EXTERNAL_ONLY' && !text(port && port.launch_url)) {
        problems.push(`${id} is EXTERNAL_ONLY with no launch URL`);
      }
      if (status === 'NEEDS_ASSETS' && !list(port && port.asset_requirements).length) {
        problems.push(`${id} is NEEDS_ASSETS with no asset requirement listed`);
      }
    }
  }
  return problems;
}

// What is wrong with a stored snapshot record, as sentences a test can fail on.
export function snapshotRecordProblems(record) {
  const problems = [];
  if (!record || typeof record !== 'object') return ['the snapshot is not an object'];
  if (record.schema !== SNAPSHOT_SCHEMA) {
    problems.push(`the snapshot schema is ${text(record.schema) || '(none)'}`);
  }
  if (!/^[a-f0-9]{64}$/.test(text(record.sha256))) problems.push('the snapshot has no sha256');
  if (!Number.isFinite(Date.parse(text(record.fetchedAt)))) {
    problems.push('the snapshot has no fetchedAt time');
  }
  if (!record.datasets || typeof record.datasets !== 'object') {
    problems.push('the snapshot holds no datasets');
    return problems;
  }
  const actual = digestDatasets(record.datasets);
  if (actual !== text(record.sha256)) {
    problems.push('the snapshot sha256 does not match its data');
  }
  problems.push(...validateDatasets(record.datasets));
  if (problems.length) return problems;
  const counts = datasetCounts(record.datasets);
  const stored = record.counts || {};
  for (const key of Object.keys(counts)) {
    if (Number(stored[key]) !== counts[key]) {
      problems.push(`the snapshot count ${key} is ${Number(stored[key]) || 0}, the data holds ${counts[key]}`);
    }
  }
  return problems;
}

function etagMatches(header, sha256) {
  const wanted = `"${sha256}"`;
  return text(header)
    .split(',')
    .map((one) => one.trim())
    .some((one) => one === '*' || one === wanted || one === sha256 || one === `W/${wanted}`);
}

function JSON_HEADERS(extra = {}) {
  return {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    ...extra,
  };
}

export function createSnapshotStore(options = {}) {
  const dir = options.dir;
  if (!dir) throw new Error('createSnapshotStore needs a directory');
  const archiveBase = text(options.archiveBase || ARCHIVE_BASE).replace(/\/+$/, '');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const now = options.now || (() => Date.now());
  const timeoutMs = Math.max(1, Number(options.timeoutMs || DEFAULT_TIMEOUT_MS));
  const staleAfterMs = Math.max(0, Number(options.staleAfterMs ?? DEFAULT_STALE_AFTER_MS));
  const maxAgeMs = Math.max(0, Number(options.maxAgeMs ?? DEFAULT_MAX_AGE_MS));
  const keep = Math.max(1, Number(options.keep || DEFAULT_KEEP));
  const log = options.log || (() => {});
  const snapshotsDir = path.join(dir, 'snapshots');
  const historyFile = path.join(dir, 'history.json');

  const state = {
    active: null,
    entries: [],
    lastError: '',
    lastAttemptAt: 0,
    lastSyncAt: 0,
    rejected: [],
  };
  let loaded = false;
  let pending = null;

  function iso(time) {
    return new Date(time).toISOString();
  }

  async function readHistory() {
    const history = await readJson(historyFile, null);
    if (!history || history.schema !== HISTORY_SCHEMA) return { schema: HISTORY_SCHEMA, active: '', entries: [] };
    const entries = list(history.entries)
      .filter((entry) => entry && /^[a-f0-9]{64}$/.test(text(entry.sha256)))
      .slice(0, keep);
    return { schema: HISTORY_SCHEMA, active: text(history.active), entries };
  }

  async function readSnapshotFile(sha256) {
    const file = path.join(snapshotsDir, `${sha256}.json`);
    const record = await readJson(file, null);
    const problems = snapshotRecordProblems(record);
    if (problems.length) return { record: null, problems };
    if (record.sha256 !== sha256) {
      return { record: null, problems: ['the snapshot file name and its sha256 disagree'] };
    }
    return { record, problems: [] };
  }

  async function loadActive() {
    if (loaded) return state.active;
    const history = await readHistory();
    state.entries = history.entries;
    for (const entry of history.entries) {
      const read = await readSnapshotFile(entry.sha256);
      if (read.record) {
        state.active = read.record;
        break;
      }
      if (read.problems.length) {
        log(`skipping snapshot ${entry.sha256}: ${read.problems[0]}`);
      }
    }
    loaded = true;
    return state.active;
  }

  async function prune(entries) {
    const keepNames = new Set(entries.map((entry) => `${entry.sha256}.json`));
    let names = [];
    try {
      names = await fsp.readdir(snapshotsDir);
    } catch {
      return;
    }
    for (const name of names) {
      if (!name.endsWith('.json') || keepNames.has(name)) continue;
      await fsp.rm(path.join(snapshotsDir, name), { force: true }).catch(() => {});
    }
  }

  async function writeRecord(record, entries) {
    await writeJsonAtomic(path.join(snapshotsDir, `${record.sha256}.json`), record);
    await writeJsonAtomic(historyFile, {
      schema: HISTORY_SCHEMA,
      active: record.sha256,
      entries: entries.map((entry) => ({
        sha256: entry.sha256,
        fetchedAt: entry.fetchedAt,
        source: entry.source,
        counts: entry.counts,
      })),
    });
  }

  // Publish a snapshot built from datasets that already passed the archive
  // rules. Returns { changed, record }.
  async function putSnapshot(datasets, options2 = {}) {
    const problems = validateDatasets(datasets);
    if (problems.length) {
      const error = new Error(`invalid snapshot: ${problems.slice(0, 3).join('; ')}`);
      error.problems = problems;
      throw error;
    }
    const fetchedAt = text(options2.fetchedAt) || iso(now());
    if (!Number.isFinite(Date.parse(fetchedAt))) throw new Error('putSnapshot needs a valid fetchedAt');
    const source = text(options2.source) || 'local';
    const sha256 = digestDatasets(datasets);
    const record = {
      schema: SNAPSHOT_SCHEMA,
      sha256,
      fetchedAt,
      source,
      counts: datasetCounts(datasets),
      datasets,
    };
    const history = await readHistory();
    const previous = state.active || (await loadActive());
    const changed = !previous || previous.sha256 !== sha256;
    const entries = [
      { sha256, fetchedAt, source, counts: record.counts },
      ...history.entries.filter((entry) => entry.sha256 !== sha256),
    ].slice(0, keep);
    await writeRecord(record, entries);
    await prune(entries);
    state.active = record;
    state.entries = entries;
    state.lastSyncAt = now();
    state.lastError = '';
    loaded = true;
    return { changed, record };
  }

  async function readRemote(file, signal, optional) {
    const response = await fetchImpl(`${archiveBase}/${file}`, {
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response || !response.ok) {
      if (optional) return null;
      throw new Error(`${file} HTTP ${response ? response.status : 0}`);
    }
    return response.json();
  }

  async function fetchDatasets() {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = 0;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        if (controller) controller.abort();
        reject(new Error('the archive request timed out'));
      }, timeoutMs);
    });
    const work = (async () => {
      const signal = controller ? controller.signal : undefined;
      const [platforms, games, playable, genres] = await Promise.all([
        readRemote(SNAPSHOT_FILES.platforms, signal, false),
        readRemote(SNAPSHOT_FILES.games, signal, false),
        readRemote(SNAPSHOT_FILES.playable, signal, true).catch(() => null),
        readRemote(SNAPSHOT_FILES.genres, signal, true).catch(() => null),
      ]);
      return { platforms, games, playable, genres };
    })();
    work.catch(() => {});
    try {
      return await Promise.race([work, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function sync() {
    if (pending) return pending;
    pending = (async () => {
      state.lastAttemptAt = now();
      try {
        const datasets = await fetchDatasets();
        const result = await putSnapshot(datasets, { source: archiveBase, fetchedAt: iso(now()) });
        return { ok: true, changed: result.changed, snapshot: result.record, stale: false };
      } catch (error) {
        const message =
          error && error.name === 'AbortError'
            ? 'the archive request timed out'
            : text(error && error.message) || 'the archive could not be read';
        state.lastError = message;
        if (error && Array.isArray(error.problems)) {
          state.rejected = [
            ...state.rejected,
            { at: iso(now()), problems: error.problems.slice(0, 8) },
          ].slice(-5);
        }
        log(`sync failed: ${message}`);
        await loadActive();
        return { ok: false, error: message, snapshot: state.active, stale: Boolean(state.active) };
      } finally {
        pending = null;
      }
    })();
    return pending;
  }

  function describe(record) {
    if (!record) return null;
    const fetchedMs = Date.parse(record.fetchedAt);
    const ageMs = Number.isFinite(fetchedMs) ? Math.max(0, now() - fetchedMs) : 0;
    const stale = ageMs > staleAfterMs || Boolean(state.lastError);
    return {
      schema: record.schema,
      sha256: record.sha256,
      fetchedAt: record.fetchedAt,
      source: record.source,
      counts: record.counts,
      ageMs,
      stale,
      datasets: record.datasets,
    };
  }

  async function archiveResponse(request = {}) {
    if (!loaded) await loadActive();
    const active = describe(state.active);
    if (!active) {
      return {
        status: 503,
        headers: JSON_HEADERS({ 'cache-control': 'no-store' }),
        body: {
          schema: SNAPSHOT_SCHEMA,
          status: 'unavailable',
          error: state.lastError || 'no archive snapshot is available yet',
          fetchedAt: null,
          stale: true,
        },
      };
    }
    const etag = `"${active.sha256}"`;
    const headers = {
      etag,
      'cache-control': `public, max-age=${Math.round(maxAgeMs / 1000)}, stale-while-revalidate=300`,
      'x-snapshot-sha256': active.sha256,
      'x-snapshot-fetched-at': active.fetchedAt,
      'x-snapshot-age-ms': String(active.ageMs),
      'x-snapshot-stale': String(active.stale),
      'x-content-type-options': 'nosniff',
    };
    if (etagMatches(request.ifNoneMatch, active.sha256)) {
      return { status: 304, headers, body: null };
    }
    return {
      status: 200,
      headers: JSON_HEADERS(headers),
      body: {
        schema: SNAPSHOT_SCHEMA,
        sha256: active.sha256,
        fetchedAt: active.fetchedAt,
        stale: active.stale,
        ageMs: active.ageMs,
        source: active.source,
        counts: active.counts,
        datasets: active.datasets,
      },
    };
  }

  async function health() {
    if (!loaded) await loadActive();
    const active = describe(state.active);
    const ok = Boolean(active);
    return {
      ok,
      status: !active ? 'down' : active.stale ? 'degraded' : 'ok',
      snapshot: active
        ? {
            sha256: active.sha256,
            fetchedAt: active.fetchedAt,
            ageMs: active.ageMs,
            stale: active.stale,
            counts: active.counts,
            source: active.source,
          }
        : null,
      lastSyncAt: state.lastSyncAt ? iso(state.lastSyncAt) : null,
      lastAttemptAt: state.lastAttemptAt ? iso(state.lastAttemptAt) : null,
      lastError: state.lastError,
      rejected: state.rejected.slice(-3),
      kept: state.entries.length || (active ? 1 : 0),
      now: iso(now()),
    };
  }

  return {
    dir,
    archiveBase,
    putSnapshot,
    sync,
    archiveResponse,
    health,
    load: loadActive,
    record: () => state.active,
  };
}
