'use strict';

// The console home reference comparison runner.
//
//   node run.js --check-references  does every console have a stored reference
//                                   image that matches its manifest sha256?
//   node run.js --update            capture every console home and store the
//                                   original captures as the references
//   node run.js --compare           capture every console home again, compare
//                                   each against its stored reference and
//                                   write report.json, report.md and the diff
//                                   images
//
// Every reference image is an original capture of this project's own Console TV
// page; never a screenshot of console firmware.

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { PNG } = require('pngjs');
const { PROJECT, captureAll, loadConsoles } = require('./capture.js');
const { compareImages } = require('./compare.js');

const CONFIG_FILE = path.join(__dirname, 'config.json');
const REFERENCE_SCHEMA = 'aigameria.console-home-references/1';
const REPORT_SCHEMA = 'aigameria.console-home-report/1';
const DEFAULT_PORT = Number(process.env.CONSOLE_HOME_PORT || 4178);

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function projectPath(relative) {
  return path.join(PROJECT, relative);
}

function reportPath(absolute) {
  return path.relative(PROJECT, absolute).split(path.sep).join('/');
}

function nowIso() {
  return new Date().toISOString();
}

function gitCommit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: PROJECT,
      encoding: 'utf8',
    }).trim();
  } catch (error) {
    return '';
  }
}

function round(value, places = 4) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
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
      const response = await fetch(`${url}/console-tv.html`, {
        signal: AbortSignal.timeout(2500),
      });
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
  const preset = String(process.env.CONSOLE_HOME_SERVER_URL || '').trim().replace(/\/+$/, '');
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
    const reason = String((error && error.message) || error);
    throw new Error(stderr.trim() ? `${reason} (${stderr.trim().slice(-300)})` : reason);
  }
}

async function checkReferences(config) {
  const referenceDir = projectPath(config.referencesDir);
  const manifestFile = path.join(referenceDir, 'manifest.json');
  const consoles = await loadConsoles();
  const problems = [];
  let manifest = null;
  try {
    manifest = await readJson(manifestFile);
  } catch (error) {
    problems.push('no reference manifest is stored yet');
  }
  if (manifest) {
    if (manifest.schema !== REFERENCE_SCHEMA) {
      problems.push(`the manifest schema is ${manifest.schema || '(none)'}`);
    }
    const viewport = manifest.viewport || {};
    if (
      Number(viewport.width) !== Number(config.viewport.width) ||
      Number(viewport.height) !== Number(config.viewport.height)
    ) {
      problems.push('the manifest viewport does not match the fixed viewport');
    }
    if (Number(manifest.device_scale_factor || 1) !== Number(config.deviceScaleFactor || 1)) {
      problems.push('the manifest device scale factor does not match');
    }
    const entries = new Map((manifest.consoles || []).map((entry) => [entry.id, entry]));
    for (const entry of consoles) {
      const stored = entries.get(entry.id);
      if (!stored) {
        problems.push(`no reference for ${entry.id}`);
        continue;
      }
      const file = path.join(referenceDir, `${entry.id}.png`);
      let buffer;
      try {
        buffer = await fs.readFile(file);
      } catch (error) {
        problems.push(`the reference image is missing for ${entry.id}`);
        continue;
      }
      if (sha256(buffer) !== stored.sha256) {
        problems.push(`the reference image changed for ${entry.id} (sha256 does not match the manifest)`);
      }
    }
  }
  return { ok: problems.length === 0, problems, consoles, manifest, referenceDir };
}

async function updateReferences(config) {
  const referenceDir = projectPath(config.referencesDir);
  const server = await startServer();
  let captures;
  try {
    captures = await captureAll({
      serverUrl: server.url,
      config,
      onProgress: (line) => console.log(line),
    });
  } finally {
    await server.stop();
  }
  await fs.mkdir(referenceDir, { recursive: true });
  const existing = await fs.readdir(referenceDir).catch(() => []);
  for (const name of existing) {
    if (name.endsWith('.png')) await fs.rm(path.join(referenceDir, name), { force: true });
  }
  const capturedAt = nowIso();
  const entries = [];
  const problems = [];
  for (const capture of captures) {
    if (!capture.buffer) {
      problems.push(`${capture.id}: no screenshot was captured (${(capture.errors || []).join('; ') || 'empty'})`);
      continue;
    }
    const file = path.join(referenceDir, `${capture.id}.png`);
    await fs.writeFile(file, capture.buffer);
    entries.push({
      id: capture.id,
      name: capture.name,
      maker: capture.maker,
      file: `${capture.id}.png`,
      sha256: sha256(capture.buffer),
      bytes: capture.buffer.length,
      view: capture.view,
      captured_at: capturedAt,
    });
    if ((capture.errors || []).length) {
      problems.push(`${capture.id}: ${capture.errors.join('; ')}`);
    }
  }
  const manifest = {
    schema: REFERENCE_SCHEMA,
    generated_at: capturedAt,
    commit: gitCommit(),
    source:
      "Original captures of this project's own Console TV page (/console-tv.html) by tests/console-home/capture.js; never screenshots of console firmware.",
    viewport: config.viewport,
    device_scale_factor: Number(config.deviceScaleFactor || 1),
    fixed_time: config.fixedTime,
    timezone: config.timezone,
    locale: config.locale,
    browser: 'chromium (Playwright)',
    thresholds: config.thresholds,
    consoles: entries,
  };
  await writeJson(path.join(referenceDir, 'manifest.json'), manifest);
  console.log(`REFERENCES: ${entries.length} of ${captures.length} console homes captured`);
  for (const problem of problems) console.log(`PROBLEM: ${problem}`);
  return { ok: problems.length === 0 && entries.length === captures.length, entries, problems };
}

