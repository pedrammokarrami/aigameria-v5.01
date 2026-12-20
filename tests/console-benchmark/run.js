'use strict';

// The Console Authenticity & AAA Visual Quality Benchmark runner.
//
//   node tests/console-benchmark/run.js
//
// Captures all 53 console homes at desktop (1280x800) and mobile (390x844),
// reads DOM/CSS/pixel/source evidence, compares the desktop captures against
// the stored references of tests/console-home (which are never modified),
// compares the mobile captures against their own baseline, scores every console
// against its authenticity dossier and the nine AAA quality criteria, measures
// how similar the homes are to each other, picks the ten furthest from AAA and
// writes the technical report, scores, comparison images and improvement plans
// under docs/console-benchmark.

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { PNG } = require('pngjs');
const { PROJECT, captureAll, loadConsoles } = require('./capture.js');
const { compareImages } = require('../console-home/compare.js');
const rubric = require('./rubric.js');
const { DOSSIERS } = require('./authenticity/dossiers.js');

const CONFIG_FILE = path.join(__dirname, 'config.json');
const REFERENCE_SCHEMA = 'aigameria.console-benchmark/1';
const DEFAULT_PORT = Number(process.env.CONSOLE_BENCHMARK_PORT || 4182);

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function projectPath(relative) {
  return path.join(PROJECT, relative);
}

