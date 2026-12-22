#!/usr/bin/env node

// Phase 8.2 report. It reads the measured Phase 8.2 browser audit
// (docs/phase8.2/real-game-validation/audit.json), the candidate catalog and
// this run's Phase 7 regression job conclusions, and writes the Phase 8.2
// registry, playability, licensing and final reports under docs/phase8.2.
// Nothing in these files is a playable claim without a measured row.

import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const { CANDIDATES, RUNTIMES, UPSTREAM } = require('../tests/phase8.2/candidates.cjs');

const ROOT = process.cwd();
const PHASE82 = join(ROOT, 'docs/phase8.2');
const PHASE8 = join(ROOT, 'docs/phase8');
const VALIDATION = join(PHASE82, 'real-game-validation');
const REG_CONSOLES = ['genesis', 'amiga', 'sega32x', 'msx', 'pcengine', 'switch', 'steam', 'gbc', 'megadrive', 'c64'];
const PROFILE_LABELS = ['desktop', 'iphone15promax', 'iphonese'];
const THIRD_RUNTIME = 'melonjs';

function readText(file) {
  try {
    return require('node:fs').readFileSync(file, 'utf8');
  } catch (error) {
    return '';
  }
}

function readJSON(file) {
  try {
    return JSON.parse(readText(file));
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
  return createHash('sha256').update(text).digest('hex');
}

function rel(file) {
  return file.replace(`${ROOT}/`, '').split('\\').join('/');
}

function combineStatus(...statuses) {
  const list = statuses.map((value) => value || 'BLOCKED');
  if (list.some((value) => value === 'BLOCKED')) return 'BLOCKED';
  if (list.some((value) => value === 'NOT_PLAYABLE')) return 'NOT_PLAYABLE';
  if (list.every((value) => value === 'PASS')) return 'PASS';
  return 'PARTIAL';
}

function existingEvidence(list) {
  return (Array.isArray(list) ? list : []).filter((one) => one && existsSync(join(ROOT, one)));
}

function rowSummary(row) {
  if (!row) return null;
  const measurements = row.measurements || {};
  return {
    status: row.status || 'MISSING',
    reason: row.reason || '',
    checks: row.checks || {},
    inputs: row.inputs || {},
    measurements: {
      picture: measurements.picture || null,
      idle: measurements.idle || null,
      round1: measurements.round1 || null,
      round2: measurements.round2 || null,
      resize: measurements.resize || null,
      overflow: measurements.overflow || null,
      audio: measurements.audio || null,
      motion: measurements.motion || null,
    },
    audio: row.audio || null,
    bridge_audio: row.bridgeAudio || null,
    save: row.save || null,
    frame: row.frame || null,
    resources: row.resources || null,
    js_errors: row.jsErrorList || [],
    errors: row.errors || [],
    notes: row.notes || [],
    trace: row.trace || '',
    evidence: existingEvidence(row.evidence),
    console_log: `docs/phase8.2/real-game-validation/${row.id}/${row.viewport}-console.txt`,
    test_result: `docs/phase8.2/test-results/${row.id}-${row.viewport}.json`,
    duration_ms: row.duration_ms || 0,
  };
}

function collectJobs() {
  const runId = process.env.GITHUB_RUN_ID || '';
  const repo = process.env.GITHUB_REPOSITORY || 'pedrammokarrami/aigameria-v5.01';
  const runUrl = runId ? `https://github.com/${repo}/actions/runs/${runId}` : '';
  const file = process.env.PHASE82_JOBS_FILE || '';
  const raw = file ? readJSON(file) : null;
  const jobs = raw && Array.isArray(raw.jobs) ? raw.jobs : [];
  const ci = {
    run_id: runId,
    run_url: runUrl,
    available: jobs.length > 0,
    note: jobs.length > 0 ? 'CI job ids and conclusions were read from this run\'s jobs API.' : 'The CI job list was not provided (PHASE82_JOBS_FILE); regression results are unknown.',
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
    if (/phase 8\.2 unit/i.test(name)) ci.unit = entry;
    else if (/phase 7 regression/i.test(name)) {
      const match = name.match(/\(([a-z0-9]+)\)/i);
      ci.regression[(match ? match[1] : name).toLowerCase()] = entry;
    } else if (/phase 7 runtime/i.test(name)) ci.phase7_runtime = entry;
    else if (/phase 8\.2 real game/i.test(name)) ci.runtime = entry;
    else if (/phase 8\.2 evidence/i.test(name)) ci.evidence = entry;
    else if (/phase 8\.2 acceptance/i.test(name)) ci.result = entry;
  }
  const regression = {};
  for (const id of REG_CONSOLES) {
    const job = ci.regression[id];
    regression[id] = job
      ? { ok: job.conclusion === 'success', job: job.id, url: job.url, conclusion: job.conclusion || job.status }
      : { ok: false, job: null, url: '', conclusion: 'not run' };
  }
  const runtimeSummary = readJSON(join(PHASE82, 'regression/phase7-runtime-summary.json'));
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
      schema: 'aigameria.phase8.2.regression-summary/1',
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

function buildGamesReport(audit) {
  const rows = audit && Array.isArray(audit.games) ? audit.games : [];
  const games = [];
  for (const candidate of CANDIDATES) {
    const byProfile = {};
    for (const label of PROFILE_LABELS) {
      byProfile[label] = rowSummary(rows.find((row) => row.id === candidate.id && row.viewport === label));
    }
    const tested = Boolean(candidate.tested);
    const status = tested
      ? combineStatus(byProfile.desktop && byProfile.desktop.status, byProfile.iphone15promax && byProfile.iphone15promax.status, byProfile.iphonese && byProfile.iphonese.status)
      : 'NOT_PLAYABLE';
    const passedProfiles = PROFILE_LABELS.filter((label) => byProfile[label] && byProfile[label].status === 'PASS');
    const evidence = PROFILE_LABELS.flatMap((label) => (byProfile[label] && byProfile[label].evidence) || []);
    games.push({
      id: candidate.id,
      title: candidate.title,
      runtimeId: candidate.runtimeId,
      role: candidate.role || '',
      launchUrl: candidate.launchUrl,
      sourceUrl: candidate.sourceUrl || candidate.launchUrl,
      sourceRepository: candidate.sourceRepository || '',
      sourceCommit: candidate.sourceCommit || '',
      technology: candidate.technology || [],
      engine: candidate.engine || '',
      license: candidate.license,
      legalStatus: candidate.legalStatus,
      tested,
      audioExpected: Boolean(candidate.audioExpected),
      saveExpected: Boolean(candidate.saveExpected),
      pauseSupported: Boolean(candidate.pauseSupported),
      status,
      reason: tested
        ? (byProfile.desktop && byProfile.desktop.reason) || ''
        : candidate.untestedReason || 'Not tested in this Phase 8.2 run.',
      passedProfiles,
      profiles: byProfile,
      viewports: byProfile,
      evidenceCount: evidence.length,
      evidence,
    });
  }
  const counts = { PASS: 0, PARTIAL: 0, BLOCKED: 0, NOT_PLAYABLE: 0 };
  for (const row of rows) counts[row.status] = (counts[row.status] || 0) + 1;
  const gameCounts = { PASS: 0, PARTIAL: 0, BLOCKED: 0, NOT_PLAYABLE: 0 };
  for (const game of games) gameCounts[game.status] = (gameCounts[game.status] || 0) + 1;
  const passedRuntimeFamilies = [];
  for (const game of games) {
    if (game.tested && game.status === 'PASS' && !passedRuntimeFamilies.includes(game.runtimeId)) passedRuntimeFamilies.push(game.runtimeId);
  }
  const thirdFamilyVerified = passedRuntimeFamilies.includes(THIRD_RUNTIME);
  const regressionGames = games.filter((game) => game.tested && game.role === 'regression');
  const regressionOk = regressionGames.every((game) => game.status === 'PASS');
  const auditMissing = !audit || !rows.length;
  const overall = auditMissing ? 'MISSING' : (thirdFamilyVerified && regressionOk ? 'PASS' : 'PARTIAL');
  return {
    schema: 'aigameria.phase8.2.game-playability/1',
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    browser: (audit && audit.browser) || '',
    upstream: UPSTREAM,
    playable_means: 'PASS only when the Phase 8.2 probe measured, on desktop 1440x900 and on iPhone 15 Pro Max 430x932 and iPhone SE 375x667: a loaded game frame, a rendered scene, a real start input with a measurable state change, a real second input with its own effect, controls, resize, clean exit back to Console TV, and no JS error, failed request, missing asset or overflow. A link, a loaded frame or an autonomous animation alone is never PASS.',
    third_runtime: {
      family: THIRD_RUNTIME,
      game_id: 'clumsy-bird',
      verified: thirdFamilyVerified,
      note: thirdFamilyVerified
        ? 'Clumsy Bird passed on all three profiles in this run; the melonJS family is VERIFIED.'
        : 'No melonJS game passed on all three profiles in this run; the melonJS family is not VERIFIED.',
    },
    counts,
    gameCounts,
    passedRuntimeFamilies,
    overall,
    rows: rows.map((row) => ({
      id: row.id,
      runtimeId: row.runtimeId,
      viewport: row.viewport,
      viewportName: row.viewportName,
      viewportProfile: row.viewportProfile,
      status: row.status,
      reason: row.reason,
    })),
    games,
  };
}

function buildRuntimeRegistry(gamesReport, audit, regression, ci) {
  const runtimesBody = readJSON(join(ROOT, 'apps/web/runtime-bridge/runtimes.json')) || { runtimes: [] };
  const gamesBody = readJSON(join(ROOT, 'apps/web/runtime-bridge/games.json')) || { games: [] };
  const integrityBody = readJSON(join(ROOT, 'apps/web/runtime-bridge/integrity.json')) || null;
  const previous = readJSON(join(PHASE8, 'runtime-registry.json')) || null;
  const previousById = {};
  for (const one of (previous && previous.runtimes) || []) {
    if (one && one.id) previousById[one.id] = one.verification ? one.verification.status : 'UNKNOWN';
  }
  const runtimesText = readText(join(ROOT, 'apps/web/runtime-bridge/runtimes.json'));
  const gamesText = readText(join(ROOT, 'apps/web/runtime-bridge/games.json'));
  const families = (runtimesBody.runtimes || []).map((runtime) => {
    const testedGames = gamesReport.games.filter((game) => game.runtimeId === runtime.id && game.tested);
    const passedGames = testedGames.filter((game) => game.status === 'PASS');
    const partialGames = testedGames.filter((game) => game.status === 'PARTIAL');
    const playableGames = testedGames.filter((game) => game.status === 'PASS' || game.status === 'PARTIAL');
    let status = 'UNTESTED';
    if (passedGames.length > 0) status = 'VERIFIED';
    else if (playableGames.length > 0) status = 'PARTIAL';
    else if (testedGames.length > 0) status = 'NOT_PLAYABLE';
    return {
      id: runtime.id,
      name: runtime.name,
      engine: runtime.engine,
      repository: runtime.runtime_license ? runtime.runtime_license.repository : runtime.repository || '',
      runtime_license: runtime.runtime_license || null,
      game_formats: runtime.game_formats || [],
      required_assets: runtime.required_assets || [],
      bios_firmware: runtime.bios_firmware || [],
      licensing_status: runtime.licensing_status || '',
      browser_compatibility: runtime.browser_compatibility || '',
      mobile_compatibility: runtime.mobile_compatibility || '',
      controller_support: runtime.controller_support || null,
      audio_support: runtime.audio_support || '',
      save_state_support: runtime.save_state_support || '',
      pause_resume_support: Boolean(runtime.pause_resume_support),
      known_limitations: runtime.known_limitations || [],
      adapter: runtime.adapter || '',
      game_ids: runtime.game_ids || [],
      integrated: Boolean(runtime.integrated),
      verification: {
        status,
        tested_games: testedGames.map((game) => ({ id: game.id, status: game.status, passedProfiles: game.passedProfiles })),
        passed_games: passedGames.map((game) => game.id),
        partial_games: partialGames.map((game) => game.id),
        previous_phase8_1_status: previousById[runtime.id] || 'UNKNOWN',
        source: 'docs/phase8.2/real-game-validation/audit.json',
        note: status === 'VERIFIED'
          ? `${passedGames.map((game) => game.id).join(', ')} passed on Desktop 1440x900, iPhone 15 Pro Max 430x932 and iPhone SE 375x667 in this run.`
          : status === 'PARTIAL'
            ? 'A game in this family was measured playable on some profile but did not pass on all three profiles; the family is reported PARTIAL.'
            : status === 'NOT_PLAYABLE'
              ? 'No tested game in this family passed the real start input on this run.'
              : 'No game in this family was tested in this Phase 8.2 run; the previous Phase 8.1 status stands and no new claim is made.',
      },
    };
  });
  return {
    schema: 'aigameria.phase8.2.runtime-registry/1',
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    run_url: ci.run_url || '',
    browser: (audit && audit.browser) || '',
    source: 'apps/web/runtime-bridge/runtimes.json (unchanged from Phase 8.1)',
    digests: {
      runtimes: sha256(runtimesText),
      games: sha256(gamesText),
      pinned: integrityBody ? integrityBody.digests || null : null,
    },
    upstream: UPSTREAM,
    summary: {
      runtimeFamilies: families.length,
      familiesVerified: families.filter((one) => one.verification.status === 'VERIFIED').map((one) => one.id),
      familiesPartial: families.filter((one) => one.verification.status === 'PARTIAL').map((one) => one.id),
      familiesNotPlayable: families.filter((one) => one.verification.status === 'NOT_PLAYABLE').map((one) => one.id),
      thirdRuntime: THIRD_RUNTIME,
      thirdRuntimeVerified: families.some((one) => one.id === THIRD_RUNTIME && one.verification.status === 'VERIFIED'),
      registryGames: (gamesBody.games || []).length,
      registryRuntimes: (runtimesBody.runtimes || []).length,
      regressionOk: regression.phase7_regression_ok,
    },
    runtimes: families,
    registry_games: (gamesBody.games || []).map((game) => ({
      id: game.id,
      runtimeId: game.runtimeId,
      title: game.title,
      launchUrl: game.launchUrl,
      license: game.license,
      legalStatus: game.legalStatus,
      status: game.status,
      reason: game.reason || '',
    })),
  };
}

function licensingMarkdown(gamesReport) {
  const lines = [];
  lines.push('# Phase 8.2 licensing audit');
  lines.push('');
  lines.push('Every value here comes from the pinned Universal Gaming Source Vault record and the repositories\' own licence files; the runtime licence and the game licence are recorded separately. The bridge bundles no game file, ROM, BIOS or asset: each game opens at its own hosted page in a frame.');
  lines.push('');
  lines.push('## Runtime and game licences of the tested candidates');
  lines.push('');
  lines.push('| Game | Runtime family | Game licence | Legal status | Source repository | Hosted launch URL |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const candidate of CANDIDATES.filter((one) => one.tested)) {
    lines.push(`| ${candidate.title} (\`${candidate.id}\`) | \`${candidate.runtimeId}\` | ${candidate.license} | ${candidate.legalStatus} | ${candidate.sourceRepository} | ${candidate.launchUrl} |`);
  }
  lines.push('');
  lines.push('## The third runtime (melonJS)');
  lines.push('');
  lines.push('- Runtime: melonJS HTML5 game engine, MIT licence (https://github.com/melonjs/melonJS). Clumsy Bird vendors a minified melonJS build that also contains howler.js (MIT) in `js/melonJS-min.js`.');
  lines.push('- Game: Clumsy Bird by Ellison Leão (https://github.com/ellisonleao/clumsy-bird), GPL-3.0, source commit `fae3d487d5` (2017-06-16). The repository is archived; its GitHub Pages build was still served on 2026-12-21.');
  lines.push('- The game is a MelonJS Flappy Bird-style clone, not the original Flappy Bird; the Vault notes that no original Flappy Bird assets are included.');
  lines.push('- Nothing is copied or bundled by AIGAMERIA: the game code, art, audio and font stay on `ellisonleao.github.io` and load in the frame.');
  lines.push('- Hosting itself is GitHub Pages; the licence of the game code (GPL-3.0) is separate from the fact that the page is hosted by GitHub.');
  lines.push('');
  lines.push('## Other existing melonJS games researched (not connected, not distributed)');
  lines.push('');
  lines.push('See `docs/phase8.2/game-catalog.json`: the researched melonJS games record their repository licence and whether a hosted build exists. Games whose licence is unclear or missing stay out of public distribution and are not added to the registry.');
  lines.push('');
  lines.push('## Legal status of the games already in the registry');
  lines.push('');
  for (const candidate of CANDIDATES.filter((one) => !one.tested)) {
    lines.push(`- \`${candidate.id}\`: ${candidate.license} — ${candidate.legalStatus}. ${candidate.untestedReason || ''}`);
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function limitationsMarkdown(gamesReport, audit, registry, regression, ci) {
  const lines = [];
  lines.push('# Phase 8.2 known limitations');
  lines.push('');
  lines.push('These are measured facts of this run, not hedges.');
  lines.push('');
  lines.push('## Real-device limits');
  lines.push('');
  lines.push('- No physical phone was used. The mobile profiles are Chromium device emulations (iPhone 15 Pro Max 430x932 DPR 3 with touch, iPhone SE 375x667 DPR 2 with touch); the desktop profile is Chromium 1440x900 without touch.');
  lines.push('- Audible speaker output cannot be observed in headless Chromium: audio is measured by AudioContext/HTMLMediaElement instrumentation inside the game frame.');
  lines.push('- This run used a synthetic Gamepad API device only; no physical controller was verified.');
  lines.push('');
  lines.push('## What the probe can and cannot see');
  lines.push('');
  lines.push('- The game frame is cross-origin: the bridge cannot pause it, read its save slot directly or inject trusted input into it. Pause is reported as not supported, never faked.');
  lines.push('- A canvas game\'s visible state is measured from screenshots inside the frame plus the game\'s own exposed state where the game exposes one (Clumsy Bird: melonJS screen state, game.data.start/score/steps and the bird sprite position sampled every animation frame).');
  lines.push('- Idle motion of a game is sampled before any input, so an animation that runs on its own is not counted as an input effect; the second input is measured against the game\'s own frame-rate samples with a pre-input control.');
  lines.push('- Failed requests record their phase and time: a net::ERR_ABORTED of the game\'s own document request or of its own Cloudflare analytics beacon (the document loaded and kept its frame instance) is recorded on its own, not counted as a failed asset request.');
  lines.push('- The overflow test judges the launcher\'s own page, the exit button, the frame box fitting the viewport and the game surface; the game\'s own page inside the cross-origin frame may scroll (recorded as frameContent).');
  lines.push('- Failed requests, HTTP 4xx/5xx responses, broken images and uncaught JS errors are recorded from the browser and from the frame instrumentation; nothing is filtered except `/favicon.ico`.');
  lines.push('');
  lines.push('## Runtime and game limits');
  lines.push('');
  for (const runtime of registry.runtimes) {
    if (!runtime.verification || runtime.verification.status === 'UNTESTED') continue;
    for (const note of runtime.known_limitations || []) {
      lines.push(`- ${runtime.id}: ${note}`);
    }
  }
  lines.push('- Clumsy Bird\'s repository is archived and hosted only on GitHub Pages; if that page stops being served the game cannot be played through the bridge (no game file is bundled).');
  lines.push('- Clumsy Bird is a Flappy Bird-style clone; its own GPL-3.0 licence covers its code and its art is credited by the game itself.');
  lines.push('');
  lines.push('## CI limits');
  lines.push('');
  const counts = gamesReport.counts || {};
  lines.push(`- Browser rows measured in this run: PASS ${counts.PASS || 0}, PARTIAL ${counts.PARTIAL || 0}, NOT_PLAYABLE ${counts.NOT_PLAYABLE || 0}, BLOCKED ${counts.BLOCKED || 0}.`);
  lines.push(`- Third runtime (melonJS) verified: ${gamesReport.third_runtime.verified ? 'yes' : 'no'}.`);
  lines.push(`- Phase 7 regression (10 consoles + runtime audit): ${regression.phase7_regression_ok ? 'passed' : 'not passed'}.`);
  lines.push(`- CI job list available: ${ci.available ? 'yes' : 'no'} (${ci.note}).`);
  lines.push('- The workflow runs on a GitHub-hosted ubuntu-latest runner with Chromium installed by Playwright (headless); timings and FPS-like numbers are those of that runner, not of a phone or a desktop GPU.');
  if (audit && audit.fatal) lines.push(`- The audit reported a fatal error: ${audit.fatal.slice(0, 300)}`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function markdownTable(headers, rows) {
  const lines = [];
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const row of rows) lines.push(`| ${row.join(' | ')} |`);
  return lines;
}

function finalReportMarkdown(gamesReport, registry, regression, ci, audit) {
  const clumsy = gamesReport.games.find((game) => game.id === 'clumsy-bird') || null;
  const byProfile = (game, label) => (game && game.profiles && game.profiles[label]) || null;
  const desktop = byProfile(clumsy, 'desktop');
  const large = byProfile(clumsy, 'iphone15promax');
  const small = byProfile(clumsy, 'iphonese');
  const described = (row) => (row ? `${row.status}${row.reason ? ` — ${row.reason}` : ''}` : 'not measured');
  const effect = (row) => {
    if (!row) return 'not measured';
    const round1 = row.measurements && row.measurements.round1;
    const round2 = row.measurements && row.measurements.round2;
    const state = round1 && round1.stateAfter ? `${round1.stateBefore ? round1.stateBefore.screen : '?'} -> ${round1.stateAfter.screen}` : 'no state probe';
    const flap = round2 && round2.samples ? `max rise ${round2.samples.maxDrop}px per frame (pre-input ${round2.samples.preMaxDrop}px), audio new source ${round2.audioStarted ? 'yes' : 'no'}` : 'no flap samples';
    return `first input: ${state}; ${round1 && round1.pictureChanged ? 'picture changed' : 'picture unchanged'}; second input: ${flap}`;
  };
  const counts = gamesReport.counts || {};
  const gameCounts = gamesReport.gameCounts || {};
  const rows = [
    ['1. Which third runtime family was chosen', `\`${gamesReport.third_runtime.family}\` (melonJS HTML5 game engine), with Clumsy Bird`],
    ['2. Its original repository', 'Runtime: https://github.com/melonjs/melonJS (MIT). Game: https://github.com/ellisonleao/clumsy-bird at commit `fae3d487d5` (GPL-3.0).'],
    ['3. Which ready game was used', `Clumsy Bird, opened at ${clumsy ? clumsy.launchUrl : 'https://ellisonleao.github.io/clumsy-bird/'} in the bridge frame (no file copied).`],
    ['4. Runtime licence', 'MIT (melonJS engine, vendored in the game\'s `js/melonJS-min.js`; howler.js MIT inside it).'],
    ['5. Game licence', 'GPL-3.0 (Clumsy Bird, `ellisonleao/clumsy-bird`, source commit `fae3d487d5`). Vault legal status: OPEN_LICENSE.'],
    ['6. Did the game really build', 'Nothing was built here: the repository is archived and its own prebuilt hosted files (`index.html`, `js/melonJS-min.js`, `build/clumsy-min.js`, data assets) were served by `ellisonleao.github.io` and loaded in the frame. The Vault lists the repository as archived with a live GitHub Pages build on 2026-12-21.'],
    ['7. Did it run on Desktop (1440x900)', described(desktop)],
    ['8. Did it run on Mobile (iPhone 15 Pro Max 430x932 and iPhone SE 375x667)', `iPhone 15 Pro Max: ${described(large)}. iPhone SE: ${described(small)}.`],
    ['9. First input effect', effect(desktop)],
    ['10. Second input independent progress', effect(desktop)],
    ['11. PASS / FAIL counts', `Browser rows: PASS ${counts.PASS || 0}, PARTIAL ${counts.PARTIAL || 0}, NOT_PLAYABLE ${counts.NOT_PLAYABLE || 0}, BLOCKED ${counts.BLOCKED || 0} (game-level: PASS ${gameCounts.PASS || 0}, PARTIAL ${gameCounts.PARTIAL || 0}, NOT_PLAYABLE ${gameCounts.NOT_PLAYABLE || 0}).`],
    ['12. Was the third family VERIFIED', gamesReport.third_runtime.verified ? 'yes' : `no — ${gamesReport.third_runtime.note}`],
    ['13. Regression in the two previous runtimes', gamesReport.games.some((game) => game.role === 'regression' && game.tested)
      ? (gamesReport.games.filter((game) => game.role === 'regression' && game.tested).every((game) => game.status === 'PASS')
        ? 'no regression — A Dark Room (html5-native) and Blockly Games: Maze (blockly-games) passed on all three profiles with the Phase 8.2 probe'
        : `yes — regression: ${gamesReport.games.filter((game) => game.role === 'regression' && game.tested).map((game) => `${game.id}: ${game.status}`).join(', ')}`)
      : 'not measured in this run'],
    ['14. Was there real physical-device testing', 'No — the two mobile profiles are Chromium device emulations with touch; no physical phone or controller was attached. Audible output is not observable in headless Chromium.'],
    ['15. What limitations remain', 'See `docs/phase8.2/known-limitations.md`: cross-origin frame (no pause, no direct save-slot read), emulated phone profiles, headless audio instrumentation instead of audible output, archived game repository on GitHub Pages as an external availability risk, and the synthetic Gamepad API only.'],
  ];
  const lines = [];
  lines.push('# Phase 8.2 final report — third runtime family: melonJS and Clumsy Bird');
  lines.push('');
  lines.push(`Run: ${ci.run_url || 'local run'}, commit \`${(audit && audit.commit) || process.env.GITHUB_SHA || ''}\`, browser ${(audit && audit.browser) || 'unknown'}, generated ${new Date().toISOString()}.`);
  lines.push('');
  lines.push('## Mission result');
  lines.push('');
  lines.push(gamesReport.overall === 'PASS' && regression.phase7_regression_ok
    ? 'MISSION SUCCESS: the third runtime family (melonJS) was genuinely measured with an existing legal game on Desktop 1440x900, iPhone 15 Pro Max 430x932 and iPhone SE 375x667, both inputs had real independent effects, the evidence comes from this run, and the two previous families did not regress.'
    : `MISSION ${gamesReport.overall === 'PASS' ? 'REGRESSION BLOCKED' : 'PARTIAL'}: ${gamesReport.third_runtime.verified ? 'the third family passed' : 'the third family did not pass on every profile'}; ${regression.phase7_regression_ok ? 'the Phase 7 regression passed' : 'the Phase 7 regression did not pass'}. See the per-profile rows and the exact reasons below.`);
  lines.push('');
  lines.push(...markdownTable(['Question', 'Answer'], rows));
  lines.push('');
  lines.push('## Measured rows of this run');
  lines.push('');
  lines.push(...markdownTable(
    ['Game', 'Runtime', 'Profile', 'Status', 'Checks passed', 'Reason'],
    (audit && audit.games ? audit.games : []).map((row) => {
      const checks = row.checks || {};
      const keys = ['load', 'scene_visible', 'game_start', 'input_effect', 'second_input_effect', 'progress_observed', 'resize', 'exit_to_console_tv', 'js_errors', 'failed_requests', 'assets', 'overflow'];
      const passed = keys.filter((key) => checks[key] === true).length;
      return [`${row.id}`, `\`${row.runtimeId}\``, row.viewport, row.status, `${passed}/${keys.length}`, (row.reason || '').replace(/\|/g, '/')];
    })
  ));
  lines.push('');
  lines.push('## Evidence');
  lines.push('');
  lines.push('- `docs/phase8.2/real-game-validation/audit.json` — the whole audit of this run, with per-frame measurements, input channel counts, idle baseline and console/network records.');
  lines.push('- `docs/phase8.2/real-game-validation/<game>/<profile>.json` — the per-profile result; `<profile>-console.txt`, before/after screenshots and the exit screenshot live beside it.');
  lines.push('- `docs/phase8.2/test-results/<game>-<profile>.json` — the per-test result with the failed check names and the required-check counts.');
  lines.push('- `docs/phase8.2/traces/<game>-<profile>.zip` — the Playwright trace of that test (actions and network, no screenshots).');
  lines.push('- `docs/phase8.2/runtime-registry.json`, `game-playability.json`, `game-catalog.json`, `licensing-audit.md`, `known-limitations.md`, `architecture.md`.');
  lines.push('- `docs/phase8.2/regression/regression-summary.json` — the Phase 7 regression conclusions of this run.');
  lines.push('');
  lines.push('## Registry and playability');
  lines.push('');
  lines.push(`Runtime families verified in this run: ${(registry.summary.familiesVerified || []).join(', ') || 'none'}.`);
  lines.push('');
  lines.push(`Passed runtime families with a measured game: ${(gamesReport.passedRuntimeFamilies || []).join(', ') || 'none'}.`);
  lines.push('');
  lines.push('## Phase 7 regression');
  lines.push('');
  lines.push(regression.phase7_regression_ok
    ? 'All ten Phase 7 regression consoles passed in this run, and the Phase 7 real runtime audit exited 0.'
    : 'The Phase 7 regression did not fully pass in this run; see `docs/phase8.2/regression/regression-summary.json`.');
  lines.push('');
  lines.push(...markdownTable(['Console', 'Job', 'Conclusion', 'URL'], REG_CONSOLES.map((id) => [id, String(regression.consoles[id].job || 'not run'), regression.consoles[id].conclusion, regression.consoles[id].url])));
  lines.push('');
  lines.push(`Phase 7 runtime audit: exit code ${regression.phase7_runtime.exit_code === null ? 'unknown' : regression.phase7_runtime.exit_code}, job conclusion ${regression.phase7_runtime.conclusion}.`);
  lines.push('');
  lines.push('## CI jobs of this run');
  lines.push('');
  lines.push(...markdownTable(
    ['Phase', 'Job', 'Conclusion', 'URL'],
    [ci.unit, ci.runtime, ci.evidence, ci.result, ci.phase7_runtime].filter(Boolean).map((job) => [job.name, String(job.id), job.conclusion || job.status, job.url])
  ));
  lines.push('');
  lines.push(`Nothing was merged and nothing was deployed by this run. The branch is \`feat/phase8.2-third-runtime\`.`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const audit = readJSON(join(VALIDATION, 'audit.json'));
  const { ci, regression } = collectJobs();
  await writeJSON(join(PHASE82, 'regression/regression-summary.json'), regression);
  const gamesReport = buildGamesReport(audit);
  const registry = buildRuntimeRegistry(gamesReport, audit, regression, ci);
  gamesReport.summary = {
    counts: gamesReport.counts,
    gameCounts: gamesReport.gameCounts,
    passedRuntimeFamilies: gamesReport.passedRuntimeFamilies,
    overall: gamesReport.overall,
  };
  gamesReport.regression = {
    file: 'docs/phase8.2/regression/regression-summary.json',
    consoles_ok: regression.consoles_ok,
    phase7_regression_ok: regression.phase7_regression_ok,
  };
  await writeJSON(join(PHASE82, 'game-playability.json'), gamesReport);
  await writeJSON(join(PHASE82, 'runtime-registry.json'), registry);
  const catalog = readJSON(join(PHASE82, 'game-catalog.json'));
  if (catalog && Array.isArray(catalog.games)) {
    for (const entry of catalog.games) {
      const measured = gamesReport.games.find((game) => game.id === entry.id || (entry.id && entry.id.toLowerCase() === game.id));
      if (measured && entry.connected) {
        entry.measured = {
          status: measured.status,
          passedProfiles: measured.passedProfiles,
          tested: measured.tested,
          source: 'docs/phase8.2/real-game-validation/audit.json',
        };
      }
    }
    catalog.generated_at = new Date().toISOString();
    catalog.commit = process.env.GITHUB_SHA || '';
    await writeJSON(join(PHASE82, 'game-catalog.json'), catalog);
  }
  await writeText(join(PHASE82, 'licensing-audit.md'), licensingMarkdown(gamesReport));
  await writeText(join(PHASE82, 'known-limitations.md'), limitationsMarkdown(gamesReport, audit, registry, regression, ci));
  await writeText(join(PHASE82, 'FINAL-REPORT.md'), finalReportMarkdown(gamesReport, registry, regression, ci, audit));
  console.log(`phase8.2 overall: ${gamesReport.overall}, third runtime verified: ${gamesReport.third_runtime.verified ? 'yes' : 'no'}, families verified: ${(registry.summary.familiesVerified || []).join(', ') || 'none'}`);
  console.log(`phase7 regression ok: ${regression.phase7_regression_ok ? 'yes' : 'no'}, rows: ${JSON.stringify(gamesReport.counts)}`);
}

main().catch((error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
