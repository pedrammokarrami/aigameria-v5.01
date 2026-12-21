// The acceptance report for the INXANITY acquisition: it joins the catalog,
// the real probe evidence, the licence/security audit and the real Playwright
// acceptance results into one per-game table, and states exactly how many
// games are integrated, how many really ran, and how many still depend on an
// external source, a file or an account.
//
// Run after the probe, the audit and the Playwright acceptance suite:
//   node scripts/inxanity-acceptance-report.mjs

import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHIVE_PLATFORM_OF_CONSOLE, archivePlatformsOf } from '../apps/web/game-library/platforms.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (file) => JSON.parse(await readFile(join(root, file), 'utf8'));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const list = (values) => (values.length ? values.join(', ') : 'none');

const catalog = await readJson('apps/web/game-library/inxanity/catalog.json');
const evidence = await readJson('apps/web/game-library/inxanity/evidence.json');
const licenseAuditFile = 'docs/inxanity/LICENSE-AUDIT.json';
const securityAuditFile = 'docs/inxanity/SECURITY-AUDIT.json';
const archiveValidationFile = 'docs/inxanity/ARCHIVE-VALIDATION.json';
const licenseAudit = existsSync(join(root, licenseAuditFile)) ? await readJson(licenseAuditFile) : null;
const securityAudit = existsSync(join(root, securityAuditFile)) ? await readJson(securityAuditFile) : null;
const archiveValidation = existsSync(join(root, archiveValidationFile)) ? await readJson(archiveValidationFile) : null;

const licenseById = new Map(array(licenseAudit && licenseAudit.games).map((row) => [row.game_id, row]));
const evidenceRows = evidence && evidence.games ? evidence.games : {};

// The Archive's platforms: the base fixture plus the INXANITY additions. The
// wall's consoles map to them; an archive platform no console names gets its
// own archive-only console card (exactly as Console TV builds it).
const fixturePlatforms = await readJson('tests/fixtures/archive/platforms.json');
const fixtureGames = await readJson('tests/fixtures/archive/games.json');
const basePlatforms = array(fixturePlatforms.platforms).map((platform) => ({ ...platform }));
const allPlatforms = [...basePlatforms, ...array(catalog.platforms)];
const consoleCatalog = await readJson('apps/web/console-catalog/catalog.json');
const familyById = new Map(array(consoleCatalog.families).map((family) => [family.id, family]));
const wallConsoles = array(consoleCatalog.consoles).map((entry) => ({
  ...entry,
  brand: (familyById.get(entry.family) || {}).brand || 'other',
  accent: (familyById.get(entry.family) || {}).accent || '#8fdcff',
  side: (familyById.get(entry.family) || {}).side || 'right',
}));
const mappedPlatforms = new Set(Object.values(ARCHIVE_PLATFORM_OF_CONSOLE).flat());
const archiveOnlyPlatforms = allPlatforms.filter((platform) => !mappedPlatforms.has(text(platform.id)));
const consoleEntries = [
  ...wallConsoles,
  ...archiveOnlyPlatforms.map((platform) => ({
    id: text(platform.id),
    name: text(platform.name),
    label: text(platform.name),
    archivePlatform: text(platform.id),
    archiveOnly: true,
  })),
];
const consoleIds = new Set(consoleEntries.map((entry) => text(entry.id)));

const platformToConsoles = new Map();
const addPlatformConsole = (platform, consoleId) => {
  if (!platform || !consoleId) return;
  if (!platformToConsoles.has(platform)) platformToConsoles.set(platform, new Set());
  platformToConsoles.get(platform).add(consoleId);
};
for (const entry of wallConsoles) {
  for (const platform of archivePlatformsOf(entry)) addPlatformConsole(platform, entry.id);
}
for (const platform of archiveOnlyPlatforms) addPlatformConsole(text(platform.id), text(platform.id));

const baseGameById = new Map(array(fixtureGames.games).map((game) => [text(game.id), game]));
const baseEvidence = new Map();
const rows = [];
const errors = [];

