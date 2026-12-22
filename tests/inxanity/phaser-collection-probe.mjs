#!/usr/bin/env node

// Real Chromium probe of the channingbreeze/games Phaser collection (MIT).
//
// The collection is enumerated from the repository itself at run time: its
// README game list and its master tree (every folder with an index.html or
// index.htm, except the server-side partials, services and tools folders).
// Every game is opened from its own file in that repository, rendered by the
// public htmlpreview.github.io blob renderer, because the README's official
// host http://game.webxinxin.com did not answer (its own reachability check is
// recorded below).
//
// Desktop 1440x900 (real mouse) and phone 390x844 (real touch, DPR 1): the
// game page must present its own canvas and a rendered picture, and real
// trusted input (taps, drags, and arrow/space keys on desktop) must change
// that picture above the game's own idle motion, twice (repeatability).
// Screenshots, JS errors and failed requests are kept. A game is PLAYABLE
// only when every check passes; nothing is typed by hand and no game is
// authored.

import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const REPO = 'channingbreeze/games';
const BRANCH = 'master';
const README_URL = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/README.md`;
const TREE_URL = `https://api.github.com/repos/${REPO}/git/trees/${BRANCH}?recursive=1`;
const OFFICIAL_HOST = 'http://game.webxinxin.com';
const OFFICIAL_CHECK_URL = `${OFFICIAL_HOST}/2048/`;
const RENDERER_BASE = `https://htmlpreview.github.io/?https://github.com/${REPO}/blob/${BRANCH}/`;
const OUT = join(process.cwd(), 'docs/inxanity/agents/phaser-collection');
const NON_GAMES = new Set(['partials', 'services', 'tools']);
const CONCURRENCY = Math.max(1, Number(process.env.INXANITY_COLLECTION_CONCURRENCY || 3));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const HEADERS = { 'user-agent': 'aigameria-inxanity-phaser-collection-probe' };
if (process.env.GITHUB_TOKEN) HEADERS.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function readText(url, timeoutMs = 30000) {
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  return response.text();
}

function sanitize(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'game';
}

// ---------- Enumerate the collection from the repository itself ----------
const readme = await readText(README_URL);
const readmeEntries = [];
for (const match of readme.matchAll(/^\s*\*\s*\[([^\]]+?)\]\s*\((https?:\/\/[^)]+)\)/gm)) {
  const label = match[1].trim();
  const url = match[2].trim();
  const parts = label.split(/\s+-\s+/);
  const id = (parts[0] || '').trim();
  const title = (parts[1] || parts[0] || '').trim();
  if (id) readmeEntries.push({ id, title, official_url: url });
}

const tree = JSON.parse(await readText(TREE_URL));
const blobPaths = (Array.isArray(tree.tree) ? tree.tree : [])
  .filter((one) => one && one.type === 'blob' && typeof one.path === 'string')
  .map((one) => one.path);
const pathSet = new Set(blobPaths);

function repoPathFor(id) {
  for (const path of [`${id}/index.html`, `${id}/index.htm`]) {
    if (pathSet.has(path)) return path;
  }
  for (const suffix of [
    'src/client/index.html',
    'dist/index.html',
    'build/index.html',
    'src/index.html',
    'public/index.html',
  ]) {
    if (pathSet.has(`${id}/${suffix}`)) return `${id}/${suffix}`;
  }
  const html = blobPaths
    .filter((one) => one.startsWith(`${id}/`) && /\.html?$/i.test(one))
    .filter((one) => !/\/(?:editor|help|share)\.html$/i.test(one))
    .sort((a, b) => a.split('/').length - b.split('/').length);
  return html.find((one) => one.endsWith('exam8.html')) || html[0] || null;
}

const candidates = [];
const listed = new Set();
for (const entry of readmeEntries) {
  const path = repoPathFor(entry.id);
  candidates.push({
    id: entry.id,
    file: sanitize(entry.id),
    title: entry.title,
    readme_listed: true,
    official_url: entry.official_url,
    repo_path: path,
    url: path ? `${RENDERER_BASE}${path}` : null,
  });
  listed.add(entry.id);
}
for (const path of blobPaths) {
  if (!/\/index\.html?$/.test(path)) continue;
  const folder = path.split('/')[0];
  if (NON_GAMES.has(folder) || listed.has(folder)) continue;
  listed.add(folder);
  candidates.push({
    id: folder,
    file: sanitize(folder),
    title: null,
    readme_listed: false,
    official_url: null,
    repo_path: path,
    url: `${RENDERER_BASE}${path}`,
  });
}

