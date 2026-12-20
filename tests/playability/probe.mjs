// The real playability audit of the AIGAMERIA HTML5 Game Archive.
//
// One shard of the catalog is probed by one parallel code-studio run (an
// independent GitHub Actions matrix job), all shards at the same time. Every
// game is opened the way Console TV runs it: inside the AIGAMERIA Console TV
// page (apps/web/console-tv.html, served by scripts/playability/serve.mjs with
// the archive's own extracted catalog), in a frame with the same allow list and
// referrer policy the TV uses, at its own real launch URL, in a real Chromium.
//
// Every number written here is measured: real pixels (a PNG decoded back in the
// browser), real input (mouse/touch/keyboard sent by Playwright), the frame's
// own requestAnimationFrame rate, the page's own AudioContext/media calls and
// the game origin's own storage and errors. A game with no browser build is
// never called playable: a link to its own site is not a Playable status.
//
// Run with: node probe.mjs --shard 0 --shards 16 --base http://127.0.0.1:4173

import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const argv = process.argv.slice(2);
function opt(name, fallback) {
  const at = argv.indexOf('--' + name);
  return at >= 0 && argv[at + 1] !== undefined ? argv[at + 1] : fallback;
}
const SHARD = Number(opt('shard', process.env.SHARD || '0'));
const SHARDS = Number(opt('shards', process.env.SHARDS || '1'));
const BASE = String(opt('base', process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173')).replace(/\/+$/, '');
const CATALOG = opt('catalog', join(project, 'tests/playability/catalog.json'));
const OUT = opt('out', join(project, 'tests/playability/report'));
const SHOTS = opt('shots', join(OUT, 'shots'));
const VIDEOS = opt('videos', join(OUT, 'videos'));
const STARTED = Date.now();

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const PHONE_LANDSCAPE = { width: 844, height: 390 };
const FRAME_ALLOW = 'fullscreen; gamepad; autoplay; clipboard-read; clipboard-write';
const HEAVY_TECH = /WebAssembly|WASM|Emscripten|EmulatorJS|js-dos|DOSBox|Ruffle/i;
const HEAVY_ENGINE = /emulator|wasm|recomp|js-dos|dosbox|mame/i;
const STATUS_ORDER = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'NEEDS_USER_ASSETS',
  'NEEDS_COMPATIBILITY_TEST',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
  'RESEARCH_ONLY',
];
const PLAYABLE_STATUSES = ['PLAYABLE', 'PARTIALLY_PLAYABLE'];
const ASSET_STATUSES = ['NEEDS_ASSETS', 'NEEDS_USER_ASSETS'];
const PRIORITY = [
  'grand-theft-auto-iii',
  'grand-theft-auto-vice-city',
  'grand-theft-auto-san-andreas',
  'grand-theft-auto-iv',
  'grand-theft-auto-v',
  'max-payne',
  'max-payne-2',
  'nfs-underground',
  'nfs-underground-2',
  'need-for-speed-most-wanted',
  'nfs-carbon',
  'prince-of-persia',
  'prince-of-persia-the-sands-of-time',
  'prince-of-persia-warrior-within',
  'prince-of-persia-the-two-thrones',
  'prince-of-persia-2008',
  'prince-of-persia-the-forgotten-sands',
  'quake',
  'quake-ii',
  'quake-iii-arena',
  'unreal-tournament',
  'unreal-tournament-2004',
];
const REQUIRED_REPORTS = ['grand-theft-auto-san-andreas', 'max-payne', 'max-payne-2'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// An evaluation inside a cross-origin game frame has no timeout of its own. A
// game whose main thread is busy (a WebAssembly engine loading, a long loop)
// would otherwise hold the whole shard until the job itself timed out. Every
// read of the frame is therefore bounded: what did not answer in time is
// recorded as no answer, never as a claim about the game.
async function bounded(promise, ms, fallback = null) {
  let timer = 0;
  try {
    return await Promise.race([
      Promise.resolve(promise).catch(() => fallback),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } catch (error) {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const list = (value) => (Array.isArray(value) ? value : []);
const up = (value) => text(value).toUpperCase();
const unique = (values) => Array.from(new Set(values));
const win = (value) => Math.max(0, Math.round(Number(value) || 0));

// Runs in every frame (and the page) before its own scripts: it counts the
// console's own audio calls and records the frame's own uncaught errors, so the
// audit reads what the game really did, not what a comment claims.
const INIT_SCRIPT = `(() => {
  const audit = { errors: [], audioContexts: 0, audioRunning: 0, audioPlayCalls: 0, audioPlayResolved: 0, getUserMedia: 0 };
  window.__audit = audit;
  window.addEventListener('error', (event) => {
    try { audit.errors.push(String((event && (event.message || (event.error && event.error.message))) || 'error').slice(0, 160)); } catch (e) {}
  });
  window.addEventListener('unhandledrejection', (event) => {
    try { audit.errors.push('unhandled rejection: ' + String((event && event.reason && event.reason.message) || (event && event.reason) || '').slice(0, 120)); } catch (e) {}
  });
  const Native = window.AudioContext || window.webkitAudioContext;
  if (Native) {
    function AuditedAudioContext(...args) {
      const ctx = new Native(...args);
      audit.audioContexts += 1;
      try {
        if (ctx.state === 'running') audit.audioRunning += 1;
        else if (ctx.addEventListener) ctx.addEventListener('statechange', () => { if (ctx.state === 'running') audit.audioRunning += 1; });
      } catch (e) {}
      return ctx;
    }
    AuditedAudioContext.prototype = Native.prototype;
    try { window.AudioContext = AuditedAudioContext; } catch (e) {}
    if (window.webkitAudioContext) { try { window.webkitAudioContext = AuditedAudioContext; } catch (e) {} }
  }
  const ElementProto = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
  if (ElementProto && ElementProto.play) {
    const nativePlay = ElementProto.play;
    ElementProto.play = function auditedPlay() {
      audit.audioPlayCalls += 1;
      const result = nativePlay.apply(this, arguments);
      if (result && typeof result.then === 'function') result.then(() => { audit.audioPlayResolved += 1; }).catch(() => {});
      return result;
    };
  }
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const nativeGum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = (constraints) => {
        audit.getUserMedia += 1;
        return nativeGum(constraints);
      };
    }
  } catch (e) {}
})();`;

// ---- the archive of one game as this audit reads it -------------------------

function mapPort(port) {
  const raw = port || {};
  return {
    name: text(raw.name),
    status: up(raw.verification_status || raw.status) || 'UNVERIFIED',
    launchUrl: text(raw.launch_url || raw.launchUrl),
    sourceUrl: text(raw.source_url),
    sourceRepository: text(raw.source_repository),
    technology: list(raw.technology).map(text).filter(Boolean),
    engine: text(raw.engine),
    launchMethod: text(raw.launch_method),
    iframeSupported:
      raw.iframe_supported === true ? true : raw.iframe_supported === false ? false : null,
    license: text(raw.license),
    legalStatus: text(raw.legal_status),
    assetRequirements: list(raw.asset_requirements).map(text).filter(Boolean),
    requiresInternet: raw.requires_internet === true,
    lastVerified: text(raw.last_verified),
    knownIssues: list(raw.known_issues).map(text).filter(Boolean),
    notes: list(raw.notes).map(text).filter(Boolean),
  };
}

function portRank(port) {
  const at = STATUS_ORDER.indexOf(up(port && port.status));
  return (at < 0 ? STATUS_ORDER.length : at) * 4 + (port && port.launchUrl ? 0 : 2);
}

function mapGame(game) {
  const ports = list(game && game.web_ports).map(mapPort);
  const best = ports.slice().sort((a, b) => portRank(a) - portRank(b))[0] || null;
  const platforms = unique(
    [text(game && game.original_platform), ...list(game && game.platform_releases).map((one) => text(one && one.platform))]
      .filter(Boolean)
  );
  const requirements = unique([
    ...list(game && game.asset_requirements).map(text),
    ...(best ? best.assetRequirements : []),
    ...list(game && game.aaa_requirements).map(text),
  ]).filter(Boolean);
  const strategy = text(game && game.aaa_runtime_strategy);
  const needsFiles =
    requirements.length > 0 ||
    ASSET_STATUSES.includes(best && best.status) ||
    /BYOG|bring_your_own/i.test(strategy);
  return {
    id: text(game && game.id),
    title: text(game && game.title) || text(game && game.id),
    console: text(game && game.original_platform) || platforms[0] || '',
    platforms,
    year: Number(game && game.original_release_year) || 0,
    genres: list(game && game.genre).map(text).filter(Boolean),
    developer: text(game && game.developer),
    publisher: text(game && game.publisher),
    legalStatus: text(game && game.legal_status) || 'UNVERIFIED',
    aaa: {
      collection: game && game.aaa_collection === true,
      declaredStatus: text(game && game.aaa_status),
      effectiveStatus: text(game && game.aaa_effective_status),
      runtimeStrategy: strategy,
      graphicsTier: text(game && game.aaa_graphics_tier),
      franchise: text(game && game.aaa_franchise),
    },
    ports,
    port: best,
    launchUrl: best ? best.launchUrl : '',
    status: best ? best.status : 'UNVERIFIED',
    license: best ? best.license : '',
    assetRequirements: requirements,
    needsGameFiles: needsFiles,
    heavy:
      Boolean(best) &&
      (HEAVY_TECH.test((best.technology || []).join(' ')) || HEAVY_ENGINE.test(best.engine || '')),
    priority: PRIORITY.includes(text(game && game.id)),
    requiredReport: REQUIRED_REPORTS.includes(text(game && game.id)),
  };
}

// ---- measuring the picture -------------------------------------------------

async function decodePixels(page, base64) {
  if (!base64) return null;
  try {
    return await page.evaluate(async (source) => {
      const binary = atob(source);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const width = 160;
      const height = 100;
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, width, height);
      return Array.from(ctx.getImageData(0, 0, width, height).data);
    }, base64);
  } catch (error) {
    return null;
  }
}

async function pixelStats(page, buffer) {
  const pixels = await decodePixels(page, buffer ? buffer.toString('base64') : '');
  if (!pixels) return { error: 'the picture could not be decoded' };
  const colors = new Set();
  let sum = 0;
  let sumSq = 0;
  let lit = 0;
  let count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const l = (r * 3 + g * 6 + b) / 10;
    sum += l;
    sumSq += l * l;
    count += 1;
    if (l > 14) lit += 1;
    colors.add(((r >> 5) << 10) | ((g >> 5) << 5) | (b >> 5));
  }
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);
  return {
    colors: colors.size,
    nonBlankRatio: Math.round((lit / count) * 1000) / 1000,
    mean: Math.round(mean * 10) / 10,
    stdDev: Math.round(Math.sqrt(variance) * 10) / 10,
  };
}

async function pixelDiff(page, before, after) {
  if (!before || !after) return null;
  const [a, b] = await Promise.all([
    decodePixels(page, before.toString('base64')),
    decodePixels(page, after.toString('base64')),
  ]);
  if (!a || !b || a.length !== b.length) return { error: 'the two pictures could not be compared' };
  let changed = 0;
  let diffSum = 0;
  let count = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    diffSum += d;
    count += 1;
    if (d > 24) changed += 1;
  }
  return {
    diffRatio: Math.round((changed / count) * 10000) / 10000,
    meanDiff: Math.round((diffSum / count / 3) * 100) / 100,
  };
}

async function shot(page) {
  return page.screenshot({ type: 'png', timeout: 15000 }).catch(() => null);
}

async function saveShot(buffer, prefix, name) {
  if (!buffer) return '';
  try {
    const file = join(SHOTS, `${prefix}-${name}.png`);
    await writeFile(file, buffer);
    return file;
  } catch (error) {
    return '';
  }
}

// ---- the frame inside AIGAMERIA -------------------------------------------

async function mountFrame(page, url) {
  await page.evaluate(
    ({ src, allow }) => {
      let root = document.getElementById('audit-runtime');
      if (!root) {
        root = document.createElement('div');
        root.id = 'audit-runtime';
        root.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000;';
        document.body.appendChild(root);
      }
      root.hidden = false;
      root.innerHTML =
        '<iframe class="audit-frame" src="' + String(src).replace(/"/g, '&quot;') +
        '" allow="' + String(allow) +
        '" allowfullscreen referrerpolicy="no-referrer" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#000"></iframe>';
    },
    { src: url, allow: FRAME_ALLOW }
  );
}

async function waitFrame(page, timeoutMs) {
  const start = Date.now();
  let frame = null;
  let silent = 0;
  while (Date.now() - start < timeoutMs) {
    const frames = page.frames().filter((one) => one !== page.mainFrame());
    if (frames.length) frame = frames[frames.length - 1];
    if (frame) {
      const at = frame.url();
      if (/^chrome-error:/i.test(at)) return { frame, href: at, loaded: true, errorPage: true, waitMs: Date.now() - start };
      const state = await bounded(
        frame
          .evaluate(() => ({ href: location.href, ready: document.readyState }))
          .catch(() => null),
        8000,
        null
      );
      if (state && state.href && !/^about:blank/i.test(state.href) && state.ready === 'complete') {
        return { frame, href: state.href, loaded: true, errorPage: false, waitMs: Date.now() - start };
      }
      if (!state) {
        silent += 1;
        // The frame navigated (its own URL is the game's) but its main thread
        // did not answer twice in a row: it is busy, not missing.
        if (silent >= 2 && at && /^https?:/i.test(at)) {
          return { frame, href: at, loaded: true, errorPage: false, busy: true, waitMs: Date.now() - start };
        }
      } else {
        silent = 0;
      }
    }
    await sleep(300);
  }
  return {
    frame,
    href: frame ? frame.url() : '',
    loaded: false,
    errorPage: true,
    waitMs: Date.now() - start,
  };
}

async function readDom(page, frame) {
  if (!frame) return null;
  if (/^chrome-error:/i.test(frame.url())) return { errorPage: true, href: frame.url() };
  return bounded(
    frame
      .evaluate(() => {
        const body = document.body;
        return {
          url: location.href,
          title: String(document.title || '').slice(0, 80),
          readyState: document.readyState,
          text: String(body && body.innerText ? body.innerText : '').replace(/\s+/g, ' ').trim().slice(0, 160),
          textLength: body && body.innerText ? body.innerText.length : 0,
          canvases: document.querySelectorAll('canvas').length,
          images: document.querySelectorAll('img').length,
          controls: document.querySelectorAll('button, a, [role="button"], input, select').length,
          viewport: { width: innerWidth, height: innerHeight },
          audit: window.__audit || null,
          storage: (() => {
            try {
              return { local: localStorage.length, session: sessionStorage.length };
            } catch (error) {
              return { local: -1, session: -1 };
            }
          })(),
        };
      })
      .catch((error) => ({ error: String((error && error.message) || error).slice(0, 140) })),
    9000,
    { error: 'the frame did not answer in time (its main thread is busy)' }
  );
}

async function readStorage(frame) {
  if (!frame) return { local: -1, keys: [], session: -1 };
  return bounded(
    frame
      .evaluate(() => {
        const keys = [];
        try {
          for (let i = 0; i < localStorage.length && i < 20; i += 1) keys.push(String(localStorage.key(i)).slice(0, 60));
          return { local: localStorage.length, keys, session: sessionStorage.length };
        } catch (error) {
          return { local: -1, keys: [], session: -1, error: String(error).slice(0, 80) };
        }
      })
      .catch(() => ({ local: -1, keys: [], session: -1 })),
    7000,
    { local: -1, keys: [], session: -1, error: 'the storage read did not answer in time' }
  );
}

async function clickTarget(frame, viewport) {
  let point = { x: Math.round(viewport.width / 2), y: Math.round(viewport.height / 2), target: 'centre' };
  if (!frame || /^chrome-error:/i.test(frame.url())) return point;
  const box = await bounded(
    frame
      .evaluate(() => {
        const all = [...document.querySelectorAll('button, a, [role="button"], canvas, input, [tabindex]')];
        const candidates = all
          .map((el) => ({ el, rect: el.getBoundingClientRect() }))
          .filter((one) => one.rect.width > 18 && one.rect.height > 18 && one.rect.bottom > 0 && one.rect.top < innerHeight && one.rect.right > 0 && one.rect.left < innerWidth);
        const button = candidates.find((one) => /^(BUTTON|A|INPUT)$/.test(one.el.tagName) || one.el.getAttribute('role') === 'button');
        const pick = button || candidates[0];
        if (!pick) return null;
        return {
          x: Math.round(pick.rect.left + pick.rect.width / 2),
          y: Math.round(pick.rect.top + pick.rect.height / 2),
          target: `${pick.el.tagName} ${String(pick.el.textContent || pick.el.value || '').trim().slice(0, 24)}`,
        };
      })
      .catch(() => null),
    7000,
    null
  );
  if (box && box.x > 0 && box.y > 0) point = box;
  return point;
}

async function sendInput(page, viewport, point, mobile) {
  const x = Math.min(viewport.width - 4, Math.max(4, point.x));
  const y = Math.min(viewport.height - 4, Math.max(4, point.y));
  const centre = { x: Math.round(viewport.width / 2), y: Math.round(viewport.height / 2) };
  // A game whose own main thread is busy can hold the input dispatch itself:
  // each real tap, click and key is therefore bounded as well.
  try {
    if (mobile) await bounded(page.touchscreen.tap(x, y), 3000, null);
    else await bounded(page.mouse.click(x, y), 3000, null);
  } catch (error) {
    // a browser that refuses the pointer keeps going with the keys
  }
  await sleep(250);
  try {
    if (mobile) await bounded(page.touchscreen.tap(centre.x, centre.y), 3000, null);
    else await bounded(page.mouse.click(centre.x, centre.y), 3000, null);
  } catch (error) {
    // ignored: the keys below are real input as well
  }
  await sleep(250);
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Enter']) {
    await bounded(page.keyboard.press(key), 2500, null);
    await sleep(120);
  }
  await sleep(700);
}

async function frameRate(page, frame) {
  let rafHz = 0;
  if (frame && !/^chrome-error:/i.test(frame.url())) {
    const raf = await bounded(
      frame
        .evaluate(
          () =>
            new Promise((resolve) => {
              let frames = 0;
              const start = performance.now();
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                resolve({ frames, ms: Math.round(performance.now() - start) });
              };
              const tick = () => {
                frames += 1;
                if (performance.now() - start < 1000) requestAnimationFrame(tick);
                else finish();
              };
              requestAnimationFrame(tick);
              setTimeout(finish, 1800);
            })
        )
        .catch(() => null),
      6000,
      null
    );
    if (raf && raf.ms > 0) rafHz = Math.round((raf.frames / raf.ms) * 1000);
  }
  const samples = [];
  const startedAt = Date.now();
  for (let i = 0; i < 5; i += 1) {
    const buffer = await shot(page);
    if (buffer) samples.push(buffer);
    await sleep(130);
  }
  const elapsed = Date.now() - startedAt;
  let changed = 0;
  for (let i = 1; i < samples.length; i += 1) {
    const diff = await pixelDiff(page, samples[i - 1], samples[i]);
    if (diff && diff.diffRatio > 0.0005) changed += 1;
  }
  return {
    rafHz,
    sampleFrames: samples.length,
    changedFrames: changed,
    elapsedMs: elapsed,
    renderFps: changed ? Math.round((changed / (elapsed / 1000)) * 10) / 10 : 0,
  };
}

function readAudio(dom, pageErrors) {
  const audit = (dom && dom.audit) || {};
  const contexts = Number(audit.audioContexts) || 0;
  const running = Number(audit.audioRunning) || 0;
  const playCalls = Number(audit.audioPlayCalls) || 0;
  const playResolved = Number(audit.audioPlayResolved) || 0;
  const errors = (audit.errors || []).slice(0, 6);
  const audible = running > 0 || playResolved > 0 || playCalls > 0;
  return {
    contexts,
    running,
    playCalls,
    playResolved,
    getUserMedia: Number(audit.getUserMedia) || 0,
    audible,
    errors,
    note: contexts || playCalls ? '' : 'no AudioContext or media play call was observed in the frame',
  };
}

async function frameProbe(browser, game, url, viewport, mobile, { videoDir } = {}) {
  const heavy = game.heavy;
  const loadLimit = heavy ? 120000 : 35000;
  const result = {
    viewport: `${viewport.width}x${viewport.height}`,
    mobile: Boolean(mobile),
    startedAt: Date.now(),
    url,
  };
  const context = await browser.newContext({
    viewport,
    isMobile: Boolean(mobile),
    hasTouch: Boolean(mobile),
    deviceScaleFactor: mobile ? 2 : 1,
    ...(videoDir ? { recordVideo: { dir: videoDir, size: { ...viewport } } } : {}),
  });
  await context.addInitScript(INIT_SCRIPT);
  const page = await context.newPage();
  const environmentErrors = [];
  const gameConsoleErrors = [];
  const badResponses = [];
  const failedRequests = [];
  let origin = '';
  try {
    origin = new URL(url).host;
  } catch (error) {
    origin = '';
  }
  page.on('pageerror', (error) => {
    if (environmentErrors.length < 6) environmentErrors.push(String((error && error.message) || error).slice(0, 160));
  });
  page.on('console', (message) => {
    if (message.type() !== 'error' || gameConsoleErrors.length >= 6) return;
    try {
      const at = message.location() ? String(message.location().url || '') : '';
      if (origin && at && new URL(at).host === origin) gameConsoleErrors.push(String(message.text()).slice(0, 160));
    } catch (error) {
      // a console line without a URL is not attributed to the game
    }
  });
  page.on('response', (response) => {
    try {
      if (origin && new URL(response.url()).host === origin && response.status() >= 400 && badResponses.length < 6) {
        badResponses.push(`${response.status()} ${response.url().slice(0, 120)}`);
      }
    } catch (error) {
      // ignored
    }
  });
  page.on('requestfailed', (request) => {
    try {
      if (origin && new URL(request.url()).host === origin && failedRequests.length < 6) {
        failedRequests.push(`${request.url().slice(0, 110)} ${String((request.failure() && request.failure().errorText) || '').slice(0, 50)}`);
      }
    } catch (error) {
      // ignored
    }
  });

  try {
    await page.goto(`${BASE}/console-tv.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page
      .waitForFunction(() => document.readyState === 'complete' && Boolean(document.body), null, { timeout: 30000 })
      .catch(() => {});

    const loadStart = Date.now();
    await mountFrame(page, url);
    const waited = await waitFrame(page, loadLimit);
    result.loaded = waited.loaded;
    result.errorPage = waited.errorPage;
    result.loadMs = Date.now() - loadStart;
    result.frameUrl = waited.href;
    const frame = waited.frame;
    if (waited.loaded && !waited.errorPage) await sleep(heavy ? 2600 : 1700);

    const dom = waited.loaded ? await readDom(page, frame) : null;
    // A game whose main thread is busy (a WebAssembly engine loading, a long
    // task) does not answer its own reads in time. The audit says so in its
    // evidence and takes only the one picture it can, instead of spending
    // minutes waiting on every read of a frame that is not answering.
    const busy = Boolean(waited.busy || (dom && dom.error));
    const firstShot = await shot(page);
    const first = firstShot ? await pixelStats(page, firstShot) : null;
    if (firstShot && (game.priority || game.requiredReport)) result.shotBefore = await saveShot(firstShot, game.id, 'before');

    let idleDiff = null;
    let inputDiff = null;
    let point = null;
    let domAfter = null;
    let rate = { rafHz: 0, sampleFrames: 0, changedFrames: 0, elapsedMs: 0, renderFps: 0 };
    let storageBefore = { local: -1, keys: [], session: -1 };
    let storageAfter = null;
    let resumed = false;
    let reopenMs = 0;

    if (!busy) {
      // The idle picture: what the game does with no input at all.
      const idleA = await shot(page);
      await sleep(900);
      const idleB = await shot(page);
      idleDiff = idleA && idleB ? await pixelDiff(page, idleA, idleB) : null;

      // Real input, then the picture: the effect the player would see.
      point = await clickTarget(frame, viewport);
      const beforeInput = await shot(page);
      await sendInput(page, viewport, point, mobile);
      const afterInput = await shot(page);
      inputDiff = beforeInput && afterInput ? await pixelDiff(page, beforeInput, afterInput) : null;
      if (afterInput && (game.priority || game.requiredReport)) result.shotAfter = await saveShot(afterInput, game.id, `after-${viewport.width}`);

      domAfter = waited.loaded ? await readDom(page, frame) : null;
      rate = await frameRate(page, frame);
      storageBefore = await readStorage(frame);

      // Saving and continuing: the game is reopened and its own storage is read
      // again; a save slot that did not survive its own reload is not a save.
      if (waited.loaded && !waited.errorPage && storageBefore.local > 0) {
        const reopenStart = Date.now();
        await mountFrame(page, url);
        const again = await waitFrame(page, heavy ? 90000 : 25000);
        await sleep(1200);
        storageAfter = await readStorage(again.frame);
        reopenMs = Date.now() - reopenStart;
        const kept = (storageAfter.keys || []).filter((key) => (storageBefore.keys || []).includes(key));
        resumed = storageAfter.local >= storageBefore.local && kept.length > 0;
      }
    } else if (waited.loaded && !waited.errorPage) {
      await sleep(600);
    }
    const audio = readAudio(domAfter || dom, environmentErrors);

    const frameErrors = list(domAfter && domAfter.audit && domAfter.audit.errors);
    const fatalErrors = unique([...gameConsoleErrors, ...frameErrors]).slice(0, 6);
    const rendered = Boolean(first && first.nonBlankRatio >= 0.02 && first.colors >= 4);
    const idleRatio = idleDiff && idleDiff.diffRatio !== undefined ? idleDiff.diffRatio : 0;
    const inputRatio = inputDiff && inputDiff.diffRatio !== undefined ? inputDiff.diffRatio : 0;
    const inputEffect = Boolean(
      inputDiff &&
        inputDiff.diffRatio !== undefined &&
        inputDiff.diffRatio > Math.max(0.002, idleRatio * 1.1)
    );
    const motion = Boolean((idleDiff && idleDiff.diffRatio >= 0.001) || rate.changedFrames > 0);
    const running = Boolean(
      waited.loaded && !waited.errorPage && rate.rafHz >= 10 && (rendered || inputEffect) && (motion || inputEffect)
    );
    const frameBlocked = /^chrome-error:/i.test(waited.href);
    Object.assign(result, {
      loaded: waited.loaded,
      errorPage: waited.errorPage || frameBlocked,
      frameBlocked,
      frameUrl: waited.href,
      busy,
      rendered,
      running,
      first,
      dom: dom
        ? {
            title: dom.title,
            text: dom.text,
            textLength: dom.textLength,
            canvases: dom.canvases,
            images: dom.images,
            controls: dom.controls,
            viewport: dom.viewport,
            storage: dom.storage,
          }
        : null,
      point,
      idleDiff,
      inputDiff,
      inputEffect,
      motion,
      rate,
      audio,
      storageBefore,
      storageAfter,
      save: {
        keys: storageBefore.local,
        persisted: Boolean(resumed),
        resumed: Boolean(resumed && storageBefore.local > 0),
        reopenMs,
        sample: (storageBefore.keys || []).slice(0, 6),
      },
      fatalErrors,
      environmentErrors: environmentErrors.slice(0, 4),
      badResponses,
      failedRequests,
      consoleErrors: gameConsoleErrors.slice(0, 4),
      endedAt: Date.now(),
    });
    result.durationMs = result.endedAt - result.startedAt;
  } catch (error) {
    result.error = String((error && error.message) || error).slice(0, 200);
    result.endedAt = Date.now();
    result.durationMs = result.endedAt - result.startedAt;
  }

  const video = page.video();
  await bounded(context.close(), 12000, null);
  if (video) {
    const videoPath = await bounded(video.path(), 8000, '');
    if (videoPath) result.video = videoPath;
  }
  return result;
}

// ---- the game on its own site (the control) --------------------------------

async function topLevelProbe(browser, game, url, viewport, mobile) {
  const heavy = game.heavy;
  const result = { viewport: `${viewport.width}x${viewport.height}`, mobile: Boolean(mobile), startedAt: Date.now(), url };
  const context = await browser.newContext({
    viewport,
    isMobile: Boolean(mobile),
    hasTouch: Boolean(mobile),
    deviceScaleFactor: mobile ? 2 : 1,
  });
  await context.addInitScript(INIT_SCRIPT);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => {
    if (errors.length < 6) errors.push(String((error && error.message) || error).slice(0, 160));
  });
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: heavy ? 120000 : 40000 });
    result.httpStatus = response ? response.status() : 0;
    result.finalUrl = page.url();
    await sleep(heavy ? 5000 : 3000);
    const dom = await bounded(
      page
        .evaluate(() => ({
          title: String(document.title || '').slice(0, 80),
          text: String(document.body && document.body.innerText ? document.body.innerText : '').replace(/\s+/g, ' ').trim().slice(0, 120),
          canvases: document.querySelectorAll('canvas').length,
          controls: document.querySelectorAll('button, a, [role="button"], input, select').length,
          audit: window.__audit || null,
        }))
        .catch(() => null),
      9000,
      null
    );
    const firstShot = await shot(page);
    const first = firstShot ? await pixelStats(page, firstShot) : null;
    const idleA = await shot(page);
    await sleep(900);
    const idleB = await shot(page);
    const idleDiff = idleA && idleB ? await pixelDiff(page, idleA, idleB) : null;
    const point = await clickTarget(null, viewport);
    const beforeInput = await shot(page);
    await sendInput(page, viewport, point, mobile);
    const afterInput = await shot(page);
    const inputDiff = beforeInput && afterInput ? await pixelDiff(page, beforeInput, afterInput) : null;
    const idleRatio = idleDiff && idleDiff.diffRatio !== undefined ? idleDiff.diffRatio : 0;
    const inputEffect = Boolean(
      inputDiff && inputDiff.diffRatio !== undefined && inputDiff.diffRatio > Math.max(0.002, idleRatio * 1.1)
    );
    const rendered = Boolean(first && first.nonBlankRatio >= 0.02 && first.colors >= 4);
    const moving = Boolean(inputEffect || (idleDiff && idleDiff.diffRatio >= 0.001));
    Object.assign(result, {
      ok: Boolean(result.httpStatus && result.httpStatus < 400),
      rendered,
      running: Boolean(rendered && moving),
      first,
      dom,
      idleDiff,
      inputDiff,
      inputEffect,
      errors,
    });
  } catch (error) {
    result.error = String((error && error.message) || error).slice(0, 200);
    result.ok = false;
  }
  result.endedAt = Date.now();
  result.durationMs = result.endedAt - result.startedAt;
  await bounded(context.close(), 12000, null);
  return result;
}

async function framingHeaders(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      headers: {
        'user-agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(30000),
    });
    return {
      status: response.status,
      finalUrl: response.url,
      xFrameOptions: response.headers.get('x-frame-options') || '',
      contentSecurityPolicy: String(response.headers.get('content-security-policy') || '').slice(0, 300),
    };
  } catch (error) {
    return { error: String((error && error.message) || error).slice(0, 140) };
  }
}

// ---- the one verdict on the evidence --------------------------------------

function verdictOf(game, evidence) {
  const desktop = evidence.desktop || {};
  const mobile = evidence.mobile || null;
  const landscape = evidence.landscape || null;
  const top = evidence.topLevel || null;
  const framedOk = Boolean(desktop.loaded && !desktop.errorPage && desktop.rendered);
  const worksOnOwnSite = Boolean(top && top.ok && top.rendered);
  if (framedOk) {
    const limitations = [];
    if (desktop.busy) {
      limitations.push('the game frame stayed busy in AIGAMERIA and did not answer its own reads in time');
    }
    if (!desktop.inputEffect) {
      limitations.push(
        desktop.motion
          ? 'the game animates but the real input did not change the picture beyond the idle animation'
          : 'no visual effect of real input was observed'
      );
    }
    const phoneOk = Boolean(mobile && mobile.loaded && !mobile.errorPage && mobile.rendered);
    if (!phoneOk) {
      const landOk = Boolean(landscape && landscape.loaded && !landscape.errorPage && landscape.rendered);
      if (!landOk) limitations.push('the 390x844 phone view did not render it inside AIGAMERIA');
      else limitations.push('the 390x844 phone view did not render it; the landscape 844x390 view did');
    } else if (!mobile.inputEffect) {
      limitations.push('the phone view rendered but its touch input did not change the picture');
    }
    if (!desktop.running) limitations.push('the game did not keep animating on its own');
    if (!desktop.busy && desktop.rate && desktop.rate.rafHz < 12) {
      limitations.push(`measured frame rate ${desktop.rate.rafHz} fps is low`);
    }
    if (desktop.loadMs > 20000) limitations.push(`loading took ${desktop.loadMs} ms`);
    if ((desktop.fatalErrors || []).length) {
      limitations.push(`the game reported errors: ${desktop.fatalErrors[0]}`);
    }
    if (!(desktop.audio && desktop.audio.audible)) {
      limitations.push(
        desktop.busy
          ? 'no audio could be read while the game frame stayed busy'
          : 'no audio context or playback was observed after the first real input'
      );
    }
    if (!(desktop.save && desktop.save.keys > 0)) {
      limitations.push(
        desktop.busy
          ? 'its own save storage could not be read while the frame stayed busy'
          : 'the game wrote no save data on its own origin, so continue could not be tested'
      );
    } else if (!desktop.save.persisted) {
      limitations.push('the save data did not survive reopening the game');
    }
    if (limitations.length) return { status: 'PLAYABLE_WITH_LIMITATIONS', limitations, reason: limitations[0] };
    return { status: 'FULLY_PLAYABLE_IN_AIGAMERIA', limitations: [], reason: '' };
  }

  if (game.needsGameFiles) {
    const why = game.assetRequirements.length
      ? `it needs the original game files (${game.assetRequirements.slice(0, 2).join('; ')})`
      : `the archive marks it ${game.status} and the build needs its own game files`;
    return { status: 'LEGAL_ASSETS_REQUIRED', limitations: [], reason: why };
  }
  if (desktop.error) {
    return { status: 'BROKEN', limitations: [], reason: `the probe could not measure it: ${desktop.error}` };
  }
  if (!desktop.loaded) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: `the page did not finish loading inside AIGAMERIA within ${desktop.loadMs} ms of the probe`,
    };
  }
  if (evidence.headers && (evidence.headers.xFrameOptions || /frame-ancestors/i.test(evidence.headers.contentSecurityPolicy || ''))) {
    // A site that sends X-Frame-Options or frame-ancestors shows its own
    // refusal page inside the frame; that refusal is not a broken build.
    const which = evidence.headers.xFrameOptions
      ? `X-Frame-Options: ${evidence.headers.xFrameOptions}`
      : 'Content-Security-Policy frame-ancestors';
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: `its site refuses framing inside AIGAMERIA (${which})` + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (desktop.loaded && desktop.errorPage) {
    if (worksOnOwnSite) {
      return {
        status: 'BROKEN',
        limitations: [],
        reason: 'the frame of AIGAMERIA got an error page, while the game renders on its own site',
      };
    }
    return { status: 'BROKEN', limitations: [], reason: 'the browser build failed to load its page in the probe' };
  }
  if (desktop.loaded && !desktop.rendered) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: 'the page loaded inside AIGAMERIA but no usable picture was rendered' + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (game.status === 'EXTERNAL_ONLY') {
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: 'the archive marks it playable only on its own site' + (worksOnOwnSite ? '; it renders there' : ''),
    };
  }
  if (game.status === 'BROKEN') {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: 'the archive marks the browser build BROKEN' + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (PLAYABLE_STATUSES.includes(game.status)) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: `the archive marks it ${game.status}, but the browser build did not play inside AIGAMERIA`,
    };
  }
  if (worksOnOwnSite) {
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: `the archive marks it ${game.status}; it renders on its own site but was not embedded in AIGAMERIA`,
    };
  }
  return {
    status: 'NOT_PLAYABLE',
    limitations: [],
    reason: `no browser build was verified inside AIGAMERIA (the archive marks it ${game.status})`,
  };
}

function evidenceLine(game, evidence, verdict) {
  const desktop = evidence.desktop || {};
  const parts = [];
  if (verdict.status === 'FULLY_PLAYABLE_IN_AIGAMERIA' || verdict.status === 'PLAYABLE_WITH_LIMITATIONS') {
    parts.push(
      `frame loaded in ${desktop.loadMs} ms, ${Math.round((desktop.first && desktop.first.nonBlankRatio) * 100) || 0}% lit pixels and ${desktop.first ? desktop.first.colors : 0} colours`
    );
    if (desktop.inputDiff) parts.push(`input changed ${Math.round((desktop.inputDiff.diffRatio || 0) * 1000) / 10}% of the picture against ${Math.round(((desktop.idleDiff && desktop.idleDiff.diffRatio) || 0) * 1000) / 10}% idle`);
    if (desktop.rate) parts.push(`${desktop.rate.rafHz} fps rAF, ${desktop.rate.changedFrames}/${desktop.rate.sampleFrames} sampled frames changed`);
    parts.push(desktop.audio && desktop.audio.audible ? `audio: ${desktop.audio.running} running context(s), ${desktop.audio.playResolved} media play resolved` : 'audio: none observed');
    parts.push(desktop.save && desktop.save.keys > 0 ? `storage: ${desktop.save.keys} key(s), survived reload: ${desktop.save.persisted ? 'yes' : 'no'}` : 'storage: no save keys');
    if (evidence.mobile && evidence.mobile.rendered) parts.push(`phone: rendered, touch input effect: ${evidence.mobile.inputEffect ? 'yes' : 'no'}`);
  } else if (verdict.status === 'BROKEN') {
    parts.push(verdict.reason);
    if (evidence.topLevel) parts.push(`own site: ${evidence.topLevel.ok ? 'HTTP ' + evidence.topLevel.httpStatus : 'did not load'}`);
  } else {
    parts.push(verdict.reason);
  }
  return parts.join('; ').slice(0, 600);
}

// ---- main -----------------------------------------------------------------

async function main() {
  const catalog = JSON.parse(await readFile(CATALOG, 'utf8'));
  const rawGames = list(catalog.datasets && catalog.datasets.games && catalog.datasets.games.games);
  if (!rawGames.length) throw new Error(`${CATALOG} holds no archive games`);
  const games = rawGames.map(mapGame).filter((game) => game.id);
  const mine = games.filter((_, index) => index % SHARDS === SHARD);
  await mkdir(OUT, { recursive: true });
  await mkdir(SHOTS, { recursive: true });
  if (mine.some((game) => game.requiredReport || game.priority)) await mkdir(VIDEOS, { recursive: true });
  const outFile = join(OUT, `shard-${SHARD}.json`);
  const state = {
    shard: SHARD,
    shards: SHARDS,
    base: BASE,
    catalog: { repo: catalog.repo, ref: catalog.ref, sha256: catalog.sha256, games: games.length },
    startedAt: STARTED,
    runnerStartedAt: new Date().toISOString(),
    results: [],
    done: false,
  };
  console.log(`SHARD ${SHARD}/${SHARDS}: ${mine.length} of ${games.length} games`);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const game of mine) {
      const startedAt = Date.now();
      const row = {
        id: game.id,
        title: game.title,
        console: game.console,
        platforms: game.platforms,
        year: game.year,
        genres: game.genres,
        priority: game.priority,
        requiredReport: game.requiredReport,
        archive: {
          status: game.status,
          launchUrl: game.launchUrl,
          needsGameFiles: game.needsGameFiles,
          assetRequirements: game.assetRequirements,
          heavy: game.heavy,
          license: game.license,
          legalStatus: game.legalStatus,
          aaa: game.aaa,
          ports: game.ports.map((port) => ({
            name: port.name,
            status: port.status,
            launchUrl: port.launchUrl,
            technology: port.technology,
            engine: port.engine,
            license: port.license,
            legalStatus: port.legalStatus,
            assetRequirements: port.assetRequirements,
            sourceRepository: port.sourceRepository,
          })),
        },
        headers: null,
        desktop: null,
        mobile: null,
        landscape: null,
        topLevel: null,
        finalStatus: 'NOT_PLAYABLE',
        reason: '',
        limitations: [],
        evidence: '',
      };
      try {
        if (!game.launchUrl) {
          row.finalStatus = game.needsGameFiles ? 'LEGAL_ASSETS_REQUIRED' : 'NOT_PLAYABLE';
          row.reason = game.needsGameFiles
            ? 'no browser launch URL is recorded for its build and it needs the original game files'
            : 'the archive records no browser build for it (no launch URL)';
          row.evidence = row.reason;
        } else {
          row.headers = await framingHeaders(game.launchUrl);
          row.desktop = await frameProbe(browser, game, game.launchUrl, DESKTOP, false, {
            videoDir: game.requiredReport || game.priority ? VIDEOS : undefined,
          });
          row.mobile = await frameProbe(browser, game, game.launchUrl, PHONE, true);
          const phoneOk = row.mobile && row.mobile.loaded && !row.mobile.errorPage && row.mobile.rendered;
          const desktopFramed = Boolean(
            row.desktop && row.desktop.loaded && !row.desktop.errorPage && row.desktop.rendered
          );
          if (!phoneOk && desktopFramed) {
            row.landscape = await frameProbe(browser, game, game.launchUrl, PHONE_LANDSCAPE, true);
          }
          if (game.priority || !(row.desktop.loaded && !row.desktop.errorPage && row.desktop.rendered)) {
            row.topLevel = await topLevelProbe(browser, game, game.launchUrl, DESKTOP, false);
          }
          const verdict = verdictOf(game, row);
          row.finalStatus = verdict.status;
          row.reason = verdict.reason;
          row.limitations = verdict.limitations;
          row.evidence = evidenceLine(game, row, verdict);
          if (row.desktop && row.desktop.video) row.video = row.desktop.video;
        }
      } catch (error) {
        row.finalStatus = 'BROKEN';
        row.reason = `the probe itself failed: ${String((error && error.message) || error).slice(0, 160)}`;
        row.evidence = row.reason;
      }
      row.startedAt = startedAt;
      row.endedAt = Date.now();
      row.durationMs = row.endedAt - row.startedAt;
      state.results.push(row);
      console.log(
        `GAME ${row.id} ${row.finalStatus} ${row.durationMs}ms ${row.reason ? '- ' + row.reason.slice(0, 140) : ''}`
      );
      await writeFile(outFile, JSON.stringify(state, null, 2));
    }
  } finally {
    await browser.close().catch(() => {});
  }
  state.done = true;
  state.endedAt = Date.now();
  state.durationMs = state.endedAt - STARTED;
  await writeFile(outFile, JSON.stringify(state, null, 2));
  console.log(`SHARD ${SHARD}/${SHARDS} DONE ${state.results.length} games in ${state.durationMs} ms`);
}

main().catch((error) => {
  console.error('PROBE FAILED', String((error && error.stack) || error));
  process.exitCode = 1;
});
