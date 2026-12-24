#!/usr/bin/env node
// Phase 8 report writer. It reads only measured facts: the browser run's
// docs/phase8/real-game-validation/audit.json and the CI job list passed in
// PHASE8_JOBS_FILE. It never turns a missing measurement into a PASS. It
// writes the runtime registry report, the game playability report, the final
// games manifest and its pinned digest, the licensing audit, the known
// limitations, the Phase 8 README and FINAL-REPORT.md.

import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PHASE8 = join(ROOT, 'docs/phase8');
const VALIDATION = join(PHASE8, 'real-game-validation');
const BRIDGE = join(ROOT, 'apps/web/runtime-bridge');
const { CANDIDATES, UPSTREAM } = require('../tests/phase8/candidates.cjs');

const REG_CONSOLES = ['genesis', 'amiga', 'sega32x', 'msx', 'pcengine', 'switch', 'steam', 'gbc', 'megadrive', 'c64'];
const PHASE7_VERIFIED = ['chrome-dino', 'battle-city', 'river-raid'];

function readText(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch (error) {
    return null;
  }
}

function readJSON(file) {
  const text = readText(file);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

async function writeText(file, text) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text, 'utf8');
}

async function writeJSON(file, value) {
  await writeText(file, `${JSON.stringify(value, null, 2)}\n`);
}

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function rel(file) {
  return String(file || '').split('\\').join('/');
}

function combineStatus(...statuses) {
  const list = statuses.map((value) => value || 'BLOCKED');
  if (list.some((value) => value === 'BLOCKED')) return 'BLOCKED';
  if (list.some((value) => value === 'NOT_PLAYABLE')) return 'NOT_PLAYABLE';
  if (list.every((value) => value === 'PASS')) return 'PASS';
  return 'PARTIAL';
}

function existingEvidence(list) {
  const rows = [];
  for (const file of list || []) {
    if (!file) continue;
    const clean = rel(file);
    if (existsSync(join(ROOT, clean))) rows.push(clean);
  }
  return rows;
}

function rowSummary(row) {
  if (!row) return null;
  const checks = row.checks || {};
  return {
    status: row.status || 'BLOCKED',
    reason: row.reason || '',
    viewport: row.viewportSize || null,
    duration_ms: row.duration_ms || null,
    frame_url: row.frame ? row.frame.url || '' : '',
    rendered: checks.rendered_picture === true,
    input_effect: checks.input_effect === true,
    progression_observed: checks.progression_observed === true,
    motion: checks.motion === true,
    audio: {
      expected: checks.audio_expected === true,
      observed: checks.audio_observed === true,
      measurement: row.audio || null,
    },
    save: row.save || null,
    pause: row.pause || null,
    exit_returned_to_console_tv: checks.exit_returned_to_console_tv === true,
    frame: row.frame || null,
    checks,
    measurements: {
      picture: row.measurements ? row.measurements.picture || null : null,
      idle: row.measurements ? row.measurements.idle || null : null,
      round1: row.measurements ? row.measurements.round1 || null : null,
      round2: row.measurements ? row.measurements.round2 || null : null,
      motion: row.measurements ? row.measurements.motion || null : null,
    },
    bridge: row.measurements ? row.measurements.bridge || null : null,
    bridge_audio: row.bridgeAudio || null,
    errors: row.errors || [],
    evidence: existingEvidence(row.evidence),
  };
}

