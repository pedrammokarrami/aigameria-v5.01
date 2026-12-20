// The catalog snapshot store: validation, atomic last-known-good snapshots,
// retention of the last 3 good snapshots, ETag / 304, stale cache and GitHub
// failure handling. No test touches GitHub or production: all reads are mocked
// and all writes go to a temporary directory.

import test from 'node:test';
import assert from 'node:assert/strict';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  SNAPSHOT_FILES,
  createSnapshotStore,
  digestDatasets,
  snapshotRecordProblems,
  validateDatasets,
} from '../server/catalog/snapshot-store.js';
import { archiveDatasets } from './catalog-fixtures.mjs';

const datasets = archiveDatasets();

function tempDir() {
  return fsp.mkdtemp(path.join(os.tmpdir(), 'catalog-snapshot-test-'));
}

function fetchFor(source) {
  return async (url) => {
    const file = String(url).split('/').pop();
    const key = Object.keys(SNAPSHOT_FILES).find((name) => SNAPSHOT_FILES[name] === file);
    if (!key || !source || !source[key]) return { ok: false, status: 404, json: async () => null };
    const body = source[key];
    return { ok: true, status: 200, json: async () => body };
  };
}

function variant(name) {
  const copy = structuredClone(datasets);
  copy.games.games[0].title = `${name} 2048`;
  return copy;
}

test('a valid archive snapshot is published once and answered with ETag and 304', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const store = createSnapshotStore({ dir, fetchImpl: fetchFor(datasets), now: () => Date.parse('2026-12-20T10:00:00.000Z') });
  const synced = await store.sync();
  assert.equal(synced.ok, true);
  assert.equal(synced.changed, true);
  assert.equal(synced.snapshot.sha256, digestDatasets(datasets));
  assert.deepEqual(synced.snapshot.counts, { platforms: 38, games: 48, playable: 6, genres: synced.snapshot.counts.genres });

  const files = await fsp.readdir(path.join(dir, 'snapshots'));
  assert.equal(files.length, 1);
  const history = JSON.parse(await fsp.readFile(path.join(dir, 'history.json'), 'utf8'));
  assert.equal(history.entries.length, 1);

  const answer = await store.archiveResponse();
  assert.equal(answer.status, 200);
  assert.equal(answer.headers.etag, `"${digestDatasets(datasets)}"`);
  assert.equal(answer.headers['x-snapshot-stale'], 'false');
  assert.equal(answer.body.datasets.games.games.length, 48);
  assert.equal(answer.body.sha256, digestDatasets(datasets));

  const cached = await store.archiveResponse({ ifNoneMatch: answer.headers.etag });
  assert.equal(cached.status, 304);
  assert.equal(cached.body, null);
  const staleTag = await store.archiveResponse({ ifNoneMatch: '"0000"' });
  assert.equal(staleTag.status, 200);

  const health = await store.health();
  assert.equal(health.ok, true);
  assert.equal(health.status, 'ok');
  assert.equal(health.snapshot.counts.games, 48);
  assert.equal(health.snapshot.stale, false);

  // The same data synced again is not a new snapshot.
  const again = await store.sync();
  assert.equal(again.ok, true);
  assert.equal(again.changed, false);
  assert.equal((await fsp.readdir(path.join(dir, 'snapshots'))).length, 1);
});

test('only the last 3 good snapshots are kept and invalid data never replaces them', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const store = createSnapshotStore({ dir });
  for (const name of ['v1', 'v2', 'v3', 'v4']) {
    await store.putSnapshot(variant(name), { fetchedAt: `2026-12-20T0${name.slice(1)}:00:00.000Z` });
  }
  const files = (await fsp.readdir(path.join(dir, 'snapshots'))).sort();
  assert.equal(files.length, 3);
  const history = JSON.parse(await fsp.readFile(path.join(dir, 'history.json'), 'utf8'));
  assert.equal(history.entries.length, 3);
  const active = store.record();
  assert.equal(active.datasets.games.games[0].title, 'v4 2048');

  const broken = structuredClone(datasets);
  broken.games.games[0].original_platform = 'not-a-platform';
  broken.games.games[0].platform_releases = [];
  const problems = validateDatasets(broken);
  assert.ok(problems.some((one) => one.includes('not-a-platform')));
  await assert.rejects(() => store.putSnapshot(broken), /invalid snapshot/);
  assert.equal(store.record().datasets.games.games[0].title, 'v4 2048');
});