async function compareReferences(config) {
  const startedAt = Date.now();
  const checked = await checkReferences(config);
  const referenceDir = projectPath(config.referencesDir);
  const reportDir = projectPath(config.reportDir);
  const diffDir = path.join(reportDir, 'diffs');
  await fs.rm(reportDir, { recursive: true, force: true });
  await fs.mkdir(diffDir, { recursive: true });
  const manifestEntries = new Map(
    ((checked.manifest && checked.manifest.consoles) || []).map((entry) => [entry.id, entry])
  );

  const server = await startServer();
  let captures;
  try {
    captures = await captureAll({
      serverUrl: server.url,
      config,
      onProgress: (line) => console.log(line),
    });
  } finally {
    await server.stop();
  }

  const width = Number(config.viewport.width);
  const height = Number(config.viewport.height);
  const rows = [];
  const counts = {
    match: 0,
    colour_drift: 0,
    layout_drift: 0,
    size_mismatch: 0,
    missing_reference: 0,
    capture_failed: 0,
  };

  for (const capture of captures) {
    const row = {
      id: capture.id,
      name: capture.name,
      maker: capture.maker,
      view: capture.view,
      status: 'missing_reference',
      error: '',
      difference_score: 0,
      layout_score: 0,
      color_score: 0,
      layout_pixels: 0,
      color_pixels: 0,
      unchanged_pixels: 0,
      total_pixels: width * height,
      layout_ratio: 0,
      color_ratio: 0,
      difference_ratio: 0,
      diff_image: '',
      reference_sha256: '',
      capture_sha256: '',
      reference_file: '',
      errors: capture.errors || [],
    };
    if (!capture.buffer) {
      row.status = 'capture_failed';
      row.error = (capture.errors || []).join('; ') || 'no screenshot was captured';
      counts.capture_failed += 1;
      rows.push(row);
      continue;
    }
    row.capture_sha256 = sha256(capture.buffer);
    const referenceFile = path.join(referenceDir, `${capture.id}.png`);
    row.reference_file = reportPath(referenceFile);
    if ((capture.errors || []).length) {
      row.status = 'capture_failed';
      row.error = capture.errors.join('; ');
      counts.capture_failed += 1;
      rows.push(row);
      continue;
    }
    let referenceBuffer;
    try {
      referenceBuffer = await fs.readFile(referenceFile);
    } catch (error) {
      row.status = 'missing_reference';
      row.error = 'no stored reference image for this console';
      counts.missing_reference += 1;
      rows.push(row);
      continue;
    }
    row.reference_sha256 = sha256(referenceBuffer);
    const stored = manifestEntries.get(capture.id);
    if (!stored || stored.sha256 !== row.reference_sha256) {
      row.status = 'missing_reference';
      row.error = 'the stored reference image does not match the manifest sha256';
      counts.missing_reference += 1;
      rows.push(row);
      continue;
    }

    let referenceImage;
    let currentImage;
    try {
      referenceImage = PNG.sync.read(referenceBuffer);
      currentImage = PNG.sync.read(capture.buffer);
    } catch (error) {
      row.status = 'missing_reference';
      row.error = `the PNG could not be read: ${String((error && error.message) || error)}`;
      counts.missing_reference += 1;
      rows.push(row);
      continue;
    }
    if (
      referenceImage.width !== width ||
      referenceImage.height !== height ||
      currentImage.width !== width ||
      currentImage.height !== height
    ) {
      row.status = 'size_mismatch';
      row.error = `expected ${width}x${height}, reference is ${referenceImage.width}x${referenceImage.height}, capture is ${currentImage.width}x${currentImage.height}`;
      counts.size_mismatch += 1;
      rows.push(row);
      continue;
    }

    const comparison = compareImages({
      reference: referenceImage.data,
      current: currentImage.data,
      width,
      height,
      thresholds: config.thresholds,
    });
    row.status = comparison.status;
    row.error = comparison.error;
    row.difference_score = comparison.difference_score;
    row.layout_score = comparison.layout_score;
    row.color_score = comparison.color_score;
    row.layout_pixels = comparison.layout_pixels;
    row.color_pixels = comparison.color_pixels;
    row.unchanged_pixels = comparison.unchanged_pixels;
    row.layout_ratio = comparison.layout_ratio;
    row.color_ratio = comparison.color_ratio;
    row.difference_ratio = comparison.difference_ratio;
    if (comparison.layout_pixels + comparison.color_pixels > 0) {
      const diffImage = new PNG({ width, height });
      diffImage.data = Buffer.from(comparison.diffPixels);
      const diffFile = path.join(diffDir, `${capture.id}.diff.png`);
      await fs.writeFile(diffFile, PNG.sync.write(diffImage));
      row.diff_image = reportPath(diffFile);
    }
    counts[row.status] = (counts[row.status] || 0) + 1;
    rows.push(row);
  }

  const ok =
    checked.ok &&
    rows.length === checked.consoles.length &&
    rows.every((row) => row.status === 'match');
  const report = {
    schema: REPORT_SCHEMA,
    generated_at: nowIso(),
    commit: gitCommit(),
    duration_ms: Date.now() - startedAt,
    viewport: config.viewport,
    thresholds: config.thresholds,
    reference_generated_at: checked.manifest ? checked.manifest.generated_at : null,
    reference_commit: checked.manifest ? checked.manifest.commit : null,
    reference_problems: checked.problems,
    ok,
    summary: {
      consoles: checked.consoles.length,
      captured: rows.filter((row) => row.status !== 'capture_failed').length,
      match: counts.match,
      colour_drift: counts.colour_drift,
      layout_drift: counts.layout_drift,
      size_mismatch: counts.size_mismatch,
      missing_reference: counts.missing_reference,
      capture_failed: counts.capture_failed,
      ok,
    },
    consoles: rows,
  };
  await writeJson(path.join(reportDir, 'report.json'), report);
  const markdown = renderMarkdown(report);
  await fs.writeFile(path.join(reportDir, 'report.md'), markdown, 'utf8');
  console.log('');
  for (const row of rows) {
    console.log(
      `${row.status}\t${row.id}\tdifference ${row.difference_score}%\tlayout ${row.layout_score}%\tcolour ${row.color_score}%${row.diff_image ? `\t${row.diff_image}` : ''}${row.error ? `\t${row.error}` : ''}`
    );
  }
  console.log('');
  console.log(
    `${report.summary.match} matched, ${report.summary.colour_drift} colour only, ${report.summary.layout_drift} layout, ${report.summary.size_mismatch} size, ${report.summary.missing_reference} missing reference, ${report.summary.capture_failed} capture failed of ${report.summary.consoles}`
  );
  return report;
}