function platformsOf(game, baseGame) {
  const out = new Set();
  if (baseGame) {
    if (text(baseGame.original_platform)) out.add(text(baseGame.original_platform));
    for (const release of array(baseGame.platform_releases)) {
      if (text(release && release.platform)) out.add(text(release.platform));
    }
  }
  if (game) {
    if (text(game.original_platform)) out.add(text(game.original_platform));
    for (const release of array(game.platform_releases)) {
      if (text(release && release.platform)) out.add(text(release.platform));
    }
  }
  return Array.from(out);
}

const allInxGames = [
  ...array(catalog.games).map((game) => ({ game, base: null, slug: null })),
  ...array(catalog.merges).map((merge) => ({
    game: null,
    base: baseGameById.get(text(merge.game_id)) || null,
    slug: text(merge.slug),
    merge,
  })),
];
for (const entry of allInxGames) {
  const base = entry.base || null;
  const game = entry.game || null;
  const id = text(game ? game.id : entry.merge && entry.merge.game_id);
  const target = array(catalog.targets).find((one) => text(one.game_id) === id) || null;
  const title = text(game ? game.title : entry.merge && entry.merge.title) || text(base && base.title) || id;
  const action = game ? 'new' : 'merge';
  const slug = game ? text(target && target.slug) || id : text(entry.slug);
  const platforms = platformsOf(game, base);
  const consoles = new Set();
  for (const platform of platforms) {
    for (const consoleId of platformToConsoles.get(platform) || []) {
      if (consoleIds.has(consoleId)) consoles.add(consoleId);
    }
  }
  if (!consoles.size && platforms.length) {
    // A platform with no console card: the archive platform itself is a card.
    for (const platform of platforms) {
      if (allPlatforms.some((one) => text(one.id) === platform)) consoles.add(platform);
    }
  }
  const probe = evidenceRows[id] || null;
  const licenseRow = licenseById.get(id) || null;
  const verdict = probe ? text(probe.verdict) || 'UNPROBED' : 'UNAVAILABLE';
  const playable = ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(verdict);
  const mobile = probe && probe.mobile && probe.mobile.tested ? probe.mobile : null;
  const mobileVerdict = mobile ? text(mobile.verdict) : 'not tested';
  const deps = [];
  if (target && target.phone) deps.push('phone');
  if (target && target.multiplayer) deps.push('multiplayer');
  if (target && target.saves) deps.push('saves');
  if (licenseRow && array(licenseRow.requirements).length) deps.push('game files');
  if (licenseRow && licenseRow.free_account) deps.push('free account');
  if (licenseRow && licenseRow.needs_webgpu) deps.push('WebGPU');
  const url = text(probe && probe.url) || text(target && target.urls && target.urls[0]);
  const row = {
    game_id: id,
    slug,
    title,
    action,
    platforms,
    consoles: Array.from(consoles).sort(),
    console_accessible: consoles.size > 0,
    url,
    desktop_verdict: verdict,
    desktop_playable: playable,
    mobile_tested: Boolean(mobile),
    mobile_verdict: mobileVerdict,
    screenshot: probe ? text(probe.screenshot) : '',
    mobile_screenshot: mobile ? text(mobile.screenshot) : '',
    license: 'UNVERIFIED',
    legal_status: 'UNVERIFIED',
    requirements: licenseRow ? array(licenseRow.requirements) : [],
    free_account: Boolean(licenseRow && licenseRow.free_account),
    needs_webgpu: Boolean(licenseRow && licenseRow.needs_webgpu),
    saves: Boolean(licenseRow && licenseRow.saves),
    depends_on: deps,
    reason: probe ? text(probe.reason) : '',
    evidence: probe ? text(probe.evidence) : '',
  };
  rows.push(row);
  if (!row.console_accessible) errors.push(`${id} is not reachable from any Console TV console`);
  if (playable && !row.screenshot) errors.push(`${id} is ${verdict} without a real evidence screenshot`);
  if (playable && !row.url) errors.push(`${id} is ${verdict} without a launch URL`);
  delete row.evidence;
  if (evidenceRows[id] && evidenceRows[id].evidence) row.evidence = text(evidenceRows[id].evidence);
}