function collectJobs() {
  const runId = process.env.GITHUB_RUN_ID || '';
  const repo = process.env.GITHUB_REPOSITORY || 'pedrammokarrami/aigameria-v5.01';
  const runUrl = runId ? `https://github.com/${repo}/actions/runs/${runId}` : '';
  const file = process.env.PHASE8_JOBS_FILE || '';
  const raw = file ? readJSON(file) : null;
  const jobs = raw && Array.isArray(raw.jobs) ? raw.jobs : [];
  const ci = {
    run_id: runId,
    run_url: runUrl,
    available: jobs.length > 0,
    note: jobs.length > 0 ? 'CI job ids and conclusions were read from this run\'s jobs API.' : 'The CI job list was not provided (PHASE8_JOBS_FILE); regression results are unknown.',
    unit: null,
    runtime: null,
    evidence: null,
    result: null,
    phase7_runtime: null,
    regression: {},
  };
  for (const job of jobs) {
    const name = String(job.name || '');
    const entry = {
      id: job.id,
      name,
      status: job.status || '',
      conclusion: job.conclusion || '',
      url: runUrl && job.id ? `${runUrl}/job/${job.id}` : '',
    };
    if (/phase 8 unit/i.test(name)) ci.unit = entry;
    else if (/phase 7 regression/i.test(name)) {
      const match = name.match(/\(([a-z0-9]+)\)/i);
      ci.regression[(match ? match[1] : name).toLowerCase()] = entry;
    } else if (/phase 7 runtime/i.test(name)) ci.phase7_runtime = entry;
    else if (/phase 8 real game/i.test(name)) ci.runtime = entry;
    else if (/phase 8 evidence/i.test(name)) ci.evidence = entry;
    else if (/phase 8 acceptance/i.test(name)) ci.result = entry;
  }
  const regression = {};
  for (const id of REG_CONSOLES) {
    const job = ci.regression[id];
    regression[id] = job
      ? { ok: job.conclusion === 'success', job: job.id, url: job.url, conclusion: job.conclusion || job.status }
      : { ok: false, job: null, url: '', conclusion: 'not run' };
  }
  const runtimeSummary = readJSON(join(PHASE8, 'regression/phase7-runtime-summary.json'));
  const phase7Runtime = {
    exit_code: runtimeSummary && typeof runtimeSummary.exit_code === 'number' ? runtimeSummary.exit_code : null,
    job: ci.phase7_runtime ? ci.phase7_runtime.id : null,
    url: ci.phase7_runtime ? ci.phase7_runtime.url : '',
    conclusion: ci.phase7_runtime ? ci.phase7_runtime.conclusion || ci.phase7_runtime.status : 'not run',
    ok: Boolean(
      (ci.phase7_runtime && ci.phase7_runtime.conclusion === 'success') ||
      (runtimeSummary && runtimeSummary.exit_code === 0)
    ),
  };
  const consolesOk = REG_CONSOLES.every((id) => regression[id].ok);
  return {
    ci,
    regression: {
      schema: 'aigameria.phase8.regression-summary/1',
      generated_at: new Date().toISOString(),
      commit: process.env.GITHUB_SHA || '',
      run_id: runId,
      run_url: runUrl,
      consoles: regression,
      consoles_ok: consolesOk,
      phase7_runtime: phase7Runtime,
      phase7_regression_ok: consolesOk && phase7Runtime.ok,
      note: consolesOk && phase7Runtime.ok
        ? 'The Phase 7 regression suite and its real runtime audit passed in this run.'
        : 'The Phase 7 regression suite or its runtime audit did not pass in this run; see the per-console conclusions.',
    },
  };
}

function buildRuntimeRegistryReport(runtimesBody, gamesReport, regression, ci) {
  const runtimes = [];
  for (const runtime of runtimesBody.runtimes) {
    const familyGames = gamesReport.filter((game) => game.runtimeId === runtime.id && runtime.game_ids.includes(game.id));
    const counts = { PASS: 0, PARTIAL: 0, BLOCKED: 0, NOT_PLAYABLE: 0, UNVERIFIED: 0 };
    for (const game of familyGames) {
      const key = game.status in counts ? game.status : 'UNVERIFIED';
      counts[key] += 1;
    }
    const status = counts.PASS > 0
      ? 'VERIFIED'
      : counts.PARTIAL > 0
        ? 'PARTIAL'
        : counts.BLOCKED > 0
          ? 'BLOCKED'
          : counts.NOT_PLAYABLE > 0 || counts.UNVERIFIED > 0
            ? 'NOT_PLAYABLE'
            : 'UNVERIFIED';
    runtimes.push({
      ...runtime,
      verification: {
        status,
        evidence_level: 'MEASURED_IN_CHROMIUM',
        counts,
        tested_games: familyGames.map((game) => game.id),
        games: familyGames.map((game) => ({
          id: game.id,
          status: game.status,
          desktop: game.viewports.desktop ? game.viewports.desktop.status : null,
          mobile: game.viewports.mobile ? game.viewports.mobile.status : null,
          evidence: game.evidence,
        })),
        ci: {
          run_url: ci.run_url,
          runtime_job: ci.runtime ? { id: ci.runtime.id, url: ci.runtime.url, conclusion: ci.runtime.conclusion } : null,
        },
        note: status === 'VERIFIED'
          ? 'At least one game in this runtime family passed both desktop and mobile measurements in this Phase 8 run.'
          : status === 'PARTIAL'
            ? 'Real playable input was measured, but at least one check stayed incomplete; see the game rows.'
            : status === 'BLOCKED'
              ? 'The Phase 8 browser run did not complete for this runtime family.'
              : 'No game in this runtime family was measured playable in this run.',
      },
    });
  }
  return {
    schema: 'aigameria.phase8.runtime-registry/1',
    phase: 8,
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    upstream: runtimesBody.upstream || { ...UPSTREAM },
    policy: runtimesBody.policy || null,
    source_manifest: 'apps/web/runtime-bridge/runtimes.json',
    runtimes,
    summary: {
      runtime_families: runtimes.length,
      verified_families: runtimes.filter((one) => one.verification.status === 'VERIFIED').map((one) => one.id),
      partial_families: runtimes.filter((one) => one.verification.status === 'PARTIAL').map((one) => one.id),
      blocked_families: runtimes.filter((one) => one.verification.status === 'BLOCKED').map((one) => one.id),
      regression: regression.phase7_regression_ok,
      overall: 'see FINAL-REPORT.md',
    },
  };
}

