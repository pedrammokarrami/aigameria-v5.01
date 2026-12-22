#!/usr/bin/env node
// Builds the Console Integration audit report from the real Playwright runs
// on desktop, Pixel 7 and iPhone 13. It never invents a value: every count
// comes from docs/console-platform-audit/<project>.json written by the audit.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const DIR = join(ROOT, 'docs/console-platform-audit');
const PROJECTS = ['desktop', 'pixel-7', 'iphone-13'];

const read = async (file) => JSON.parse(await readFile(file, 'utf8'));
const write = async (file, value) => {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};

const runs = [];
const errors = [];
for (const project of PROJECTS) {
  try {
    const run = await read(join(DIR, `${project}.json`));
    runs.push(run);
    if (run.archive_source !== 'snapshot') errors.push(`${project}: archive source is ${run.archive_source}`);
    if (run.problems.archive_error) errors.push(`${project}: archive error ${run.problems.archive_error}`);
    if (run.counts.archive_platforms !== 40) errors.push(`${project}: platforms ${run.counts.archive_platforms}`);
    if (run.counts.platforms_covered !== 40) errors.push(`${project}: covered platforms ${run.counts.platforms_covered}`);
    if (run.counts.archive_games !== 332) errors.push(`${project}: games ${run.counts.archive_games}`);
    if (run.counts.accessible_games !== 332) errors.push(`${project}: accessible ${run.counts.accessible_games}`);
    if (run.counts.stores !== run.counts.consoles) errors.push(`${project}: stores ${run.counts.stores} != consoles ${run.counts.consoles}`);
    for (const key of ['missing_platforms', 'missing_accessible', 'store_mismatches', 'runtime_problems', 'fake_play_labels', 'unembedded_probe_rows', 'page_errors']) {
      if (Array.isArray(run.problems[key]) && run.problems[key].length) {
        errors.push(`${project}: ${key} has ${run.problems[key].length} problem(s): ${run.problems[key].slice(0, 3).join('; ')}`);
      }
    }
  } catch (error) {
    errors.push(`${project}: report missing (${error.message})`);
  }
}

const storeKindsAcrossProjects = {};
for (const run of runs) {
  for (const [kind, count] of Object.entries(run.store_kinds || {})) {
    storeKindsAcrossProjects[kind] = Math.max(storeKindsAcrossProjects[kind] || 0, Number(count) || 0);
  }
}
const first = runs[0] || null;
const aggregate = {
  schema: 'aigameria.console-platform-audit.report/1',
  at: new Date().toISOString(),
  status: errors.length ? 'FAIL' : 'PASS',
  errors,
  projects: runs.map((run) => ({
    project: run.project,
    at: run.at,
    archive_source: run.archive_source,
    counts: run.counts,
    store_kinds: run.store_kinds,
    store_kinds_totals: run.store_kinds_totals,
    runtime_counts: run.runtime_counts,
    problems: run.problems
  })),
  summary: first
    ? {
        archive_games: first.counts.archive_games,
        archive_platforms: first.counts.archive_platforms,
        platforms_covered: first.counts.platforms_covered,
        consoles: first.counts.consoles,
        stores: first.counts.stores,
        store_games_total: first.counts.store_games_total,
        accessible_games: first.counts.accessible_games,
        store_kinds: storeKindsAcrossProjects,
        runtime_counts: first.runtime_counts,
        projects_run: runs.map((run) => run.project),
        projects_expected: PROJECTS
      }
    : null,
  platform_coverage: first ? first.platforms : [],
  stores_by_project: Object.fromEntries(runs.map((run) => [run.project, run.stores]))
};
await write(join(DIR, 'PLATFORM-AUDIT.json'), aggregate);

const lines = [
  '# Console Integration audit — all 40 platforms and every store',
  '',
  `- Status: **${aggregate.status}** (${errors.length} error(s))`,
  `- Run at: ${aggregate.at}`,
  '- Source: real Archive `main/api/v1` read by Console TV through `/api/catalog/archive` (`ARCHIVE_LIVE=1`).',
  '- Projects: desktop, Pixel 7 (Android), iPhone 13.',
  '',
  '## Summary',
  '',
  '| metric | count |',
  '|---|---:|',
  `| Archive games | ${first ? first.counts.archive_games : '—'} |`,
  `| Archive platforms | ${first ? first.counts.archive_platforms : '—'} |`,
  `| Platforms mapped to Console TV consoles | ${first ? first.counts.platforms_covered : '—'} |`,
  `| Console TV consoles / stores audited | ${first ? `${first.counts.consoles} / ${first.counts.stores}` : '—'} |`,
  `| Archive games reachable from a console | ${first ? first.counts.accessible_games : '—'} |`,
  `| Store games loaded from the real Archive | ${first ? first.counts.store_games_total : '—'} |`,
  '',
  '## Store kinds audited',
  '',
  '| store kind | consoles |',
  '|---|---:|',
  ...Object.entries(storeKindsAcrossProjects).sort().map(([kind, count]) => `| ${kind} | ${count} |`),
  '',
  '## Runtime labels (every game)',
  '',
  '| runtime result | games |',
  '|---|---:|',
  ...(first
    ? Object.entries(first.runtime_counts).sort().map(([kind, count]) => `| ${kind} | ${count} |`)
    : []),
  '',
  '## Platform coverage (all 40)',
  '',
  '| platform | name | consoles | games |',
  '|---|---|---|---:|',
  ...(first
    ? first.platforms.map(
        (row) => `| ${row.id} | ${String(row.name || '').replace(/\|/g, '/')} | ${row.consoles.join(', ') || '—'} | ${row.games} |`
      )
    : []),
  '',
  '## Project reports',
  '',
  ...runs.map(
    (run) =>
      `- ${run.project}: ${run.counts.available_games || run.counts.accessible_games} accessible, ${run.counts.stores} stores, ${run.counts.consoles} consoles, problems: ${Object.values(run.problems).flat().filter(Boolean).length}`
  ),
  '',
  '## Checks',
  '',
  '- Every Archive platform maps to at least one Console TV console (40/40).',
  '- Every Archive game is reachable from a console (332/332).',
  '- Every Console TV store reads the real Archive API and holds exactly the games of its own platforms (or its honest empty message).',
  '- Every game Play label matches its real probe evidence: an embedded game is exactly innerStatus-playable, and every other game says Not playable in AIGAMERIA.',
  '- The launch test opens the real PES 6 probe URL through Console TV with its runtime card, loading element, fullscreen button, touch context on phones and Back.',
  '',
  '## Errors',
  '',
  ...(errors.length ? errors.map((error) => `- ${error}`) : ['None.']),
  ''
];
await writeFile(join(DIR, 'PLATFORM-AUDIT.md'), lines.join('\n'), 'utf8');

console.log(JSON.stringify({ status: aggregate.status, errors: errors.length, summary: aggregate.summary }, null, 2));
if (errors.length) process.exit(1);
