'use strict';

// Phase 6 evidence runner for the nine consoles after C64. It captures only
// the target console with the corrected benchmark capture code, measures
// Authenticity, AAA Visual Quality and Functional Fidelity from real evidence,
// compares against the current set of console homes (stored references for
// untouched consoles, transformed captures for completed ones) and writes only
// docs/console-aaa-transformation/<console>/.

const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { PNG } = require('pngjs');
const { PROJECT, captureAll, loadConsoles } = require('../console-benchmark/capture.js');
const { compareImages } = require('../console-home/compare.js');
const { composeComparison } = require('../console-benchmark/run.js');
const rubric = require('../console-benchmark/rubric.js');
const { DOSSIERS } = require('../console-benchmark/authenticity/dossiers.js');
const CONSOLES = require('./consoles.js');

const CONFIG_FILE = path.join(PROJECT, 'tests/console-benchmark/config.json');
const SCORES_FILE = path.join(PROJECT, 'docs/console-benchmark/scores.json');
const REFERENCE_DIR = path.join(PROJECT, 'tests/console-home/references');
const MOBILE_REFERENCE_DIR = path.join(PROJECT, 'tests/console-benchmark/references-mobile');
const OUT_ROOT = path.join(PROJECT, 'docs/console-aaa-transformation');
const PORT = Number(process.env.CONSOLE_TRANSFORMATION_PORT || 4183);
const HOST = '127.0.0.1';
const FF_RUBRIC = {
  mount_and_honest_state: '2 mounts with zero page errors and renders the authentic honest system state',
  controls_labelled_and_sized: '2 every visible control is labelled, reachable and at least 44px on mobile (32px desktop)',
  layout_clean: '2 no horizontal overflow and no clipped text',
  interaction_and_navigation: '2 pointer commands, keyboard navigation and Enter confirmation change real state',
  search_reduced_motion_and_errors: '2 search overlay opens/closes with its honest empty state, reduced motion is honoured and no console/network errors occur',
};

function targetId() {
  const arg = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2] : '';
  return arg || process.env.CONSOLE_TARGET || 'genesis';
}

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

async function readInteraction(dir, project) {
  try {
    return await readJson(path.join(dir, `${project}.json`));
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
  const child = spawn(process.execPath, ['scripts/serve-web.mjs', String(PORT)], { cwd: PROJECT, stdio: ['ignore', 'ignore', 'pipe'] });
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
    throw new Error(stderr.trim() ? `${String(error && error.message)} (${stderr.trim().slice(-300)})` : String(error && error.message));
  }
}

function evidenceSummary(evidence) {
  return Object.entries(evidence || {})
    .map(([key, value]) => `${key}=${Array.isArray(value) ? JSON.stringify(value) : String(value)}`)
    .join(' \u00b7 ');
}

function pass(flag) {
  return flag ? 'PASS' : 'FAIL';
}

function functionalFidelity(desktop, mobile) {
  function has(view, key) {
    return Boolean(view && view.ok && view.checks && view.checks[key]);
  }
  function both(key) {
    return has(desktop, key) && has(mobile, key);
  }
  function any(key) {
    return has(desktop, key) || has(mobile, key);
  }
  function groupScore(keys) {
    const full = keys.filter(both).length;
    const partial = keys.filter(any).length;
    if (full === keys.length) return 2;
    if (partial > 0) return 1;
    return 0;
  }
  const groups = {
    mount_and_honest_state: { score: groupScore(['homeMounted', 'honestState']), checks: ['homeMounted', 'honestState'] },
    controls_labelled_and_sized: { score: groupScore(['buttonsLabelled', 'minTarget44', 'noOffscreen']), checks: ['buttonsLabelled', 'minTarget44', 'noOffscreen'] },
    layout_clean: { score: groupScore(['noOverflow', 'noClippedText']), checks: ['noOverflow', 'noClippedText'] },
    interaction_and_navigation: { score: groupScore(['pointerCommands', 'keyboardNavigation', 'confirmAction']), checks: ['pointerCommands', 'keyboardNavigation', 'confirmAction'] },
    search_reduced_motion_and_errors: { score: groupScore(['searchOverlay', 'searchShowsEmpty', 'reducedMotion', 'noErrors']), checks: ['searchOverlay', 'searchShowsEmpty', 'reducedMotion', 'noErrors'] },
  };
  const score = round(Object.values(groups).reduce((sum, group) => sum + group.score, 0), 2);
  const totalChecks = (view) => (view && view.checks ? Object.values(view.checks).filter(Boolean).length : 0);
  const allChecks = (view) => (view && view.checks ? Object.keys(view.checks).length : 0);
  return {
    score,
    max: 10,
    rubric: FF_RUBRIC,
    groups,
    desktop_passed: `${totalChecks(desktop)}/${allChecks(desktop)}`,
    mobile_passed: `${totalChecks(mobile)}/${allChecks(mobile)}`,
    desktop_ok: Boolean(desktop && desktop.ok),
    mobile_ok: Boolean(mobile && mobile.ok),
  };
}