function markdownTable(headers, rows) {
  const lines = [];
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const row of rows) lines.push(`| ${row.map((cell) => String(cell === undefined || cell === null ? '' : cell).replace(/\|/g, '/')).join(' | ')} |`);
  return lines.join('\n');
}

function licensingMarkdown(gamesReport) {
  const lines = [];
  lines.push('# Phase 8 licensing audit');
  lines.push('');
  lines.push('Every game below is opened at its own official hosted page inside a frame. No ROM, BIOS, firmware, cartridge, sprite, sound file or other game asset is copied into this repository by the Phase 8 bridge. The licence and legal status of each record are copied from the pinned Universal Gaming Source Vault record:');
  lines.push('');
  lines.push(`- repository: ${UPSTREAM.repository}`);
  lines.push(`- branch: ${UPSTREAM.branch}`);
  lines.push(`- commit: ${UPSTREAM.commit}`);
  lines.push(`- record: ${UPSTREAM.playable_games}`);
  lines.push('');
  lines.push(markdownTable(
    ['game', 'runtime', 'licence', 'legal status', 'Phase 8 status', 'notes'],
    gamesReport.map((game) => [
      `${game.title} (\`${game.id}\`)`,
      game.runtimeId,
      game.license,
      game.legalStatus,
      game.status,
      game.candidate && game.candidate.untestedReason ? game.candidate.untestedReason : '',
    ])
  ));
  lines.push('');
  lines.push('## Runtime engines');
  lines.push('');
  lines.push('- HTML5 native games: the browser itself runs each game\'s own code (A Dark Room MPL-2.0; Chrome Dino extracted source BSD-3-Clause with Google art/trademark caveat; the other HTML5 candidates are linked only).');
  lines.push('- WASM-4: the runtime (aduros/wasm4) is ISC; the tested cartridges Sapper and Formula 1 are MIT. No cartridge file is bundled.');
  lines.push('- MelonJS: the engine (melonjs/melonJS) is MIT; Clumsy Bird is GPL-3.0, a Flappy Bird-style clone with no original Flappy Bird assets.');
  lines.push('- Blockly Games: Apache-2.0 (blockly-games/blockly-games); only the linked hosted page is used.');
  lines.push('');
  lines.push('## What is not claimed');
  lines.push('');
  lines.push('- Nothing is relicensed by this repository; each game stays on its own origin under its own licence.');
  lines.push('- Pac-Man name and characters remain Namco intellectual property; the Pac-Man candidate is not tested in this run and stays Not Playable.');
  lines.push('- Chrome Dino art and the Google name remain Google\'s; only the extracted source is under BSD-3-Clause, so its legal status is PARTIAL_OPEN_LICENSE.');
  lines.push('- Hextris, Battle City and River Raid have UNVERIFIED legal status in the Vault; they are recorded as such and never described as fully open.');
  lines.push('- SkiFree sprites are credited to The Spriters Resource; separate sprite rights were not established, so its legal status is PARTIAL_OPEN_LICENSE.');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function limitationsMarkdown(gamesReport, runtimesBody, audit, regression, ci) {
  const lines = [];
  lines.push('# Phase 8 known limitations');
  lines.push('');
  lines.push('## Always true in this slice');
  lines.push('');
  lines.push('- No physical gamepad is attached to the CI runner. The bridge reads navigator.getGamepads and the synthetic Gamepad API test is kept apart from physical hardware validation, which is NOT VERIFIED.');
  lines.push('- Audible speaker output cannot be observed in headless Chromium. Audio is measured with AudioContext and HTMLMediaElement instrumentation inside the game frame; the bridge audio context is measured separately.');
  lines.push('- Every hosted game is cross-origin. Pause/resume is not exposed by these pages to the bridge, so pause is reported as not supported and is never faked. Save data belongs to the game\'s own origin; the bridge only asks it to survive a bridge Restart.');
  lines.push('- No ROM, BIOS, firmware or commercial game file is bundled. Browser/firmware requirements of the linked pages are not declared by the pages themselves.');
  lines.push('- External sites can be slow, change or go offline; a failed or refused page is recorded as NOT_PLAYABLE or BLOCKED, never as playable.');
  lines.push('- Phase 7 evidence is preserved as it was; the two pending roadmap items (media and settings rows per console, user profiles and save management per console) are untouched by Phase 8.');
  lines.push('- Nothing is deployed to production and the main branch is not modified by this work.');
  lines.push('');
  lines.push('## Per-candidate limits');
  lines.push('');
  for (const game of gamesReport) {
    const limits = [];
    const candidate = game.candidate || {};
    if (!candidate.tested) limits.push(candidate.untestedReason || 'Not tested in this run.');
    if (candidate.control) limits.push('Hextris is kept as a framing-block control: the Vault recorded its site refusing framing; if it renders and plays here it is measured, otherwise it is Not Playable.');
    if (candidate.audioExpected) limits.push('Game audio initialisation is expected; audible output is not observable in headless Chromium.');
    if (candidate.saveExpected) limits.push('The game\'s own localStorage save is verified only as surviving a bridge Restart, inside its own origin.');
    if (game.status === 'PARTIAL' || game.status === 'BLOCKED' || game.status === 'NOT_PLAYABLE') limits.push(game.reason || '');
    const runtime = runtimesBody.runtimes.find((one) => one.id === game.runtimeId);
    if (runtime && Array.isArray(runtime.known_limitations) && !candidate.tested) limits.push(runtime.known_limitations[0]);
    if (!limits.filter(Boolean).length) limits.push('No extra limitation beyond the shared ones above.');
    lines.push(`- **${game.title}** (\`${game.id}\`, ${game.runtimeId}, ${game.status}): ${limits.filter(Boolean).join(' ')}`);
  }
  lines.push('');
  lines.push('## Measured run state');
  lines.push('');
  lines.push(audit
    ? `- The browser run wrote its audit (${audit.run_id ? `run ${audit.run_id}, ` : ''}commit ${audit.commit || 'unknown'}, browser ${audit.browser || 'unknown'}).`
    : '- No browser audit was written in this run; every tested candidate is BLOCKED. No playable claim is made.');
  lines.push(`- Phase 7 regression: ${regression.phase7_regression_ok ? 'all 10 consoles and the runtime audit passed' : 'not all passed; see docs/phase8/regression/regression-summary.json'}.`);
  lines.push(`- CI job list: ${ci.available ? 'read from this run' : 'not provided; conclusions unknown'}.`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function gameRows(gamesReport) {
  return gamesReport.map((game) => [
    `${game.title} (\`${game.id}\`)`,
    game.runtimeId,
    game.tested ? 'tested' : 'not tested',
    game.status,
    game.viewports.desktop ? game.viewports.desktop.status : '—',
    game.viewports.mobile ? game.viewports.mobile.status : '—',
    game.evidence.length,
    game.reason || '',
  ]);
}

function buildFacts(gamesReport, runtimesBody, audit, regression, ci) {
  const counts = { PASS: 0, PARTIAL: 0, BLOCKED: 0, NOT_PLAYABLE: 0 };
  for (const game of gamesReport) counts[game.status] = (counts[game.status] || 0) + 1;
  const passedFamilies = [];
  const registry = buildRuntimeRegistryReport(runtimesBody, gamesReport, regression, ci);
  for (const runtime of registry.runtimes) {
    if (runtime.verification.status === 'VERIFIED') passedFamilies.push(runtime.id);
  }
  const auditMissing = !audit;
  const overall = auditMissing || !regression.phase7_regression_ok
    ? 'BLOCKED'
    : passedFamilies.length >= 3
      ? 'PASS'
      : 'PARTIAL';
  return { counts, passedFamilies, registry, overall, auditMissing };
}

function readmeMarkdown(facts, gamesReport, regression, ci, audit) {
  const lines = [];
  lines.push('# AIGAMERIA Phase 8 — Universal Real Game Playability');
  lines.push('');
  lines.push('This folder holds the measured evidence of Phase 8. The bridge page is `apps/web/universal-runtime.html`; its modules are in `apps/web/runtime-bridge/`. A game is marked PLAYABLE only when the Phase 8 browser run measured it on desktop 1280x800 and mobile 390x844 with a rendered picture, real input that changed the game, continued progression, audio/save as expected and a clean exit back to Console TV.');
  lines.push('');
  lines.push(`- overall: **${facts.overall}**`);
  lines.push(`- run: ${ci.run_url || 'unknown'} (run id ${ci.run_id || 'unknown'})`);
  lines.push(`- commit: ${process.env.GITHUB_SHA || 'unknown'}`);
  lines.push(`- browser: ${audit && audit.browser ? audit.browser : 'not measured'}`);
  lines.push(`- tested candidates: ${gamesReport.filter((game) => game.tested).length} of ${gamesReport.length}`);
  lines.push(`- counts: PASS ${facts.counts.PASS}, PARTIAL ${facts.counts.PARTIAL}, BLOCKED ${facts.counts.BLOCKED}, NOT_PLAYABLE ${facts.counts.NOT_PLAYABLE}`);
  lines.push(`- runtime families passing: ${facts.passedFamilies.join(', ') || 'none'}`);
  lines.push(`- Phase 7 regression: ${regression.phase7_regression_ok ? 'passed (10 consoles + runtime audit)' : 'not fully passed'}`);
  lines.push('');
  lines.push('## Files in this folder');
  lines.push('');
  lines.push('- `README.md` — this file.');
  lines.push('- `FINAL-REPORT.md` — the executive report with the measured results, blockers and evidence links.');
  lines.push('- `runtime-registry.json` — every integrated runtime family with its machine-readable verification state.');
  lines.push(`- \`game-playability.json\` — all ${gamesReport.length} candidates with the measured status of each tested one; untested candidates stay Not Playable.`);
  lines.push('- `licensing-audit.md` — licences and legal status from the pinned Vault record.');
  lines.push('- `known-limitations.md` — the limits that apply to the measurements.');
  lines.push('- `real-game-validation/audit.json` — the browser run\'s own audit.');
  lines.push('- `real-game-validation/<game>/<viewport>.json` — one result per game and viewport, with its screenshots beside it.');
  lines.push('- `regression/regression-summary.json` — the Phase 7 regression results of this run.');
  lines.push('');
  lines.push('## Commands');
  lines.push('');
  lines.push('- `node scripts/phase8-integrity.mjs --write` — pin the manifest digests served to the browser.');
  lines.push('- `node --test tests/phase8/unit.test.mjs` — the registry, capability and input checks.');
  lines.push('- `node tests/phase8/runtime-audit.cjs` — the real Chromium run (Playwright and Chromium installed in tests/phase8).');
  lines.push('- `node scripts/phase8-report.mjs` — write these reports from the measured audit.');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function finalReportMarkdown(facts, gamesReport, runtimeRegistry, regression, ci, audit) {
  const lines = [];
  lines.push('# Phase 8 final report — universal real game playability');
  lines.push('');
  lines.push(`**Overall: ${facts.overall}**`);
  lines.push('');
  lines.push(audit
    ? `Measured in real Chromium (${audit.browser || 'version unknown'}) on ${audit.generated_at || 'an unknown date'}, ${audit.node || 'unknown node'} on ${audit.platform || 'unknown platform'}. The audit file is \`docs/phase8/real-game-validation/audit.json\`.`
    : 'No browser audit was written by this run, so no candidate is claimed playable; every tested candidate is BLOCKED.');
  lines.push('');
  lines.push(`- CI run: ${ci.run_url || 'unknown'}`);
  lines.push(`- Runtime job: ${ci.runtime && ci.runtime.url ? ci.runtime.url : 'unknown'} (${ci.runtime ? ci.runtime.conclusion || ci.runtime.status : 'not found'})`);
  lines.push(`- Evidence job: ${ci.evidence && ci.evidence.url ? ci.evidence.url : 'unknown'}`);
  lines.push(`- Unit job: ${ci.unit && ci.unit.url ? ci.unit.url : 'unknown'} (${ci.unit ? ci.unit.conclusion || ci.unit.status : 'not found'})`);
  lines.push(`- Commit: ${process.env.GITHUB_SHA || 'unknown'}`);
  lines.push('');
  lines.push('## Runtime families');
  lines.push('');
  lines.push(markdownTable(
    ['runtime', 'verification', 'PASS', 'PARTIAL', 'BLOCKED', 'tested games'],
    runtimeRegistry.runtimes.map((runtime) => [
      `${runtime.name} (\`${runtime.id}\`)`,
      runtime.verification.status,
      runtime.verification.counts.PASS,
      runtime.verification.counts.PARTIAL,
      runtime.verification.counts.BLOCKED,
      runtime.verification.games.map((game) => `${game.id}: ${game.status}`).join(', ') || 'none',
    ])
  ));
  lines.push('');
  lines.push('## Games');
  lines.push('');
  lines.push(markdownTable(
    ['game', 'runtime', 'tested', 'status', 'desktop', 'mobile', 'evidence files', 'reason'],
    gameRows(gamesReport)
  ));
  lines.push('');
  lines.push('## Phase 7 regression');
  lines.push('');
  lines.push(regression.phase7_regression_ok
    ? 'All ten Phase 6 regression consoles passed in this run, and the Phase 7 real runtime audit exited 0.'
    : 'The Phase 7 regression did not fully pass in this run; see `docs/phase8/regression/regression-summary.json` for each console\'s job conclusion.');
  lines.push('');
  lines.push(markdownTable(
    ['console', 'job', 'conclusion', 'link'],
    REG_CONSOLES.map((id) => [id, regression.consoles[id].job || 'not run', regression.consoles[id].conclusion, regression.consoles[id].url])
  ));
  lines.push('');
  lines.push(`Phase 7 runtime audit: exit code ${regression.phase7_runtime.exit_code === null ? 'unknown' : regression.phase7_runtime.exit_code}, job conclusion ${regression.phase7_runtime.conclusion}.`);
  lines.push('');
  lines.push('## Blockers and limitations');
  lines.push('');
  const blocked = gamesReport.filter((game) => game.status !== 'PASS');
  if (!blocked.length) {
    lines.push('- No game is blocked; all limitations are listed in `known-limitations.md`.');
  } else {
    for (const game of blocked) {
      lines.push(`- ${game.title} (\`${game.id}\`): ${game.status} — ${game.reason || 'no reason recorded'}`);
    }
  }
  lines.push('- No physical gamepad is attached to CI: the synthetic Gamepad API test is separate and physical hardware validation is NOT VERIFIED.');
  lines.push('- Audible speaker output is not observable in headless Chromium; audio is measured with instrumentation inside the game frame.');
  lines.push('- Pause/resume is not exposed by the cross-origin hosted pages and is reported as not supported, never faked.');
  lines.push('- External sites can change or refuse framing; their own run result is recorded honestly.');
  lines.push('');
  lines.push('## Evidence');
  lines.push('');
  lines.push('- `docs/phase8/real-game-validation/audit.json` — the raw browser audit.');
  lines.push('- `docs/phase8/real-game-validation/<game>/<viewport>.json` and its PNG screenshots (launcher, before input, after input, after round two, exit back to Console TV).');
  lines.push('- `docs/phase8/runtime-registry.json`, `docs/phase8/game-playability.json`, `docs/phase8/licensing-audit.md`, `docs/phase8/known-limitations.md`.');
  lines.push('- `apps/web/runtime-bridge/games.json` and `apps/web/runtime-bridge/integrity.json` — the served manifest and its pinned digest.');
  lines.push('- `docs/phase8/regression/regression-summary.json` and the per-console regression result folders.');
  lines.push('');
  lines.push(`Phase 7 games still verified in AIGAMERIA (not changed by Phase 8): ${PHASE7_VERIFIED.join(', ')}.`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const runtimesText = await readFile(join(BRIDGE, 'runtimes.json'), 'utf8');
  const runtimesBody = JSON.parse(runtimesText);
  const audit = readJSON(join(VALIDATION, 'audit.json'));
  const { ci, regression } = collectJobs();
  await writeJSON(join(PHASE8, 'regression/regression-summary.json'), regression);

  const auditRows = audit && Array.isArray(audit.games) ? audit.games : [];
  const gamesReport = [];
  for (const candidate of CANDIDATES) {
    const rows = auditRows.filter((row) => row && row.id === candidate.id);
    const desktopRow = rows.find((row) => row.viewport === 'desktop') || null;
    const mobileRow = rows.find((row) => row.viewport === 'mobile') || null;
    const desktop = rowSummary(desktopRow);
    const mobile = rowSummary(mobileRow);
    let status = 'NOT_PLAYABLE';
    let reason = candidate.untestedReason || 'Not tested in this Phase 8 run.';
    if (candidate.tested) {
      if (!audit) {
        status = 'BLOCKED';
        reason = 'The Phase 8 browser run did not write its audit.';
      } else if (!desktopRow && !mobileRow) {
        status = 'BLOCKED';
        reason = 'The browser audit has no result for this candidate (the probe stopped before it).';
      } else {
        status = combineStatus(desktopRow ? desktopRow.status : 'BLOCKED', mobileRow ? mobileRow.status : 'BLOCKED');
        const parts = [];
        if (!desktopRow) parts.push('no desktop result');
        if (!mobileRow) parts.push('no mobile result');
        if (desktopRow && desktopRow.reason) parts.push(`desktop: ${desktopRow.reason}`);
        if (mobileRow && mobileRow.reason) parts.push(`mobile: ${mobileRow.reason}`);
        reason = parts.join(' | ') || status;
      }
    }
    const evidence = [];
    for (const row of [desktopRow, mobileRow]) {
      for (const file of existingEvidence(row && row.evidence)) {
        if (!evidence.includes(file)) evidence.push(file);
      }
    }
    if (status === 'PASS') {
      const ok = Boolean(
        desktopRow && desktopRow.status === 'PASS' &&
        mobileRow && mobileRow.status === 'PASS' &&
        evidence.length > 0
      );
      if (!ok) {
        status = 'PARTIAL';
        reason = `A PASS needs desktop and mobile PASS with evidence files; downgraded: ${reason}`;
      }
    }
    gamesReport.push({
      id: candidate.id,
      title: candidate.title,
      runtimeId: candidate.runtimeId,
      launchUrl: candidate.launchUrl,
      sourceRepository: candidate.sourceRepository,
      license: candidate.license,
      legalStatus: candidate.legalStatus,
      upstreamStatus: 'PLAYABLE',
      tested: Boolean(candidate.tested),
      control: Boolean(candidate.control),
      status,
      reason,
      evidence,
      viewports: { desktop, mobile },
      verification: {
        status: candidate.tested ? status : 'NOT_TESTED',
        audit_file: 'docs/phase8/real-game-validation/audit.json',
        audit_present: Boolean(audit),
        run_id: audit && audit.run_id ? audit.run_id : '',
        commit: audit && audit.commit ? audit.commit : '',
        measured_at: audit && audit.generated_at ? audit.generated_at : '',
        note: candidate.tested
          ? 'Only the measured desktop and mobile rows from the Phase 8 browser audit decide this status.'
          : 'Not opened in the Phase 8 browser run; no playable claim is made.',
      },
      candidate,
    });
  }

  const facts = buildFacts(gamesReport, runtimesBody, audit, regression, ci);
  const playability = {
    schema: 'aigameria.phase8.game-playability/1',
    phase: 8,
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    upstream: { ...UPSTREAM },
    audit: audit
      ? {
        file: 'docs/phase8/real-game-validation/audit.json',
        present: true,
        run_id: audit.run_id || '',
        commit: audit.commit || '',
        generated_at: audit.generated_at || '',
        browser: audit.browser || '',
        duration_ms: audit.duration_ms || null,
        summary: audit.summary || null,
        fatal: audit.fatal || '',
      }
      : { file: 'docs/phase8/real-game-validation/audit.json', present: false, note: 'the Phase 8 browser run did not write its audit' },
    counts: { total: gamesReport.length, tested: gamesReport.filter((game) => game.tested).length, ...facts.counts },
    passedRuntimeFamilies: facts.passedFamilies,
    overall: facts.overall,
    phase7VerifiedInAigameria: PHASE7_VERIFIED,
    regression: {
      file: 'docs/phase8/regression/regression-summary.json',
      consoles_ok: regression.consoles_ok,
      phase7_regression_ok: regression.phase7_regression_ok,
      run_url: ci.run_url,
    },
    games: gamesReport.map((game) => ({
      id: game.id,
      title: game.title,
      runtimeId: game.runtimeId,
      launchUrl: game.launchUrl,
      license: game.license,
      legalStatus: game.legalStatus,
      upstreamStatus: game.upstreamStatus,
      tested: game.tested,
      control: game.control,
      status: game.status,
      reason: game.reason,
      evidence: game.evidence,
      viewports: game.viewports,
      verification: game.verification,
    })),
  };

  const manifestGames = gamesReport.map((game) => ({
    id: game.id,
    title: game.title,
    runtimeId: game.runtimeId,
    launchUrl: game.launchUrl,
    sourceUrl: game.candidate.sourceUrl || game.launchUrl,
    sourceRepository: game.sourceRepository,
    technology: game.candidate.technology || [],
    engine: game.candidate.engine || '',
    license: game.license,
    legalStatus: game.legalStatus,
    tested: game.tested,
    control: game.control,
    assetRequirements: [],
    biosRequirements: [],
    audioExpected: Boolean(game.candidate.audioExpected),
    saveExpected: Boolean(game.candidate.saveExpected),
    pauseSupported: Boolean(game.candidate.pauseSupported),
    verification: game.tested
      ? {
        status: game.status,
        desktop: game.viewports.desktop ? {
          status: game.viewports.desktop.status,
          rendered: game.viewports.desktop.rendered,
          inputEffect: game.viewports.desktop.input_effect,
          progressionObserved: game.viewports.desktop.progression_observed,
          exitReturnedToConsoleTV: game.viewports.desktop.exit_returned_to_console_tv,
        } : null,
        mobile: game.viewports.mobile ? {
          status: game.viewports.mobile.status,
          rendered: game.viewports.mobile.rendered,
          inputEffect: game.viewports.mobile.input_effect,
          progressionObserved: game.viewports.mobile.progression_observed,
          exitReturnedToConsoleTV: game.viewports.mobile.exit_returned_to_console_tv,
        } : null,
        evidence: game.evidence,
        run_id: game.verification.run_id,
        commit: game.verification.commit,
        measured_at: game.verification.measured_at,
        audit_file: game.verification.audit_file,
      }
      : null,
    status: game.status,
    reason: game.reason,
    upstreamStatus: 'PLAYABLE',
  }));
  const gamesManifest = {
    schema: 'aigameria.phase8.games/1',
    version: '1.0.0',
    note: 'Generated by scripts/phase8-report.mjs from the Phase 8 browser run. Verification evidence comes only from docs/phase8/real-game-validation/audit.json. A PASS requires a desktop and a mobile PASS with evidence files; untested candidates stay NOT_PLAYABLE.',
    upstream: { ...UPSTREAM },
    games: manifestGames,
  };
  const gamesManifestText = `${JSON.stringify(gamesManifest, null, 2)}\n`;
  await writeText(join(BRIDGE, 'games.json'), gamesManifestText);

  const canonicalRuntimes = JSON.stringify(JSON.parse(runtimesText));
  const canonicalGames = JSON.stringify(JSON.parse(gamesManifestText));
  const integrity = {
    schema: 'aigameria.phase8.integrity/1',
    algorithm: 'SHA-256',
    canonical: 'JSON.stringify(JSON.parse(text))',
    runtimes: sha256(canonicalRuntimes),
    games: sha256(canonicalGames),
    run_id: process.env.GITHUB_RUN_ID || '',
    commit: process.env.GITHUB_SHA || '',
    generated_at: new Date().toISOString(),
  };
  await writeJSON(join(BRIDGE, 'integrity.json'), integrity);

  await writeJSON(join(PHASE8, 'runtime-registry.json'), facts.registry);
  await writeJSON(join(PHASE8, 'game-playability.json'), playability);
  await writeText(join(PHASE8, 'licensing-audit.md'), licensingMarkdown(gamesReport));
  await writeText(join(PHASE8, 'known-limitations.md'), limitationsMarkdown(gamesReport, runtimesBody, audit, regression, ci));
  await writeText(join(PHASE8, 'README.md'), readmeMarkdown(facts, gamesReport, regression, ci, audit));
  await writeText(join(PHASE8, 'FINAL-REPORT.md'), finalReportMarkdown(facts, gamesReport, facts.registry, regression, ci, audit));

  console.log(`overall ${facts.overall}`);
  console.log(`games: ${JSON.stringify(playability.counts)}`);
  console.log(`runtime families passing: ${facts.passedFamilies.join(', ') || 'none'}`);
  console.log(`phase7 regression ok: ${regression.phase7_regression_ok ? 'yes' : 'no'}`);
  for (const game of gamesReport) {
    console.log(`${game.status}\t${game.id}\t${game.runtimeId}\t${game.tested ? 'tested' : 'not tested'}`);
  }
}

main().catch((error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
