// The unified catalog API: snapshot endpoint (ETag / 304 / 503), health,
// coaching games, one game by unified identity, and the real HTTP service.

import test from 'node:test';
import assert from 'node:assert/strict';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createCatalogApi } from '../server/catalog/api.js';
import { buildIdentities } from '../server/catalog/identity.js';
import { createCatalogService } from '../server/catalog/service.js';
import { createSnapshotStore, digestDatasets } from '../server/catalog/snapshot-store.js';
import {
  archiveDatasets,
  archiveGames,
  coaching,
  identityMap,
  legacyGames,
} from './catalog-fixtures.mjs';

async function seeded() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'catalog-api-test-'));
  const store = createSnapshotStore({ dir });
  const datasets = archiveDatasets();
  await store.putSnapshot(datasets, { fetchedAt: new Date().toISOString(), source: 'test' });
  const identities = buildIdentities({
    archiveGames: archiveGames(),
    legacyGames: legacyGames(),
    coaching: coaching(),
    map: identityMap(),
  });
  const api = createCatalogApi({ store, identities, archiveGames: archiveGames() });
  return { dir, store, identities, api, datasets };
}

test('GET /api/catalog/archive answers the snapshot, its ETag and 304', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));

  const res = await one.api.handle({ method: 'GET', url: '/api/catalog/archive' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.etag, `"${digestDatasets(one.datasets)}"`);
  assert.equal(res.body.counts.games, 48);
  assert.equal(res.body.counts.platforms, 38);
  assert.equal(res.body.datasets.games.games.length, 48);
  assert.equal(res.body.sha256, digestDatasets(one.datasets));
  assert.equal(res.body.stale, false);

  const notModified = await one.api.handle({
    method: 'GET',
    url: '/api/catalog/archive',
    headers: { 'if-none-match': res.headers.etag },
  });
  assert.equal(notModified.status, 304);
  assert.equal(notModified.body, null);
  assert.equal(notModified.headers.etag, res.headers.etag);
});

test('GET /api/catalog/health reports the snapshot and identity counts', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));
  const res = await one.api.handle({ method: 'GET', url: '/api/catalog/health' });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.snapshot.counts.games, 48);
  assert.equal(res.body.identities.count, 242);
  assert.equal(res.body.identities.archive, 48);
  assert.equal(res.body.identities.legacy, 194);
  assert.equal(res.body.identities.coaching_games, 30);
  assert.equal(res.body.identities.topic_rows, 33);
  assert.equal(res.body.identities.archive_links, 0);
  assert.equal(res.body.identities.conflicts, 0);
});

test('GET /api/coach/games lists the 30 games that carry coaching topics', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));
  const res = await one.api.handle({ method: 'GET', url: '/api/coach/games' });
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 30);
  assert.equal(res.body.games.length, 30);
  assert.equal(res.body.games.reduce((sum, game) => sum + game.topics_count, 0), 33);
  for (const game of res.body.games) {
    assert.equal(game.archive_game_id, null);
    assert.equal(game.in_archive, false);
    assert.ok(game.topics_count > 0);
  }
  const cs2 = res.body.games.find((game) => game.identity_id === 'legacy:cs2');
  assert.equal(cs2.topics_count, 2);
  assert.equal(cs2.combos_count, 1);
});

test('GET /api/game/:id joins a legacy id, an alias or an archive id, and never invents playability', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));

  const legacy = await one.api.handle({ method: 'GET', url: '/api/game/dota-2' });
  assert.equal(legacy.status, 200);
  assert.equal(legacy.body.identity.identity_id, 'legacy:dota2');
  assert.equal(legacy.body.identity.archive_game_id, null);
  assert.deepEqual(legacy.body.identity.legacy_ids, ['dota2', 'dota-2']);
  assert.equal(legacy.body.coach.topics_count, 2);
  assert.equal(legacy.body.archive, null);
  assert.equal(legacy.body.playable, false);

  const similar = await one.api.handle({ method: 'GET', url: '/api/game/gta-v' });
  assert.equal(similar.status, 200);
  assert.equal(similar.body.identity.archive_game_id, null, 'not mapped to grand-theft-auto-iii by title');
  assert.equal(similar.body.archive, null);
  assert.equal(similar.body.playable, false);
  assert.equal(similar.body.coach.topics_count, 1);

  const playable = await one.api.handle({ method: 'GET', url: '/api/game/river-raid' });
  assert.equal(playable.status, 200);
  assert.equal(playable.body.identity.identity_id, 'archive:river-raid');
  assert.equal(playable.body.playable, true);
  assert.equal(playable.body.archive.id, 'river-raid');

  const notPlayable = await one.api.handle({ method: 'GET', url: '/api/game/zelda-ii' });
  assert.equal(notPlayable.status, 200);
  assert.equal(notPlayable.body.playable, false);
  assert.equal(notPlayable.body.archive.id, 'zelda-ii');

  const broken = await one.api.handle({ method: 'GET', url: '/api/game/tomb-raider' });
  assert.equal(broken.status, 200);
  assert.equal(broken.body.playable, false);

  const missing = await one.api.handle({ method: 'GET', url: '/api/game/not-a-game' });
  assert.equal(missing.status, 404);
  assert.equal(missing.body.success, false);

  const wrongMethod = await one.api.handle({ method: 'POST', url: '/api/catalog/archive' });
  assert.equal(wrongMethod.status, 405);

  const unknown = await one.api.handle({ method: 'GET', url: '/api/nothing' });
  assert.equal(unknown.status, 404);
});

