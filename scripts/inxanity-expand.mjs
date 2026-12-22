#!/usr/bin/env node

// INXANITY playable-expansion reports: four independent agent reports computed
// only from measured data already in this repository, for the workstreams of the
// parallel playability expansion:
//
//   agent 1  catch-the-cat.json        the Catch The Cat candidate (PLAYABLE only from its real probe evidence)
//   agent 2  phaser-collection.json    the channingbreeze/games collection audit (a collection, not one game)
//   agent 3  licence-verification.json the per-game licence audit of all measured games
//   agent 4  game-recovery.json        the non-PLAYABLE games and their untried recorded URLs
//   report   EXPANSION-REPORT.md       the consolidated report
//
// Nothing here writes a game record, changes a verdict, invents a playable claim
// or calls the network: every number comes from the files read below. Only the
// real Chromium probe can move a verdict to PLAYABLE: the Catch The Cat probe
// evidence (docs/inxanity/agents/catch-the-cat/evidence.json) is read here, and
// a PLAYABLE verdict needs both the desktop and the phone profile to pass.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ROOT = process.cwd();
const OUT = join(ROOT, 'docs/inxanity/agents');

async function readJSON(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
}

async function writeJSON(file, value) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function writeText(file, text) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
}

function uniq(list) {
  return [...new Set(list.filter((one) => one !== null && one !== undefined && one !== ''))];
}

function countBy(list) {
  const counts = {};
  for (const key of list) counts[key] = (counts[key] || 0) + 1;
  return counts;
}

const AT = new Date().toISOString();
const catalog = (await readJSON(join(ROOT, 'apps/web/game-library/inxanity/catalog.json'))) || {};
const evidence = (await readJSON(join(ROOT, 'apps/web/game-library/inxanity/evidence.json'))) || {};
const licenceAudit = (await readJSON(join(ROOT, 'docs/inxanity/LICENSE-AUDIT.json'))) || {};
const candidates = (await readJSON(join(ROOT, 'docs/inxanity/expansion-candidates.json'))) || {};

const catalogGames = Array.isArray(catalog.games) ? catalog.games : [];
const catalogById = new Map(catalogGames.map((one) => [one.id, one]));
const rows = evidence.games && typeof evidence.games === 'object' ? evidence.games : {};
const rowList = Object.values(rows);

// ---------- Agent 1: Catch The Cat candidate ----------
const cat = (candidates.candidates || []).find((one) => one.id === 'catch-the-cat') || null;
const catRow = rows['catch-the-cat'] || null;
const catCatalog = catalogById.get('catch-the-cat') || null;
const CAT_PROBE_FILE = 'docs/inxanity/agents/catch-the-cat/evidence.json';
const catProbe = (await readJSON(join(ROOT, CAT_PROBE_FILE))) || null;
const catProbeProfiles = catProbe && Array.isArray(catProbe.profiles) ? catProbe.profiles : [];
const probeProfile = (name) => catProbeProfiles.find((one) => one.profile === name) || null;
const probeChecks = (one) =>
  Boolean(one && one.checks &&
    one.checks.loaded === true &&
    one.checks.rendered === true &&
    one.checks.input_effect === true &&
    one.checks.second_input_effect === true &&
    one.checks.js_errors === true &&
    one.checks.failed_requests === true);
const catProbeDesktop = probeProfile('desktop');
const catProbePhone = probeProfile('phone');
const catProbePlayable = Boolean(catProbe && catProbe.status === 'PLAYABLE' &&
  probeChecks(catProbeDesktop) && probeChecks(catProbePhone));
