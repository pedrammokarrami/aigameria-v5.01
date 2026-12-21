'use strict';

// Phase 5 — the Commodore 64 AAA transformation evidence runner.
// It uses the benchmark's own capture/evidence/rubric code to capture the
// transformed C64 home at desktop 1280x800 and mobile 390x844, scores it
// against the C64 dossier, compares it with the stored references (read
// only) and writes only docs/console-aaa-transformation/c64/. It never
// edits docs/console-benchmark or the 53 stored desktop references.

const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { PNG } = require('pngjs');
const { PROJECT, captureAll, loadConsoles } = require('../console-benchmark/capture.js');
const { compareImages } = require('../console-home/compare.js');
const { composeComparison } = require('../console-benchmark/run.js');
const rubric = require('../console-benchmark/rubric.js');
const { DOSSIERS } = require('../console-benchmark/authenticity/dossiers.js');

const CONFIG_FILE = path.join(PROJECT, 'tests/console-benchmark/config.json');
const OUT_DIR = path.join(PROJECT, 'docs/console-aaa-transformation/c64');
const MODULE_FILE = path.join(PROJECT, 'apps/web/console-os/other/c64/c64.js');
const SCORES_FILE = path.join(PROJECT, 'docs/console-benchmark/scores.json');
const REFERENCE_DIR = path.join(PROJECT, 'tests/console-home/references');
const MOBILE_REFERENCE_DIR = path.join(PROJECT, 'tests/console-benchmark/references-mobile');
const INTERACTION_DIR = path.join(OUT_DIR, 'test-results');
const PORT = Number(process.env.CONSOLE_TRANSFORMATION_PORT || 4183);
const HOST = '127.0.0.1';

function decodePng(buffer) {
  const image = PNG.sync.read(buffer);
  return { width: image.width, height: image.height, data: image.data };
}

function nowIso() {
  return new Date().toISOString();
}

function round(value, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function gitCommit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: PROJECT, encoding: 'utf8' }).trim();
  } catch (error) {
    return '';
  }
}

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function readPngIfExists(file) {
  try {
    return await fs.readFile(file);
  } catch (error) {
    return null;
  }
}

async function readInteraction(project) {
  try {
    return await readJson(path.join(INTERACTION_DIR, `${project}.json`));
  } catch (error) {
    return null;
  }
}

async function waitForServer(url, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${url}/console-tv.html`, { signal: AbortSignal.timeout(2500) });
      if (response.ok) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = String((error && error.message) || error);
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`the local server did not answer in ${Math.round(timeoutMs / 1000)}s: ${lastError}`);
}

async function startServer() {
  const preset = String(process.env.CONSOLE_TRANSFORMATION_SERVER_URL || '').trim().replace(/\/+$/, '');
  if (preset) return { url: preset, stop: async () => {} };
  const child = spawn(process.execPath, ['scripts/serve-web.mjs', String(PORT)], {
    cwd: PROJECT,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  const url = `http://${HOST}:${PORT}`;
  const stop = () =>
    new Promise((resolve) => {
      if (child.exitCode !== null) {
        resolve();
        return;
      }
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      child.once('exit', done);
      child.kill('SIGTERM');
      setTimeout(() => {
        try {
          child.kill('SIGKILL');
        } catch (error) {
          /* already gone */
        }
        done();
      }, 3000).unref?.();
    });
  try {
    await waitForServer(url, 30000);
    return { url, stop };
  } catch (error) {
    await stop();
    throw new Error(
      stderr.trim() ? `${String(error && error.message)} (${stderr.trim().slice(-300)})` : String(error && error.message)
    );
  }
}

function evidenceSummary(evidence) {
  return Object.entries(evidence || {})
    .map(([key, value]) => `${key}=${Array.isArray(value) ? JSON.stringify(value) : String(value)}`)
    .join(' · ');
}

function pass(flag) {
  return flag ? 'PASS' : 'FAIL';
}

