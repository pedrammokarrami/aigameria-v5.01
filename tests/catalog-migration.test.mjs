// The migration dry-run on a temporary SQLite copy: all 200 legacy rows (194
// titles), all 33 topics and 2 combos preserved, duplicate rows merged by
// explicit map rows only, second run changes 0 rows, and rollback restores the
// pre-migration state. Nothing touches production or the backend repository.

import test from 'node:test';
import assert from 'node:assert/strict';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { dryRun } from '../server/catalog/migration.js';
import { datasetCounts, digestDatasets } from '../server/catalog/snapshot-store.js';
import {
  archiveDatasets,
  archiveGames,
  coaching,
  identityMap,
  legacyGames,
} from './catalog-fixtures.mjs';

function snapshotFor(datasets) {
  return {
    sha256: digestDatasets(datasets),
    fetchedAt: '2026-12-20T00:00:00.000Z',
    counts: datasetCounts(datasets),
  };
}

test('the dry-run migrates all 194 titles on a temporary SQLite copy, idempotently and with rollback', async (t) => {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'catalog-dryrun-test-'));
  t.after(() => fsp.rm(dir, { recursive: true, force: true }));
  const datasets = archiveDatasets();
  const report = await dryRun({
    archive: archiveGames(),
    legacyGames: legacyGames(),
    coaching: coaching(),
    map: identityMap(),
    snapshot: snapshotFor(datasets),
    dir,
  });

  assert.equal(report.ok, true, `problems: ${report.problems.join(' | ')}`);
  assert.deepEqual(report.problems, []);
  assert.equal(report.production_touched, false);
  assert.equal(report.work_dir, null, 'the temporary work directory is removed');
  assert.deepEqual(await fsp.readdir(dir), [], 'nothing is left under the temp base');

  assert.deepEqual(report.seeded, { games: 200, topics: 33, combos: 2 });
  assert.equal(report.pre.legacy.games.count, 200);
  assert.equal(report.pre.legacy.topics.count, 33);
  assert.equal(report.pre.legacy.combos.count, 2);

  assert.equal(report.identities.counts.archive_games, 48);
  assert.equal(report.identities.counts.archive_identities, 48);
  assert.equal(report.identities.counts.legacy_rows, 200);
  assert.equal(report.identities.counts.unique_legacy_titles, 194);
  assert.equal(report.identities.counts.legacy_identities, 194);
  assert.equal(report.identities.counts.coaching_games, 30);
  assert.equal(report.identities.counts.topic_rows, 33);
  assert.equal(report.identities.counts.combo_rows, 2);
  assert.equal(report.identities.counts.archive_links, 0);
  assert.deepEqual(report.identities.matched, []);
  assert.deepEqual(report.identities.conflicts, []);

  assert.equal(report.migration.first.changes > 0, true);
  assert.equal(report.migration.first.updated, 0);
  assert.equal(report.migration.second.changes, 0, 'the second run is a no-op');
  assert.equal(report.migration.second.inserted, 0);
  assert.equal(report.migration.second.updated, 0);
  assert.deepEqual(report.migration.verified.problems, []);
  assert.deepEqual(report.post.legacy, report.pre.legacy, 'legacy tables are unchanged');
  assert.deepEqual(report.post.new_tables, {
    legacy_games: 200,
    legacy_topics: 33,
    legacy_combos: 2,
    game_identity: 242,
    coach_game: 194,
    coach_topic: 33,
    coach_combo: 2,
    archive_snapshot: 1,
  });

  assert.equal(report.rollback.matches_pre, true, 'rollback restores the pre-migration state');
  assert.deepEqual(report.rollback.restored, report.pre.legacy);
  assert.deepEqual(report.rollback.new_tables_after_rollback, []);
});

test('an explicit archive link is migrated without losing any coaching row', async () => {
  const map = identityMap();
  map.archive_links = [
    { legacy_id: 'dota-2', archive_game_id: 'counter-strike-1-6', reviewed_by: 'human-review' },
  ];
  const report = await dryRun({
    archive: archiveGames(),
    legacyGames: legacyGames(),
    coaching: coaching(),
    map,
    dir: os.tmpdir(),
  });
  assert.equal(report.ok, true, `problems: ${report.problems.join(' | ')}`);
  assert.deepEqual(report.problems, []);
  assert.equal(report.identities.counts.archive_links, 1);
  assert.equal(report.identities.counts.legacy_identities, 193);
  assert.equal(report.post.new_tables.coach_topic, 33);
  assert.equal(report.post.new_tables.coach_combo, 2);
  assert.equal(report.post.new_tables.coach_game, 193);
  assert.equal(report.post.new_tables.game_identity, 241);
  assert.equal(report.migration.second.changes, 0);
  assert.equal(report.rollback.matches_pre, true);
  assert.equal(report.migration.verified.problems.length, 0);
});

test('an orphan coaching row fails the dry-run and changes nothing', async () => {
  const broken = structuredClone(coaching());
  broken.topics.push({
    id: 'orphan-topic-1',
    game_id: 'not-a-legacy-game',
    title: 'Orphan topic',
    lang: 'en',
    stage: 'fixture',
  });
  const report = await dryRun({
    archive: archiveGames(),
    legacyGames: legacyGames(),
    coaching: broken,
    map: identityMap(),
    dir: os.tmpdir(),
  });
  assert.equal(report.ok, false);
  assert.ok(report.problems.some((one) => one.includes('not-a-legacy-game')));
  assert.equal(report.production_touched, false);
});
