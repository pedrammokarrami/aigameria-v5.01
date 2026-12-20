// The expansion plan agrees with the audit it was built from: every row is
// there, the before counts are the audit's own totals, every game that needs
// the visitor's files has a requirement with a legal note and a format, the
// games that were re-judged are in the plan doc, and the evidence module the
// TV reads carries the re-judged statuses.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const docs = join(project, 'docs/game-playability');
const STATUS = [
  'FULLY_PLAYABLE_IN_AIGAMERIA',
  'PLAYABLE_WITH_LIMITATIONS',
  'BROKEN',
  'NOT_PLAYABLE',
  'LEGAL_ASSETS_REQUIRED',
];

const audit = JSON.parse(await readFile(join(docs, 'audit.json'), 'utf8'));
const plan = JSON.parse(await readFile(join(project, 'tests/playability/expansion-plan.json'), 'utf8'));
const planText = await readFile(join(docs, 'EXPANSION-PLAN.md'), 'utf8');
const requirementsText = await readFile(join(project, 'apps/web/game-library/asset-requirements.js'), 'utf8');
const evidenceText = await readFile(join(project, 'apps/web/game-library/playability-audit.js'), 'utf8');

test('the plan was built from every audited row', () => {
  const ids = Object.keys(plan.requirements);
  assert.equal(new Set(ids).size, ids.length, 'a requirement is written twice');
  const needsFiles = audit.rows.filter((row) => row.finalStatus === 'LEGAL_ASSETS_REQUIRED').map((row) => row.id);
  assert.equal(needsFiles.length, 106, 'the audit measured 106 games that need the files the visitor owns');
  for (const id of needsFiles) assert.ok(id in plan.requirements, `${id} has no asset requirement`);
  const failed = audit.rows.filter((row) => row.finalStatus === 'BROKEN' || row.finalStatus === 'NOT_PLAYABLE').map((row) => row.id);
  assert.equal(failed.length, 12, 'the audit measured 12 failed games');
  assert.equal(plan.decisions.length, 12);
  for (const id of failed) assert.ok(plan.decisions.some((one) => one.id === id), `${id} has no decision`);
});

test('the before counts are the audit own totals', () => {
  for (const status of STATUS) {
    const rows = audit.rows.filter((row) => row.finalStatus === status).length;
    assert.equal(plan.before[status], rows, `the before count of ${status}`);
    assert.ok(plan.after[status] >= 0 && plan.after[status] <= 152);
  }
  const afterSum = STATUS.reduce((sum, status) => sum + plan.after[status], 0);
  assert.equal(afterSum, 152, 'every game has one status after the re-judged rule');
});

test('every requirement names the files, the formats and the legal path', () => {
  for (const [id, requirement] of Object.entries(plan.requirements)) {
    assert.ok(requirement.legal && requirement.legal.includes('legally owned copy'), `${id} has no legal path`);
    assert.ok(['emulatorjs', 'pcsx2', 'dosbox', 'wasm', 'cloud', 'browser'].includes(requirement.engine), `${id}: ${requirement.engine}`);
    assert.ok(Array.isArray(requirement.requires));
    if (requirement.engine === 'cloud') {
      assert.equal(requirement.requires.length, 0, `${id}: a cloud port needs no file`);
    } else {
      assert.ok(requirement.requires.length >= 1, `${id}: needs at least the game files`);
      for (const item of requirement.requires) {
        assert.ok(item.id && item.label, `${id}: an item has no id or label`);
        assert.ok(Array.isArray(item.formats) && item.formats.length >= 1, `${id}: an item has no format`);
      }
    }
    assert.ok(requirementsText.includes(`"${id}"`), `${id} is not in asset-requirements.js`);
    assert.ok(planText.includes(id), `${id} is not in EXPANSION-PLAN.md`);
  }
});

test('every game that needs the original files has a BIOS where the console needs one', () => {
  const biosPlatforms = ['playstation', 'playstation-2', 'sega-saturn', 'dreamcast'];
  for (const [id, requirement] of Object.entries(plan.requirements)) {
    if (biosPlatforms.includes(requirement.platform) && ['emulatorjs', 'pcsx2'].includes(requirement.engine)) {
      assert.ok(requirement.requires.some((item) => item.id === 'bios'), `${id}: no BIOS item for ${requirement.platform}`);
    }
  }
});

test('the evidence module holds the re-judged statuses', () => {
  assert.ok(evidenceText.includes('export const AUDIT = {'));
  assert.ok(evidenceText.includes('"ran": true'));
  assert.ok(evidenceText.includes(`"fullyPlayable": ${plan.after.FULLY_PLAYABLE_IN_AIGAMERIA}`));
  assert.ok(evidenceText.includes(`"withLimitations": ${plan.after.PLAYABLE_WITH_LIMITATIONS}`));
  assert.ok(evidenceText.includes('export function auditShowable('));
  for (const one of plan.upgraded) {
    assert.ok(evidenceText.includes(`"${one.id}": {`), `${one.id} is not in the evidence`);
  }
});