function renderReport(scores) {
  const lines = [];
  const before = scores.before;
  const after = scores.after;
  const quality = after.quality;
  const authenticity = after.authenticity;
  const targets = scores.targets;
  lines.push('# Commodore 64 — Phase 5 AAA console transformation');
  lines.push('');
  lines.push(`Generated: ${scores.generated_at} · Commit: \`${scores.commit}\` · Status: **${scores.ok ? 'PASS' : 'FAIL'}** · Evidence run ${scores.duration_ms} ms`);
  lines.push('');
  lines.push('Scope: **C64 only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop reference images in `tests/console-home/references` were only read and remain untouched; no other console home source changed.');
  lines.push('');
  lines.push('> Measurement note: `tests/console-benchmark/capture.js` now walks `CSSRuleList` by index (Chromium does not make it iterable) and reads a `CSSStyleRule` before its optional nested `cssRules`. Before this fix, every console bench reported **0** for CSS-rule-derived evidence (transition rules, animation rules, keyframes used/declared, responsive and reduced-motion rules, gradient/shadow/filter rule counts). This Phase 5 run uses the fixed reader; `docs/console-benchmark` and the 53 stored reference images were **not** regenerated or edited, so its C64 entry remains the untouched before baseline.');
  lines.push('');
  lines.push('## Before / after scores');
  lines.push('');
  if (before) {
    lines.push(`Before source: ${before.source}.`);
    lines.push('');
    lines.push('| Criterion | Before | After | Delta | Target | Pass |');
    lines.push('| --- | ---: | ---: | ---: | ---: | --- |');
    for (const criterion of rubric.QUALITY_CRITERIA) {
      const beforeScore = before.quality_scores ? before.quality_scores[criterion] : null;
      const afterScore = quality.criteria[criterion].score;
      const targetKey = criterion === 'material' ? 'material_at_least_8' : criterion === 'lighting' ? 'lighting_at_least_8' : criterion === 'animation' ? 'animation_at_least_8' : null;
      const targetText = targetKey ? '>= 8' : '—';
      const targetPass = targetKey ? pass(targets[targetKey]) : '—';
      const delta = typeof beforeScore === 'number' ? round(afterScore - beforeScore, 2) : '—';
      lines.push(`| ${rubric.QUALITY_LABELS[criterion]} | ${beforeScore == null ? '—' : beforeScore} | ${afterScore} | ${delta} | ${targetText} | ${targetPass} |`);
    }
    lines.push(`| **AAA average** | ${before.quality_average} | **${quality.average}** | ${round(quality.average - before.quality_average, 2)} | >= 8.5 | ${pass(targets.aaa_at_least_8_5)} |`);
    lines.push(`| **Authenticity** | ${before.authenticity_score} | **${authenticity.score}** | ${round(authenticity.score - before.authenticity_score, 2)} | >= 8.5 | ${pass(targets.authenticity_at_least_8_5)} |`);
  } else {
    lines.push('The stored C64 baseline entry was not found in `docs/console-benchmark/scores.json`.');
  }
  lines.push('');
  lines.push('## After: measured evidence per quality criterion');
  lines.push('');
  for (const criterion of rubric.QUALITY_CRITERIA) {
    const result = quality.criteria[criterion];
    lines.push(`### ${result.label} — ${result.score}/10`);
    lines.push('');
    lines.push(`- Rubric: ${result.rubric}`);
    lines.push(`- Measured: ${evidenceSummary(result.evidence)}`);
    lines.push('');
  }
  lines.push('## Authenticity — new measurement');
  lines.push('');
  lines.push(`Score: **${authenticity.score}/10** · penalty ${authenticity.penalty} · anti-pattern violations: ${authenticity.violations.length ? authenticity.violations.join('; ') : 'none'}`);
  lines.push('');
  lines.push('| Criterion | Score | Max | Hits | Misses |');
  lines.push('| --- | ---: | ---: | --- | --- |');
  for (const [key, result] of Object.entries(authenticity.criteria)) {
    const hits = (result.hits || []).map((hit) => (hit && hit.token ? `${hit.token}${hit.share !== undefined ? ` ${hit.share}` : ''}` : String(hit))).join(', ') || '—';
    const misses = (result.misses || []).map((miss) => (miss && miss.token ? `${miss.token}${miss.share !== undefined ? ` ${miss.share}` : ''}` : String(miss))).join(', ') || '—';
    lines.push(`| ${key} | ${result.score} | ${result.max} | ${hits} | ${misses} |`);
  }
  lines.push('');
  lines.push(`- Palette measured: \`${JSON.stringify(after.palette || {})}\``);
  lines.push(`- Gaps: ${authenticity.gaps.length ? authenticity.gaps.join(' | ') : 'none'}`);
  lines.push(`- Suggestions: ${authenticity.suggestions.length ? authenticity.suggestions.join(' | ') : 'none'}`);
  lines.push('');
  lines.push('## Similarity — before and after');
  lines.push('');
  lines.push(`- Before (untouched baseline): max similarity ${before && before.similarity ? before.similarity.max_similarity : '—'} to ${before && before.similarity ? before.similarity.most_similar_to : '—'}`);
  lines.push(`- After: max similarity **${after.similarity.max_similarity}** to **${after.similarity.most_similar_to}** (same lineage: ${after.similarity.same_lineage})`);
  lines.push(`- Flagged pairs at ${after.similarity.threshold} involving C64: ${after.similarity.flagged_pairs_with_c64.length ? after.similarity.flagged_pairs_with_c64.map((pair) => `${pair.a}/${pair.b} ${pair.score}`).join('; ') : 'none'}`);
  lines.push(`- Similarity descriptor drift from the old C64 reference: ${scores.reference_drift.before_after_similarity == null ? '—' : scores.reference_drift.before_after_similarity}`);
  lines.push(`- Comparison set: ${after.similarity.comparison_set}`);
  lines.push('');
  lines.push('## Captures and reference comparison');
  lines.push('');
  lines.push(`- Desktop capture: ${scores.images.after_desktop} (from the transformed home) · before: ${scores.images.before_desktop}`);
  lines.push(`- Mobile capture: ${scores.images.after_mobile} · before: ${scores.images.before_mobile}`);
  lines.push(`- Comparison image (old reference | transformed | diff): ${scores.images.comparison}`);
  lines.push(`- Desktop vs old reference: ${scores.reference_drift.desktop ? `${scores.reference_drift.desktop.status}, difference ${scores.reference_drift.desktop.difference_score}, layout ${scores.reference_drift.desktop.layout_score}%, colour ${scores.reference_drift.desktop.color_score}%` : 'not available'}`);
  lines.push(`- Mobile vs old mobile baseline: ${scores.reference_drift.mobile ? `${scores.reference_drift.mobile.status}, difference ${scores.reference_drift.mobile.difference_score}, layout ${scores.reference_drift.mobile.layout_score}%, colour ${scores.reference_drift.mobile.color_score}%` : 'not available'}`);
  lines.push(`- Capture errors (desktop): ${(after.desktop_errors || []).length ? after.desktop_errors.join('; ') : 'none'}`);
  lines.push(`- Capture errors (mobile): ${(after.mobile_errors || []).length ? after.mobile_errors.join('; ') : 'none'}`);
  lines.push(`- Desktop capture evidence: ${after.desktop_evidence.visibleCount}/${after.desktop_evidence.elementCount} visible elements, fonts [${(after.desktop_evidence.fonts.families || []).slice(0, 3).map((item) => item.family).join(' / ')}], layout ${JSON.stringify(after.desktop_evidence.layout)}`);
  lines.push(`- Mobile responsive evidence: ${JSON.stringify(after.mobile_evidence.responsive)}`);
  lines.push('');
  lines.push('## Interaction, layout and console/network errors');
  lines.push('');
  lines.push('| View | OK | Checks | Errors | Failures |');
  lines.push('| --- | --- | --- | --- | --- |');
  for (const [name, interaction] of Object.entries(scores.interactions)) {
    const checksText = interaction && interaction.checks ? Object.entries(interaction.checks).map(([key, value]) => `${key}=${value}`).join(', ') : 'not run';
    const errorsText = interaction && interaction.errors && interaction.errors.length ? interaction.errors.join('; ') : 'none';
    const failuresText = interaction && interaction.failures && interaction.failures.length ? interaction.failures.join('; ') : 'none';
    lines.push(`| ${name} | ${interaction ? (interaction.ok ? 'PASS' : 'FAIL') : 'not run'} | ${checksText} | ${errorsText} | ${failuresText} |`);
  }
  lines.push('');
  lines.push('Interaction evidence files: `docs/console-aaa-transformation/c64/test-results/desktop.json` and `docs/console-aaa-transformation/c64/test-results/mobile.json`.');
  lines.push('');
  lines.push('## Acceptance targets');
  lines.push('');
  lines.push('| Target | Pass |');
  lines.push('| --- | --- |');
  for (const [key, value] of Object.entries(targets)) {
    lines.push(`| ${key} | ${pass(value)} |`);
  }
  lines.push('');
  lines.push('## Remaining problems');
  lines.push('');
  const remaining = [];
  if (quality.problems.length) for (const problem of quality.problems) remaining.push(`Quality: ${problem}`);
  if (authenticity.gaps.length) for (const gap of authenticity.gaps) remaining.push(`Authenticity: ${gap}`);
  if (after.desktop_errors && after.desktop_errors.length) remaining.push(`Desktop capture: ${after.desktop_errors.join('; ')}`);
  if (after.mobile_errors && after.mobile_errors.length) remaining.push(`Mobile capture: ${after.mobile_errors.join('; ')}`);
  for (const [name, interaction] of Object.entries(scores.interactions)) {
    if (!interaction) remaining.push(`${name} interaction test was not run`);
    else {
      if (interaction.failures && interaction.failures.length) remaining.push(`${name} failures: ${interaction.failures.join('; ')}`);
      if (interaction.errors && interaction.errors.length) remaining.push(`${name} errors: ${interaction.errors.join('; ')}`);
    }
  }
  if (!remaining.length) remaining.push('No measured C64 problems remain in the quality, authenticity, capture and interaction evidence.');
  for (const line of remaining) lines.push(`- ${line}`);
  lines.push('');
  lines.push('## Changed files');
  lines.push('');
  for (const file of scores.changed_files) lines.push(`- \`${file}\``);
  lines.push('');
  lines.push('## Notes');
  lines.push('');
  lines.push('- Changing colour alone was not accepted: the structure changed to a breadbin 64 under a 1702 monitor with a 1541 drive, a left disk-command sidebar, a blue BASIC screen with directory/READY state, pixel SVG marks, plastic material gradients, CRT scanline/glow layers, keycaps and LEDs.');
  lines.push('- The C64 home is honestly empty: the archive fixture has no C64 games, so the screen shows `0 "GAME ARCHIVE"`, `0 FILES ON THIS DISK`, `664 BLOCKS FREE.` and `READY.` with the blinking cursor; no game was invented.');
  lines.push('- Preparation for the remaining nine consoles is in `docs/console-aaa-transformation/NEXT-9.md`; no source for them has been changed in this phase.');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const config = await readJson(CONFIG_FILE);
  const moduleSource = await fs.readFile(MODULE_FILE, 'utf8');
  const beforeDoc = await readJson(SCORES_FILE);
  const beforeEntry = (beforeDoc.consoles || []).find((entry) => entry.id === 'c64') || null;
  const beforeDesktopBuffer = await readPngIfExists(path.join(REFERENCE_DIR, 'c64.png'));
  const beforeMobileBuffer = await readPngIfExists(path.join(MOBILE_REFERENCE_DIR, 'c64.png'));
  await fs.mkdir(OUT_DIR, { recursive: true });
  if (beforeDesktopBuffer) await fs.writeFile(path.join(OUT_DIR, 'before-desktop.png'), beforeDesktopBuffer);
  if (beforeMobileBuffer) await fs.writeFile(path.join(OUT_DIR, 'before-mobile.png'), beforeMobileBuffer);

  const server = await startServer();
  let captures;
  const startedAt = Date.now();
  try {
    captures = await captureAll({
      serverUrl: server.url,
      config,
      only: 'c64',
      onProgress: (line) => console.log(line),
    });
  } finally {
    await server.stop();
  }
  const capture = captures.find((entry) => entry.id === 'c64');
  if (!capture) throw new Error('the capture returned no c64 result');
  const desktop = capture.desktop;
  const mobile = capture.mobile;
  if (!desktop.buffer || !desktop.evidence) {
    throw new Error(`desktop capture failed: ${(desktop.errors || []).join('; ') || 'no capture'}`);
  }
  if (!mobile.buffer || !mobile.evidence) {
    throw new Error(`mobile capture failed: ${(mobile.errors || []).join('; ') || 'no capture'}`);
  }
  await fs.writeFile(path.join(OUT_DIR, 'after-desktop.png'), desktop.buffer);
  await fs.writeFile(path.join(OUT_DIR, 'after-mobile.png'), mobile.buffer);

  const afterDesktop = decodePng(desktop.buffer);
  const afterMobile = decodePng(mobile.buffer);
  const palette = rubric.paletteStatsFromRgba(afterDesktop.data, afterDesktop.width, afterDesktop.height);
  const descriptor = rubric.similarityDescriptor(afterDesktop.data, afterDesktop.width, afterDesktop.height);
  const dossier = DOSSIERS.c64;
  const authenticity = rubric.evaluateAuthenticity(dossier, desktop.evidence, palette);

  // Similarity is measured against the 52 unchanged console homes: their
  // stored desktop references are the reference images and the homes still
  // match them, so no other console was modified or recaptured for this.
  const similarityEntries = [{ id: 'c64', lineage: dossier.lineage, descriptor }];
  const consoles = await loadConsoles();
  for (const entry of consoles) {
    if (entry.id === 'c64') continue;
    const buffer = await readPngIfExists(path.join(REFERENCE_DIR, `${entry.id}.png`));
    if (!buffer) continue;
    const image = decodePng(buffer);
    similarityEntries.push({
      id: entry.id,
      lineage: (DOSSIERS[entry.id] || {}).lineage,
      descriptor: rubric.similarityDescriptor(image.data, image.width, image.height),
    });
  }
  const similarityDoc = rubric.buildSimilarity(similarityEntries, {
    threshold: Number(config.similarityThreshold || 0.85),
  });
  const best = similarityDoc.best.get('c64') || { id: null, score: 0, sameLineage: false };
  const similarity = {
    max_similarity: round(best.score, 4),
    most_similar_to: best.id,
    same_lineage: best.sameLineage,
    flagged_pairs_with_c64: similarityDoc.flagged.filter((pair) => pair.a === 'c64' || pair.b === 'c64'),
    threshold: similarityDoc.threshold,
    comparison_set: 'the 52 stored console-home reference images (untouched and matching the unchanged homes)',
  };

  const quality = rubric.evaluateQuality({
    evidence: desktop.evidence,
    mobileEvidence: mobile.evidence,
    sourceText: moduleSource,
    dossier,
    authenticity,
    similarity: {
      ...similarity,
      maxSimilarity: similarity.max_similarity,
      mostSimilarTo: similarity.most_similar_to,
    },
    palette,
  });

  let desktopCompare = null;
  let mobileCompare = null;
  let beforeAfterSimilarity = null;
  let compareImage = null;
  if (beforeDesktopBuffer) {
    const beforeDesktop = decodePng(beforeDesktopBuffer);
    const comparison = compareImages({
      reference: beforeDesktop.data,
      current: afterDesktop.data,
      width: afterDesktop.width,
      height: afterDesktop.height,
      thresholds: config.thresholds,
    });
    desktopCompare = {
      status: comparison.status,
      difference_score: comparison.difference_score,
      layout_score: comparison.layout_score,
      color_score: comparison.color_score,
      layout_pixels: comparison.layout_pixels,
      color_pixels: comparison.color_pixels,
    };
    compareImage = composeComparison(
      beforeDesktop,
      afterDesktop,
      comparison.diffPixels,
      config.comparisonPanel || { width: 480, height: 300 }
    );
    await fs.writeFile(path.join(OUT_DIR, 'compare-reference-vs-after.png'), compareImage);
    const beforeDescriptor = rubric.similarityDescriptor(beforeDesktop.data, beforeDesktop.width, beforeDesktop.height);
    beforeAfterSimilarity = round(rubric.compareDescriptors(beforeDescriptor, descriptor), 4);
  }
  if (beforeMobileBuffer) {
    const beforeMobile = decodePng(beforeMobileBuffer);
    const comparison = compareImages({
      reference: beforeMobile.data,
      current: afterMobile.data,
      width: afterMobile.width,
      height: afterMobile.height,
      thresholds: config.thresholds,
    });
    mobileCompare = {
      status: comparison.status,
      difference_score: comparison.difference_score,
      layout_score: comparison.layout_score,
      color_score: comparison.color_score,
      layout_pixels: comparison.layout_pixels,
      color_pixels: comparison.color_pixels,
    };
  }

  const desktopInteraction = await readInteraction('desktop');
  const mobileInteraction = await readInteraction('mobile');
  const desktopInteractionClean = Boolean(
    desktopInteraction &&
      desktopInteraction.ok &&
      desktopInteraction.checks &&
      desktopInteraction.checks.noErrors
  );
  const mobileInteractionClean = Boolean(
    mobileInteraction && mobileInteraction.ok && mobileInteraction.checks && mobileInteraction.checks.noErrors
  );
  const targets = {
    aaa_at_least_8_5: quality.average >= 8.5,
    authenticity_at_least_8_5: authenticity.score >= 8.5,
    animation_at_least_8: quality.criteria.animation.score >= 8,
    lighting_at_least_8: quality.criteria.lighting.score >= 8,
    material_at_least_8: quality.criteria.material.score >= 8,
    zero_layout_overflow:
      Boolean(desktop.evidence.responsive && !desktop.evidence.responsive.horizontalOverflow) &&
      Boolean(mobile.evidence.responsive && !mobile.evidence.responsive.horizontalOverflow) &&
      Boolean(desktopInteraction && desktopInteraction.checks && desktopInteraction.checks.noOverflow) &&
      Boolean(mobileInteraction && mobileInteraction.checks && mobileInteraction.checks.noOverflow),
    zero_unusable_mobile_controls: Boolean(
      mobile.evidence.responsive &&
        mobile.evidence.responsive.offscreenCount === 0 &&
        mobile.evidence.responsive.smallTargets === 0 &&
        mobile.evidence.responsive.clippedText === 0 &&
        mobileInteraction &&
        mobileInteraction.ok &&
        mobileInteraction.checks &&
        mobileInteraction.checks.minTarget44 &&
        mobileInteraction.checks.noOffscreen &&
        mobileInteraction.checks.noClippedText
    ),
    zero_console_network_errors:
      (desktop.errors || []).length === 0 &&
      (mobile.errors || []).length === 0 &&
      desktopInteractionClean &&
      mobileInteractionClean,
    interactions_ok: Boolean(desktopInteractionClean && mobileInteractionClean),
  };
  const ok = Object.values(targets).every(Boolean);
  const duration = Date.now() - startedAt;
  const changedFiles = [
    'apps/web/console-os/other/c64/c64.js',
    'apps/web/console-os/historic-homes-2.css',
    'tests/console-benchmark/capture.js',
    'tests/console-transformation/package.json',
    'tests/console-transformation/playwright.config.js',
    'tests/console-transformation/c64.spec.js',
    'tests/console-transformation/run-c64.js',
    '.github/workflows/console-aaa-transformation.yml',
    'docs/console-aaa-transformation/c64/REPORT.md',
    'docs/console-aaa-transformation/c64/scores.json',
    'docs/console-aaa-transformation/c64/before-desktop.png',
    'docs/console-aaa-transformation/c64/after-desktop.png',
    'docs/console-aaa-transformation/c64/before-mobile.png',
    'docs/console-aaa-transformation/c64/after-mobile.png',
    'docs/console-aaa-transformation/c64/compare-reference-vs-after.png',
    'docs/console-aaa-transformation/c64/test-results/desktop.json',
    'docs/console-aaa-transformation/c64/test-results/mobile.json',
  ];

  const scores = {
    schema: 'aigameria.console-aaa-transformation/1',
    generated_at: nowIso(),
    commit: gitCommit(),
    console: 'c64',
    name: 'Commodore 64',
    maker: 'Commodore',
    duration_ms: duration,
    scope: 'C64 only; desktop 1280x800 and mobile 390x844; stored references read only',
    measurement_note:
      'tests/console-benchmark/capture.js now walks CSSRuleList by index and reads a CSSStyleRule before any nested cssRules, so CSS-rule-derived evidence is measured instead of being zero for every console. docs/console-benchmark and the 53 stored reference images were not regenerated or edited.',
    before: beforeEntry
      ? {
          source: 'docs/console-benchmark/scores.json (untouched)',
          quality_average: beforeEntry.quality.average,
          quality_scores: Object.fromEntries(
            rubric.QUALITY_CRITERIA.map((criterion) => [
              criterion,
              beforeEntry.quality.criteria[criterion] ? beforeEntry.quality.criteria[criterion].score : null,
            ])
          ),
          authenticity_score: beforeEntry.authenticity.score,
          similarity: beforeEntry.similarity,
          regression: beforeEntry.regression,
          mobile_responsive: beforeEntry.mobile_responsive,
        }
      : null,
    after: {
      quality: {
        average: quality.average,
        total: quality.total,
        aaa_gap: quality.aaa_gap,
        weakest: quality.weakest,
        criteria: quality.criteria,
        problems: quality.problems,
        suggestions: quality.suggestions,
      },
      authenticity,
      similarity,
      palette,
      desktop_evidence: desktop.evidence,
      mobile_evidence: mobile.evidence,
      desktop_errors: desktop.errors || [],
      mobile_errors: mobile.errors || [],
    },
    reference_drift: {
      desktop: desktopCompare,
      mobile: mobileCompare,
      before_after_similarity: beforeAfterSimilarity,
    },
    interactions: {
      desktop: desktopInteraction,
      mobile: mobileInteraction,
    },
    targets,
    ok,
    images: {
      before_desktop: 'docs/console-aaa-transformation/c64/before-desktop.png',
      after_desktop: 'docs/console-aaa-transformation/c64/after-desktop.png',
      before_mobile: 'docs/console-aaa-transformation/c64/before-mobile.png',
      after_mobile: 'docs/console-aaa-transformation/c64/after-mobile.png',
      comparison: 'docs/console-aaa-transformation/c64/compare-reference-vs-after.png',
    },
    changed_files: changedFiles,
  };

  await writeJson(path.join(OUT_DIR, 'scores.json'), scores);
  const report = renderReport(scores);
  await fs.writeFile(path.join(OUT_DIR, 'REPORT.md'), report, 'utf8');
  console.log('');
  console.log(
    `C64 TRANSFORMATION: ${ok ? 'PASS' : 'FAIL'} · AAA ${quality.average}/10 · authenticity ${authenticity.score}/10 · animation ${quality.criteria.animation.score}/10 · lighting ${quality.criteria.lighting.score}/10 · material ${quality.criteria.material.score}/10`
  );
  console.log(
    `C64 SIMILARITY: max ${similarity.max_similarity} to ${similarity.most_similar_to} · flagged with c64 ${similarity.flagged_pairs_with_c64.length} · drift from old reference ${beforeAfterSimilarity}`
  );
  console.log(`C64 REPORT: docs/console-aaa-transformation/c64/REPORT.md`);
  return scores;
}

if (require.main === module) {
  main().catch((error) => {
    console.error(String((error && error.stack) || error));
    process.exitCode = 1;
  });
}

module.exports = { main, renderReport };
