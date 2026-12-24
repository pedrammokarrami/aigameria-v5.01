// Phase 7 evidence report: reads only the files this run wrote (Phase 6
// regression results, the real-browser runtime audits, the per-game execution
// evidence and the real GitHub Actions job list) and writes one honest REPORT.md
// and scores.json for every console, plus the Phase 7 index. No score is typed
// by hand; a missing file is reported as missing, never filled with a PASS.

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONSOLES = require('../tests/console-phase7/consoles.cjs');
const OUT = path.join(ROOT, 'docs/console-phase7');
const PHASE6 = path.join(ROOT, 'docs/console-aaa-transformation');
const COMMIT = process.env.GITHUB_SHA || process.env.PHASE7_COMMIT || '';
const RUN_ID = process.env.GITHUB_RUN_ID || '';
const REPOSITORY = process.env.GITHUB_REPOSITORY || 'pedrammokarrami/aigameria-v5.01';
const SERVER = process.env.GITHUB_SERVER_URL || 'https://github.com';
const JOBS_FILE = process.env.PHASE7_JOBS_FILE || '';
const STATUS = { PASS: 'PASS', PARTIAL: 'PARTIAL', FAIL: 'FAIL', NA: 'NOT_APPLICABLE' };
const VIEWS = ['desktop', 'mobile'];

async function readJSON(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
}

async function writeJSON(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function writeText(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, value, 'utf8');
}

function statusOf(value) {
  return value ? STATUS.PASS : STATUS.FAIL;
}

function combine(statuses) {
  if (statuses.includes(STATUS.FAIL)) return STATUS.FAIL;
  if (statuses.includes(STATUS.PARTIAL)) return STATUS.PARTIAL;
  return STATUS.PASS;
}

async function jobsForRun() {
  if (!JOBS_FILE || !existsSync(JOBS_FILE)) return [];
  const body = await readJSON(JOBS_FILE);
  return Array.isArray(body && body.jobs)
    ? body.jobs.map((job) => ({
        id: job.id,
        name: job.name,
        status: job.status,
        conclusion: job.conclusion || '',
        html_url: job.html_url || '',
        started_at: job.started_at || '',
        completed_at: job.completed_at || '',
      }))
    : [];
}

function phase6Summary(phase6) {
  if (!phase6) return null;
  return {
    source: 'docs/console-aaa-transformation/' + phase6.console + '/scores.json',
    quality_average: phase6.after ? phase6.after.quality.average : null,
    authenticity: phase6.after ? phase6.after.authenticity.score : null,
    functional_fidelity: phase6.after && phase6.after.functional_fidelity ? phase6.after.functional_fidelity.score : null,
    similarity: phase6.after && phase6.after.similarity ? phase6.after.similarity.max_similarity : null,
    ok: Boolean(phase6.ok),
  };
}

function regressionStatus(result) {
  if (!result) return { status: STATUS.FAIL, note: 'Phase 6 regression result file is missing', checks: {} };
  const failed = Object.entries(result.checks || {}).filter(([, ok]) => !ok).map(([key]) => key);
  return {
    status: statusOf(result.ok),
    note: result.ok ? 'Phase 6 regression test passed' : `Phase 6 regression test failed (${failed.join(', ') || 'see errors'})`,
    checks: result.checks || {},
    errors: result.errors || [],
    failures: result.failures || [],
  };
}

function viewportChecks(runtime, key) {
  const viewports = (runtime && runtime.viewports) || {};
  return {
    desktop: Boolean(viewports.desktop && viewports.desktop.checks && viewports.desktop.checks[key]),
    mobile: Boolean(viewports.mobile && viewports.mobile.checks && viewports.mobile.checks[key]),
  };
}

function bothViewports(flags) {
  return Boolean(flags.desktop && flags.mobile);
}

function claimedGames(runtime) {
  const viewports = (runtime && runtime.viewports) || {};
  const desktop = viewports.desktop || viewports.mobile || {};
  return (desktop.games || []).filter((game) => game.embeddable);
}

function gameRun(runtime, gameId) {
  const viewports = (runtime && runtime.viewports) || {};
  const out = {};
  for (const view of VIEWS) {
    const result = (viewports[view] && (viewports[view].gameExecutions || []).find((one) => one.id === gameId)) || null;
    out[view] = result ? { status: result.status, checks: result.checks || {}, measurements: result.measurements || {}, errors: result.errors || [] } : null;
  }
  return out;
}