function relPath(absolute) {
  return path.relative(PROJECT, absolute).split(path.sep).join('/');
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

async function loadConfig() {
  return readJson(CONFIG_FILE);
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
  const preset = String(process.env.CONSOLE_BENCHMARK_SERVER_URL || '').trim().replace(/\/+$/, '');
  if (preset) return { url: preset, stop: async () => {} };
  const child = spawn(process.execPath, ['scripts/serve-web.mjs', String(DEFAULT_PORT)], {
    cwd: PROJECT,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  const url = `http://127.0.0.1:${DEFAULT_PORT}`;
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
    await waitForServer(url, 30_000);
    return { url, stop };
  } catch (error) {
    await stop();
    throw new Error(stderr.trim() ? `${String(error && error.message)} (${stderr.trim().slice(-300)})` : String(error && error.message));
  }
}

async function consoleModules() {
  const root = projectPath('apps/web/console-os');
  const map = new Map();
  async function walk(dir) {
    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch (error) {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith('.js')) {
        const id = entry.name.replace(/\.js$/, '');
        if (!map.has(id)) map.set(id, full);
      }
    }
  }
  await walk(root);
  return map;
}

async function readReferenceManifest(config) {
  const dir = projectPath(config.referencesDir);
  const manifest = await readJson(path.join(dir, 'manifest.json'));
  return { dir, manifest, entries: new Map((manifest.consoles || []).map((entry) => [entry.id, entry])) };
}

function referenceShaSnapshot(reference) {
  const out = {};
  for (const entry of reference.manifest.consoles || []) out[entry.id] = entry.sha256;
  return out;
}

async function verifyReferencesUnchanged(config, before) {
  const reference = await readReferenceManifest(config);
  const problems = [];
  for (const [id, sha] of Object.entries(before)) {
    const entry = reference.entries.get(id);
    if (!entry || entry.sha256 !== sha) problems.push(`${id}: manifest sha changed`);
    try {
      const buffer = await fs.readFile(path.join(reference.dir, `${id}.png`));
      if (sha256(buffer) !== sha) problems.push(`${id}: reference image changed`);
    } catch (error) {
      problems.push(`${id}: reference image missing`);
    }
  }
  return problems;
}

function decodePng(buffer) {
  const image = PNG.sync.read(buffer);
  return { width: image.width, height: image.height, data: image.data };
}

function composeComparison(referenceImage, currentImage, diffPixels, panel) {
  const width = panel.width * 3 + 16;
  const height = panel.height;
  const out = new PNG({ width, height });
  out.data.fill(11);
  for (let i = 3; i < out.data.length; i += 4) out.data[i] = 255;
  const panels = [
    rubric.downscaleRgba(referenceImage.data, referenceImage.width, referenceImage.height, panel.width, panel.height),
    rubric.downscaleRgba(currentImage.data, currentImage.width, currentImage.height, panel.width, panel.height),
    rubric.downscaleRgba(diffPixels, referenceImage.width, referenceImage.height, panel.width, panel.height),
  ];
  for (let index = 0; index < panels.length; index += 1) {
    const offsetX = index * (panel.width + 8);
    for (let y = 0; y < panel.height; y += 1) {
      for (let x = 0; x < panel.width; x += 1) {
        const src = (y * panel.width + x) * 4;
        const dst = ((y) * width + offsetX + x) * 4;
        out.data[dst] = panels[index][src];
        out.data[dst + 1] = panels[index][src + 1];
        out.data[dst + 2] = panels[index][src + 2];
        out.data[dst + 3] = 255;
      }
    }
  }
  return PNG.sync.write(out);
}

function mobileThumbnail(image, targetWidth) {
  const width = targetWidth;
  const height = Math.round((image.height * width) / image.width);
  const small = new PNG({ width, height });
  small.data = Buffer.from(rubric.downscaleRgba(image.data, image.width, image.height, width, height));
  return PNG.sync.write(small);
}

async function compareMobile(config, id, image) {
  const dir = projectPath(config.mobileReferencesDir);
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${id}.png`);
  let existing = null;
  try {
    existing = await fs.readFile(file);
  } catch (error) {
    existing = null;
  }
  if (!existing) {
    await fs.writeFile(file, PNG.sync.write(Object.assign(new PNG({ width: image.width, height: image.height }), { data: Buffer.from(image.data) })));
    return {
      status: 'baseline_created',
      baseline_file: relPath(file),
      difference_score: 0,
      layout_score: 0,
      color_score: 0,
      layout_pixels: 0,
      color_pixels: 0,
    };
  }
  const baseline = decodePng(existing);
  if (baseline.width !== image.width || baseline.height !== image.height) {
    return {
      status: 'size_mismatch',
      baseline_file: relPath(file),
      error: `baseline ${baseline.width}x${baseline.height}, capture ${image.width}x${image.height}`,
      difference_score: 0,
      layout_score: 0,
      color_score: 0,
    };
  }
  const comparison = compareImages({
    reference: baseline.data,
    current: image.data,
    width: image.width,
    height: image.height,
    thresholds: config.thresholds,
  });
  return {
    status: comparison.status,
    baseline_file: relPath(file),
    difference_score: comparison.difference_score,
    layout_score: comparison.layout_score,
    color_score: comparison.color_score,
    layout_pixels: comparison.layout_pixels,
    color_pixels: comparison.color_pixels,
  };
}

async function buildBenchmark() {
  const config = await loadConfig();
  const consoles = await loadConsoles();
  const dossierIds = Object.keys(DOSSIERS);
  const missingDossiers = consoles.filter((entry) => !DOSSIERS[entry.id]).map((entry) => entry.id);
  if (missingDossiers.length) throw new Error(`missing authenticity dossiers: ${missingDossiers.join(', ')}`);
  const extraDossiers = dossierIds.filter((id) => !consoles.some((entry) => entry.id === id));
  if (extraDossiers.length) throw new Error(`dossiers for unknown consoles: ${extraDossiers.join(', ')}`);

  const reference = await readReferenceManifest(config);
  const beforeShas = referenceShaSnapshot(reference);
  const modules = await consoleModules();

  const server = await startServer();
  let captures;
  const startedAt = Date.now();
  try {
    captures = await captureAll({
      serverUrl: server.url,
      config,
      onProgress: (line) => console.log(line),
    });
  } finally {
    await server.stop();
  }

  const entries = [];
  const docsDir = projectPath(config.docsDir);
  const imageDir = path.join(docsDir, 'images');
  await fs.mkdir(imageDir, { recursive: true });

  for (const capture of captures) {
    const dossier = DOSSIERS[capture.id];
    const consoleInfo = consoles.find((entry) => entry.id === capture.id);
    const moduleFile = modules.get(capture.id);
    let sourceText = '';
    if (moduleFile) {
      try {
        sourceText = await fs.readFile(moduleFile, 'utf8');
      } catch (error) {
        sourceText = '';
      }
    }
    const record = {
      id: capture.id,
      name: capture.name,
      maker: consoleInfo ? consoleInfo.maker : capture.maker,
      year: consoleInfo ? consoleInfo.year : null,
      family: consoleInfo ? consoleInfo.family : null,
      lineage: dossier.lineage,
      module_file: moduleFile ? relPath(moduleFile) : '',
      dossier,
      source_text: sourceText,
      desktop_capture: capture.desktop,
      mobile_capture: capture.mobile,
      desktop_evidence: capture.desktop.evidence,
      mobile_evidence: capture.mobile.evidence,
      errors: {
        desktop: capture.desktop.errors || [],
        mobile: capture.mobile.errors || [],
        capture: !capture.desktop.ok || !capture.mobile.ok ? ['a home capture failed'] : [],
      },
    };
    if (capture.desktop.buffer) {
      record.desktop_image = decodePng(capture.desktop.buffer);
      record.desktop_buffer = capture.desktop.buffer;
      record.palette = rubric.paletteStatsFromRgba(
        record.desktop_image.data,
        record.desktop_image.width,
        record.desktop_image.height
      );
      record.descriptor = rubric.similarityDescriptor(
        record.desktop_image.data,
        record.desktop_image.width,
        record.desktop_image.height
      );
      record.authenticity = rubric.evaluateAuthenticity(dossier, capture.desktop.evidence, record.palette);
    } else {
      record.palette = null;
      record.descriptor = null;
      record.authenticity = {
        score: 0,
        criteria: {},
        violations: [],
        penalty: 0,
        gaps: ['No desktop capture was produced, so authenticity could not be measured.'],
        suggestions: ['Capture the console home again before scoring it.'],
        rubric: rubric.AUTHENTICITY_RUBRIC,
        palette: null,
      };
    }
    if (capture.mobile.buffer) {
      record.mobile_image = decodePng(capture.mobile.buffer);
      record.mobile_buffer = capture.mobile.buffer;
      record.mobile_regression = await compareMobile(config, record.id, record.mobile_image);
    } else {
      record.mobile_image = null;
      record.mobile_regression = {
        status: 'capture_failed',
        difference_score: 0,
        layout_score: 0,
        color_score: 0,
        error: 'no mobile capture was produced',
      };
    }

    // Desktop regression against the stored tests/console-home reference (read only).
    const stored = reference.entries.get(record.id);
    const referenceFile = path.join(reference.dir, `${record.id}.png`);
    let referenceBuffer = null;
    try {
      referenceBuffer = await fs.readFile(referenceFile);
    } catch (error) {
      referenceBuffer = null;
    }
    if (!referenceBuffer || !stored) {
      record.desktop_reference = null;
      record.regression = {
        desktop: {
          status: 'missing_reference',
          error: 'the stored console-home reference is missing',
          difference_score: 0,
          layout_score: 0,
          color_score: 0,
        },
      };
    } else {
      record.reference_sha = sha256(referenceBuffer);
      record.desktop_reference = decodePng(referenceBuffer);
      if (record.reference_sha !== stored.sha256) {
        record.regression = {
          desktop: {
            status: 'reference_invalid',
            error: 'the reference image does not match the console-home manifest sha256',
            difference_score: 0,
            layout_score: 0,
            color_score: 0,
          },
        };
      } else if (!record.desktop_image) {
        record.regression = {
          desktop: {
            status: 'capture_failed',
            error: 'no desktop capture was produced',
            difference_score: 0,
            layout_score: 0,
            color_score: 0,
          },
        };
      } else if (
        record.desktop_image.width !== record.desktop_reference.width ||
        record.desktop_image.height !== record.desktop_reference.height
      ) {
        record.regression = {
          desktop: {
            status: 'size_mismatch',
            error: `reference ${record.desktop_reference.width}x${record.desktop_reference.height}, capture ${record.desktop_image.width}x${record.desktop_image.height}`,
            difference_score: 0,
            layout_score: 0,
            color_score: 0,
          },
        };
      } else {
        const comparison = compareImages({
          reference: record.desktop_reference.data,
          current: record.desktop_image.data,
          width: record.desktop_image.width,
          height: record.desktop_image.height,
          thresholds: config.thresholds,
        });
        record.desktop_diff_pixels = comparison.diffPixels;
        record.regression = {
          desktop: {
            status: comparison.status,
            difference_score: comparison.difference_score,
            layout_score: comparison.layout_score,
            color_score: comparison.color_score,
            layout_pixels: comparison.layout_pixels,
            color_pixels: comparison.color_pixels,
            error: comparison.error,
          },
        };
      }
    }
    entries.push(record);
  }

  const similarity = rubric.buildSimilarity(
    entries.map((entry) => ({
      id: entry.id,
      lineage: entry.lineage,
      descriptor: entry.descriptor,
    })),
    { threshold: Number(config.similarityThreshold || 0.85) }
  );

  for (const entry of entries) {
    const best = similarity.best.get(entry.id) || { id: null, score: 0, sameLineage: false };
    entry.similarity = {
      max_similarity: round(best.score, 4),
      most_similar_to: best.id,
      same_lineage: best.sameLineage,
    };
    entry.quality = rubric.evaluateQuality({
      evidence: entry.desktop_evidence,
      mobileEvidence: entry.mobile_evidence,
      sourceText: entry.source_text,
      dossier: entry.dossier,
      authenticity: entry.authenticity,
      similarity: entry.similarity,
      palette: entry.palette,
    });
    entry.problems = [
      ...(entry.errors.desktop.length ? [`Desktop capture error: ${entry.errors.desktop.join('; ')}`] : []),
      ...(entry.errors.mobile.length ? [`Mobile capture error: ${entry.errors.mobile.join('; ')}`] : []),
      ...entry.authenticity.gaps,
      ...entry.quality.problems,
    ];
    entry.suggestions = [...entry.authenticity.suggestions, ...entry.quality.suggestions];
  }

  const priority = rubric.buildPriority(
    entries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      maker: entry.maker,
      lineage: entry.lineage,
      dossier: entry.dossier,
      quality: entry.quality,
      authenticity: entry.authenticity,
      similarity: entry.similarity,
      mobile: entry.mobile_evidence ? { responsive: entry.mobile_evidence.responsive } : null,
      regression: entry.regression,
    })),
    { priorityCount: config.priorityCount }
  );

  // Comparison images for every console: reference | current | diff (desktop),
  // and a small mobile capture thumbnail.
  for (const entry of entries) {
    if (entry.desktop_image && entry.desktop_reference && entry.desktop_diff_pixels) {
      const compareFile = path.join(imageDir, `${entry.id}-compare.png`);
      const png = composeComparison(
        entry.desktop_reference,
        entry.desktop_image,
        entry.desktop_diff_pixels,
        config.comparisonPanel || { width: 480, height: 300 }
      );
      await fs.writeFile(compareFile, png);
      entry.images = { compare: relPath(compareFile) };
    } else {
      entry.images = { compare: '' };
    }
    if (entry.mobile_image) {
      const mobileFile = path.join(imageDir, `${entry.id}-mobile.png`);
      await fs.writeFile(mobileFile, mobileThumbnail(entry.mobile_image, Number(config.mobileImageWidth || 195)));
      entry.images.mobile = relPath(mobileFile);
    } else {
      entry.images.mobile = '';
    }
  }

  const referenceProblems = await verifyReferencesUnchanged(config, beforeShas);
  const capturedDesktop = entries.filter((entry) => entry.desktop_image).length;
  const capturedMobile = entries.filter((entry) => entry.mobile_image).length;
  const captureFailed = entries.filter((entry) => !entry.desktop_image || !entry.mobile_image).map((entry) => entry.id);
  const desktopDrift = entries.filter((entry) => entry.regression.desktop.status !== 'match');
  const mobileDrift = entries.filter((entry) => entry.mobile_regression && entry.mobile_regression.status !== 'match' && entry.mobile_regression.status !== 'baseline_created');
  const mobileBaselineCreated = entries.filter((entry) => entry.mobile_regression && entry.mobile_regression.status === 'baseline_created').map((entry) => entry.id);
  const mobileIssues = entries.filter((entry) => {
    const responsive = entry.mobile_evidence && entry.mobile_evidence.responsive;
    return responsive && (responsive.horizontalOverflow || responsive.offscreenCount > 0 || responsive.smallTargets > 0 || responsive.clippedText > 0);
  });
  const qualityAverage = round(entries.reduce((sum, entry) => sum + entry.quality.average, 0) / Math.max(1, entries.length), 2);
  const authenticityAverage = round(entries.reduce((sum, entry) => sum + entry.authenticity.score, 0) / Math.max(1, entries.length), 2);
  const criteriaAverages = {};
  for (const criterion of rubric.QUALITY_CRITERIA) {
    criteriaAverages[criterion] = round(
      entries.reduce((sum, entry) => sum + entry.quality.criteria[criterion].score, 0) / Math.max(1, entries.length),
      2
    );
  }
  const ok =
    captureFailed.length === 0 &&
    referenceProblems.length === 0 &&
    desktopDrift.length === 0 &&
    mobileDrift.length === 0;

  const generatedAt = nowIso();
  const commit = gitCommit();
  const meta = {
    schema: REFERENCE_SCHEMA,
    generated_at: generatedAt,
    commit,
    duration_ms: Date.now() - startedAt,
    scope: '53 console homes of Console TV, desktop 1280x800 and mobile 390x844',
    pinned: {
      fixed_time: config.fixedTime,
      timezone: config.timezone,
      locale: config.locale,
      reduced_motion: true,
      external_network: 'blocked',
      intro_film: 'skipped',
      localStorage: 'cleared per capture',
    },
    references: {
      directory: config.referencesDir,
      untouched: referenceProblems.length === 0,
      problems: referenceProblems,
      stored: reference.manifest.consoles ? reference.manifest.consoles.length : 0,
    },
    mobile_baseline: {
      directory: config.mobileReferencesDir,
      created: mobileBaselineCreated,
    },
    rubric: {
      quality_criteria: rubric.QUALITY_CRITERIA,
      quality_labels: rubric.QUALITY_LABELS,
      quality_rubric: rubric.QUALITY_RUBRIC,
      authenticity_rubric: rubric.AUTHENTICITY_RUBRIC,
    },
  };

  // Scores file.
  const scores = {
    schema: 'aigameria.console-benchmark-scores/1',
    generated_at: generatedAt,
    commit,
    viewports: { desktop: config.desktop.viewport, mobile: config.mobile.viewport },
    rubric: meta.rubric,
    consoles: entries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      maker: entry.maker,
      year: entry.year,
      lineage: entry.lineage,
      module_file: entry.module_file,
      quality: {
        average: entry.quality.average,
        total: entry.quality.total,
        aaa_gap: entry.quality.aaa_gap,
        weakest: entry.quality.weakest,
        criteria: entry.quality.criteria,
      },
      authenticity: entry.authenticity,
      similarity: entry.similarity,
      regression: entry.regression,
      mobile_regression: entry.mobile_regression,
      mobile_responsive: entry.mobile_evidence ? entry.mobile_evidence.responsive : null,
      dossier: entry.dossier,
      problems: entry.problems,
      suggestions: entry.suggestions,
      images: entry.images,
    })),
  };
  await writeJson(path.join(docsDir, 'scores.json'), scores);

  // Authenticity file.
  const authenticity = {
    schema: 'aigameria.console-benchmark-authenticity/1',
    generated_at: generatedAt,
    commit,
    method: 'Every dossier documents the console generation\'s known interface conventions; every score is measured against the rendered DOM, computed CSS, screenshot pixels and module source. No dossier is a copy of firmware or its assets.',
    rubric: rubric.AUTHENTICITY_RUBRIC,
    consoles: entries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      maker: entry.maker,
      lineage: entry.lineage,
      dossier: entry.dossier,
      score: entry.authenticity.score,
      criteria: entry.authenticity.criteria,
      violations: entry.authenticity.violations,
      penalty: entry.authenticity.penalty,
      gaps: entry.authenticity.gaps,
      suggestions: entry.authenticity.suggestions,
      palette: entry.palette,
      layout_evidence: entry.desktop_evidence ? entry.desktop_evidence.layout : null,
      icon_evidence: entry.desktop_evidence ? {
        signals: entry.desktop_evidence.signals,
        buttons: entry.desktop_evidence.buttons,
        fonts: entry.desktop_evidence.fonts,
      } : null,
    })),
  };
  await writeJson(path.join(docsDir, 'authenticity.json'), authenticity);

  await writeJson(path.join(docsDir, 'similarity.json'), similarity);

  const priorityDoc = {
    schema: priority.schema,
    generated_at: generatedAt,
    commit,
    selection: priority.selection,
    count: priority.count,
    plans: priority.plans,
  };
  await writeJson(path.join(docsDir, 'priority.json'), priorityDoc);
  await fs.writeFile(path.join(docsDir, 'priority.md'), renderPriorityMarkdown(priorityDoc), 'utf8');

  const report = {
    schema: REFERENCE_SCHEMA,
    generated_at: generatedAt,
    commit,
    meta,
    ok,
    summary: {
      consoles: entries.length,
      captured_desktop: capturedDesktop,
      captured_mobile: capturedMobile,
      capture_failed: captureFailed,
      desktop_regression_match: entries.filter((entry) => entry.regression.desktop.status === 'match').length,
      desktop_drift: desktopDrift.map((entry) => ({ id: entry.id, status: entry.regression.desktop.status, layout_score: entry.regression.desktop.layout_score, color_score: entry.regression.desktop.color_score })),
      mobile_baseline_created: mobileBaselineCreated.length,
      mobile_match: entries.filter((entry) => entry.mobile_regression && entry.mobile_regression.status === 'match').length,
      mobile_drift: mobileDrift.map((entry) => ({ id: entry.id, status: entry.mobile_regression.status, layout_score: entry.mobile_regression.layout_score, color_score: entry.mobile_regression.color_score })),
      mobile_issues: mobileIssues.length,
      quality_average: qualityAverage,
      criteria_averages: criteriaAverages,
      authenticity_average: authenticityAverage,
      similarity_pairs_flagged: similarity.flagged.length,
      unrelated_overly_similar: similarity.unrelatedOverlySimilar.length,
      same_lineage_similar: similarity.sameLineageSimilar.length,
      total_problems: entries.reduce((sum, entry) => sum + entry.problems.length, 0),
    },
    similarity: {
      threshold: similarity.threshold,
      flagged: similarity.flagged,
      unrelated: similarity.unrelatedOverlySimilar,
      same_lineage: similarity.sameLineageSimilar,
      top: similarity.top,
    },
    priority: priorityDoc,
    consoles: entries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      maker: entry.maker,
      lineage: entry.lineage,
      quality: {
        average: entry.quality.average,
        aaa_gap: entry.quality.aaa_gap,
        scores: Object.fromEntries(rubric.QUALITY_CRITERIA.map((criterion) => [criterion, entry.quality.criteria[criterion].score])),
        weakest: entry.quality.weakest,
      },
      authenticity_score: entry.authenticity.score,
      regression: entry.regression,
      mobile: {
        regression: entry.mobile_regression,
        responsive: entry.mobile_evidence ? entry.mobile_evidence.responsive : null,
        score: entry.quality.criteria.responsive.score,
      },
      similarity: entry.similarity,
      problems: entry.problems,
      suggestions: entry.suggestions,
      images: entry.images,
    })),
  };
  await writeJson(path.join(docsDir, 'report.json'), report);
  await fs.writeFile(path.join(docsDir, 'REPORT.md'), renderReportMarkdown(report, scores, authenticity, entries), 'utf8');
  await fs.writeFile(path.join(docsDir, 'priority.md'), renderPriorityMarkdown(priorityDoc), 'utf8');

  console.log('');
  console.log(`BENCHMARK: ${entries.length} consoles, desktop ${capturedDesktop}, mobile ${capturedMobile}, quality average ${qualityAverage}/10, authenticity average ${authenticityAverage}/10`);
  console.log(`REGRESSION: desktop ${report.summary.desktop_regression_match}/${entries.length} match, references untouched ${meta.references.untouched ? 'yes' : 'NO'} (${referenceProblems.length} problem(s))`);
  console.log(`SIMILARITY: ${similarity.flagged.length} flagged pair(s) at ${similarity.threshold}, ${similarity.unrelatedOverlySimilar.length} across unrelated lineages`);
  console.log(`PRIORITY: ${priority.plans.map((plan) => `${plan.rank}:${plan.id}(${plan.overall_score})`).join(' ')}`);
  console.log(`REPORT: ${relPath(path.join(docsDir, 'REPORT.md'))}`);
  if (!ok) {
    console.log('NOTICE: benchmark is not ok:');
    if (captureFailed.length) console.log(`  capture failed: ${captureFailed.join(', ')}`);
    if (referenceProblems.length) console.log(`  references changed: ${referenceProblems.join('; ')}`);
    if (desktopDrift.length) console.log(`  desktop drift: ${desktopDrift.map((entry) => entry.id).join(', ')}`);
    if (mobileDrift.length) console.log(`  mobile drift: ${mobileDrift.map((entry) => entry.id).join(', ')}`);
  }
  return report;
}

function renderPriorityMarkdown(doc) {
  const lines = [];
  lines.push('# Priority improvement plans (top 10 furthest from AAA)');
  lines.push('');
  lines.push(`Selection: ${doc.selection}. Commit: \`${doc.commit}\`. Generated: ${doc.generated_at}.`);
  lines.push('');
  lines.push('Every plan is independent for its console. Changing colours only is never an acceptable fix.');
  lines.push('');
  for (const plan of doc.plans) {
    lines.push(`## ${plan.rank}. ${plan.name} (\`${plan.id}\`) — ${plan.maker}`);
    lines.push('');
    lines.push(`- AAA quality: **${plan.overall_score}/10** (gap ${plan.gap_to_aaa}); authenticity: **${plan.authenticity_score}/10**; lineage: ${plan.lineage}; desktop regression: ${plan.regression_status}`);
    lines.push(`- Weakest criteria: ${plan.weakest_criteria.map((item) => `${item.label} ${item.score}/10`).join(', ')}`);
    lines.push(`- Authentic target: ${plan.dossier.menuNote}; palette: ${plan.dossier.paletteNote}`);
    lines.push(`- Unique features to express: ${(plan.dossier.unique || []).join('; ')}`);
    lines.push(`- Patterns to avoid: ${(plan.dossier.avoid || []).join(', ') || 'none'}`);
    lines.push('');
    lines.push('| # | Criterion | Now | Problem (measured) | Action | Acceptance |');
    lines.push('| ---: | --- | ---: | --- | --- | --- |');
    for (const step of plan.plan) {
      lines.push(
        `| ${step.step} | ${step.label} | ${step.current_score}/10 | ${String(step.problem).replace(/\|/g, '/')} | ${String(step.action).replace(/\|/g, '/')} | ${String(step.acceptance).replace(/\|/g, '/')} |`
      );
    }
    lines.push('');
    lines.push('Guardrails:');
    for (const guardrail of plan.guardrails) lines.push(`- ${guardrail}`);
    lines.push('');
    lines.push(`Verification: ${plan.verification}`);
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

function renderReportMarkdown(report, scores, authenticity, entries) {
  const lines = [];
  const summary = report.summary;
  const criteriaOrder = rubric.QUALITY_CRITERIA;
  const labels = rubric.QUALITY_LABELS;
  const averageByCriterion = summary.criteria_averages;
  const ranked = entries.slice().sort((a, b) => b.quality.average - a.quality.average || a.id.localeCompare(b.id));
  lines.push('# Console Authenticity & AAA Visual Quality Benchmark');
  lines.push('');
  lines.push(`Generated: ${report.generated_at} · Commit: \`${report.commit}\` · Status: **${report.ok ? 'PASS' : 'FAIL'}**`);
  lines.push('');
  lines.push('Scope: all **53 console homes** of Console TV, captured in Chromium at desktop **1280x800** and mobile **390x844**. Reference images of `tests/console-home/references` were only read and are verified untouched. Mobile baseline images are stored separately in `tests/console-benchmark/references-mobile`.');
  lines.push('');
  lines.push('## Method');
  lines.push('');
  lines.push('1. **Phase 1 — Console Authenticity**: each console has a dossier in `tests/console-benchmark/authenticity/dossiers.js` documenting its manufacturer/generation identity: palette, menu structure, typography, icons, background, behaviour, console-specific features and patterns to avoid. Authenticity is scored 0–10 against rendered DOM/CSS/pixel evidence (palette 2, typography 2, layout 2, icons 2, signature 2, minus up to 1 for anti-authenticity patterns).');
  lines.push('2. **Phase 2 — AAA Visual Quality**: each home is scored 0–10 on nine criteria: Material Quality, Lighting & Reflections, Typography, Iconography, Background & Environment, Depth & Layering, Animation & Transitions, Responsive Quality (measured on the mobile capture), Visual Identity. Every criterion has a fixed rubric below and carries its measured evidence; no score is issued without evidence.');
  lines.push('3. **Phase 3 — Automated Visual QA**: every run captures screenshot + reference + pixel difference + layout difference (contrast-normalised edge map, so colour-only drift is separate from layout drift), plus the quality and authenticity scores, identified problems and suggested fixes. Comparison images are in `docs/console-benchmark/images/<console>-compare.png` (reference | current | diff; amber = colour-only, magenta = layout).');
  lines.push('4. **Phase 4 — Prioritized Improvement**: the ten consoles with the lowest AAA average receive independent plans in `priority.md` / `priority.json`; no plan accepts a colour-only change as AAA.');
  lines.push('');
  lines.push('Captures pin the clock (2026-01-15T12:00:00Z), timezone (UTC), locale (en-US), reduced motion, a fresh localStorage, skipped intro film and blocked external network so two runs of the same code are comparable.');
  lines.push('');
  lines.push('## Rubric');
  lines.push('');
  lines.push('| Criterion | Rubric (each sub-point 0–2) | Average across 53 |');
  lines.push('| --- | --- | ---: |');
  for (const criterion of criteriaOrder) {
    lines.push(`| ${labels[criterion]} | ${rubric.QUALITY_RUBRIC[criterion]} | ${averageByCriterion[criterion]}/10 |`);
  }
  lines.push('');
  lines.push('Authenticity rubric:');
  for (const [key, value] of Object.entries(rubric.AUTHENTICITY_RUBRIC)) lines.push(`- **${key}**: ${value}`);
  lines.push('');
  lines.push('## Regression benchmark');
  lines.push('');
  lines.push(`- Existing references untouched: **${report.meta.references.untouched ? 'YES' : 'NO'}** (${report.meta.references.stored} stored references checked by sha256; ${report.meta.references.problems.length} problem(s))`);
  lines.push(`- Desktop captures compared with stored references: **${summary.desktop_regression_match}/${summary.consoles} match**, ${summary.desktop_drift.length} drift`);
  if (summary.desktop_drift.length) {
    lines.push(`- Desktop drift: ${summary.desktop_drift.map((item) => `${item.id} (${item.status}, layout ${item.layout_score}%, colour ${item.color_score}%)`).join('; ')}`);
  }
  lines.push(`- Existing regression test command: \`node tests/console-home/run.js --compare\` (run in the same CI job; it must pass with 53/53 match).`);
  lines.push(`- Mobile captures: ${summary.captured_mobile}/${summary.consoles} captured, ${summary.mobile_baseline_created} baseline(s) created, ${summary.mobile_match} match, ${summary.mobile_drift.length} drift; ${summary.mobile_issues} consoles have mobile layout issues (overflow, off-screen controls, small targets or clipped text).`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(`- AAA quality average: **${summary.quality_average}/10**`);
  lines.push(`- Authenticity average: **${summary.authenticity_average}/10**`);
  lines.push(`- Criteria averages: ${criteriaOrder.map((criterion) => `${labels[criterion]} ${averageByCriterion[criterion]}`).join(' · ')}`);
  lines.push(`- Problems identified: **${summary.total_problems}** across 53 consoles`);
  lines.push(`- Overly similar pairs flagged at ≥ ${report.similarity.threshold}: **${summary.similarity_pairs_flagged}** (${summary.unrelated_overly_similar} across unrelated lineages, ${summary.same_lineage_similar} within the same hardware lineage)`);
  lines.push('');
  lines.push('Top 5 console homes by AAA score:');
  for (const entry of ranked.slice(0, 5)) lines.push(`- ${entry.name} (\`${entry.id}\`) — ${entry.quality.average}/10, authenticity ${entry.authenticity.score}/10`);
  lines.push('');
  lines.push('Bottom 10 console homes (improvement priority):');
  for (const entry of ranked.slice(-10).reverse()) lines.push(`- ${entry.name} (\`${entry.id}\`) — ${entry.quality.average}/10, authenticity ${entry.authenticity.score}/10, weakest: ${entry.quality.weakest.map((criterion) => labels[criterion]).join(', ')}`);
  lines.push('');
  lines.push('## Scores — all 53 consoles');
  lines.push('');
  lines.push('Columns: M Material, L Lighting, T Typography, I Iconography, B Background, D Depth, A Animation, R Responsive, V Identity, AAA average, Auth authenticity, D-ref desktop reference status, Mobile mobile layout issues.');
  lines.push('');
  lines.push('| Console | Maker | M | L | T | I | B | D | A | R | V | AAA | Auth | D-ref | Mobile |');
  lines.push('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |');
  for (const entry of entries.slice().sort((a, b) => a.id.localeCompare(b.id))) {
    const mobile = entry.mobile_evidence ? entry.mobile_evidence.responsive : null;
    const mobileNote = mobile
      ? [mobile.horizontalOverflow ? 'overflow' : '', mobile.offscreenCount ? `${mobile.offscreenCount} offscreen` : '', mobile.smallTargets ? `${mobile.smallTargets} small` : '', mobile.clippedText ? `${mobile.clippedText} clipped` : ''].filter(Boolean).join(', ') || 'ok'
      : 'failed';
    lines.push(
      `| ${entry.name} (\`${entry.id}\`) | ${entry.maker} | ${criteriaOrder.map((criterion) => entry.quality.criteria[criterion].score).join(' | ')} | ${entry.quality.average} | ${entry.authenticity.score} | ${entry.regression.desktop.status} | ${mobileNote} |`
    );
  }
  lines.push('');
  lines.push('## Phase 1 — Authenticity dossiers and findings (53 consoles)');
  lines.push('');
  for (const entry of entries.slice().sort((a, b) => a.id.localeCompare(b.id))) {
    const dossier = entry.dossier;
    lines.push(`### ${entry.name} (\`${entry.id}\`) — ${entry.maker}`);
    lines.push(`- **Generation / identity**: ${dossier.generation} · lineage \`${dossier.lineage}\` · confidence ${dossier.confidence} (${dossier.basis})`);
    lines.push(`- **Palette**: ${(dossier.palette || []).join(', ')} — ${dossier.paletteNote}`);
    lines.push(`- **Menu / layout**: ${(dossier.menu || []).join(', ')} — ${dossier.menuNote}`);
    lines.push(`- **Typography**: ${(dossier.typography || []).join(', ')} — ${dossier.typographyNote}`);
    lines.push(`- **Icons**: ${(dossier.icons || []).join(', ')} — ${dossier.iconsNote}`);
    lines.push(`- **Background**: ${(dossier.background || []).join(', ')} — ${dossier.backgroundNote}`);
    lines.push(`- **Behaviour**: ${dossier.behavior}`);
    lines.push(`- **Console-specific features**: ${(dossier.unique || []).join('; ')}`);
    lines.push(`- **Signature keywords**: ${(dossier.signature || []).join(', ')} · **Avoid**: ${(dossier.avoid || []).join(', ') || 'none'}`);
    lines.push(`- **Measured authenticity**: **${entry.authenticity.score}/10** — palette ${entry.authenticity.criteria.palette ? entry.authenticity.criteria.palette.score : 0}/2, typography ${entry.authenticity.criteria.typography ? entry.authenticity.criteria.typography.score : 0}/2, layout ${entry.authenticity.criteria.layout ? entry.authenticity.criteria.layout.score : 0}/2, icons ${entry.authenticity.criteria.icons ? entry.authenticity.criteria.icons.score : 0}/2, signature ${entry.authenticity.criteria.signature ? entry.authenticity.criteria.signature.score : 0}/2${entry.authenticity.penalty ? `, penalty -${entry.authenticity.penalty}` : ''}`);
    if (entry.authenticity.gaps.length) lines.push(`- **Gaps**: ${entry.authenticity.gaps.join(' | ')}`);
    if (entry.authenticity.violations.length) lines.push(`- **Anti-patterns**: ${entry.authenticity.violations.join('; ')}`);
    lines.push(`- **Closest console**: ${entry.similarity.most_similar_to || 'none'} (${entry.similarity.max_similarity})${entry.similarity.same_lineage ? ' — same lineage' : ''}`);
    lines.push(`- **Evidence**: DOM ${entry.desktop_evidence ? `${entry.desktop_evidence.visibleCount}/${entry.desktop_evidence.elementCount} visible elements` : 'missing'}, fonts [${entry.desktop_evidence ? (entry.desktop_evidence.fonts.families || []).slice(0, 3).map((item) => item.family).join(' / ') : ''}], colors [${entry.palette ? Object.entries(entry.palette.hues).filter(([, share]) => share >= 0.02).map(([family, share]) => `${family} ${Math.round(share * 100)}%`).join(', ') : ''}]`);
    lines.push(`- **Comparison image**: ${entry.images.compare ? `\`${entry.images.compare}\`` : 'not available'} · mobile: ${entry.images.mobile ? `\`${entry.images.mobile}\`` : 'not available'}`);
    lines.push('');
  }
  lines.push('## Phase 2 — AAA Visual Quality findings (53 consoles)');
  lines.push('');
  for (const entry of entries.slice().sort((a, b) => a.quality.average - b.quality.average || a.id.localeCompare(b.id))) {
    lines.push(`### ${entry.name} (\`${entry.id}\`) — AAA ${entry.quality.average}/10 (authenticity ${entry.authenticity.score}/10)`);
    lines.push(
      `- Scores: ${criteriaOrder.map((criterion) => `${labels[criterion]} ${entry.quality.criteria[criterion].score}`).join(' · ')}`
    );
    lines.push(`- Weakest: ${entry.quality.weakest.map((criterion) => labels[criterion]).join(', ')} · desktop regression: ${entry.regression.desktop.status} · mobile regression: ${entry.mobile_regression ? entry.mobile_regression.status : 'missing'}`);
    if (entry.problems.length) {
      lines.push('- Problems:');
      for (const problem of entry.problems.slice(0, 8)) lines.push(`  - ${problem}`);
      if (entry.problems.length > 8) lines.push(`  - … ${entry.problems.length - 8} more in scores.json`);
    }
    if (entry.suggestions.length) {
      lines.push('- Suggestions:');
      for (const suggestion of entry.suggestions.slice(0, 8)) lines.push(`  - ${suggestion}`);
      if (entry.suggestions.length > 8) lines.push(`  - … ${entry.suggestions.length - 8} more in scores.json`);
    }
    lines.push('');
  }
  lines.push('## Phase 4 — Prioritized improvement (top 10)');
  lines.push('');
  lines.push('See `priority.md` for the full independent plan of each of the ten consoles furthest from AAA:');
  lines.push('');
  for (const plan of report.priority.plans) {
    lines.push(`### ${plan.rank}. ${plan.name} (\`${plan.id}\`) — AAA ${plan.overall_score}/10, authenticity ${plan.authenticity_score}/10`);
    lines.push(`Weakest: ${plan.weakest_criteria.map((item) => `${item.label} ${item.score}/10`).join(', ')}.`);
    for (const step of plan.plan) {
      lines.push(`- **${step.label} (${step.current_score}/10 → target 8+)**: ${step.problem} → ${step.action} Acceptance: ${step.acceptance}`);
    }
    for (const guardrail of plan.guardrails) lines.push(`- Guardrail: ${guardrail}`);
    lines.push(`- Verification: ${plan.verification}`);
    lines.push('');
  }
  lines.push('## Similarity across the 53 homes');
  lines.push('');
  lines.push(`Threshold: ${report.similarity.threshold} (overall = 0.5 edge-map cosine + 0.3 block-layout cosine + 0.2 hue-distribution cosine). Same-lineage pairs are listed separately because shared hardware families (for example Genesis and Mega Drive) legitimately share a visual language.`);
  lines.push('');
  lines.push('| Pair | Similarity | Lineage | Flag |');
  lines.push('| --- | ---: | --- | --- |');
  for (const pair of report.similarity.flagged.length ? report.similarity.flagged : report.similarity.top.slice(0, 10)) {
    lines.push(`| ${pair.a} ↔ ${pair.b} | ${pair.score} | ${pair.sameLineage ? 'same' : 'unrelated'} | ${pair.flagged ? 'overly similar' : 'top pair'} |`);
  }
  lines.push('');
  lines.push('## Evidence files');
  lines.push('');
  lines.push('- `docs/console-benchmark/scores.json` — all 53 consoles, nine criteria with measured evidence, authenticity criteria, regression and mobile metrics, problems and suggestions.');
  lines.push('- `docs/console-benchmark/authenticity.json` — the 53 dossiers and authenticity evaluation evidence.');
  lines.push('- `docs/console-benchmark/similarity.json` — every pair score, flagged pairs and the top 25 pairs.');
  lines.push('- `docs/console-benchmark/priority.json` / `priority.md` — the top 10 consoles and their independent improvement plans.');
  lines.push('- `docs/console-benchmark/images/<console>-compare.png` — reference | current | diff comparison for every console (desktop).');
  lines.push('- `docs/console-benchmark/images/<console>-mobile.png` — mobile 390x844 capture thumbnail for every console.');
  lines.push('- `tests/console-benchmark/references-mobile/` — mobile baseline captures (separate from the untouched 53 desktop references).');
  lines.push('');
  lines.push('## Reproduce');
  lines.push('');
  lines.push('```bash');
  lines.push('cd tests/console-benchmark && npm install && npx playwright install --with-deps chromium');
  lines.push('node tests/console-benchmark/run.js');
  lines.push('node --test tests/console-home-compare.test.mjs tests/console-benchmark.test.mjs');
  lines.push('cd tests/console-home && npm install && node run.js --compare  # existing regression benchmark');
  lines.push('```');
  lines.push('');
  lines.push('The CI job `.github/workflows/console-benchmark.yml` runs the unit tests, the existing Console Home regression benchmark, this benchmark and commits only the generated benchmark evidence (never the stored desktop references) back to the branch.');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const report = await buildBenchmark();
  return report.ok ? 0 : 1;
}

if (require.main === module) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error) => {
      console.error(String((error && error.stack) || error));
      process.exitCode = 1;
    });
}

module.exports = { buildBenchmark, composeComparison, mobileThumbnail };