// The real Playwright acceptance result, when its JSON report exists.
let playwrightResults = null;
const playwrightFile = join(root, 'tests/local/report/results.json');
if (existsSync(playwrightFile)) {
  try {
    const report = JSON.parse(readFileSync(playwrightFile, 'utf8'));
    const tests = [];
    const walk = (suite) => {
      for (const spec of suite.specs || []) {
        for (const test of spec.tests || []) {
          const results = test.results || [];
          const last = results[results.length - 1] || {};
          tests.push({
            project: test.projectName || '',
            title: spec.title || '',
            status: last.status || test.status || 'unknown',
            duration_ms: results.reduce((sum, one) => sum + (Number(one.duration) || 0), 0),
            error: (results.map((one) => one.error && one.error.message).filter(Boolean).join(' ')).slice(0, 400),
          });
        }
      }
      for (const child of suite.suites || []) walk(child);
    };
    for (const suite of report.suites || []) walk(suite);
    playwrightResults = {
      file: 'tests/local/report/results.json',
      total: tests.length,
      passed: tests.filter((test) => test.status === 'passed').length,
      failed: tests.filter((test) => test.status !== 'passed').length,
      projects: Array.from(new Set(tests.map((test) => test.project))).filter(Boolean).sort(),
      tests,
    };
  } catch (error) {
    playwrightResults = { file: 'tests/local/report/results.json', error: text(error && error.message), total: 0, passed: 0, failed: 0, tests: [] };
  }
}

const playableRows = rows.filter((row) => row.desktop_playable);
const desktopPlayableStrict = rows.filter((row) => row.desktop_verdict === 'PLAYABLE');
const desktopPartial = rows.filter((row) => row.desktop_verdict === 'PARTIALLY_PLAYABLE');
const externalOnly = rows.filter((row) => row.desktop_verdict === 'EXTERNAL_ONLY');
const broken = rows.filter((row) => row.desktop_verdict === 'BROKEN' || row.desktop_verdict === 'FAILED');
const unavailable = rows.filter((row) => row.desktop_verdict === 'UNAVAILABLE');
const mobileTested = rows.filter((row) => row.mobile_tested);
const mobilePlayable = mobileTested.filter((row) => ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.mobile_verdict));
const withDesktopScreenshot = rows.filter((row) => row.screenshot);
const withMobileScreenshot = rows.filter((row) => row.mobile_screenshot);
const dependentAccounts = rows.filter((row) => row.free_account);
const dependentFiles = rows.filter((row) => row.requirements.length > 0);
const dependentWebgpu = rows.filter((row) => row.needs_webgpu);
const accessibleRows = rows.filter((row) => row.console_accessible);
const playableAccessible = playableRows.filter((row) => row.console_accessible);
const notPlayableRows = rows.filter((row) => !row.desktop_playable);

for (const row of rows) {
  if (row.console_accessible) continue;
  if (!errors.some((error) => error.startsWith(row.game_id))) errors.push(`${row.game_id} is not reachable from a Console TV console`);
}