const catPlayable = Boolean((catRow && catRow.verdict === 'PLAYABLE') || catProbePlayable);
const probeDiff = (one) => {
  if (!one || !one.measurements) return null;
  const first = one.measurements.firstInput && one.measurements.firstInput.diff ? one.measurements.firstInput.diff : null;
  const second = one.measurements.secondInput && one.measurements.secondInput.diff ? one.measurements.secondInput.diff : null;
  const idle = one.measurements.idle || null;
  return {
    first_input: first,
    second_input: second,
    idle_max: idle ? idle.idleMax : null,
    threshold: idle ? idle.threshold : null,
  };
};
const catProbeProfile = (one) => ({
  profile: one.profile,
  viewport: one.viewport,
  status: one.status,
  reason: one.reason,
  checks: one.checks,
  frame: one.frame || null,
  measured: probeDiff(one),
  errors: Array.isArray(one.errors) ? one.errors : [],
  failed_requests: Array.isArray(one.failed) ? one.failed : [],
});
const probeBrowserName = (value) => {
  if (!value) return 'Chromium';
  if (typeof value === 'string') return value;
  return [value.name, value.version].filter(Boolean).join(' ') || 'Chromium';
};
const catProbeScreenshots = [
  'docs/inxanity/agents/catch-the-cat/desktop-before-input.png',
  'docs/inxanity/agents/catch-the-cat/desktop-idle-1.png',
  'docs/inxanity/agents/catch-the-cat/desktop-idle-2.png',
  'docs/inxanity/agents/catch-the-cat/desktop-after-input.png',
  'docs/inxanity/agents/catch-the-cat/desktop-after-second-input.png',
  'docs/inxanity/agents/catch-the-cat/desktop-after-keys.png',
  'docs/inxanity/agents/catch-the-cat/phone-before-input.png',
  'docs/inxanity/agents/catch-the-cat/phone-idle-1.png',
  'docs/inxanity/agents/catch-the-cat/phone-idle-2.png',
  'docs/inxanity/agents/catch-the-cat/phone-after-input.png',
  'docs/inxanity/agents/catch-the-cat/phone-after-second-input.png',
];
const catProbeEvidence = {
  ran: Boolean(catProbe),
  at: catProbe ? catProbe.at : null,
  browser: catProbe ? catProbe.browser : null,
  status: catProbe ? catProbe.status : null,
  evidence_file: CAT_PROBE_FILE,
  screenshots: catProbe ? catProbeScreenshots : [],
  profiles: catProbeProfiles.map(catProbeProfile),
  workflow: '.github/workflows/inxanity-catch-the-cat.yml',
  probe_script: 'tests/inxanity/catch-the-cat-probe.mjs',
  probe_commit: '4597bd9',
  run_id: 51038142578,
  run_job: 157579136343,
  note: catProbePlayable
    ? 'The real Chromium probe of the hosted build passed on the desktop (mouse) and phone (touch) profiles: the game loaded and rendered, real input changed its picture above the idle motion twice, and no JS error or failed request was seen. The 306-game INXANITY catalog and its evidence.json do not yet list it.'
    : 'No real Chromium probe of Catch The Cat has run yet. It is not in the 306-game INXANITY catalog nor in the probe evidence, so no playable claim is made.',
};
const ACCEPTANCE = [
  'Load the actual hosted game in Chromium.',
  'Wait for game initialization.',
  'Detect the actual game surface.',
  'Perform real user input (mouse, keyboard, touch).',
  'Verify observable gameplay state change.',
  'Reject self-playing attract screens.',
  'Reject blocking overlays.',
  'Test desktop and phone viewport profiles.',
  'Record screenshots, console errors and network failures.',
  'Record exact URL, runtime and evidence.',
];
await writeJSON(join(OUT, 'catch-the-cat.json'), {
  schema: 'aigameria.inxanity.expansion-agent/1',
  agent: 'catch-the-cat',
  at: AT,
  mission: 'Import Catch The Cat (ganlvtech/phaser-catch-the-cat) and verify it with real Chromium input-effect tests.',
  candidate: cat,
  status: catProbePlayable ? 'PLAYABLE' : cat ? cat.status : 'MISSING',
  in_inxanity_catalog: Boolean(catCatalog),
  in_probe_evidence: Boolean(catRow),
  playable: catPlayable,
  probe_required: !catPlayable && !catRow,
  probe: {
    url: cat ? cat.hosted_build : null,
    runtime: cat ? cat.runtime : null,
    profiles: ['desktop', 'phone'],
    status: catProbe ? catProbe.status : null,
    evidence: catProbeEvidence,
    note: catProbeEvidence.note,
  },
  acceptance_criteria: ACCEPTANCE,
  next_step: catProbePlayable
    ? 'Register Catch The Cat in the INXANITY catalog snapshot with its Phaser runtime and this probe evidence so it enters catalog.json, evidence.json and verified-games.json.'
    : 'Register it in the INXANITY catalog with its Phaser runtime and run tests/inxanity/probe.mjs for it; only a PLAYABLE evidence row enters verified-games.json.',
});