// ---------- The official host's own reachability ----------
const officialHost = {
  url: OFFICIAL_CHECK_URL,
  checked: false,
  ok: false,
  status: null,
  error: null,
};
try {
  const response = await fetch(OFFICIAL_CHECK_URL, {
    headers: HEADERS,
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  officialHost.checked = true;
  officialHost.ok = response.ok;
  officialHost.status = response.status;
  await response.text().catch(() => '');
} catch (error) {
  officialHost.checked = true;
  officialHost.error = String((error && error.message) || error).slice(0, 200);
}

// ---------- Picture measurements ----------
function decode(buffer) {
  const png = PNG.sync.read(buffer);
  return { width: png.width, height: png.height, data: png.data };
}

function pictureStats(buffer) {
  const image = decode(buffer);
  const total = image.width * image.height;
  const step = Math.max(1, Math.floor(total / 60000));
  let sampled = 0;
  let nonBlank = 0;
  let luma = 0;
  let lumaSq = 0;
  const colors = new Set();
  for (let p = 0; p < total; p += step) {
    const i = p * 4;
    const r = image.data[i];
    const g = image.data[i + 1];
    const b = image.data[i + 2];
    if (r > 12 || g > 12 || b > 12) nonBlank += 1;
    const value = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luma += value;
    lumaSq += value * value;
    colors.add(`${r >> 4},${g >> 4},${b >> 4}`);
    sampled += 1;
  }
  const mean = sampled ? luma / sampled : 0;
  const variance = sampled ? Math.max(0, lumaSq / sampled - mean * mean) : 0;
  return {
    width: image.width,
    height: image.height,
    bytes: buffer.length,
    nonBlankRatio: sampled ? Math.round((nonBlank / sampled) * 10000) / 10000 : 0,
    colors: colors.size,
    mean: Math.round(mean * 10) / 10,
    stdDev: Math.round(Math.sqrt(variance) * 10) / 10,
  };
}

function diffStats(before, after) {
  const a = decode(before);
  const b = decode(after);
  if (a.width !== b.width || a.height !== b.height) {
    return { diffRatio: 1, meanDiff: 255, resized: true };
  }
  const total = a.width * a.height;
  const step = Math.max(1, Math.floor(total / 60000));
  let sampled = 0;
  let changed = 0;
  let sum = 0;
  for (let p = 0; p < total; p += step) {
    const i = p * 4;
    const delta =
      Math.abs(a.data[i] - b.data[i]) +
      Math.abs(a.data[i + 1] - b.data[i + 1]) +
      Math.abs(a.data[i + 2] - b.data[i + 2]);
    sum += delta;
    if (delta > 24) changed += 1;
    sampled += 1;
  }
  return {
    diffRatio: sampled ? Math.round((changed / sampled) * 10000) / 10000 : 0,
    meanDiff: sampled ? Math.round((sum / (sampled * 3)) * 10) / 10 : 0,
    sampled,
    changed,
  };
}

function biggestCanvas(canvases) {
  return [...(canvases || [])]
    .sort((a, b) => b.cssW * b.cssH - a.cssW * a.cssH)[0] || null;
}

function gameFailure(failed) {
  return failed.filter((one) => {
    const url = String(one.url || '');
    return !/\/favicon\.ico(\?|$)/i.test(url);
  });
}

// ---------- Browser-side helpers ----------
async function readPage(page) {
  try {
    return await page.evaluate(() => {
      const canvases = [...document.querySelectorAll('canvas')].map((canvas) => {
        const rect = canvas.getBoundingClientRect();
        return {
          w: canvas.width,
          h: canvas.height,
          x: rect.x,
          y: rect.y,
          cssW: Math.round(rect.width),
          cssH: Math.round(rect.height),
        };
      });
      return {
        url: location.href,
        title: document.title,
        ready: document.readyState,
        canvases,
        text: (document.body && typeof document.body.innerText === 'string' ? document.body.innerText : '').slice(0, 200),
      };
    });
  } catch (error) {
    return { error: String((error && error.message) || error) };
  }
}

function clipFor(surface, viewport) {
  const x = Math.max(0, Math.min(viewport.width - 8, Math.round(surface.x)));
  const y = Math.max(0, Math.min(viewport.height - 8, Math.round(surface.y)));
  const width = Math.max(8, Math.min(viewport.width - x, Math.round(surface.cssW)));
  const height = Math.max(8, Math.min(viewport.height - y, Math.round(surface.cssH)));
  return { x, y, width, height };
}

async function shot(page, clip) {
  return page.screenshot({ clip, timeout: 25000 });
}

async function press(page, cdp, profile, x, y) {
  if (profile.hasTouch) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y, id: 1, radiusX: 3, radiusY: 3, force: 1 }],
    });
    await sleep(70);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await sleep(60);
    await page.mouse.up();
  }
}