function renderMarkdown(report) {
  const lines = [];
  lines.push('# Console home reference comparison');
  lines.push('');
  lines.push(`- Commit: \`${report.commit}\``);
  lines.push(`- Generated: ${report.generated_at}`);
  lines.push(`- Viewport: ${report.viewport.width}x${report.viewport.height}`);
  lines.push(
    `- Thresholds: layout > ${report.thresholds.layoutRatio} of pixels, colour > ${report.thresholds.colorRatio} of pixels (pixel delta ${report.thresholds.pixelDelta}, edge delta ${report.thresholds.edgeDelta})`
  );
  lines.push(`- Reference images: original captures of this project's Console TV page, never console firmware`);
  lines.push('');
  lines.push('| console | maker | status | difference | layout | colour | diff image |');
  lines.push('| --- | --- | --- | ---: | ---: | ---: | --- |');
  for (const row of report.consoles) {
    lines.push(
      `| ${row.id} | ${row.maker || ''} | ${row.status}${row.error ? ` (${row.error.replace(/\|/g, '/')})` : ''} | ${row.difference_score}% | ${row.layout_score}% | ${row.color_score}% | ${row.diff_image || ''} |`
    );
  }
  lines.push('');
  lines.push(
    `${report.summary.match} matched, ${report.summary.colour_drift} colour-only drift, ${report.summary.layout_drift} layout drift, ${report.summary.size_mismatch} size mismatch, ${report.summary.missing_reference} missing reference, ${report.summary.capture_failed} capture failed of ${report.summary.consoles} consoles.`
  );
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const config = await loadConfig();
  if (args.includes('--check-references')) {
    const checked = await checkReferences(config);
    if (checked.ok) {
      console.log(`REFERENCES OK: ${checked.consoles.length} console homes have a stored reference image`);
      return 0;
    }
    console.log(`REFERENCES INCOMPLETE: ${checked.problems.length} problem(s)`);
    for (const problem of checked.problems) console.log(`- ${problem}`);
    return 1;
  }
  if (args.includes('--update')) {
    const updated = await updateReferences(config);
    return updated.ok ? 0 : 1;
  }
  if (args.includes('--compare')) {
    const report = await compareReferences(config);
    return report.ok ? 0 : 1;
  }
  console.log('usage: node tests/console-home/run.js --check-references | --update | --compare');
  return 2;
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

module.exports = { checkReferences, compareReferences, updateReferences };