test('validation rejects duplicate ids, missing launch URLs and tampered snapshots', () => {
  const duplicate = structuredClone(datasets);
  duplicate.games.games.push(structuredClone(duplicate.games.games[0]));
  assert.ok(validateDatasets(duplicate).some((one) => one.includes('listed twice')));

  const noLaunch = structuredClone(datasets);
  const playable = noLaunch.games.games.find((game) => game.id === 'river-raid');
  playable.web_ports[0].launch_url = '';
  assert.ok(validateDatasets(noLaunch).some((one) => one.includes('no launch URL')));

  const record = {
    schema: 'aigameria.archive-snapshot/1',
    sha256: digestDatasets(datasets),
    fetchedAt: '2026-12-20T10:00:00.000Z',
    source: 'test',
    counts: { platforms: 38, games: 48, playable: 6, genres: datasets.genres.genres.length },
    datasets,
  };
  assert.deepEqual(snapshotRecordProblems(record), []);
  assert.ok(snapshotRecordProblems({ ...record, sha256: 'b'.repeat(64) }).some((one) => one.includes('does not match')));
  assert.ok(snapshotRecordProblems({ ...record, counts: { ...record.counts, games: 47 } }).some((one) => one.includes('count games')));
  assert.ok(snapshotRecordProblems({ ...record, schema: 'other' }).some((one) => one.includes('schema')));
});

test('a corrupt snapshot file is skipped and the previous good snapshot answers', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const first = createSnapshotStore({ dir });
  await first.putSnapshot(variant('good'), { fetchedAt: '2026-12-20T01:00:00.000Z' });
  await first.putSnapshot(variant('newer'), { fetchedAt: '2026-12-20T02:00:00.000Z' });
  const newer = first.record();
  await fsp.writeFile(path.join(dir, 'snapshots', `${newer.sha256}.json`), '{"schema":"broken"', 'utf8');

  const second = createSnapshotStore({
    dir,
    now: () => Date.parse('2026-12-20T05:00:00.000Z'),
    staleAfterMs: 60 * 60 * 1000,
  });
  const answer = await second.archiveResponse();
  assert.equal(answer.status, 200);
  assert.equal(answer.body.datasets.games.games[0].title, 'good 2048');
  assert.equal(answer.body.stale, true);
  const health = await second.health();
  assert.equal(health.status, 'degraded');
});

test('the GitHub outage keeps the last-known-good snapshot and marks it stale', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const seeded = createSnapshotStore({ dir });
  await seeded.putSnapshot(datasets, { fetchedAt: new Date().toISOString() });
  const sha = seeded.record().sha256;

  const store = createSnapshotStore({
    dir,
    fetchImpl: async () => {
      throw new Error('GitHub is down');
    },
  });
  const synced = await store.sync();
  assert.equal(synced.ok, false);
  assert.match(synced.error, /GitHub is down/);
  assert.equal(synced.stale, true);
  assert.equal(synced.snapshot.sha256, sha);

  const answer = await store.archiveResponse();
  assert.equal(answer.status, 200);
  assert.equal(answer.body.sha256, sha);
  assert.equal(answer.body.stale, true);
  assert.equal(answer.body.stale === true && answer.headers['x-snapshot-stale'], 'true');
  assert.equal(answer.body.datasets.games.games.length, 48);
  const health = await store.health();
  assert.equal(health.status, 'degraded');
  assert.match(health.lastError, /GitHub is down/);
});