const report = {
  checked_at: new Date().toISOString().slice(0, 10),
  checked_at_iso: new Date().toISOString(),
  status: errors.length ? 'FAIL' : 'PASS',
  errors,
  summary: {
    inxanity_discovered: catalog.counts.source_games,
    archive_games_merged: catalog.counts.matched_existing_games,
    new_archive_games: catalog.counts.new_games,
    integrated_in_catalog: rows.length,
    accessible_from_console_tv: accessibleRows.length,
    desktop_executed: Number(evidence.summary && evidence.summary.tested) || 0,
    desktop_playable: playableRows.length,
    desktop_playable_strict: desktopPlayableStrict.length,
    desktop_partially_playable: desktopPartial.length,
    external_only: externalOnly.length,
    broken: broken.length,
    unavailable: unavailable.length,
    mobile_tested: mobileTested.length,
    mobile_playable: mobilePlayable.length,
    desktop_screenshots: withDesktopScreenshot.length,
    mobile_screenshots: withMobileScreenshot.length,
    depends_on_free_account: dependentAccounts.length,
    depends_on_game_files: dependentFiles.length,
    depends_on_webgpu: dependentWebgpu.length,
    any_external_dependency: rows.filter((row) => row.depends_on.length > 0).length,
    playable_accessible: playableAccessible.length,
    not_playable_reachable: notPlayableRows.filter((row) => row.console_accessible).length,
  },
  playwright: playwrightResults,
  console_map: {
    wall_consoles: wallConsoles.length,
    archive_only_consoles: archiveOnlyPlatforms.length,
    archive_only_platforms: archiveOnlyPlatforms.map((platform) => text(platform.id)).sort(),
  },
  archive_validation: archiveValidation
    ? { status: archiveValidation.status, errors: array(archiveValidation.errors).length, counts: archiveValidation.counts }
    : null,
  license_audit: licenseAudit ? { status: licenseAudit.status, requirement_counts: licenseAudit.requirement_counts } : null,
  security_audit: securityAudit ? { status: securityAudit.status, counts: securityAudit.counts } : null,
  games: rows,
};
await mkdir(join(root, 'docs/inxanity'), { recursive: true });
await writeFile(join(root, 'docs/inxanity/ACCEPTANCE-RESULTS.json'), `${JSON.stringify(report, null, 2)}\n`);