async function drag(page, cdp, profile, from, to) {
  const steps = 8;
  if (profile.hasTouch) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: from.x, y: from.y, id: 1, radiusX: 3, radiusY: 3, force: 1 }],
    });
    for (let step = 1; step <= steps; step += 1) {
      const x = Math.round(from.x + ((to.x - from.x) * step) / steps);
      const y = Math.round(from.y + ((to.y - from.y) * step) / steps);
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y, id: 1, radiusX: 3, radiusY: 3, force: 1 }],
      });
      await sleep(30);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (let step = 1; step <= steps; step += 1) {
      const x = Math.round(from.x + ((to.x - from.x) * step) / steps);
      const y = Math.round(from.y + ((to.y - from.y) * step) / steps);
      await page.mouse.move(x, y);
      await sleep(30);
    }
    await page.mouse.up();
  }
}

function spotAt(surface, clip, fx, fy) {
  const raw = {
    x: Math.round(surface.x + surface.cssW * fx),
    y: Math.round(surface.y + surface.cssH * fy),
  };
  return {
    x: Math.max(clip.x + 2, Math.min(clip.x + clip.width - 2, raw.x)),
    y: Math.max(clip.y + 2, Math.min(clip.y + clip.height - 2, raw.y)),
  };
}

function combine(statuses) {
  if (statuses.some((one) => one === 'BLOCKED')) return 'BLOCKED';
  if (statuses.some((one) => one === 'NOT_PLAYABLE')) return 'NOT_PLAYABLE';
  if (statuses.every((one) => one === 'PLAYABLE')) return 'PLAYABLE';
  return 'PARTIAL';
}