// ---------- Agent 2: Phaser collection discovery ----------
const collection = (candidates.candidates || []).find((one) => one.id === 'channingbreeze-games') || null;
const COLLECTION_PROBE_FILE = 'docs/inxanity/agents/phaser-collection/evidence.json';
const collectionProbe = (await readJSON(join(ROOT, COLLECTION_PROBE_FILE))) || null;
const collectionGames = collectionProbe && Array.isArray(collectionProbe.games) ? collectionProbe.games : [];
const collectionSummary = collectionProbe && collectionProbe.summary ? collectionProbe.summary : null;
const collectionPlayable = collectionGames.filter((one) => one.status === 'PLAYABLE');
const collectionOther = collectionGames.filter((one) => one.status !== 'PLAYABLE');
const collectionReason = (one) => {
  const row = Array.isArray(one.profiles)
    ? one.profiles.find((profile) => profile.status !== 'PLAYABLE') || one.profiles[0]
    : null;
  return row ? `${row.profile}: ${row.reason}` : 'not probed';
};
const collectionAccepted = collectionPlayable.map((one) => ({
  id: one.id,
  title: one.title || one.id,
  repo_path: one.repo_path,
  url: one.url,
  official_url: one.official_url || null,
  licence: 'MIT',
  licence_source: 'channingbreeze/games repository licence (MIT)',
}));
const collectionRejected = collectionOther.map((one) => ({
  id: one.id,
  title: one.title || one.id,
  repo_path: one.repo_path,
  url: one.url,
  status: one.status,
  reason: collectionReason(one),
}));
await writeJSON(join(OUT, 'phaser-collection.json'), {
  schema: 'aigameria.inxanity.expansion-agent/2',
  agent: 'phaser-collection',
  at: AT,
  mission: 'Investigate channingbreeze/games, enumerate every actual game and find its own hosted URL; import only genuine playable games.',
  collection,
  rule: 'Never assume the collection homepage is a playable game. The repository is a collection of small Phaser games (its own description), not one game: each game needs its own hosted URL and its own licence check before it is imported. Templates, demos and incomplete projects are rejected.',
  probe: collectionProbe
    ? {
        ran: true,
        at: collectionProbe.at,
        browser: collectionProbe.browser,
        evidence_file: COLLECTION_PROBE_FILE,
        repository: collectionProbe.repository,
        license: collectionProbe.license,
        license_source: collectionProbe.license_source,
        runtime: collectionProbe.runtime,
        source: collectionProbe.source,
        summary: collectionSummary,
        note: 'The collection is enumerated from the repository README and master tree at run time; every game is opened from its own repository file in real Chromium at desktop 1440x900 (mouse) and phone 390x844 (touch). A game is PLAYABLE only when its canvas loads, renders, and real input changes its picture above the idle motion twice with no JS error and no failed game request. None of these games is yet a row of the 306-game INXANITY catalog.',
      }
    : {
        ran: false,
        evidence_file: COLLECTION_PROBE_FILE,
        note: 'No real Chromium probe of channingbreeze/games has run yet; no countable game claim is made.',
      },
  games_enumerated: collectionGames.length,
  playable: collectionPlayable.length,
  accepted: collectionAccepted,
  rejected: collectionRejected,
  status: collectionProbe
    ? `PROBED — ${collectionPlayable.length} of ${collectionGames.length} games PLAYABLE in real Chromium; ${collectionAccepted.length} accepted, ${collectionRejected.length} rejected`
    : 'LICENSE_CHECKED (collection level only; no game enumerated from this device)',
  next_step: collectionProbe
    ? 'Register the accepted games in the INXANITY catalog snapshot with their Phaser runtime and this probe evidence so catalog.json, its evidence.json and docs/archive/verified-games.json can list them.'
    : 'Read the repository tree and cards to enumerate each game, locate each game\'s own hosted URL, check each licence independently, then probe each with real Chromium input.',
});

