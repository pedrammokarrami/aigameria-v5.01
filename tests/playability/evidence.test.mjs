// The report agrees with itself: every game of the catalog has exactly one of
// the five verdicts, the totals are the sum of the rows, every game is in the
// report's table and the evidence module holds the same counts. It reads the
// files the audit wrote in this run; it never calls the network.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const docs = join(project, 'docs/game-playability');
const STATUSES = [
  'FULLY_PLAYABLE_IN_AIGAMERIA',
  'PLAYABLE_WITH_LIMITATIONS',
  'BROKEN',
  'NOT_PLAYABLE',
  'LEGAL_ASSETS_REQUIRED',
];
const PLAYABLE = ['FULLY_PLAYABLE_IN_AIGAMERIA', 'PLAYABLE_WITH_LIMITATIONS'];

const audit = JSON.parse(await readFile(join(docs, 'audit.json'), 'utf8'));
const timing = JSON.parse(await readFile(join(docs, 'timing.json'), 'utf8'));
const reportText = await readFile(join(docs, 'AUDIT-REPORT.md'), 'utf8');
const evidenceText = await readFile(join(project, 'apps/web/game-library/playability-audit.js'), 'utf8');

test('every game of the catalog was audited exactly once', () => {
  const ids = audit.rows.map((row) => row.id);
  assert.equal(new Set(ids).size, ids.length, 'a game is reported twice');
  assert.equal(audit.totals.expected, audit.catalog.games, 'the catalog count is its own dataset count');
  assert.equal(audit.totals.audited, audit.totals.expected, 'every game of the catalog is in the audit');
  assert.equal(audit.totals.missing, 0, 'no shard left a game behind');
});

test('every game has exactly one of the five verdicts', () => {
  for (const row of audit.rows) {
    assert.ok(STATUSES.includes(row.finalStatus), `${row.id}: ${row.finalStatus}`);
  }
  const counts = {};
  for (const status of STATUSES) counts[status] = audit.rows.filter((row) => row.finalStatus === status).length;
  assert.equal(audit.totals.fullyPlayable, counts.FULLY_PLAYABLE_IN_AIGAMERIA);
  assert.equal(audit.totals.withLimitations, counts.PLAYABLE_WITH_LIMITATIONS);
  assert.equal(audit.totals.broken, counts.BROKEN);
  assert.equal(audit.totals.notPlayable, counts.NOT_PLAYABLE);
  assert.equal(audit.totals.legalAssetsRequired, counts.LEGAL_ASSETS_REQUIRED);
  assert.equal(
    audit.totals.playableInAigameria,
    counts.FULLY_PLAYABLE_IN_AIGAMERIA + counts.PLAYABLE_WITH_LIMITATIONS
  );
  assert.equal(audit.totals.hiddenFromCatalog, audit.totals.audited - audit.totals.playableInAigameria);
});

test('no game is called playable without measured evidence of this run', () => {
  for (const row of audit.rows) {
    if (PLAYABLE.includes(row.finalStatus)) {
      const desktop = row.desktop;
      assert.ok(desktop, `${row.id}: a playable verdict needs its desktop probe`);
      assert.equal(desktop.rendered, true, `${row.id}: playable needs a rendered picture`);
      assert.equal(desktop.loaded, true, `${row.id}: playable needs a loaded frame`);
      assert.equal(desktop.errorPage, false, `${row.id}: playable needs no error page`);
      assert.ok(row.evidence && row.evidence.length > 20, `${row.id}: playable needs its evidence sentence`);
      assert.ok(row.archive && row.archive.launchUrl, `${row.id}: playable needs a real launch URL`);
    } else {
      assert.ok(row.reason && row.reason.length > 5, `${row.id}: not playable needs its reason`);
    }
  }
});

test('the report table names every audited game and the whole timing', () => {
  for (const row of audit.rows) {
    assert.ok(reportText.includes(row.id), `the report table is missing ${row.id}`);
    assert.ok(reportText.includes(row.finalStatus), `the report is missing the verdict ${row.finalStatus}`);
  }
  assert.match(
    reportText,
    /Game \| Console \| Runtime \| Desktop \| Mobile \| FPS \| Controls \| Audio \| Save \| Final Status/,
    'the report table keeps the required columns'
  );
  assert.ok(timing.totals.totalWallMs > 0, 'the wall clock was measured');
  assert.ok(timing.totals.sumOfJobDurationsMs > 0, 'the sum of the job durations was measured');
  assert.ok(timing.totals.shards >= 1, 'the shards were recorded');
  assert.ok(timing.games.total === audit.totals.audited, 'the games timing covers the audit');
  for (const name of ['grand-theft-auto-san-andreas', 'max-payne', 'max-payne-2']) {
    assert.ok(reportText.includes(`reports/${name}.md`), `the report does not link ${name}'s evidence`);
  }
});

test('the evidence module the TV reads holds the same numbers', () => {
  assert.ok(evidenceText.includes('export const AUDIT = {'));
  assert.ok(evidenceText.includes('"ran": true'), 'the audit has run and the module says so');
  assert.ok(evidenceText.includes("'auditStatus'") || evidenceText.includes('export function auditStatus('));
  assert.ok(evidenceText.includes('export function auditShowable('));
  assert.ok(evidenceText.includes('export function auditCatalogFilter('));
  assert.ok(
    evidenceText.includes(`"fullyPlayable": ${audit.totals.fullyPlayable}`),
    'the module holds the fully playable count'
  );
  assert.ok(
    evidenceText.includes(`"playableInAigameria": ${audit.totals.playableInAigameria}`),
    'the module holds the playable count'
  );
  assert.ok(evidenceText.includes('export const IN_AIGAMERIA = {'));
  assert.ok(evidenceText.includes('export const NOT_IN_AIGAMERIA = {'));
});