test('a GitHub outage is visible in health while the API keeps the last good snapshot', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));
  const store = createSnapshotStore({
    dir: one.dir,
    fetchImpl: async () => {
      throw new Error('GitHub is down');
    },
  });
  const synced = await store.sync();
  assert.equal(synced.ok, false);
  const api = createCatalogApi({ store, identities: one.identities, archiveGames: archiveGames() });

  const health = await api.handle({ method: 'GET', url: '/api/catalog/health' });
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);
  assert.equal(health.body.status, 'degraded');
  assert.match(health.body.lastError, /GitHub is down/);
  assert.equal(health.body.snapshot.counts.games, 48);

  const archive = await api.handle({ method: 'GET', url: '/api/catalog/archive' });
  assert.equal(archive.status, 200);
  assert.equal(archive.body.stale, true);
  assert.equal(archive.body.datasets.games.games.length, 48);
});

test('a corrupt snapshot and an empty store answer 503 without invented data', async (t) => {
  const emptyDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'catalog-api-empty-'));
  t.after(() => fsp.rm(emptyDir, { recursive: true, force: true }));
  const emptyStore = createSnapshotStore({ dir: emptyDir });
  const identities = buildIdentities({
    archiveGames: archiveGames(),
    legacyGames: legacyGames(),
    coaching: coaching(),
    map: identityMap(),
  });
  const api = createCatalogApi({ store: emptyStore, identities, archiveGames: archiveGames() });
  const archive = await api.handle({ method: 'GET', url: '/api/catalog/archive' });
  assert.equal(archive.status, 503);
  assert.match(archive.body.error, /no archive snapshot/);
  const health = await api.handle({ method: 'GET', url: '/api/catalog/health' });
  assert.equal(health.status, 503);
  assert.equal(health.body.status, 'down');

  const corruptDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'catalog-api-corrupt-'));
  t.after(() => fsp.rm(corruptDir, { recursive: true, force: true }));
  const seededStore = createSnapshotStore({ dir: corruptDir });
  await seededStore.putSnapshot(archiveDatasets(), { fetchedAt: new Date().toISOString() });
  const record = seededStore.record();
  await fsp.writeFile(path.join(corruptDir, 'snapshots', `${record.sha256}.json`), '{not json', 'utf8');
  const corruptApi = createCatalogApi({
    store: createSnapshotStore({ dir: corruptDir }),
    identities,
    archiveGames: archiveGames(),
  });
  const corruptArchive = await corruptApi.handle({ method: 'GET', url: '/api/catalog/archive' });
  assert.equal(corruptArchive.status, 503);
  assert.equal(corruptArchive.body.datasets, undefined);
});

test('the HTTP service answers the same API over a real socket', async (t) => {
  const one = await seeded();
  t.after(() => fsp.rm(one.dir, { recursive: true, force: true }));
  const service = createCatalogService({
    store: one.store,
    identities: one.identities,
    archiveGames: archiveGames(),
  });
  const address = await service.listen({ port: 0 });
  t.after(() => service.close());
  const base = address.url;

  const archive = await fetch(`${base}/api/catalog/archive`);
  const archiveText = await archive.text();
  assert.equal(archive.status, 200, archiveText.slice(0, 600));
  const etag = archive.headers.get('etag');
  assert.ok(etag && etag.startsWith('"'));
  const body = JSON.parse(archiveText);
  assert.equal(body.datasets.games.games.length, 48);
  assert.equal(body.counts.games, 48);

  const cached = await fetch(`${base}/api/catalog/archive`, {
    headers: { 'If-None-Match': etag },
  });
  assert.equal(cached.status, 304);
  assert.equal(await cached.text(), '');

  const health = await fetch(`${base}/api/catalog/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');

  const coach = await fetch(`${base}/api/coach/games`);
  assert.equal(coach.status, 200);
  assert.equal((await coach.json()).count, 30);

  const game = await fetch(`${base}/api/game/river-raid`);
  assert.equal(game.status, 200);
  const gameBody = await game.json();
  assert.equal(gameBody.playable, true);
  assert.equal(gameBody.archive.id, 'river-raid');

  const missing = await fetch(`${base}/api/game/nothing-here`);
  assert.equal(missing.status, 404);
});