function gameStatus(runs) {
  const desktop = runs.desktop ? runs.desktop.status : 'MISSING';
  const mobile = runs.mobile ? runs.mobile.status : 'MISSING';
  if (desktop === 'PASS' && mobile === 'PASS') return STATUS.PASS;
  if (desktop === 'FAIL' || mobile === 'FAIL' || desktop === 'MISSING' || mobile === 'MISSING') return STATUS.FAIL;
  return STATUS.PARTIAL;
}

// The runtime job writes one audit per viewport as soon as that viewport
// finishes and the grouped per-console audit after the second viewport. Read
// the viewport files first so a run that stopped halfway still reports only
// what really ran, never a stale copy from an earlier run.
async function loadRuntime(cfg) {
  const folder = path.join(OUT, cfg.id);
  const grouped = await readJSON(path.join(folder, 'runtime-audit.json'));
  const files = {
    desktop: await readJSON(path.join(folder, 'runtime-audit-desktop.json')),
    mobile: await readJSON(path.join(folder, 'runtime-audit-mobile.json')),
  };
  const fromGrouped = (grouped && grouped.viewports) || {};
  const viewports = {
    desktop: files.desktop || fromGrouped.desktop || null,
    mobile: files.mobile || fromGrouped.mobile || null,
  };
  if (!viewports.desktop && !viewports.mobile) return null;
  const first = viewports.desktop || viewports.mobile;
  return {
    schema: 'aigameria.console-phase7.console-runtime-audit/1',
    phase: 7,
    generated_at: (grouped && grouped.generated_at) || first.generated_at || '',
    commit: (grouped && grouped.commit) || first.commit || '',
    run_id: (grouped && grouped.run_id) || first.run_id || '',
    job: (grouped && grouped.job) || first.job || '',
    browser: (grouped && grouped.browser) || first.browser || '',
    console: cfg.id,
    name: first.name || cfg.name,
    gamepad: (viewports.desktop && viewports.desktop.gamepad) || (viewports.mobile && viewports.mobile.gamepad) || null,
    independent: Boolean(first.games.length === 0 || first.gameExecutions.length > 0),
    viewports,
    knownLimitations: [
      ...new Set([
        ...((viewports.desktop && viewports.desktop.knownLimitations) || []),
        ...((viewports.mobile && viewports.mobile.knownLimitations) || []),
      ]),
    ],
  };
}