test('an invalid remote answer is rejected, logged and keeps the last good snapshot', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const seeded = createSnapshotStore({ dir });
  await seeded.putSnapshot(datasets, { fetchedAt: new Date().toISOString() });
  const sha = seeded.record().sha256;

  const bad = structuredClone(datasets);
  bad.games.games.push(structuredClone(bad.games.games[0]));
  const store = createSnapshotStore({ dir, fetchImpl: fetchFor(bad) });
  const synced = await store.sync();
  assert.equal(synced.ok, false);
  assert.match(synced.error, /invalid snapshot/);
  const answer = await store.archiveResponse();
  assert.equal(answer.status, 200);
  assert.equal(answer.body.sha256, sha);
  const health = await store.health();
  assert.equal(health.rejected.length, 1);
  assert.ok(health.rejected[0].problems.some((one) => one.includes('listed twice')));
});

test('a slow GitHub answer times out and the last-known-good snapshot answers', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const seeded = createSnapshotStore({ dir });
  await seeded.putSnapshot(datasets, { fetchedAt: new Date().toISOString() });
  const store = createSnapshotStore({
    dir,
    timeoutMs: 25,
    fetchImpl: (url, options) =>
      new Promise((resolve, reject) => {
        options.signal.addEventListener('abort', () => {
          const error = new Error('The operation was aborted');
          error.name = 'AbortError';
          reject(error);
        });
      }),
  });
  const synced = await store.sync();
  assert.equal(synced.ok, false);
  assert.match(synced.error, /timed out/);
  const answer = await store.archiveResponse();
  assert.equal(answer.status, 200);
  assert.equal(answer.body.stale, true);
  assert.equal(answer.body.datasets.games.games.length, 48);
});

test('with no snapshot at all the API is honest: 503 and no invented games', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const store = createSnapshotStore({
    dir,
    fetchImpl: async () => ({ ok: false, status: 503, json: async () => null }),
  });
  const synced = await store.sync();
  assert.equal(synced.ok, false);
  assert.equal(synced.snapshot, null);
  const answer = await store.archiveResponse();
  assert.equal(answer.status, 503);
  assert.equal(answer.body.status, 'unavailable');
  assert.match(answer.body.error, /HTTP 503/);
  assert.equal(answer.body.datasets, undefined);
  const health = await store.health();
  assert.equal(health.ok, false);
  assert.equal(health.status, 'down');
  assert.equal(health.snapshot, null);
});

test('a stale snapshot is marked stale by age and a fresh one is healthy', async (t) => {
  const dir = await tempDir();
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const old = createSnapshotStore({
    dir,
    now: () => Date.parse('2026-12-20T12:00:00.000Z'),
    staleAfterMs: 60 * 60 * 1000,
  });
  await old.putSnapshot(datasets, { fetchedAt: '2026-12-20T08:00:00.000Z' });
  const staleAnswer = await old.archiveResponse();
  assert.equal(staleAnswer.body.stale, true);
  assert.equal(staleAnswer.headers['x-snapshot-stale'], 'true');
  assert.ok(staleAnswer.body.ageMs >= 4 * 60 * 60 * 1000);
  assert.equal((await old.health()).status, 'degraded');

  const freshDir = await tempDir();
  t.after(() => fsp.rm(freshDir, { recursive: true, force: true }));
  const fresh = createSnapshotStore({
    dir: freshDir,
    now: () => Date.parse('2026-12-20T12:00:00.000Z'),
    staleAfterMs: 60 * 60 * 1000,
  });
  await fresh.putSnapshot(datasets, { fetchedAt: '2026-12-20T11:55:00.000Z' });
  const freshAnswer = await fresh.archiveResponse();
  assert.equal(freshAnswer.body.stale, false);
  assert.equal((await fresh.health()).status, 'ok');
});