// ---------- One game profile ----------
async function probe(browser, candidate, profile) {
  const result = {
    profile: profile.label,
    viewport: {
      width: profile.width,
      height: profile.height,
      deviceScaleFactor: profile.deviceScaleFactor,
      isMobile: profile.isMobile,
      hasTouch: profile.hasTouch,
    },
    url: candidate.url,
    at: new Date().toISOString(),
    status: 'BLOCKED',
    reason: '',
    checks: {
      loaded: false,
      rendered: false,
      input_effect: false,
      second_input_effect: false,
      repeatable: false,
      js_errors: false,
      failed_requests: false,
      screenshots: false,
    },
    measurements: {},
    errors: [],
    failed: [],
    ignored_requests: [],
  };
  if (!candidate.url) {
    result.reason = 'no repository file was found for this game';
    return result;
  }
  const context = await browser.newContext({
    viewport: { width: profile.width, height: profile.height },
    deviceScaleFactor: profile.deviceScaleFactor,
    isMobile: profile.isMobile,
    hasTouch: profile.hasTouch,
    locale: 'en-US',
    timezoneId: 'UTC',
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const errors = [];
  const failed = [];
  const ignored = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${String((error && error.message) || error).slice(0, 200)}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const loc = message.location();
    errors.push(`console: ${message.text().slice(0, 200)}${loc && loc.url ? ` (${loc.url})` : ''}`);
  });
  page.on('requestfailed', (request) => {
    const url = request.url().slice(0, 220);
    const row = { url, error: String((request.failure() && request.failure().errorText) || 'failed').slice(0, 120) };
    if (/\/favicon\.ico(\?|$)/i.test(url)) ignored.push(row);
    else failed.push(row);
  });
  page.on('response', (response) => {
    if (response.status() < 400) return;
    const url = response.url().slice(0, 220);
    const row = { url, status: response.status() };
    if (/\/favicon\.ico(\?|$)/i.test(url)) ignored.push(row);
    else failed.push(row);
  });
  try {
    await page.goto(candidate.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    let surface = null;
    let info = null;
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline) {
      info = await readPage(page);
      surface = info && !info.error ? biggestCanvas(info.canvases) : null;
      if (surface && surface.cssW >= 64 && surface.cssH >= 64) break;
      await sleep(400);
    }
    if (!info) info = await readPage(page);
    result.page = info && info.error
      ? info
      : { url: info.url, title: info.title, ready: info.ready, canvases: info.canvases, textLength: (info.text || '').length };
    result.checks.loaded = Boolean(surface && surface.cssW >= 64 && surface.cssH >= 64);
    if (!result.checks.loaded) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `the game page did not present its own canvas: ${JSON.stringify(info && (info.error || { title: info.title, canvases: info.canvases }))}`.slice(0, 300);
      return result;
    }
    await sleep(2200);
    const clip = clipFor(surface, { width: profile.width, height: profile.height });
    result.measurements.surface = surface;
    result.measurements.clip = clip;
    const before = await shot(page, clip);
    await sleep(450);
    const idle1 = await shot(page, clip);
    await sleep(450);
    const idle2 = await shot(page, clip);
    const idleDiff1 = diffStats(before, idle1);
    const idleDiff2 = diffStats(idle1, idle2);
    const idleMax = Math.max(idleDiff1.diffRatio, idleDiff2.diffRatio);
    const threshold = Math.max(0.0015, idleMax * 1.25);
    const picture = pictureStats(idle2);
    result.measurements.picture = picture;
    result.measurements.idle = { idle1: idleDiff1, idle2: idleDiff2, idleMax, threshold };
    result.checks.rendered = Boolean(picture.nonBlankRatio >= 0.02 && picture.colors >= 3);
    if (!result.checks.rendered) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `the game surface produced no rendered picture (blank or flat: ${JSON.stringify(picture)})`;
      return result;
    }
    // Round 1: real pointer/touch taps and a horizontal drag.
    const spots1 = [
      spotAt(surface, clip, 0.5, 0.5),
      spotAt(surface, clip, 0.5, 0.62),
      spotAt(surface, clip, 0.3, 0.5),
      spotAt(surface, clip, 0.7, 0.5),
    ];
    for (const spot of spots1) {
      await press(page, cdp, profile, spot.x, spot.y);
      await sleep(220);
    }
    await drag(page, cdp, profile, spotAt(surface, clip, 0.3, 0.55), spotAt(surface, clip, 0.7, 0.55));
    await sleep(300);
    const afterA = await shot(page, clip);
    const diffA = diffStats(idle2, afterA);
    result.measurements.firstInput = { diff: diffA, spots: spots1, drag: 'horizontal 0.3,0.55 -> 0.7,0.55' };
    result.checks.input_effect = diffA.diffRatio > threshold;
    // Round 2: other real taps, a vertical drag and (desktop) arrow/space keys.
    const spots2 = [
      spotAt(surface, clip, 0.5, 0.3),
      spotAt(surface, clip, 0.5, 0.72),
      spotAt(surface, clip, 0.4, 0.4),
      spotAt(surface, clip, 0.6, 0.6),
    ];
    for (const spot of spots2) {
      await press(page, cdp, profile, spot.x, spot.y);
      await sleep(220);
    }
    await drag(page, cdp, profile, spotAt(surface, clip, 0.5, 0.35), spotAt(surface, clip, 0.5, 0.75));
    await sleep(200);
    if (!profile.hasTouch) {
      for (const key of ['Space', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown']) {
        await page.keyboard.press(key);
        await sleep(160);
      }
    }
    await sleep(300);
    const afterB = await shot(page, clip);
    const diffB = diffStats(afterA, afterB);
    result.measurements.secondInput = { diff: diffB, spots: spots2, drag: 'vertical 0.5,0.35 -> 0.5,0.75', keys: profile.hasTouch ? [] : ['Space', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'] };
    result.checks.second_input_effect = diffB.diffRatio > threshold;
    result.checks.repeatable = result.checks.input_effect && result.checks.second_input_effect;
    result.checks.js_errors = errors.length === 0;
    result.checks.failed_requests = gameFailure(failed).length === 0;
    result.errors = errors.slice(0, 8);
    result.failed = failed.slice(0, 8);
    result.ignored_requests = ignored.slice(0, 8);
    await mkdir(OUT, { recursive: true });
    await writeFile(join(OUT, `${candidate.file}-${profile.label}-before.png`), before);
    await writeFile(join(OUT, `${candidate.file}-${profile.label}-after.png`), afterB);
    result.evidence = [
      `docs/inxanity/agents/phaser-collection/${candidate.file}-${profile.label}-before.png`,
      `docs/inxanity/agents/phaser-collection/${candidate.file}-${profile.label}-after.png`,
    ];
    result.checks.screenshots = true;
    const missing = [];
    if (!result.checks.input_effect) missing.push('real input did not change the picture above the idle motion');
    if (!result.checks.second_input_effect) missing.push('a second real input did not change the picture again');
    if (errors.length) missing.push(`${errors.length} JS error(s) were reported`);
    if (gameFailure(failed).length) missing.push(`${gameFailure(failed).length} failed request(s) were seen`);
    if (missing.length === 0) {
      result.status = 'PLAYABLE';
      result.reason = 'the game loaded and rendered, real input changed its picture above the idle motion twice (repeatable), and no JS error or failed request was seen';
    } else if (!result.checks.input_effect) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `real input had no measurable effect: ${missing.join('; ')}`;
    } else {
      result.status = 'PARTIAL';
      result.reason = missing.join('; ');
    }
  } catch (error) {
    result.status = 'BLOCKED';
    result.reason = `the probe could not complete: ${String((error && error.message) || error).slice(0, 200)}`;
    result.errors.push(String((error && error.stack) || error).slice(0, 300));
  } finally {
    await context.close().catch(() => {});
  }
  return result;
}

