#!/usr/bin/env node

// Real Chromium probe of Catch The Cat (ganlvtech/phaser-catch-the-cat, MIT,
// Phaser 3), opened at its official hosted build in a same-origin launcher
// iframe, the way Console TV opens a hosted game.
//
// Desktop 1440x900 (mouse) and phone 390x844 (touch, DPR 2): the game frame
// opens, renders its own canvas, and real trusted input (mouse clicks / touch
// taps on the canvas) must change the picture above the game's own idle motion,
// twice (repeatability). Screenshots, JS errors and failed requests are kept.
// A game is PLAYABLE only when every check passes; nothing is typed by hand.

import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const GAME_URL = 'https://ganlvtech.github.io/phaser-catch-the-cat/';
const OUT = join(process.cwd(), 'docs/inxanity/agents/catch-the-cat');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LAUNCHER = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>INXANITY launcher — Catch The Cat</title>
<style>html,body{margin:0;height:100%;background:#000}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:#000}</style>
</head><body><iframe src="${GAME_URL}" title="Catch The Cat" allow="fullscreen; gamepad; autoplay; clipboard-read; clipboard-write" allowfullscreen></iframe></body></html>`;

function startServer() {
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(LAUNCHER);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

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
  if (a.width !== b.width || a.height !== b.height) return { diffRatio: 1, meanDiff: 255, resized: true };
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

async function readFrame(frame) {
  try {
    return await frame.evaluate(() => {
      const canvases = [...document.querySelectorAll('canvas')].map((canvas) => {
        const rect = canvas.getBoundingClientRect();
        return { w: canvas.width, h: canvas.height, x: rect.x, y: rect.y, cssW: Math.round(rect.width), cssH: Math.round(rect.height) };
      });
      return {
        url: location.href,
        title: document.title,
        ready: document.readyState,
        canvases,
        text: (document.body && typeof document.body.innerText === 'string' ? document.body.innerText : '').slice(0, 300),
      };
    });
  } catch (error) {
    return { error: String((error && error.message) || error) };
  }
}

function biggestCanvas(canvases) {
  return [...(canvases || [])].sort((a, b) => (b.cssW * b.cssH) - (a.cssW * a.cssH))[0] || null;
}

async function shot(frameEl, name) {
  await mkdir(OUT, { recursive: true });
  const buffer = await frameEl.screenshot({ timeout: 25000 });
  await writeFile(join(OUT, name), buffer);
  return buffer;
}

async function realPointer(page, cdp, profile, point) {
  if (profile.hasTouch) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: point.x, y: point.y, id: 1, radiusX: 3, radiusY: 3, force: 1 }],
    });
    await sleep(90);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await sleep(80);
    await page.mouse.up();
  }
}

async function finish(result, context) {
  await context.close().catch(() => {});
  return result;
}

async function probe(browser, base, profile) {
  const result = {
    profile: profile.label,
    viewport: { width: profile.width, height: profile.height, deviceScaleFactor: profile.deviceScaleFactor, isMobile: profile.isMobile, hasTouch: profile.hasTouch },
    game: GAME_URL,
    at: new Date().toISOString(),
    status: 'BLOCKED',
    reason: '',
    checks: { loaded: false, rendered: false, input_effect: false, second_input_effect: false, repeatable: false, js_errors: false, failed_requests: false, screenshots: false },
    measurements: {},
    evidence: [],
    errors: [],
  };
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
  page.on('pageerror', (error) => errors.push(`pageerror: ${String((error && error.message) || error).slice(0, 200)}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const loc = message.location();
    errors.push(`console: ${message.text().slice(0, 200)}${loc && loc.url ? ` (${loc.url})` : ''}`);
  });
  page.on('requestfailed', (request) => failed.push({ url: request.url().slice(0, 200), error: String((request.failure() && request.failure().errorText) || 'failed').slice(0, 120) }));
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push({ url: response.url().slice(0, 200), status: response.status() });
  });
  try {
    await page.goto(`${base}/launcher.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const frameEl = page.locator('iframe').first();
    await frameEl.waitFor({ state: 'visible', timeout: 15000 });
    const handle = await frameEl.elementHandle({ timeout: 5000 });
    let frame = null;
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
      frame = handle ? await handle.contentFrame() : null;
      if (frame && frame.url() !== 'about:blank') break;
      await sleep(400);
    }
    if (!frame) {
      result.reason = 'the hosted game frame did not open';
      return finish(result, context);
    }
    const url = frame.url();
    const errorPage = /^chrome-error:/.test(url) || /^chrome:\/\/chromewebdata/.test(url);
    result.frame = { url, errorPage };
    if (errorPage) {
      result.reason = `the hosted game refused to load in the frame (${url})`;
      return finish(result, context);
    }
    try {
      await frame.waitForFunction(() => document.readyState === 'complete', null, { timeout: 20000 });
    } catch (error) { /* recorded below */ }
    await sleep(2200);
    const info = await readFrame(frame);
    const surface = info && !info.error ? biggestCanvas(info.canvases) : null;
    result.frameInfo = info && info.error ? info : { url: info.url, title: info.title, ready: info.ready, canvases: info.canvases, textLength: (info.text || '').length };
    result.checks.loaded = Boolean(info && !info.error && Boolean(info.title) && surface);
    if (!result.checks.loaded) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `the game page did not present its own canvas: ${JSON.stringify(info && (info.error || { title: info.title, canvases: info.canvases }))}`;
      return finish(result, context);
    }
    const box = await frameEl.boundingBox();
    const point = { x: Math.round(box.x + surface.x + surface.cssW / 2), y: Math.round(box.y + surface.y + surface.cssH / 2) };
    result.measurements.surface = surface;
    result.measurements.point = point;
    const shot0 = await shot(frameEl, `${profile.label}-before-input.png`);
    await sleep(500);
    const shot1 = await shot(frameEl, `${profile.label}-idle-1.png`);
    await sleep(500);
    const shot2 = await shot(frameEl, `${profile.label}-idle-2.png`);
    const idle1 = diffStats(shot0, shot1);
    const idle2 = diffStats(shot1, shot2);
    const idleMax = Math.max(idle1.diffRatio, idle2.diffRatio);
    const threshold = Math.max(0.0015, idleMax * 1.25);
    const picture = pictureStats(shot2);
    result.measurements.picture = picture;
    result.measurements.idle = { idle1, idle2, idleMax, threshold };
    result.checks.rendered = Boolean(picture.nonBlankRatio >= 0.02 && picture.colors >= 3);
    if (!result.checks.rendered) {
      result.status = 'NOT_PLAYABLE';
      result.reason = 'the game frame produced no rendered picture (blank or flat)';
      return finish(result, context);
    }
    const before = shot2;
    const spots = [
      point,
      { x: point.x - Math.round(surface.cssW * 0.2), y: point.y },
      { x: point.x + Math.round(surface.cssW * 0.2), y: point.y },
    ];
    for (const spot of spots) {
      await realPointer(page, cdp, profile, spot);
      await sleep(250);
    }
    const shotA = await shot(frameEl, `${profile.label}-after-input.png`);
    const diffA = diffStats(before, shotA);
    result.measurements.firstInput = { diff: diffA, spots };
    result.checks.input_effect = diffA.diffRatio > threshold;
    const spots2 = [
      { x: point.x, y: point.y - Math.round(surface.cssH * 0.2) },
      { x: point.x, y: point.y + Math.round(surface.cssH * 0.2) },
      point,
    ];
    for (const spot of spots2) {
      await realPointer(page, cdp, profile, spot);
      await sleep(250);
    }
    const shotB = await shot(frameEl, `${profile.label}-after-second-input.png`);
    const diffB = diffStats(shotA, shotB);
    result.measurements.secondInput = { diff: diffB, spots: spots2 };
    result.checks.second_input_effect = diffB.diffRatio > threshold;
    result.checks.repeatable = result.checks.input_effect && result.checks.second_input_effect;
    if (!profile.hasTouch) {
      await page.keyboard.press('Space');
      await sleep(200);
      await page.keyboard.press('ArrowRight');
      await sleep(200);
      const shotK = await shot(frameEl, `${profile.label}-after-keys.png`);
      result.measurements.keyboard = diffStats(shotB, shotK);
    }
    result.checks.js_errors = errors.length === 0;
    result.checks.failed_requests = failed.length === 0;
    result.errors = errors.slice(0, 8);
    result.failed = failed.slice(0, 8);
    result.checks.screenshots = true;
    const missing = [];
    if (!result.checks.input_effect) missing.push('real input did not change the picture above the idle motion');
    if (!result.checks.second_input_effect) missing.push('a second real input did not change the picture again');
    if (errors.length) missing.push(`${errors.length} JS error(s) were reported`);
    if (failed.length) missing.push(`${failed.length} failed request(s) were seen`);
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
  }
  return finish(result, context);
}

function combine(statuses) {
  if (statuses.some((one) => one === 'BLOCKED')) return 'BLOCKED';
  if (statuses.some((one) => one === 'NOT_PLAYABLE')) return 'NOT_PLAYABLE';
  if (statuses.every((one) => one === 'PLAYABLE')) return 'PLAYABLE';
  return 'PARTIAL';
}

const server = await startServer();
const port = server.address().port;
const browser = await chromium.launch({
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage'],
});
const version = `Chromium ${browser.version()}`;
const profiles = [
  { label: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { label: 'phone', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];
const results = [];
for (const profile of profiles) results.push(await probe(browser, `http://127.0.0.1:${port}`, profile));
await browser.close().catch(() => {});
server.close();
const status = combine(results.map((one) => one.status));
await writeFile(
  join(OUT, 'evidence.json'),
  `${JSON.stringify({
    schema: 'aigameria.inxanity.catch-the-cat-probe/1',
    at: new Date().toISOString(),
    game: GAME_URL,
    repository: 'https://github.com/ganlvtech/phaser-catch-the-cat',
    license: 'MIT',
    runtime: 'phaser',
    browser: version,
    source: 'GitHub API repository record (MIT licence) and the official GitHub Pages build',
    checks_note: 'A PLAYABLE verdict needs: the hosted game loads, renders, and real pointer/touch input changes the picture above the idle motion twice. Every number is measured by this run.',
    status,
    profiles: results,
  }, null, 2)}\n`,
  'utf8'
);
console.log(`catch-the-cat ${status}: ${results.map((one) => `${one.profile}=${one.status}`).join(', ')}`);
for (const one of results) console.log(`  ${one.profile}: ${one.reason}`);