async function buildConsole(cfg) {
  const folder = path.join(OUT, cfg.id);
  const runtime = await loadRuntime(cfg);
  const regDesktop = cfg.extra ? null : await readJSON(path.join(folder, 'test-results', 'desktop.json'));
  const regMobile = cfg.extra ? null : await readJSON(path.join(folder, 'test-results', 'mobile.json'));
  const phase6 = cfg.extra ? null : await readJSON(path.join(PHASE6, cfg.id, 'scores.json'));
  const regD = cfg.extra
    ? { status: STATUS.NA, note: 'This archive-only card has no Phase 6 regression suite' }
    : regressionStatus(regDesktop);
  const regM = cfg.extra
    ? { status: STATUS.NA, note: 'This archive-only card has no Phase 6 regression suite' }
    : regressionStatus(regMobile);
  const viewports = (runtime && runtime.viewports) || {};
  const viewPresent = (view) => Boolean(viewports[view] && viewports[view].checks);
  const hasRuntime = viewPresent('desktop') || viewPresent('mobile');
  const bothRuntime = viewPresent('desktop') && viewPresent('mobile');
  const missingViews = VIEWS.filter((view) => !viewPresent(view));
  const noAudit = 'Not measured: no runtime audit was written for this console.';
  const notBoth = `Not measured at both viewports: the runtime audit is missing for ${missingViews.join(' and ')}.`;
  const where = (key) =>
    VIEWS.map((view) => `${view}=${viewPresent(view) ? (viewports[view].checks[key] ? 'PASS' : 'FAIL') : 'MISSING'}`).join(', ');
  const errorCount = (view) => (viewPresent(view) ? (viewports[view].errors || []).length : 'missing');
  const runtimeCheck = (key) => (hasRuntime && bothRuntime ? bothViewports(viewportChecks(runtime, key)) : false);
  const home = runtimeCheck('console_home_mounted');
  const expected = runtimeCheck('honest_expected_text');
  const counts = runtimeCheck('archive_counts_match');
  const metadata = runtimeCheck('real_metadata_shown');
  const storeOpen = runtimeCheck('store_opens');
  const storeContent = runtimeCheck('store_has_content');
  const storeClose = runtimeCheck('store_closes');
  const searchOpen = runtimeCheck('search_opens');
  const searchInput = runtimeCheck('search_input');
  const searchClose = runtimeCheck('search_closes');
  const soundReady = runtimeCheck('sound_manager_ready');
  const soundPlayed = runtimeCheck('sound_cues_played');
  const backWall = runtimeCheck('back_returns_to_wall');
  const noErrors = runtimeCheck('no_page_errors');

  const claimed = claimedGames(runtime);
  const games = claimed.map((game) => {
    const runs = gameRun(runtime, game.id);
    const desktop = runs.desktop ? runs.desktop.status : 'MISSING';
    const mobile = runs.mobile ? runs.mobile.status : 'MISSING';
    return {
      id: game.id,
      title: game.title,
      runtimeKind: game.runtimeKind,
      launchUrl: game.launchUrl,
      assetRequirements: game.assetRequirements || [],
      desktop,
      mobile,
      status: gameStatus(runs),
      runs,
    };
  });
  const gameStatusOverall = hasRuntime ? (games.length === 0 ? STATUS.PASS : combine(games.map((game) => game.status))) : STATUS.FAIL;
  const pauseChecks = games.map((game) => {
    const runs = game.runs;
    const states = VIEWS.map((view) => {
      const run = runs[view];
      if (!run) return { supported: false, held: false };
      return {
        supported: Boolean(run.checks.pause_supported),
        held: Boolean(run.checks.pause_held_picture),
      };
    });
    if (states.every((one) => one.supported && one.held)) return STATUS.PASS;
    if (states.some((one) => one.supported)) return STATUS.PARTIAL;
    return STATUS.FAIL;
  });
  const pauseStatus = !hasRuntime ? STATUS.FAIL : games.length === 0 ? STATUS.PASS : combine(pauseChecks);
  const assetStatus = !hasRuntime
    ? STATUS.FAIL
    : games.length === 0
      ? STATUS.PASS
      : games.every((game) => (game.assetRequirements || []).length === 0)
        ? STATUS.PASS
        : STATUS.PARTIAL;
  let noUnverifiedPlayable = true;
  if (runtime) {
    for (const view of VIEWS) {
      const list = ((runtime.viewports || {})[view] && runtime.viewports[view].games) || [];
      for (const game of list) {
        if (game.embeddable && !(game.runtimeKind === 'native')) noUnverifiedPlayable = false;
        if (!game.embeddable && game.archivePlayable && game.runtimeKind !== 'not-playable') noUnverifiedPlayable = false;
      }
    }
  } else {
    noUnverifiedPlayable = false;
  }
  const gamepad = await gamepadResult(runtime);
  const criteria = {
    phase6_regression_desktop: regD,
    phase6_regression_mobile: regM,
    phase6_quality_preserved: {
      status: cfg.extra ? STATUS.NA : phase6 && phase6.ok && regD.status === STATUS.PASS && regM.status === STATUS.PASS ? STATUS.PASS : STATUS.FAIL,
      note: cfg.extra
        ? 'Archive-only card: no Phase 6 visual score or regression suite exists for it.'
        : phase6 && phase6.ok
          ? 'Phase 6 evidence and its screenshots are preserved; both regression viewports pass.'
          : 'Phase 6 evidence is missing or its regression did not pass.',
    },
    console_home_mounted: {
      status: hasRuntime ? statusOf(home) : STATUS.FAIL,
      note: !hasRuntime
        ? noAudit
        : bothRuntime
          ? home
            ? 'Console TV opened the console home at desktop and mobile sizes.'
            : `Console home mount was measured: ${where('console_home_mounted')}.`
          : notBoth,
    },
    honest_state_and_metadata: {
      status: hasRuntime ? statusOf(bothRuntime && expected && counts && metadata) : STATUS.FAIL,
      note: !hasRuntime
        ? noAudit
        : bothRuntime
          ? `Rendered home checks — expected system text: ${where('honest_expected_text')}; archive count equals the console's games: ${where('archive_counts_match')}; real archive metadata: ${where('real_metadata_shown')}.`
          : notBoth,
    },
    store_library: {
      status: cfg.extra ? STATUS.NA : hasRuntime ? statusOf(storeOpen && storeContent && storeClose) : STATUS.FAIL,
      note: cfg.extra
        ? 'Archive-only console card has no environment store of its own.'
        : !hasRuntime
          ? noAudit
          : bothRuntime
            ? `The console Store opened with its own content and closed again (opens ${where('store_opens')}; content ${where('store_has_content')}; closes ${where('store_closes')}).`
            : notBoth,
    },
    search: {
      status: cfg.extra ? STATUS.NA : hasRuntime ? statusOf(searchOpen && searchInput && searchClose) : STATUS.FAIL,
      note: cfg.extra
        ? 'Archive-only console card has no per-console search.'
        : !hasRuntime
          ? noAudit
          : bothRuntime
            ? `The shared search overlay opened, accepted input and closed (opens ${where('search_opens')}; input ${where('search_input')}; closes ${where('search_closes')}).`
            : notBoth,
    },
    audio: {
      status: hasRuntime ? statusOf(soundReady && soundPlayed) : STATUS.FAIL,
      note: !hasRuntime
        ? noAudit
        : bothRuntime
          ? `Sound manager loaded, unlocked on a real gesture and recorded real cue activity (manager ${where('sound_manager_ready')}; cues ${where('sound_cues_played')}). Audible speaker output is not observable in headless Chromium.`
          : notBoth,
    },
    back_and_exit: {
      status: hasRuntime
        ? statusOf(
            bothRuntime &&
              backWall &&
              games.every(
                (game) =>
                  game.runs.desktop &&
                  game.runs.mobile &&
                  game.runs.desktop.checks.exit_returned_home &&
                  game.runs.mobile.checks.exit_returned_home,
              ),
          )
        : STATUS.FAIL,
      note: !hasRuntime
        ? noAudit
        : bothRuntime
          ? games.length === 0
            ? `Back returned to the wall at both sizes (back to wall ${where('back_returns_to_wall')}).`
            : `Back returned to the wall and Esc returned from each launched game to its console home (back to wall ${where('back_returns_to_wall')}; game exit checks are in game_execution).`
          : notBoth,
    },
    game_execution: {
      status: gameStatusOverall,
      note: !hasRuntime
        ? noAudit
        : games.length === 0
          ? 'No game is claimed playable in AIGAMERIA on this console; the archive games on it are honestly shown as Not Playable.'
          : `${games.length} claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.`,
    },
    pause_resume: {
      status: pauseStatus,
      note: !hasRuntime
        ? noAudit
        : games.length === 0
          ? 'No claimed playable game on this console; pause/resume is not applicable.'
          : 'The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.',
    },
    asset_vault: {
      status: assetStatus,
      note: !hasRuntime
        ? noAudit
        : games.every((game) => (game.assetRequirements || []).length === 0)
          ? 'No external game asset is required by the claimed playable builds; no unverified build is labeled playable.'
          : 'At least one claimed game declares asset requirements that this pass did not furnish.',
    },
    unverified_not_labeled_playable: {
      status: statusOf(noUnverifiedPlayable),
      note: hasRuntime
        ? 'Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.'
        : noAudit,
    },
    gamepad_controller: gamepad,
    no_page_errors: {
      status: hasRuntime ? statusOf(bothRuntime && noErrors) : STATUS.FAIL,
      note: !hasRuntime
        ? noAudit
        : bothRuntime
          ? `Page-origin console/page errors recorded: desktop=${errorCount('desktop')}, mobile=${errorCount('mobile')}. Console messages logged by an embedded external game page are listed separately under known limitations.`
          : notBoth,
    },
  };
  const limitations = [];
  for (const [key, value] of Object.entries(criteria)) {
    if (value.status === STATUS.PARTIAL || value.status === STATUS.FAIL) {
      limitations.push(`${key}: ${value.note}`);
    }
  }
  const runtimeLimitations = [];
  if (runtime) {
    for (const view of VIEWS) {
      const list = ((runtime.viewports || {})[view] && runtime.viewports[view].knownLimitations) || [];
      for (const line of list) if (!runtimeLimitations.includes(line)) runtimeLimitations.push(line);
    }
  }
  if (runtime && runtime.gamepad && runtime.gamepad.note) limitations.push(runtime.gamepad.note);
  limitations.push(...runtimeLimitations);
  if (games.some((game) => game.status === STATUS.PARTIAL)) {
    limitations.push('Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.');
  }
  const critList = Object.values(criteria);
  const measured = critList.filter((one) => one.status !== STATUS.NA);
  const passed = measured.filter((one) => one.status === STATUS.PASS).length;
  const partial = measured.filter((one) => one.status === STATUS.PARTIAL).length;
  const failed = measured.filter((one) => one.status === STATUS.FAIL).length;
  const score = measured.length ? Math.round((10 * (passed + 0.5 * partial)) / measured.length * 100) / 100 : 0;
  const status = failed ? STATUS.FAIL : partial ? STATUS.PARTIAL : STATUS.PASS;
  const jobs = await jobsForRun();
  const targetJobs = jobs.filter((job) => job.name.includes(cfg.id) || job.name.toLowerCase().includes('runtime') || job.name.toLowerCase().includes('evidence'));
  const scores = {
    schema: 'aigameria.console-phase7.scores/1',
    phase: 7,
    generated_at: new Date().toISOString(),
    commit: COMMIT,
    run_id: RUN_ID,
    console: cfg.id,
    name: cfg.name,
    no_hand_typed_scores: true,
    phase6: phase6Summary(phase6),
    phase7: {
      status,
      acceptance_score: score,
      acceptance_score_note: 'Derived from the measured PASS/PARTIAL/FAIL criteria in this file; it is not a visual design score.',
      criteria: Object.fromEntries(Object.entries(criteria).map(([key, value]) => [key, { status: value.status, note: value.note }])),
      claimed_playable_games: games.map((game) => ({
        id: game.id,
        title: game.title,
        runtimeKind: game.runtimeKind,
        status: game.status,
        desktop: game.desktop,
        mobile: game.mobile,
        launchUrl: game.launchUrl,
        assetRequirements: game.assetRequirements,
      })),
      criteria_passed: passed,
      criteria_partial: partial,
      criteria_failed: failed,
    },
    known_limitations: [...new Set(limitations)],
    ci_jobs: targetJobs,
    evidence_files: [
      `docs/console-phase7/${cfg.id}/REPORT.md`,
      `docs/console-phase7/${cfg.id}/scores.json`,
      `docs/console-phase7/${cfg.id}/runtime-audit.json`,
      `docs/console-phase7/${cfg.id}/runtime-audit-desktop.json`,
      `docs/console-phase7/${cfg.id}/runtime-audit-mobile.json`,
      `docs/console-phase7/${cfg.id}/test-results/desktop.json`,
      `docs/console-phase7/${cfg.id}/test-results/mobile.json`,
      `docs/console-phase7/${cfg.id}/screenshots/`,
    ],
  };
  await writeJSON(path.join(folder, 'scores.json'), scores);
  await writeText(path.join(folder, 'REPORT.md'), renderReport(cfg, scores, criteria, games, runtime, targetJobs));
  return scores;
}