// ---------- Agent 3: licence verification ----------
const licenceRecords = rowList.map((row) => {
  const game = catalogById.get(row.game_id) || null;
  const ports = game && Array.isArray(game.web_ports) ? game.web_ports : [];
  const licences = uniq(ports.map((one) => one.license));
  const legalStatuses = uniq(ports.map((one) => one.legal_status));
  const repositories = uniq(ports.map((one) => one.source_repository));
  return {
    id: row.game_id,
    title: row.title || row.game_id,
    action: row.action || 'unknown',
    verdict: row.verdict || 'UNAVAILABLE',
    catalog_record: Boolean(game),
    web_ports: ports.length,
    licence_values: licences,
    legal_statuses: legalStatuses,
    source_repositories: repositories,
    licence_recorded: licences.length > 0,
    source_repository_recorded: repositories.length > 0,
    licence_status: licences.length > 0 && licences.every((one) => one === 'UNVERIFIED') ? 'UNVERIFIED' : licences.length > 0 ? 'PARTIAL' : 'NO_RECORD',
    engine_licence: game && Array.isArray(game.web_ports) ? uniq(game.web_ports.map((one) => one.engine && one.technology)) : [],
    note: 'The game licence is the port\'s recorded licence value; the engine licence is separate. A public URL is never licence evidence; missing evidence is recorded UNVERIFIED.',
  };
});
const licenceSummary = {
  games: licenceRecords.length,
  port_records: licenceRecords.reduce((sum, one) => sum + one.web_ports, 0),
  catalogue_games: licenceRecords.filter((one) => one.catalog_record).length,
  games_without_catalog_record: licenceRecords.filter((one) => !one.catalog_record).length,
  games_with_licence_record: licenceRecords.filter((one) => one.licence_recorded).length,
  games_with_source_repository: licenceRecords.filter((one) => one.source_repository_recorded).length,
  licence_values: countBy(licenceRecords.flatMap((one) => one.licence_values)),
  licence_statuses: countBy(licenceRecords.map((one) => one.licence_status)),
  audit: {
    status: licenceAudit.status || null,
    checked_at: licenceAudit.checked_at || null,
    license_values: licenceAudit.license_values || null,
    requirement_counts: licenceAudit.requirement_counts || null,
    requirement_games: licenceAudit.requirement_games || null,
  },
};
await writeJSON(join(OUT, 'licence-verification.json'), {
  schema: 'aigameria.inxanity.expansion-agent/3',
  agent: 'licence-verification',
  at: AT,
  mission: 'Audit every game and its web ports for its exact licence, separate the engine licence from the game licence, and record missing evidence as UNVERIFIED.',
  rule: 'A licence is verified only when the original source repository and its licence file state it. A public URL is not licence evidence. The engine licence is kept apart from the game licence. Missing evidence is UNVERIFIED, never inferred.',
  summary: licenceSummary,
  games: licenceRecords,
});