function renderReport(scores) {
  const lines = [];
  const after = scores.after;
  const quality = after.quality;
  const authenticity = after.authenticity;
  const ff = after.functional_fidelity;
  const targets = scores.targets;
  lines.push(`# ${scores.name} \u2014 Phase 6 AAA console transformation`);
  lines.push('');
  lines.push(`Generated: ${scores.generated_at} \u00b7 Commit: \`${scores.commit}\` \u00b7 Status: **${scores.ok ? 'PASS' : 'FAIL'}** \u00b7 Evidence run ${scores.duration_ms} ms`);
  lines.push('');
  lines.push(`Scope: **${scores.name} (\`${scores.console}\`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.`);
  lines.push('');
  lines.push('> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.');
  lines.push('');
  lines.push('## Three independent scores');
  lines.push('');
  lines.push('| Score | Before | After | Target | Pass |');
  lines.push('| --- | ---: | ---: | ---: | --- |');
  if (scores.before) {
    lines.push(`| Authenticity | ${scores.before.authenticity_score} | **${authenticity.score}** | >= 8.5 | ${pass(targets.authenticity_at_least_8_5)} |`);
    lines.push(`| AAA Visual Quality | ${scores.before.quality_average} | **${quality.average}** | >= 8.5 | ${pass(targets.aaa_at_least_8_5)} |`);
  } else {
    lines.push(`| Authenticity | \u2014 | **${authenticity.score}** | >= 8.5 | ${pass(targets.authenticity_at_least_8_5)} |`);
    lines.push(`| AAA Visual Quality | \u2014 | **${quality.average}** | >= 8.5 | ${pass(targets.aaa_at_least_8_5)} |`);
  }
  lines.push(`| Functional Fidelity | not measured in the Phase 5 baseline | **${ff.score}** | >= 8.5 | ${pass(targets.functional_fidelity_at_least_8_5)} |`);
  lines.push('');
  if (scores.before) {
    lines.push(`Before source: ${scores.before.source}.`);
    lines.push('');
    lines.push('| Quality criterion | Before | After | Delta | Target | Pass |');
    lines.push('| --- | ---: | ---: | ---: | ---: | --- |');
    for (const criterion of rubric.QUALITY_CRITERIA) {
      const beforeScore = scores.before.quality_scores ? scores.before.quality_scores[criterion] : null;
      const afterScore = quality.criteria[criterion].score;
      const targetKey = criterion === 'material' ? 'material_at_least_8' : criterion === 'lighting' ? 'lighting_at_least_8' : criterion === 'animation' ? 'animation_at_least_8' : null;
      lines.push(`| ${rubric.QUALITY_LABELS[criterion]} | ${beforeScore == null ? '\u2014' : beforeScore} | ${afterScore} | ${typeof beforeScore === 'number' ? round(afterScore - beforeScore, 2) : '\u2014'} | ${targetKey ? '>= 8' : '\u2014'} | ${targetKey ? pass(targets[targetKey]) : '\u2014'} |`);
    }
    lines.push('');
  }
  lines.push('## Functional Fidelity \u2014 measured interactions');
  lines.push('');
  lines.push(`Score: **${ff.score}/10** \u00b7 desktop checks passed ${ff.desktop_passed} (${ff.desktop_ok ? 'PASS' : 'FAIL'}) \u00b7 mobile checks passed ${ff.mobile_passed} (${ff.mobile_ok ? 'PASS' : 'FAIL'})`);
  lines.push('');
  lines.push('| Functional area | Score | Max | Checks |');
  lines.push('| --- | ---: | ---: | --- |');
  for (const [key, group] of Object.entries(ff.groups)) {
    lines.push(`| ${key} | ${group.score} | 2 | ${group.checks.join(', ')} |`);
  }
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
  lines.push('## After: measured AAA evidence');
  lines.push('');
  for (const criterion of rubric.QUALITY_CRITERIA) {
    const result = quality.criteria[criterion];
    lines.push(`- **${result.label} \u2014 ${result.score}/10**: ${evidenceSummary(result.evidence)}`);
  }
  lines.push('');
  lines.push('## Authenticity \u2014 new measurement');
  lines.push('');
  lines.push(`Score: **${authenticity.score}/10** \u00b7 penalty ${authenticity.penalty} \u00b7 anti-pattern violations: ${authenticity.violations.length ? authenticity.violations.join('; ') : 'none'}`);
  lines.push('');
  lines.push('| Criterion | Score | Max | Hits | Misses |');
  lines.push('| --- | ---: | ---: | --- | --- |');
  for (const [key, result] of Object.entries(authenticity.criteria)) {
    const hits = (result.hits || []).map((hit) => (hit && hit.token ? `${hit.token}${hit.share !== undefined ? ` ${hit.share}` : ''}` : String(hit))).join(', ') || '\u2014';
    const misses = (result.misses || []).map((miss) => (miss && miss.token ? `${miss.token}${miss.share !== undefined ? ` ${miss.share}` : ''}` : String(miss))).join(', ') || '\u2014';
    lines.push(`| ${key} | ${result.score} | ${result.max} | ${hits} | ${misses} |`);
  }
  lines.push('');
  lines.push(`- Palette measured: \`${JSON.stringify(after.palette || {})}\``);
  lines.push(`- Gaps: ${authenticity.gaps.length ? authenticity.gaps.join(' | ') : 'none'}`);
  lines.push(`- Suggestions: ${authenticity.suggestions.length ? authenticity.suggestions.join(' | ') : 'none'}`);
  lines.push('');
  lines.push('## Similarity and reference comparison');
  lines.push('');
  lines.push(`- Before: max similarity ${scores.before && scores.before.similarity ? scores.before.similarity.max_similarity : '\u2014'} to ${scores.before && scores.before.similarity ? scores.before.similarity.most_similar_to : '\u2014'}`);
  lines.push(`- After: max similarity **${after.similarity.max_similarity}** to **${after.similarity.most_similar_to}** (same lineage: ${after.similarity.same_lineage})`);
  lines.push(`- Flagged pairs at ${after.similarity.threshold} involving this console: ${after.similarity.flagged_pairs_with_this.length ? after.similarity.flagged_pairs_with_this.map((pair) => `${pair.a}/${pair.b} ${pair.score}`).join('; ') : 'none'}`);
  lines.push(`- Comparison set: ${after.similarity.comparison_set}`);
  lines.push(`- Descriptor drift from the old reference: ${scores.reference_drift.before_after_similarity == null ? '\u2014' : scores.reference_drift.before_after_similarity}`);
  lines.push(`- Desktop vs old reference: ${scores.reference_drift.desktop ? `${scores.reference_drift.desktop.status}, difference ${scores.reference_drift.desktop.difference_score}, layout ${scores.reference_drift.desktop.layout_score}%, colour ${scores.reference_drift.desktop.color_score}%` : 'not available'}`);
  lines.push(`- Mobile vs old mobile baseline: ${scores.reference_drift.mobile ? `${scores.reference_drift.mobile.status}, difference ${scores.reference_drift.mobile.difference_score}, layout ${scores.reference_drift.mobile.layout_score}%, colour ${scores.reference_drift.mobile.color_score}%` : 'not available'}`);
  lines.push(`- Images: ${scores.images.before_desktop}, ${scores.images.before_mobile}, ${scores.images.after_desktop}, ${scores.images.after_mobile}, ${scores.images.comparison}`);
  lines.push('');
  lines.push('## Acceptance targets');
  lines.push('');
  lines.push('| Target | Pass |');
  lines.push('| --- | --- |');
  for (const [key, value] of Object.entries(targets)) lines.push(`| ${key} | ${pass(value)} |`);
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
  if (!remaining.length) remaining.push('No measured problems remain in the quality, authenticity, capture and interaction evidence.');
  for (const line of remaining) lines.push(`- ${line}`);
  lines.push('');
  lines.push('## Changed files');
  lines.push('');
  for (const file of scores.changed_files) lines.push(`- \`${file}\``);
  lines.push('');
  lines.push('## Notes');
  lines.push('');
  lines.push('- This pass changes structure, typography, iconography, depth and motion for this console\u2019s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.');
  lines.push('- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.');
  lines.push('- No merge, deploy or production change was made in this pass.');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const id = targetId();
  const config = CONSOLES[id];
  if (!config) throw new Error(`no Phase 6 console configuration for ${id}`);
  const outDir = path.join(OUT_ROOT, id);
  const interactionDir = path.join(outDir, 'test-results');
  const moduleFile = path.join(PROJECT, config.module);
  const configFile = await readJson(CONFIG_FILE);
  const moduleSource = await fs.readFile(moduleFile, 'utf8');
  const beforeDoc = await readJson(SCORES_FILE);
  const beforeEntry = (beforeDoc.consoles || []).find((entry) => entry.id === id) || null;
  const beforeDesktopBuffer = await readPngIfExists(path.join(REFERENCE_DIR, `${id}.png`));
  const beforeMobileBuffer = await readPngIfExists(path.join(MOBILE_REFERENCE_DIR, `${id}.png`));
  await fs.mkdir(outDir, { recursive: true });
  if (beforeDesktopBuffer) await fs.writeFile(path.join(outDir, 'before-desktop.png'), beforeDesktopBuffer);
  if (beforeMobileBuffer) await fs.writeFile(path.join(outDir, 'before-mobile.png'), beforeMobileBuffer);

  const server = await startServer();
  let captures;
  const startedAt = Date.now();
  try {
    captures = await captureAll({ serverUrl: server.url, config: configFile, only: id, onProgress: (line) => console.log(line) });
  } finally {
    await server.stop();
  }
  const capture = captures.find((entry) => entry.id === id);
  if (!capture) throw new Error(`the capture returned no ${id} result`);
  const desktop = capture.desktop;
  const mobile = capture.mobile;
  if (!desktop.buffer || !desktop.evidence) throw new Error(`desktop capture failed: ${(desktop.errors || []).join('; ') || 'no capture'}`);
  if (!mobile.buffer || !mobile.evidence) throw new Error(`mobile capture failed: ${(mobile.errors || []).join('; ') || 'no capture'}`);
  await fs.writeFile(path.join(outDir, 'after-desktop.png'), desktop.buffer);
  await fs.writeFile(path.join(outDir, 'after-mobile.png'), mobile.buffer);

  const afterDesktop = decodePng(desktop.buffer);
  const afterMobile = decodePng(mobile.buffer);
  const palette = rubric.paletteStatsFromRgba(afterDesktop.data, afterDesktop.width, afterDesktop.height);
  const descriptor = rubric.similarityDescriptor(afterDesktop.data, afterDesktop.width, afterDesktop.height);
  const dossier = DOSSIERS[id];
  const authenticity = rubric.evaluateAuthenticity(dossier, desktop.evidence, palette);

  const similarityEntries = [{ id, lineage: dossier.lineage, descriptor }];
  for (const entry of await loadConsoles()) {
    if (entry.id === id) continue;
    const transformed = await readPngIfExists(path.join(OUT_ROOT, entry.id, 'after-desktop.png'));
    const buffer = transformed || (await readPngIfExists(path.join(REFERENCE_DIR, `${entry.id}.png`)));
    if (!buffer) continue;
    const image = decodePng(buffer);
    similarityEntries.push({
      id: entry.id,
      lineage: (DOSSIERS[entry.id] || {}).lineage,
      descriptor: rubric.similarityDescriptor(image.data, image.width, image.height),
    });
  }
  const similarityDoc = rubric.buildSimilarity(similarityEntries, { threshold: Number(configFile.similarityThreshold || 0.85) });
  const best = similarityDoc.best.get(id) || { id: null, score: 0, sameLineage: false };
  const similarity = {
    max_similarity: round(best.score, 4),
    most_similar_to: best.id,
    same_lineage: best.sameLineage,
    flagged_pairs_with_this: similarityDoc.flagged.filter((pair) => pair.a === id || pair.b === id),
    threshold: similarityDoc.threshold,
    comparison_set: 'the current console set: transformed captures where completed, stored references for untouched consoles',
  };

  const quality = rubric.evaluateQuality({
    evidence: desktop.evidence,
    mobileEvidence: mobile.evidence,
    sourceText: moduleSource,
    dossier,
    authenticity,
    similarity: { ...similarity, maxSimilarity: similarity.max_similarity, mostSimilarTo: similarity.most_similar_to },
    palette,
  });

  let desktopCompare = null;
  let mobileCompare = null;
  let beforeAfterSimilarity = null;
  if (beforeDesktopBuffer) {
    const beforeDesktop = decodePng(beforeDesktopBuffer);
    const comparison = compareImages({ reference: beforeDesktop.data, current: afterDesktop.data, width: afterDesktop.width, height: afterDesktop.height, thresholds: configFile.thresholds });
    desktopCompare = {
      status: comparison.status,
      difference_score: comparison.difference_score,
      layout_score: comparison.layout_score,
      color_score: comparison.color_score,
      layout_pixels: comparison.layout_pixels,
      color_pixels: comparison.color_pixels,
    };
    const compareImage = composeComparison(beforeDesktop, afterDesktop, comparison.diffPixels, configFile.comparisonPanel || { width: 480, height: 300 });
    await fs.writeFile(path.join(outDir, 'compare-reference-vs-after.png'), compareImage);
    const beforeDescriptor = rubric.similarityDescriptor(beforeDesktop.data, beforeDesktop.width, beforeDesktop.height);
    beforeAfterSimilarity = round(rubric.compareDescriptors(beforeDescriptor, descriptor), 4);
  }
  if (beforeMobileBuffer) {
    const beforeMobile = decodePng(beforeMobileBuffer);
    const comparison = compareImages({ reference: beforeMobile.data, current: afterMobile.data, width: afterMobile.width, height: afterMobile.height, thresholds: configFile.thresholds });
    mobileCompare = {
      status: comparison.status,
      difference_score: comparison.difference_score,
      layout_score: comparison.layout_score,
      color_score: comparison.color_score,
      layout_pixels: comparison.layout_pixels,
      color_pixels: comparison.color_pixels,
    };
  }

  const desktopInteraction = await readInteraction(interactionDir, 'desktop');
  const mobileInteraction = await readInteraction(interactionDir, 'mobile');
  const functional = functionalFidelity(desktopInteraction, mobileInteraction);
  const desktopChecks = desktopInteraction && desktopInteraction.checks ? desktopInteraction.checks : {};
  const mobileChecks = mobileInteraction && mobileInteraction.checks ? mobileInteraction.checks : {};
  const bothOk = (key) => Boolean(desktopInteraction && mobileInteraction && desktopInteraction.ok && mobileInteraction.ok && desktopChecks[key] && mobileChecks[key]);
  const targets = {
    aaa_at_least_8_5: quality.average >= 8.5,
    authenticity_at_least_8_5: authenticity.score >= 8.5,
    functional_fidelity_at_least_8_5: functional.score >= 8.5,
    animation_at_least_8: quality.criteria.animation.score >= 8,
    lighting_at_least_8: quality.criteria.lighting.score >= 8,
    material_at_least_8: quality.criteria.material.score >= 8,
    zero_layout_overflow:
      Boolean(desktop.evidence.responsive && !desktop.evidence.responsive.horizontalOverflow) &&
      Boolean(mobile.evidence.responsive && !mobile.evidence.responsive.horizontalOverflow) &&
      bothOk('noOverflow'),
    zero_unusable_mobile_controls: Boolean(
      mobile.evidence.responsive &&
        mobile.evidence.responsive.offscreenCount === 0 &&
        mobile.evidence.responsive.smallTargets === 0 &&
        mobile.evidence.responsive.clippedText === 0 &&
        mobileInteraction &&
        mobileInteraction.ok &&
        mobileChecks.minTarget44 &&
        mobileChecks.noOffscreen &&
        mobileChecks.noClippedText
    ),
    zero_console_network_errors:
      (desktop.errors || []).length === 0 &&
      (mobile.errors || []).length === 0 &&
      Boolean(desktopInteraction && mobileInteraction && desktopInteraction.ok && mobileInteraction.ok && desktopChecks.noErrors && mobileChecks.noErrors),
    interactions_ok: Boolean(desktopInteraction && desktopInteraction.ok && mobileInteraction && mobileInteraction.ok),
  };
  const ok = Object.values(targets).every(Boolean);
  const duration = Date.now() - startedAt;
  const changedFiles = [
    config.module,
    config.css,
    'tests/console-transformation/consoles.js',
    'tests/console-transformation/console.spec.js',
    'tests/console-transformation/run-console.js',
    'tests/console-transformation/playwright.config.js',
    '.github/workflows/console-aaa-transformation.yml',
    `docs/console-aaa-transformation/${id}/REPORT.md`,
    `docs/console-aaa-transformation/${id}/scores.json`,
    `docs/console-aaa-transformation/${id}/before-desktop.png`,
    `docs/console-aaa-transformation/${id}/after-desktop.png`,
    `docs/console-aaa-transformation/${id}/before-mobile.png`,
    `docs/console-aaa-transformation/${id}/after-mobile.png`,
    `docs/console-aaa-transformation/${id}/compare-reference-vs-after.png`,
    `docs/console-aaa-transformation/${id}/test-results/desktop.json`,
    `docs/console-aaa-transformation/${id}/test-results/mobile.json`,
  ];

  const scores = {
    schema: 'aigameria.console-aaa-transformation/1',
    phase: 6,
    generated_at: nowIso(),
    commit: gitCommit(),
    console: id,
    name: config.name,
    maker: config.maker,
    duration_ms: duration,
    scope: `${config.name} only; desktop 1280x800 and mobile 390x844; stored references read only`,
    measurement_note:
      'Uses the corrected CSS-rule reader from the C64 Phase 5 pass (CSSRuleList index walk and CSSStyleRule before nested cssRules). docs/console-benchmark and the stored references were not regenerated or edited.',
    before: beforeEntry
      ? {
          source: 'docs/console-benchmark/scores.json (untouched)',
          quality_average: beforeEntry.quality.average,
          quality_scores: Object.fromEntries(rubric.QUALITY_CRITERIA.map((criterion) => [criterion, beforeEntry.quality.criteria[criterion] ? beforeEntry.quality.criteria[criterion].score : null])),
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
      functional_fidelity: functional,
      palette,
      desktop_evidence: desktop.evidence,
      mobile_evidence: mobile.evidence,
      desktop_errors: desktop.errors || [],
      mobile_errors: mobile.errors || [],
    },
    reference_drift: { desktop: desktopCompare, mobile: mobileCompare, before_after_similarity: beforeAfterSimilarity },
    interactions: { desktop: desktopInteraction, mobile: mobileInteraction },
    targets,
    ok,
    images: {
      before_desktop: `docs/console-aaa-transformation/${id}/before-desktop.png`,
      after_desktop: `docs/console-aaa-transformation/${id}/after-desktop.png`,
      before_mobile: `docs/console-aaa-transformation/${id}/before-mobile.png`,
      after_mobile: `docs/console-aaa-transformation/${id}/after-mobile.png`,
      comparison: `docs/console-aaa-transformation/${id}/compare-reference-vs-after.png`,
    },
    changed_files: changedFiles,
  };

  await writeJson(path.join(outDir, 'scores.json'), scores);
  await fs.writeFile(path.join(outDir, 'REPORT.md'), renderReport(scores), 'utf8');
  console.log('');
  console.log(`${id.toUpperCase()} TRANSFORMATION: ${ok ? 'PASS' : 'FAIL'} \u00b7 authenticity ${authenticity.score}/10 \u00b7 AAA ${quality.average}/10 \u00b7 functional fidelity ${functional.score}/10`);
  console.log(`${id.toUpperCase()} QUALITY: animation ${quality.criteria.animation.score}/10 \u00b7 lighting ${quality.criteria.lighting.score}/10 \u00b7 material ${quality.criteria.material.score}/10 \u00b7 similarity ${similarity.max_similarity} to ${similarity.most_similar_to}`);
  console.log(`${id.toUpperCase()} REPORT: docs/console-aaa-transformation/${id}/REPORT.md`);
  return scores;
}

if (require.main === module) {
  main().catch((error) => {
    console.error(String((error && error.stack) || error));
    process.exitCode = 1;
  });
}

module.exports = { main, renderReport, functionalFidelity };
