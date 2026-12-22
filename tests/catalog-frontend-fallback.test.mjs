// The Console TV frontend's source chain: AIGAMERIA's snapshot endpoint first,
// the last-known-good snapshot on the device when that fails, and the archive's
// own static API on GitHub only as the last resort. Fetch and localStorage are
// mocked; nothing reads the network.

import test from 'node:test';
import assert from 'node:assert/strict';
import { loadArchive, retryArchive } from '../apps/web/game-library/archive-source.js';
import { archiveDatasets } from './catalog-fixtures.mjs';

const KEY = 'aigameria.archive.snapshot.v1';
const datasets = archiveDatasets();

function storageStub(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function snapshotResponse(body = datasets, sha256 = 'a'.repeat(64)) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      schema: 'aigameria.archive-snapshot/1',
      sha256,
      fetchedAt: '2026-12-20T00:00:00.000Z',
      stale: false,
      ageMs: 0,
      counts: {
        platforms: body.platforms.platforms.length,
        games: body.games.games.length,
        playable: body.playable.games.length,
        genres: body.genres.genres.length,
      },
      datasets: body,
    }),
  };
}

function failing(status = 503) {
  return { ok: false, status, json: async () => ({ error: 'unavailable' }) };
}

function rawFetch(body = datasets) {
  return async (url) => {
    const name = String(url).split('/').pop();
    const map = {
      'platforms.json': body.platforms,
      'games.json': body.games,
      'playable-games.json': body.playable,
      'genres.json': body.genres,
    };
    if (!map[name]) return failing(404);
    return { ok: true, status: 200, json: async () => map[name] };
  };
}

test.beforeEach(() => {
  retryArchive();
  globalThis.localStorage = storageStub();
  delete globalThis.fetch;
});

test('the snapshot endpoint is read first and kept on the device', async () => {
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return snapshotResponse();
  };
  const archive = await loadArchive();
  assert.equal(archive.error, '');
  assert.equal(archive.source, 'snapshot');
  assert.equal(archive.stale, false);
  assert.equal(archive.games.length, 332, 'the 48 archive games plus the 284 INXANITY games');
  assert.equal(archive.totalGames, 332);
  assert.deepEqual(calls, ['/api/catalog/archive']);
  const saved = JSON.parse(globalThis.localStorage.getItem(KEY));
  assert.equal(saved.datasets.games.games.length, 48, 'the saved snapshot keeps the archive answer');
  assert.equal(saved.sha256, 'a'.repeat(64));
});

test('a failed endpoint is answered from the last-known-good snapshot on the device', async () => {
  globalThis.fetch = async () => snapshotResponse();
  const first = await loadArchive();
  assert.equal(first.source, 'snapshot');
  retryArchive();

  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return failing(503);
  };
  const archive = await loadArchive();
  assert.equal(archive.error, '');
  assert.equal(archive.source, 'local-snapshot');
  assert.equal(archive.stale, true);
  assert.equal(archive.games.length, 332);
  assert.equal(archive.snapshotError, 'snapshot HTTP 503');
  assert.deepEqual(calls, ['/api/catalog/archive'], 'GitHub is not called when the device snapshot answers');
});

test('with no device snapshot the archive on GitHub is the last resort, and it is kept', async () => {
  const calls = [];
  const live = rawFetch();
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    if (String(url) === '/api/catalog/archive') return failing(503);
    return live(url);
  };
  const archive = await loadArchive();
  assert.equal(archive.error, '');
  assert.equal(archive.source, 'archive-live');
  assert.equal(archive.stale, false);
  assert.equal(archive.games.length, 332);
  assert.ok(calls[0] === '/api/catalog/archive');
  assert.equal(calls.filter((url) => url.includes('raw.githubusercontent.com')).length, 4);
  const saved = JSON.parse(globalThis.localStorage.getItem(KEY));
  assert.equal(saved.datasets.games.games.length, 48);
});

test('a corrupt snapshot response falls back to the good device snapshot', async () => {
  globalThis.fetch = async () => snapshotResponse();
  await loadArchive();
  const good = globalThis.localStorage.getItem(KEY);
  retryArchive();

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ datasets: { platforms: { platforms: [] }, games: { games: [] } } }),
  });
  const archive = await loadArchive();
  assert.equal(archive.source, 'local-snapshot');
  assert.equal(archive.stale, true);
  assert.equal(archive.games.length, 332);
  assert.equal(globalThis.localStorage.getItem(KEY), good, 'the corrupt answer did not overwrite the good snapshot');
});

test('when everything fails the catalog is an honest empty screen with the error', async () => {
  globalThis.fetch = async (url) => {
    if (String(url) === '/api/catalog/archive') return failing(503);
    throw new Error('network down');
  };
  const warn = console.warn;
  console.warn = () => {};
  try {
    const archive = await loadArchive();
    assert.equal(archive.source, 'empty');
    assert.equal(archive.stale, true);
    assert.match(archive.error, /network down/);
    assert.equal(archive.games.length, 0);
    assert.equal(archive.platforms.length, 0);
    assert.equal(archive.snapshotError, 'snapshot HTTP 503');
  } finally {
    console.warn = warn;
  }
});

test('Retry forgets the cached answer and reads the snapshot again', async () => {
  globalThis.fetch = async () => snapshotResponse();
  const first = await loadArchive();
  assert.equal(first.games.length, 332);

  const smaller = structuredClone(datasets);
  smaller.games.games = smaller.games.games.slice(0, 47);
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return snapshotResponse(smaller, 'b'.repeat(64));
  };
  const cached = await loadArchive();
  assert.equal(cached.games.length, 332, 'the answer is cached for a few minutes');
  assert.equal(calls, 0);

  retryArchive();
  const fresh = await loadArchive();
  assert.equal(calls, 1);
  assert.equal(fresh.games.length, 331, '47 archive games plus the 284 INXANITY games');
  assert.equal(fresh.sha256, undefined);
  assert.equal(fresh.snapshotSha256, 'b'.repeat(64));
});