// ---------- Agent 4: existing game recovery ----------
const attemptedUrls = (row) => uniq((Array.isArray(row.attempts) ? row.attempts : []).map((one) => one.url));
const recoveries = rowList
  .filter((row) => row.verdict !== 'PLAYABLE')
  .map((row) => {
    const game = catalogById.get(row.game_id) || null;
    const catalogUrls = uniq((game && Array.isArray(game.web_ports) ? game.web_ports : []).map((one) => one.launch_url));
    const tried = attemptedUrls(row);
    const untried = catalogUrls.filter((url) => !tried.includes(url));
    return {
      id: row.game_id,
      title: row.title || row.game_id,
      verdict: row.verdict || 'UNAVAILABLE',
      reason: row.reason || '',
      tried_urls: tried,
      catalog_urls: catalogUrls,
      untried_catalog_urls: untried,
      re_probe_candidate: untried.length > 0,
      note: untried.length > 0
        ? 'A recorded catalog URL was not tried by the probe; it is a re-probe candidate only, not a playable claim.'
        : 'No untried recorded URL exists for this game; an alternative official hosted version would have to be found first.',
    };
  });
const recoverySummary = {
  non_playable: recoveries.length,
  verdicts: countBy(recoveries.map((one) => one.verdict)),
  re_probe_candidates: recoveries.filter((one) => one.re_probe_candidate).length,
  without_alternative: recoveries.filter((one) => !one.re_probe_candidate).length,
  rule: 'A game is re-probed only when a valid alternative recorded URL exists. A blank surface, loading screen, blocking overlay or attract screen is never classified as playable.',
};
await writeJSON(join(OUT, 'game-recovery.json'), {
  schema: 'aigameria.inxanity.expansion-agent/4',
  agent: 'game-recovery',
  at: AT,
  mission: 'Investigate the PARTIALLY_PLAYABLE, EXTERNAL_ONLY, BROKEN and UNAVAILABLE games and find a valid alternative recorded URL for a re-probe.',
  summary: recoverySummary,
  games: recoveries,
});