// ---------- Run every game on both profiles with a small worker pool ----------
const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage'],
});
const version = `Chromium ${browser.version()}`;
const profiles = [
  { label: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { label: 'phone', width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
];
const tasks = [];
for (const candidate of candidates) {
  for (const profile of profiles) tasks.push({ candidate, profile });
}
const resultsByFile = new Map();
let next = 0;
async function worker() {
  while (next < tasks.length) {
    const task = tasks[next];
    next += 1;
    let result;
    try {
      result = await probe(browser, task.candidate, task.profile);
    } catch (error) {
      result = {
        profile: task.profile.label,
        url: task.candidate.url,
        at: new Date().toISOString(),
        status: 'BLOCKED',
        reason: `the worker could not run this profile: ${String((error && error.message) || error).slice(0, 200)}`,
        checks: {},
        measurements: {},
        errors: [String((error && error.stack) || error).slice(0, 300)],
        failed: [],
      };
    }
    const key = task.candidate.file;
    if (!resultsByFile.has(key)) resultsByFile.set(key, []);
    resultsByFile.get(key).push(result);
    console.log(`${task.candidate.id} ${task.profile.label}: ${result.status} — ${result.reason}`);
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tasks.length) }, () => worker()));
await browser.close().catch(() => {});

const games = candidates.map((candidate) => {
  const profilesRun = (resultsByFile.get(candidate.file) || []).sort((a, b) => (a.profile < b.profile ? -1 : 1));
  const status = profilesRun.length ? combine(profilesRun.map((one) => one.status)) : 'BLOCKED';
  return {
    id: candidate.id,
    title: candidate.title,
    readme_listed: candidate.readme_listed,
    official_url: candidate.official_url || null,
    repo_path: candidate.repo_path,
    url: candidate.url,
    status,
    profiles: profilesRun,
  };
});
const statuses = games.map((one) => one.status);
const summary = {
  readme_entries: readmeEntries.length,
  repository_blobs: blobPaths.length,
  candidates: games.length,
  readme_listed: games.filter((one) => one.readme_listed).length,
  without_repo_file: games.filter((one) => !one.repo_path).length,
  playable: statuses.filter((one) => one === 'PLAYABLE').length,
  partial: statuses.filter((one) => one === 'PARTIAL').length,
  not_playable: statuses.filter((one) => one === 'NOT_PLAYABLE').length,
  blocked: statuses.filter((one) => one === 'BLOCKED').length,
  with_js_errors: games.filter((one) => one.profiles.some((p) => p.errors && p.errors.length)).length,
  with_failed_requests: games.filter((one) => one.profiles.some((p) => p.failed && p.failed.length)).length,
};
await mkdir(OUT, { recursive: true });
await writeFile(
  join(OUT, 'evidence.json'),
  `${JSON.stringify({
    schema: 'aigameria.inxanity.phaser-collection-probe/1',
    at: new Date().toISOString(),
    repository: `https://github.com/${REPO}`,
    license: 'MIT',
    license_source: 'GitHub API repository record: MIT License',
    runtime: 'phaser',
    browser: version,
    source: {
      readme: README_URL,
      tree: TREE_URL,
      renderer: 'https://htmlpreview.github.io/ (the public GitHub blob renderer opens the repository file itself)',
      official_host: officialHost,
      note: 'The collection is enumerated from the repository README and master tree at run time. Each game is opened from its own index file in the repository through htmlpreview.github.io; the README official host is checked separately above. No game is authored.',
    },
    checks_note: 'A PLAYABLE verdict needs: the game page loads with its own canvas, renders, and real pointer/touch input (taps and drags, plus arrow/space keys on desktop) changes the picture above the idle motion twice. Every number is measured by this run.',
    summary,
    games,
  }, null, 2)}\n`,
  'utf8'
);
console.log(`phaser collection: ${summary.candidates} games, ${summary.playable} PLAYABLE, ${summary.partial} PARTIAL, ${summary.not_playable} NOT_PLAYABLE, ${summary.blocked} BLOCKED`);