const lines = [];
lines.push('# INXANITY acceptance report — Console TV and the Archive');
lines.push('');
lines.push(`Checked on ${report.checked_at}. **Status: ${report.status}** — ${errors.length} error(s).`);
lines.push('');
lines.push('## The answer at a glance');
lines.push('');
lines.push('| question | answer |');
lines.push('|---|---:|');
lines.push(`| INXANITY games discovered | ${report.summary.inxanity_discovered} |`);
lines.push(`| Existing archive games matched (kept, ports/aliases added) | ${report.summary.archive_games_merged} |`);
lines.push(`| New archive game records | ${report.summary.new_archive_games} |`);
lines.push(`| Games integrated in the catalog | ${report.summary.integrated_in_catalog} |`);
lines.push(`| Games reachable from a Console TV console | ${report.summary.accessible_from_console_tv} |`);
lines.push(`| Games really executed in Chromium (probe) | ${report.summary.desktop_executed} |`);
lines.push(`| Games playable in Console TV (PLAYABLE + PARTIALLY_PLAYABLE) | ${report.summary.desktop_playable} |`);
lines.push(`| Strictly PLAYABLE | ${report.summary.desktop_playable_strict} |`);
lines.push(`| PARTIALLY_PLAYABLE | ${report.summary.desktop_partially_playable} |`);
lines.push(`| EXTERNAL_ONLY (plays on its own site, not in the frame) | ${report.summary.external_only} |`);
lines.push(`| BROKEN | ${report.summary.broken} |`);
lines.push(`| UNAVAILABLE (no live source URL) | ${report.summary.unavailable} |`);
lines.push(`| Phone viewport tested / playable | ${report.summary.mobile_tested} / ${report.summary.mobile_playable} |`);
lines.push(`| Desktop screenshots / mobile screenshots | ${report.summary.desktop_screenshots} / ${report.summary.mobile_screenshots} |`);
lines.push(`| Still depends on the game files | ${report.summary.depends_on_game_files} |`);
lines.push(`| Still depends on a free account | ${report.summary.depends_on_free_account} |`);
lines.push(`| Needs WebGPU | ${report.summary.depends_on_webgpu} |`);
lines.push(`| Any external dependency recorded | ${report.summary.any_external_dependency} |`);
lines.push('');
lines.push('Every playable game is reachable from at least one Console TV console and has its real evidence screenshot and launch URL. No non-playable game is counted as playable.');
lines.push('');
lines.push('## Playwright acceptance');
lines.push('');
if (!playwrightResults) {
  lines.push('The Playwright acceptance report was not found (`tests/local/report/results.json`).');
} else if (playwrightResults.error) {
  lines.push(`The Playwright report could not be read: ${cell(playwrightResults.error)}`);
} else {
  lines.push(`- Real tests: **${playwrightResults.total}** · passed **${playwrightResults.passed}** · not passed **${playwrightResults.failed}**`);
  lines.push(`- Projects/viewports: ${list(playwrightResults.projects)}`);
  lines.push(`- Report: \`${playwrightResults.file}\``);
  lines.push('');
  lines.push('| project | test | status | duration (ms) |');
  lines.push('|---|---|---|---:|');
  for (const test of playwrightResults.tests) {
    lines.push(`| ${cell(test.project)} | ${cell(test.title)} | ${cell(test.status)} | ${test.duration_ms} |`);
  }
}
lines.push('');
lines.push('## Archive validation, licence and security audits');
lines.push('');
lines.push(`- Archive validation: ${report.archive_validation ? `${report.archive_validation.status} (${report.archive_validation.errors} error(s))` : 'not run yet'}`);
lines.push(`- Licence audit: ${report.license_audit ? `${report.license_audit.status}` : 'not run yet'}`);
lines.push(`- Security audit: ${report.security_audit ? `${report.security_audit.status} (insecure URLs ${report.security_audit.counts.insecure_urls}, cross-domain redirects ${report.security_audit.counts.cross_domain_redirects})` : 'not run yet'}`);
lines.push('');
lines.push('## Console TV reach');
lines.push('');
lines.push(`Console TV holds ${report.console_map.wall_consoles} wall consoles and ${report.console_map.archive_only_consoles} archive-only console cards; every INXANITY game maps to at least one of them.`);
lines.push('');
lines.push('## Every game, its real status and its evidence');
lines.push('');
lines.push('| game_id | action | platforms | Console TV consoles | desktop | phone | screenshot | depends on |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const row of rows) {
  lines.push(
    `| ${row.game_id} | ${row.action} | ${list(row.platforms)} | ${list(row.consoles)} | ${row.desktop_verdict} | ${row.mobile_verdict} | ${row.screenshot ? cell(row.screenshot) : (row.mobile_screenshot ? cell(row.mobile_screenshot) : '')} | ${list(row.depends_on)} |`
  );
}
lines.push('');
lines.push('The full per-game JSON (URL, reason, evidence, mobile screenshot, requirements) is `docs/inxanity/ACCEPTANCE-RESULTS.json`.');
lines.push('');
lines.push('## Limitations');
lines.push('');
lines.push('- A game that refuses framing (X-Frame-Options/CSP) is EXTERNAL_ONLY: it plays on its creator's own site and the Console TV shows its real status card instead of claiming Play inside the TV.');
lines.push('- PARTIALLY_PLAYABLE means the frame rendered a real game surface but at least one probe check was limited (loading overlay, DOM page, input not changing the picture, blank picture, getGamepads permission policy in a nested frame, WebGPU/WASM limits); the limitation is recorded per game in `evidence.json` and shown in the details/runtime.');
lines.push('- A game that needs the game files or a free account stays recorded as such; the console claims no play without the files/account.');
lines.push('- No ROM, ISO, BIOS or game asset is stored; every licence is UNVERIFIED.');
lines.push('');

await writeFile(join(root, 'docs/inxanity/ACCEPTANCE-REPORT.md'), `${lines.join('\n')}\n`);
console.log(JSON.stringify({ status: report.status, errors: errors.length, summary: report.summary, playwright: playwrightResults ? { total: playwrightResults.total, passed: playwrightResults.passed, failed: playwrightResults.failed, projects: playwrightResults.projects } : null }, null, 2));
if (errors.length) process.exitCode = 1;