function renderReport(cfg, scores, criteria, games, runtime, jobs) {
  const lines = [];
  lines.push(`# ${cfg.name} — Phase 7 real console validation`);
  lines.push('');
  lines.push(`Generated: ${scores.generated_at} · Commit: \`${COMMIT || 'unknown'}\` · Run: ${RUN_ID || 'unknown'} · Console status: **${scores.phase7.status}**`);
  lines.push('');
  lines.push('Scope: this report is written from the real browser run of this branch. The Phase 6 screenshots, reports and stored references were preserved; no visual redesign was made in this pass.');
  lines.push('');
  lines.push('## Phase 7 acceptance');
  lines.push('');
  lines.push('| Criterion | Status | Measured evidence |');
  lines.push('| --- | --- | --- |');
  for (const [key, value] of Object.entries(criteria)) {
    lines.push(`| ${key} | ${value.status} | ${value.note.replace(/\|/g, '\\|')} |`);
  }
  lines.push('');
  lines.push('## Phase 6 baseline carried forward');
  lines.push('');
  if (scores.phase6) {
    lines.push(`- Phase 6 AAA visual quality: **${scores.phase6.quality_average}/10**`);
    lines.push(`- Phase 6 Authenticity: **${scores.phase6.authenticity}/10**`);
    lines.push(`- Phase 6 Functional Fidelity: **${scores.phase6.functional_fidelity}/10**`);
    lines.push(`- Phase 6 closest console similarity: **${scores.phase6.similarity}**`);
    lines.push(`- Phase 6 evidence: \`${scores.phase6.source}\``);
  } else {
    lines.push('- No Phase 6 score file exists for this console (archive-only card).');
  }
  lines.push('');
  lines.push('## Claimed playable games — real execution');
  lines.push('');
  if (!games.length) {
    lines.push('No game is claimed playable in AIGAMERIA for this console. The archive games on it are shown as Not Playable, with the reason the archive or the inner-runtime probe recorded.');
  } else {
    lines.push('| Game | Runtime | Desktop | Mobile | Pause/resume | Assets | Launch URL |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    for (const game of games) {
      const pause = VIEWS.map((view) => {
        const run = game.runs[view];
        if (!run) return 'missing';
        return run.checks.pause_supported ? (run.checks.pause_held_picture ? 'held' : 'supported, frame moved') : 'unsupported';
      }).join(' / ');
      lines.push(`| ${game.id} | ${game.runtimeKind} | ${game.desktop} | ${game.mobile} | ${pause} | ${game.assetRequirements.length ? game.assetRequirements.join(', ') : 'none required'} | ${game.launchUrl} |`);
    }
  }
  lines.push('');
  lines.push('## Real runtime checks');
  lines.push('');
  if (runtime) {
    for (const view of VIEWS) {
      const result = (runtime.viewports || {})[view];
      if (!result) {
        lines.push(`- ${view}: no audit file`);
        continue;
      }
      lines.push(`### ${view} (${result.viewportSize.width}×${result.viewportSize.height})`);
      lines.push('');
      lines.push(`- Status: **${result.status}**`);
      lines.push(`- Checks: \`${JSON.stringify(result.checks)}\``);
      lines.push(`- Archive and console game counts: ${JSON.stringify(result.measurements.archive)}`);
      if (result.measurements.store) lines.push(`- Store measurement: ${JSON.stringify(result.measurements.store)}`);
      if (result.measurements.search) lines.push(`- Search measurement: ${JSON.stringify(result.measurements.search)}`);
      if (result.measurements.sound) lines.push(`- Sound measurement: ${JSON.stringify(result.measurements.sound)}`);
      if (result.gamepad) lines.push(`- Gamepad: ${JSON.stringify(result.gamepad)}`);
      for (const game of result.gameExecutions || []) {
        lines.push(`- Game ${game.id}: **${game.status}** · runtime ${game.runtimeKind} · checks ${JSON.stringify(game.checks)} · measurements ${JSON.stringify(game.measurements)}`);
        for (const file of game.evidence || []) lines.push(`  - screenshot \`${path.relative(ROOT, file)}\``);
      }
    }
  } else {
    lines.push('- No runtime audit was written for this console.');
  }
  lines.push('');
  lines.push('## Known limitations and remaining blockers');
  lines.push('');
  if (!scores.known_limitations.length) lines.push('- None recorded.');
  else for (const line of scores.known_limitations) lines.push(`- ${line}`);
  lines.push('');
  lines.push('## CI');
  lines.push('');
  if (!jobs.length) {
    lines.push(`- Run: ${RUN_ID || 'unknown'} · commit \`${COMMIT || 'unknown'}\``);
  } else {
    for (const job of jobs) {
      lines.push(`- [${job.name}](${job.html_url}) — job id **${job.id}** · ${job.status} / ${job.conclusion || 'pending'} · commit \`${COMMIT}\``);
    }
  }
  lines.push('');
  lines.push('## Evidence files');
  lines.push('');
  for (const file of scores.evidence_files) lines.push(`- \`${file}\``);
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function gamepadResult(runtime) {
  const viewports = (runtime && runtime.viewports) || {};
  const measured = VIEWS.map((view) => ({ view, pad: viewports[view] && viewports[view].gamepad })).filter((one) => one.pad);
  if (!measured.length) {
    return {
      status: STATUS.PARTIAL,
      note: runtime
        ? 'Gamepad input was not measured in this pass.'
        : 'No runtime audit was written for this console; gamepad input was not measured in this pass.',
    };
  }
  const notes = measured.map((one) => `${one.view}: ${one.pad.note || ''}`).filter((line) => line.trim());
  const bothWorked = measured.length === 2 && measured.every((one) => one.pad.connected && one.pad.pressed);
  return {
    status: bothWorked ? STATUS.PASS : STATUS.PARTIAL,
    note: `${notes.join(' ')} Gamepad input was injected as a synthetic standard pad through navigator.getGamepads; the CI runner has no physical pad, while pointer and keyboard input were exercised directly.`,
  };
}

async function main() {
  const results = [];
  for (const cfg of Object.values(CONSOLES)) {
    results.push(await buildConsole(cfg));
  }
  const jobs = await jobsForRun();
  const required = results.filter((one) => !CONSOLES[one.console] || !CONSOLES[one.console].extra);
  const allRequired = required.every((one) => one.phase7.status === STATUS.PASS);
  const blockers = [];
  for (const one of required) {
    if (one.phase7.status !== STATUS.PASS) blockers.push(`${one.name}: ${one.phase7.status}`);
    for (const [key, criterion] of Object.entries(one.phase7.criteria)) {
      if (criterion.status === STATUS.FAIL || criterion.status === STATUS.PARTIAL) {
        blockers.push(`${one.name} — ${key}: ${criterion.status} (${criterion.note})`);
      }
    }
  }
  const lines = [];
  lines.push('# Phase 7 — Real console experience validation');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()} · Commit: \`${COMMIT || 'unknown'}\` · Run: ${RUN_ID || 'unknown'}`);
  lines.push('');
  lines.push(`Overall: **${allRequired && results.every((one) => one.phase7.status === STATUS.PASS) ? 'PASS' : 'BLOCKED'}**`);
  lines.push('');
  lines.push('Phase 7 does not redesign any console. It validates the Phase 6 homes, the archive data and, for every game that Console TV claims plays in AIGAMERIA, real execution in Chromium with screenshots. A missing evidence file is reported, never assumed to pass. The Browser (HTML5) card is an archive-only extra (where Chrome Dino lives), not one of the nine Phase 6 consoles or the C64 benchmark.');
  lines.push('');
  lines.push('## Console-by-console result');
  lines.push('');
  lines.push('| Console | Phase 7 | Phase 7 criteria | Phase 6 AAA / Auth / FF | Claimed playable games | Report |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const one of results) {
    const p6 = one.phase6 ? `${one.phase6.quality_average} / ${one.phase6.authenticity} / ${one.phase6.functional_fidelity}` : 'n/a';
    const games = one.phase7.claimed_playable_games.map((game) => `${game.id} (${game.status})`).join(', ') || 'none';
    lines.push(`| ${one.name} (\`${one.console}\`) | **${one.phase7.status}** | ${one.phase7.criteria_passed} passed, ${one.phase7.criteria_partial} partial, ${one.phase7.criteria_failed} failed | ${p6} | ${games} | [REPORT.md](console-phase7/${one.console}/REPORT.md) |`);
  }
  lines.push('');
  lines.push('## Remaining blockers and honest limitations');
  lines.push('');
  if (!blockers.length) lines.push('- No measured critical blocker remains.');
  else for (const line of blockers) lines.push(`- ${line}`);
  lines.push('');
  lines.push('## CI jobs of this run');
  lines.push('');
  if (!jobs.length) {
    lines.push(`- The job list was not available to the evidence job; run ${RUN_ID || 'unknown'} at commit \`${COMMIT || 'unknown'}\`.`);
  } else {
    for (const job of jobs) lines.push(`- [${job.name}](${job.html_url}) — job id **${job.id}** · ${job.status} / ${job.conclusion || 'pending'}`);
  }
  lines.push('');
  lines.push('## Evidence folders');
  lines.push('');
  for (const one of results) lines.push(`- \`docs/console-phase7/${one.console}/\` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/`);
  lines.push('');
  await writeText(path.join(OUT, 'README.md'), `${lines.join('\n')}\n`);
  console.log(`phase7 evidence written for ${results.length} consoles; ${results.filter((one) => one.phase7.status === 'PASS').length} PASS`);
  if (blockers.length) console.log(`blockers: ${blockers.length}`);
}

main().catch((error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