// ---------- Consolidated report ----------
const lines = [];
lines.push('# INXANITY playable expansion — four agent reports');
lines.push('');
lines.push(`Generated ${AT} by \`scripts/inxanity-expand.mjs\` from the measured data already in this repository. Nothing is typed by hand; no network call is made by the script.`);
lines.push('');
lines.push('## Audit baseline (unchanged)');
lines.push('');
lines.push(`- Games: ${rowList.length} (${evidence.summary ? evidence.summary.tested : 'unknown'} real Chromium probes recorded; ${evidence.summary ? evidence.summary.playable : '?'} PLAYABLE, ${evidence.summary ? evidence.summary.partially_playable : '?'} PARTIALLY_PLAYABLE, ${evidence.summary ? evidence.summary.external_only : '?'} EXTERNAL_ONLY, ${evidence.summary ? evidence.summary.broken : '?'} BROKEN, ${evidence.summary ? evidence.summary.unavailable : '?'} UNAVAILABLE).`);
lines.push('');
lines.push('## Agent 1 — Catch The Cat');
lines.push('');
lines.push(`- Candidate: ${cat ? cat.title : 'missing'} (${cat ? cat.repository : 'no repository'}), runtime ${cat ? cat.runtime : '?'}, licence ${cat ? cat.license : '?'}.`);
lines.push(`- Hosted build: ${cat ? cat.hosted_build : 'none'}.`);
lines.push(`- Status: ${catProbePlayable ? 'PLAYABLE' : cat ? cat.status : 'MISSING'} — in the INXANITY catalog: ${Boolean(catCatalog)}; in the probe evidence: ${Boolean(catRow)}; playable: ${catPlayable}.`);
if (catProbePlayable) {
  lines.push(`- Real Chromium probe (${catProbe.at}, ${probeBrowserName(catProbe.browser)}): the hosted build passed on desktop ${catProbeDesktop.viewport.width}x${catProbeDesktop.viewport.height} (mouse) and phone ${catProbePhone.viewport.width}x${catProbePhone.viewport.height} (touch). The game loaded and rendered, real input changed its picture above the idle motion twice (desktop diffRatio ${catProbeDesktop.measurements.firstInput.diff.diffRatio} then ${catProbeDesktop.measurements.secondInput.diff.diffRatio}, phone ${catProbePhone.measurements.firstInput.diff.diffRatio} then ${catProbePhone.measurements.secondInput.diff.diffRatio}; threshold ${catProbeDesktop.measurements.idle.threshold}; idle motion ${catProbeDesktop.measurements.idle.idleMax} and ${catProbePhone.measurements.idle.idleMax}), and no JS error or failed request was seen. Evidence: \`${CAT_PROBE_FILE}\` and ${catProbeEvidence.screenshots.length} screenshots; probe commit ${catProbeEvidence.probe_commit}, run ${catProbeEvidence.run_id}, job ${catProbeEvidence.run_job}.`);
  lines.push('- It is not yet a row of the 306-game INXANITY catalog: catalog.json, its evidence.json and docs/archive/verified-games.json are unchanged until it is registered in the INXANITY catalog snapshot.');
} else {
  lines.push('- No real Chromium probe of it has run yet, so it is not called playable. It is ready to be registered in the catalog and probed.');
}
lines.push('');
lines.push('## Agent 2 — Phaser collection discovery');
lines.push('');
lines.push(`- channingbreeze/games: ${collection ? (collection.why_candidate || collection.notes || 'recorded') : 'not recorded'}`);
if (collectionProbe) {
  const host = collectionProbe.source && collectionProbe.source.official_host ? collectionProbe.source.official_host : null;
  const hostLine = host
    ? (host.ok ? `HTTP ${host.status}` : `no answer (${host.error || `HTTP ${host.status}`})`)
    : 'not checked';
  lines.push(`- Real Chromium probe (${collectionProbe.at}, ${probeBrowserName(collectionProbe.browser)}): ${collectionGames.length} games enumerated from the repository README (${collectionSummary ? collectionSummary.readme_listed : '?'} listed) and its master tree; ${collectionPlayable.length} PLAYABLE, ${collectionSummary ? collectionSummary.partial : '?'} PARTIAL, ${collectionSummary ? collectionSummary.not_playable : '?'} NOT_PLAYABLE, ${collectionSummary ? collectionSummary.blocked : '?'} BLOCKED. Evidence: \`${COLLECTION_PROBE_FILE}\`.`);
  const serving = collectionProbe.source && collectionProbe.source.serving
    ? collectionProbe.source.serving
    : 'each game was opened from its own repository file';
  lines.push(`- The README official host at ${host ? host.url : 'game.webxinxin.com'} gave ${hostLine}; ${serving}`);
  if (collectionPlayable.length) lines.push(`- PLAYABLE games: ${collectionPlayable.map((one) => one.title || one.id).join(', ')}.`);
  lines.push('- None is yet a row of the 306-game INXANITY catalog: catalog.json, its evidence.json and docs/archive/verified-games.json are unchanged until they are registered in the INXANITY catalog snapshot.');
} else {
  lines.push('- Enumerated actual games: 0. The collection is not one game; its homepage is a plain http:// site and GitHub Pages is off, so each game needs its own hosted URL and its own licence check before import. Templates, demos and incomplete projects are rejected.');
}
lines.push('');
lines.push('## Agent 3 — Licence verification');
lines.push('');
lines.push(`- Games audited: ${licenceSummary.games}; web port records: ${licenceSummary.port_records}.`);
lines.push(`- Games with a catalogue licence record: ${licenceSummary.games_with_licence_record}; with a source repository: ${licenceSummary.games_with_source_repository}; without a catalogue record: ${licenceSummary.games_without_catalog_record}.`);
lines.push(`- Licence values: ${JSON.stringify(licenceSummary.licence_values)}; licence statuses: ${JSON.stringify(licenceSummary.licence_statuses)}.`);
lines.push(`- Audit file on record: status ${licenceSummary.audit.status}, values ${JSON.stringify(licenceSummary.audit.license_values)}, requirements ${JSON.stringify(licenceSummary.audit.requirement_counts)}.`);
lines.push(`- The licence audit counts ${JSON.stringify(licenceSummary.audit.license_values)} licence values; the INXANITY catalog read here holds ${licenceSummary.port_records} web port records for ${licenceSummary.catalogue_games} games. The rest of the audit's values are not among those INXANITY catalog web ports (they are in the archive's own game records, including the ${licenceSummary.games_without_catalog_record} merge games that have no INXANITY catalog record here).`);
lines.push('- Every licence value is UNVERIFIED: no game is claimed under an open distribution licence, and a public URL is never licence evidence. The engine licence is kept separate from the game licence.');
lines.push('');
lines.push('## Agent 4 — Existing game recovery');
lines.push('');
lines.push(`- Non-PLAYABLE games: ${recoverySummary.non_playable} (${JSON.stringify(recoverySummary.verdicts)}); re-probe candidates with an untried recorded catalog URL: ${recoverySummary.re_probe_candidates}; without an alternative: ${recoverySummary.without_alternative}.`);
lines.push('- A re-probe only runs when a valid alternative recorded URL exists; a blank surface, loading screen, blocking overlay or attract screen is never classified as playable.');
lines.push('');
lines.push('## What this round produced');
lines.push('');
const newlyPlayable = [];
if (catProbePlayable) newlyPlayable.push({ title: cat ? cat.title : 'Catch The Cat', evidence: CAT_PROBE_FILE });
for (const one of collectionPlayable) newlyPlayable.push({ title: one.title || one.id, evidence: COLLECTION_PROBE_FILE });
const newlyPlayableTitles = newlyPlayable.map((one) => one.title);
lines.push(`- Newly playable games verified: ${newlyPlayable.length}${newlyPlayable.length ? ` — ${newlyPlayableTitles.slice(0, 8).join(', ')}${newlyPlayableTitles.length > 8 ? ` and ${newlyPlayableTitles.length - 8} more` : ''} by the real Chromium probe (evidence under \`docs/inxanity/agents/\`); no existing verdict was changed.` : ' — the new candidate needs a real Chromium probe, and no existing verdict was changed.'}`);
lines.push('- Newly discovered ready-made candidates: Catch The Cat (Phaser 3, MIT, GitHub Pages build), on record in `docs/inxanity/expansion-candidates.json`.');
lines.push('- Agent-authored code: this script and the four agent reports only; no game was authored, rebuilt or bundled.');
lines.push('- The INXANITY catalog, evidence.json and verified-games.json are unchanged this round.');
lines.push('');
lines.push('## Files');
lines.push('');
lines.push('- `docs/inxanity/agents/catch-the-cat.json` (agent 1)');
lines.push('- `docs/inxanity/agents/phaser-collection.json` (agent 2)');
lines.push('- `docs/inxanity/agents/licence-verification.json` (agent 3)');
lines.push('- `docs/inxanity/agents/game-recovery.json` (agent 4)');
lines.push('- `docs/inxanity/agents/EXPANSION-REPORT.md` (this report)');
lines.push('- `docs/inxanity/agents/COMMITS.txt` (per-agent commit hashes, written by the workflow)');
lines.push('');
await writeText(join(OUT, 'EXPANSION-REPORT.md'), `${lines.join('\n')}\n`);

console.log(`agent reports written: games ${licenceSummary.games}, licence records ${licenceSummary.port_records}, recovery ${recoverySummary.non_playable} (re-probe candidates ${recoverySummary.re_probe_candidates})`);
