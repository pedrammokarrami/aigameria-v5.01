#!/usr/bin/env node
'use strict';

// Phase 8 real game validation in Chromium. It opens the Universal Runtime
// launcher, checks the manifest digest and the Vault record, launches each
// tested candidate through the runtime bridge at desktop 1280x800 and mobile
// 390x844, and measures what really happens: frame load, rendered picture,
// real input that changes the picture or the game DOM, a second input that
// shows continued progression, the bridge's own audio and the game's audio
// initialisation, save persistence across a bridge Restart, and the clean exit
// back to Console TV. A menu or a loaded frame alone is never Playable.
// Everything written here comes from this browser run.

const { chromium } = require('@playwright/test');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { CANDIDATES, RUNTIMES, UPSTREAM } = require('./candidates.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs/phase8/real-game-validation');
const PORT = Number(process.env.CONSOLE_PHASE8_PORT || 4198);
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWPORTS = [
  { label: 'desktop', width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  { label: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE}/universal-runtime.html`, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return;
    } catch (error) {
      /* still starting */
    }
    await sleep(250);
  }
  throw new Error('the local server did not answer for universal-runtime.html');
}

function startServer() {
  const child = spawn(process.execPath, ['scripts/serve-web.mjs', String(PORT)], {
    cwd: ROOT,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  return { child, stderr: () => stderr };
}

async function stopServer(child) {
  if (!child || child.exitCode !== null) return;
  await new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    child.once('exit', finish);
    child.kill('SIGTERM');
    setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (error) { /* already gone */ }
      finish();
    }, 2500).unref();
  });
}

async function writeJSON(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function writeShot(folder, name, buffer) {
  await fs.mkdir(folder, { recursive: true });
  const file = path.join(folder, name);
  await fs.writeFile(file, buffer);
  return path.relative(ROOT, file).split(path.sep).join('/');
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

function normalizeText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim().slice(0, 4000);
}

// Instrumentation installed in the page and every frame it attaches: audio
// contexts, media play calls, frame errors and a synthetic gamepad. The
// synthetic pad is a Gamepad API test, never a physical controller.
function auditInitScript() {
  const pit = {
    startedAt: Date.now(),
    audioContexts: 0,
    audioRunning: 0,
    audioStates: [],
    audioSourcesStarted: 0,
    mediaPlayCalls: 0,
    mediaPlayResolved: 0,
    mediaPlayRejected: 0,
    errors: [],
  };
  window.__phase8Audit = pit;
  window.addEventListener('error', (event) => {
    if (pit.errors.length < 12) pit.errors.push(String((event && event.message) || 'error').slice(0, 200));
  });

  const Original = window.AudioContext || window.webkitAudioContext;
  if (Original) {
    function WrappedAudioContext(...args) {
      const ctx = new Original(...args);
      pit.audioContexts += 1;
      const record = () => {
        pit.audioStates.push(String(ctx.state));
        if (pit.audioStates.length > 40) pit.audioStates = pit.audioStates.slice(-40);
        if (ctx.state === 'running') pit.audioRunning += 1;
      };
      record();
      try {
        if (typeof ctx.addEventListener === 'function') ctx.addEventListener('statechange', record);
      } catch (error) { /* ignore */ }
      try {
        if (typeof ctx.createBufferSource === 'function') {
          const makeSource = ctx.createBufferSource.bind(ctx);
          ctx.createBufferSource = (...sourceArgs) => {
            const source = makeSource(...sourceArgs);
            const start = source.start.bind(source);
            source.start = (...startArgs) => {
              pit.audioSourcesStarted += 1;
              return start(...startArgs);
            };
            return source;
          };
        }
      } catch (error) { /* ignore */ }
      return ctx;
    }
    WrappedAudioContext.prototype = Original.prototype;
    try {
      window.AudioContext = WrappedAudioContext;
      if (window.webkitAudioContext) window.webkitAudioContext = WrappedAudioContext;
    } catch (error) { /* ignore */ }
  }

  const proto = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
  if (proto && typeof proto.play === 'function') {
    const originalPlay = proto.play;
    proto.play = function patchedPlay(...args) {
      pit.mediaPlayCalls += 1;
      let result;
      try {
        result = originalPlay.apply(this, args);
      } catch (error) {
        pit.mediaPlayRejected += 1;
        throw error;
      }
      if (result && typeof result.then === 'function') {
        result.then(
          () => { pit.mediaPlayResolved += 1; },
          () => { pit.mediaPlayRejected += 1; }
        );
      }
      return result;
    };
  }

  const pad = {
    connected: true,
    id: 'Phase 8 Synthetic Gamepad (Standard Gamepad)',
    index: 0,
    mapping: 'standard',
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
    axes: [0, 0, 0, 0],
  };
  // A runtime that polls navigator.getGamepads() (WASM-4 does, on every frame)
  // writes this idle synthetic pad over its own keyboard and touch state. While
  // a key or a touch is held, hiding the pad lets the real input reach the game;
  // at all other times the pad is still reported.
  window.__phase8Pad = pad;
  const gamepads = () => (window.__phase8HidePad ? [] : [pad]);
  try {
    Object.defineProperty(navigator, 'getGamepads', { value: gamepads, configurable: true });
  } catch (error) {
    try { navigator.getGamepads = gamepads; } catch (inner) { /* ignore */ }
  }
}

async function readLauncher(page) {
  return page.evaluate(() => {
    const api = window.__runtimeBridge;
    if (!api) return { ready: false, errors: ['no __runtimeBridge'] };
    const state = api.getState();
    return {
      ready: Boolean(state.ready),
      errors: state.errors || [],
      integrity: state.integrity || null,
      upstream: state.upstream || null,
      registry: state.registry || null,
      capabilities: state.capabilities || null,
      audio: state.audio || null,
    };
  }).catch((error) => ({ ready: false, errors: [String((error && error.message) || error)] }));
}

async function readBridge(page) {
  return page.evaluate(() => {
    const api = window.__runtimeBridge;
    if (!api || !api.bridge) return null;
    const state = api.getState();
    return {
      bridge: state.bridge,
      bridgeAudio: state.audio,
      launched: state.launched,
      errors: state.errors,
    };
  }).catch(() => null);
}

async function contentFrameOf(frameEl) {
  try {
    const handle = await frameEl.elementHandle({ timeout: 4000 });
    if (!handle) return null;
    return await handle.contentFrame();
  } catch (error) {
    return null;
  }
}

async function readGameFrame(gameFrame) {
  if (!gameFrame) return null;
  try {
    return await gameFrame.evaluate(() => {
      const bodyText = document.body && typeof document.body.innerText === 'string' ? document.body.innerText : '';
      const svg = document.querySelector('#svgMaze') || document.querySelector('svg');
      const canvases = Array.from(document.querySelectorAll('canvas')).map((canvas) => ({
        w: canvas.width,
        h: canvas.height,
      }));
      let storageKeys = [];
      try {
        storageKeys = Object.keys(localStorage);
      } catch (error) {
        storageKeys = [];
      }
      return {
        url: location.href,
        title: document.title,
        readyState: document.readyState,
        text: bodyText.slice(0, 4000),
        textLength: bodyText.length,
        svgLength: svg ? String(svg.innerHTML || '').length : 0,
        canvases,
        storageKeys,
        audit: window.__phase8Audit || null,
      };
    });
  } catch (error) {
    return { error: String((error && error.message) || error) };
  }
}

async function countMotionFrames(gameFrame) {
  if (!gameFrame) return 0;
  try {
    return await gameFrame.evaluate(() => new Promise((resolve) => {
      let count = 0;
      const start = performance.now();
      function tick() {
        count += 1;
        if (performance.now() - start < 800) requestAnimationFrame(tick);
        else resolve(count);
      }
      requestAnimationFrame(tick);
    }));
  } catch (error) {
    return 0;
  }
}

async function clickCenterOf(gameFrame, frameEl) {
  try {
    const canvas = gameFrame.locator('canvas').first();
    if ((await canvas.count()) > 0) {
      await canvas.click({ timeout: 5000, force: true });
      return true;
    }
  } catch (error) {
    /* the game may have no canvas */
  }
  try {
    const box = await frameEl.boundingBox();
    if (!box) return false;
    await frameEl.click({ position: { x: Math.round(box.width / 2), y: Math.round(box.height / 2) }, timeout: 5000 });
    return true;
  } catch (error) {
    return false;
  }
}

async function clickRelativeOf(gameFrame, frameEl, points) {
  try {
    const canvas = gameFrame.locator('canvas').first();
    if ((await canvas.count()) > 0) {
      const box = await canvas.boundingBox();
      if (!box) return false;
      for (const point of points) {
        const nx = Math.max(0.02, Math.min(0.98, Number(point[0])));
        const ny = Math.max(0.02, Math.min(0.98, Number(point[1])));
        await canvas.click({
          position: {
            x: Math.max(1, Math.min(box.width - 1, Math.round(box.width * nx))),
            y: Math.max(1, Math.min(box.height - 1, Math.round(box.height * ny)))
          },
          timeout: 5000,
          force: true
        });
        await sleep(320);
      }
      return true;
    }
  } catch (error) {
    /* the game may have no canvas */
  }
  try {
    const box = await frameEl.boundingBox();
    if (!box) return false;
    for (const point of points) {
      const nx = Math.max(0.02, Math.min(0.98, Number(point[0])));
      const ny = Math.max(0.02, Math.min(0.98, Number(point[1])));
      await frameEl.click({
        position: {
          x: Math.max(1, Math.round(box.width * nx)),
          y: Math.max(1, Math.round(box.height * ny))
        },
        timeout: 5000
      });
      await sleep(320);
    }
    return true;
  } catch (error) {
    return false;
  }
}

// Clicks the first visible, enabled button inside the game frame whose words
// match the pattern. Playwright's locators pierce open shadow roots, which the
// WASM-4 web runtime uses for its canvas and on-screen X/Z buttons.
async function clickMatchingButton(gameFrame, patternSource, waitMs) {
  const deadline = Date.now() + waitMs;
  const re = new RegExp(patternSource, 'i');
  while (Date.now() <= deadline) {
    try {
      const candidates = gameFrame.locator('button, [role="button"], div.button, .button');
      const count = await candidates.count();
      for (let i = 0; i < count; i += 1) {
        const node = candidates.nth(i);
        if (!(await node.isVisible().catch(() => false))) continue;
        const cls = (await node.getAttribute('class').catch(() => '')) || '';
        if (/\bdisabled\b/.test(cls)) continue;
        const disabled = await node.isDisabled().catch(() => false);
        if (disabled) continue;
        const text = ((await node.innerText().catch(() => '')) || '').trim();
        if (!re.test(text)) continue;
        await node.click({ timeout: 4000, force: true });
        await node.evaluate((element) => {
          try {
            element.click();
          } catch (error) {
            /* the pointer click above may be enough */
          }
        }).catch(() => {});
        return {
          id: (await node.getAttribute('id').catch(() => '')) || '',
          text: text.slice(0, 90),
          className: cls.slice(0, 60),
        };
      }
    } catch (error) {
      /* the frame may be navigating; keep trying */
    }
    await sleep(600);
  }
  return null;
}

async function pressRunProgram(gameFrame, patterns) {
  for (const pattern of patterns) {
    const clicked = await gameFrame.evaluate((source) => {
      const re = new RegExp(source, 'i');
      const nodes = Array.from(document.querySelectorAll('button, .button, [role="button"], input[type="button"]'));
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        const visible = rect.width > 0 && rect.height > 0 && node.offsetParent !== null;
        const disabled = node.classList.contains('disabled') || node.hasAttribute('disabled');
        const words = String(node.innerText || node.textContent || node.value || '').trim();
        if (!visible || disabled || !re.test(words)) continue;
        try {
          node.click();
        } catch (error) {
          /* try the next one */
        }
        return { text: words.slice(0, 90), id: node.id || '' };
      }
      return null;
    }, pattern.source).catch(() => null);
    if (clicked) return clicked;
    await sleep(250);
  }
  return null;
}

// The WASM-4 web runtime's virtual gamepad (WASM4-VIRTUAL-GAMEPAD shadow
// root: div.dpad, div.action1 "X", div.action2 "Z") only reacts to touch
// pointer events: its handler ignores every pointerType that is not "touch".
// A touch pointerdown on the control, held for a moment, is a real press.
async function touchWasm4Control(gameFrame, selector, offsetX, offsetY, waitMs, holdMs) {
  const deadline = Date.now() + (waitMs || 6000);
  while (Date.now() <= deadline) {
    const point = await gameFrame.evaluate((request) => {
      const reach = (root) => {
        const direct = root.querySelector(request.selector);
        if (direct) return direct;
        for (const node of root.querySelectorAll('*')) {
          if (node.shadowRoot) {
            const found = reach(node.shadowRoot);
            if (found) return found;
          }
        }
        return null;
      };
      const node = reach(document);
      if (!node) return null;
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: Math.round(rect.x + rect.width / 2 + request.offsetX),
        y: Math.round(rect.y + rect.height / 2 + request.offsetY),
      };
    }, { selector, offsetX: offsetX || 0, offsetY: offsetY || 0 }).catch(() => null);
    if (point) {
      const fire = (type, hidePad) => gameFrame.evaluate((payload) => {
        const options = {
          pointerType: 'touch', pointerId: 71, isPrimary: true,
          clientX: payload.x, clientY: payload.y, bubbles: true, cancelable: true, composed: true,
        };
        for (const target of [window, document]) {
          try {
            target.dispatchEvent(new PointerEvent(payload.type, options));
          } catch (error) { /* the other target may still take it */ }
        }
        window.__phase8HidePad = payload.hidePad;
      }, { x: point.x, y: point.y, type, hidePad }).catch(() => {});
      await fire('pointerdown', true);
      await sleep(holdMs || 450);
      await fire('pointerup', false);
      return { selector, point, clicked: true };
    }
    await sleep(500);
  }
  return { selector, clicked: false };
}

async function clickWasm4Button(gameFrame, selector, waitMs, holdMs) {
  return touchWasm4Control(gameFrame, selector, 0, 0, waitMs, holdMs);
}

async function tapWasm4Dpad(gameFrame, direction, waitMs, holdMs) {
  const offsets = { left: [-54, 0], right: [54, 0], up: [0, -54], down: [0, 54] };
  const offset = offsets[direction] || [54, 0];
  return touchWasm4Control(gameFrame, '.dpad', offset[0], offset[1], waitMs, holdMs);
}

const KEY_INFO = {
  Space: { code: 'Space', key: ' ', keyCode: 32 },
  ArrowUp: { code: 'ArrowUp', key: 'ArrowUp', keyCode: 38 },
  ArrowDown: { code: 'ArrowDown', key: 'ArrowDown', keyCode: 40 },
  ArrowLeft: { code: 'ArrowLeft', key: 'ArrowLeft', keyCode: 37 },
  ArrowRight: { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
  Enter: { code: 'Enter', key: 'Enter', keyCode: 13 },
  KeyZ: { code: 'KeyZ', key: 'z', keyCode: 90 },
  KeyX: { code: 'KeyX', key: 'x', keyCode: 88 },
  KeyW: { code: 'KeyW', key: 'w', keyCode: 87 },
  KeyA: { code: 'KeyA', key: 'a', keyCode: 65 },
  KeyS: { code: 'KeyS', key: 's', keyCode: 83 },
  KeyD: { code: 'KeyD', key: 'd', keyCode: 68 },
};

// Presses keys both with the browser keyboard and as synthetic KeyboardEvents
// dispatched on the game frame's document and window, so a game whose listener
// sits on its own document still receives them. The synthetic gamepad is hidden
// while the key is held, because a runtime that polls it every frame would
// otherwise overwrite the key's state before the game reads it.
async function dispatchKeys(gameFrame, page, keys, holdMs) {
  const pressed = [];
  for (const key of keys || []) {
    const info = KEY_INFO[key] || { code: key, key: String(key), keyCode: 0 };
    try {
      if (gameFrame) {
        await gameFrame.evaluate((k) => {
          window.__phase8HidePad = true;
          const options = { code: k.code, key: k.key, keyCode: k.keyCode, which: k.keyCode, bubbles: true, cancelable: true, composed: true };
          for (const target of [window, document]) {
            try { target.dispatchEvent(new KeyboardEvent('keydown', options)); } catch (error) { /* the other target may still take it */ }
          }
        }, info).catch(() => {});
      }
      await page.keyboard.press(key, { delay: holdMs || 120 }).catch(() => {});
      await sleep(holdMs || 120);
      if (gameFrame) {
        await gameFrame.evaluate((k) => {
          const options = { code: k.code, key: k.key, keyCode: k.keyCode, which: k.keyCode, bubbles: true, cancelable: true, composed: true };
          for (const target of [document, window]) {
            try { target.dispatchEvent(new KeyboardEvent('keyup', options)); } catch (error) { /* the other target may still take it */ }
          }
          window.__phase8HidePad = false;
        }, info).catch(() => {});
      }
      pressed.push(key);
    } catch (error) {
      /* a refused key is simply not pressed */
    }
  }
  return pressed;
}

async function pressKeys(page, keys, holdMs) {
  const pressed = [];
  for (const key of keys || []) {
    try {
      await page.keyboard.press(key, { delay: holdMs || 120 });
      pressed.push(key);
      await sleep(holdMs || 120);
    } catch (error) {
      /* a refused key is simply not pressed */
    }
  }
  return pressed;
}

async function waitForBridgeLoaded(page, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let state = null;
  while (Date.now() < deadline) {
    state = await readBridge(page);
    if (state && state.bridge && (state.bridge.phase === 'loaded' || state.bridge.phase === 'error')) return state;
    await sleep(400);
  }
  return state;
}

async function waitForContentFrame(frameEl, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let last = null;
  while (Date.now() < deadline) {
    const frame = await contentFrameOf(frameEl);
    if (frame) {
      last = frame;
      let url = '';
      try {
        url = frame.url();
      } catch (error) {
        url = '';
      }
      if (url && url !== 'about:blank' && !/^data:/.test(url)) return frame;
    }
    await sleep(350);
  }
  return last;
}

async function auditGame(context, viewport, candidate) {
  const started = Date.now();
  const folder = path.join(OUT, candidate.id);
  await fs.mkdir(folder, { recursive: true });
  const plan = candidate.test || {};
  const result = {
    id: candidate.id,
    title: candidate.title,
    runtimeId: candidate.runtimeId,
    control: Boolean(candidate.control),
    viewport: viewport.label,
    viewportSize: { width: viewport.width, height: viewport.height },
    launchUrl: candidate.launchUrl,
    license: candidate.license,
    legalStatus: candidate.legalStatus,
    runtime: RUNTIMES[candidate.runtimeId] || null,
    status: 'BLOCKED',
    reason: '',
    checks: {
      launcher_ready: false,
      manifest_integrity: 'MISSING',
      upstream: 'MISSING',
      frame_mounted: false,
      frame_loaded: false,
      rendered_picture: false,
      input_effect: false,
      progression_observed: false,
      motion: false,
      audio_expected: Boolean(candidate.audioExpected),
      audio_observed: false,
      save_expected: Boolean(candidate.saveExpected),
      save_measured: false,
      save_persisted: null,
      exit_returned_to_console_tv: false,
    },
    pause: {
      supported: Boolean(candidate.pauseSupported),
      tested: false,
      note: candidate.pauseSupported
        ? 'Declared in the manifest; tested only where the runtime exposes a pause contract.'
        : 'Not supported by the cross-origin hosted page; reported as not supported, never faked.',
    },
    measurements: {},
    steps: [],
    audio: null,
    bridgeAudio: null,
    save: null,
    frame: null,
    errors: [],
    evidence: [],
    duration_ms: 0,
  };
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(`pageerror: ${String((error && error.message) || error).slice(0, 200)}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const location = message.location();
    const url = location && location.url ? location.url : '';
    if (url.includes('/favicon.ico')) return;
    if (url && !url.startsWith(BASE)) return;
    pageErrors.push(`console: ${message.text().slice(0, 200)}${url ? ` (${url})` : ''}`);
  });

  try {
    await page.goto(`${BASE}/universal-runtime.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForFunction(() => window.__runtimeBridge && window.__runtimeBridge.ready === true, null, { timeout: 35000 });
    const launcher = await readLauncher(page);
    result.launcher = launcher;
    result.checks.launcher_ready = Boolean(launcher.ready);
    result.checks.manifest_integrity = launcher.integrity ? String(launcher.integrity.status) : 'MISSING';
    result.checks.upstream = launcher.upstream ? String(launcher.upstream.status) : 'MISSING';
    result.evidence.push(await writeShot(folder, `${viewport.label}-launcher.png`, await page.screenshot()));
    result.measurements.launcher = {
      registry: launcher.registry,
      integrity: launcher.integrity,
      upstream: launcher.upstream ? { status: launcher.upstream.status, note: launcher.upstream.note, mismatches: launcher.upstream.mismatches || [] } : null,
    };

    const registryErrors = (launcher.registry && launcher.registry.errors) || [];
    if (!launcher.ready || result.checks.manifest_integrity === 'FAIL' || (launcher.registry && launcher.registry.ok === false)) {
      result.status = 'BLOCKED';
      result.reason = !launcher.ready
        ? `the launcher did not become ready: ${(launcher.errors || []).join('; ')}`
        : result.checks.manifest_integrity === 'FAIL'
          ? 'the served manifest does not match the pinned integrity digest'
          : `the manifest did not validate: ${registryErrors.join('; ')}`;
      result.duration_ms = Date.now() - started;
      return result;
    }

    const card = page.locator(`[data-game-id="${candidate.id}"]`).first();
    await card.waitFor({ state: 'visible', timeout: 15000 });
    result.launcherCard = {
      manifestStatus: await card.getAttribute('data-status'),
      badge: (await card.locator('[data-status-badge]').first().innerText().catch(() => '')).trim(),
    };
    const play = page.locator(`[data-play="${candidate.id}"]`).first();
    await play.waitFor({ state: 'visible', timeout: 8000 });
    await play.click({ timeout: 10000 });
    result.steps.push({ step: 'play-clicked', at: new Date().toISOString() });

    const frameEl = page.locator('#universalRuntime iframe.rt-frame').first();
    await frameEl.waitFor({ state: 'visible', timeout: 15000 });
    result.checks.frame_mounted = true;
    const bridgeState = await waitForBridgeLoaded(page, 50000);
    result.measurements.bridge = bridgeState ? bridgeState.bridge : null;

    let gameFrame = await waitForContentFrame(frameEl, 30000);
    const frameUrl = gameFrame ? gameFrame.url() : '';
    const errorPage = /^chrome-error:/.test(frameUrl) || /^chrome:\/\/chromewebdata/.test(frameUrl);
    result.frame = { url: frameUrl, errorPage };
    if (gameFrame && !errorPage) {
      try {
        await gameFrame.waitForFunction(() => document.readyState === 'complete', null, { timeout: 10000 });
      } catch (error) {
        /* readyState stayed partial; recorded below */
      }
    }
    result.checks.frame_loaded = Boolean(gameFrame && !errorPage);
    await sleep(1900);

    const frameShot = async () => frameEl.screenshot({ timeout: 25000 }).catch(() => null);
    const shotA = await frameShot();
    await sleep(900);
    const shotB = await frameShot();
    const baseInfo = await readGameFrame(gameFrame);
    const idle = shotA && shotB ? diffStats(shotA, shotB) : null;
    const picture = shotB ? pictureStats(shotB) : null;
    result.measurements.picture = picture;
    result.measurements.idle = idle;
    result.measurements.base = baseInfo
      ? { title: baseInfo.title, readyState: baseInfo.readyState, textLength: baseInfo.textLength, svgLength: baseInfo.svgLength, canvases: baseInfo.canvases, storageKeys: baseInfo.storageKeys }
      : null;
    if (shotB) result.evidence.push(await writeShot(folder, `${viewport.label}-before-input.png`, shotB));
    if (errorPage) {
      result.evidence.push(await writeShot(folder, `${viewport.label}-error-page.png`, await frameShot()));
    }
    const rendered = Boolean(picture && picture.nonBlankRatio >= 0.02 && picture.colors >= 3);
    result.checks.rendered_picture = rendered;

    // Motion: rAF callbacks in the frame plus sampled frame changes.
    const motionFrames = await countMotionFrames(gameFrame);
    let motionChanged = 0;
    let previous = shotB;
    for (let i = 0; i < 3 && previous; i += 1) {
      await sleep(260);
      const next = await frameShot();
      if (!next) break;
      if (diffStats(previous, next).diffRatio > 0.001) motionChanged += 1;
      previous = next;
    }
    result.measurements.motion = { frames: motionFrames, changedSamples: motionChanged };
    result.checks.motion = motionFrames > 10 && motionChanged > 0;

    if (errorPage || !rendered) {
      result.status = 'NOT_PLAYABLE';
      result.reason = errorPage
        ? `the hosted page refused to load in the frame (${frameUrl || 'no frame URL'})`
        : 'the frame produced no rendered picture (blank or flat)';
      result.bridgeAudio = (await readBridge(page) || {}).bridgeAudio || null;
    } else {
      const idleRatio = idle ? idle.diffRatio : 0;
      const threshold = Math.max(0.0015, idleRatio * 1.05);
      const baseText = normalizeText(baseInfo && baseInfo.text);
      const baseSvg = baseInfo && typeof baseInfo.svgLength === 'number' ? baseInfo.svgLength : 0;

      // ---------- input round 1 ----------
      let round1 = { clicked: null, keys: [], clickedRun: null };
      if (plan.kind === 'dom-buttons') {
        const firstPattern = (plan.firstClick || plan.buttonPattern).source || String(plan.firstClick || plan.buttonPattern);
        const clicked = await clickMatchingButton(gameFrame, firstPattern, plan.waitForPatternMs || 20000);
        round1.clicked = clicked;
        if (!clicked) {
          await clickCenterOf(gameFrame, frameEl);
          round1.centerClick = true;
        }
        await sleep(plan.settleMs || 800);
        const second = await clickMatchingButton(gameFrame, String(plan.buttonPattern.source || plan.buttonPattern), 1200);
        if (second) round1.secondClick = second;
      } else if (plan.kind === 'blockly') {
        await clickCenterOf(gameFrame, frameEl);
        round1.clickedRun = await pressRunProgram(gameFrame, plan.runButtons || [/run program/i]);
        await sleep(plan.settleMs || 900);
      } else if (plan.kind === 'wasm4') {
        round1.clicks = [];
        for (const selector of plan.round1Selectors || []) {
          round1.clicks.push(await clickWasm4Button(gameFrame, selector, 8000, plan.holdMs || 450));
          await sleep(350);
        }
        round1.keys = [];
        for (const key of plan.round1Keys || []) {
          round1.keys = round1.keys.concat(await dispatchKeys(gameFrame, page, [key], plan.holdMs || 140));
          await sleep(150);
        }
        await sleep(plan.settleMs || 800);
      } else if (plan.kind === 'canvas-clicks') {
        const points = plan.round1Clicks || plan.clicks || [[0.5, 0.5], [0.45, 0.5], [0.55, 0.5]];
        round1.clicks = await clickRelativeOf(gameFrame, frameEl, points);
        await sleep(plan.settleMs || 700);
      } else {
        round1.focused = await clickCenterOf(gameFrame, frameEl);
        const keys = plan.round1Keys || plan.keys || ['Space', 'ArrowUp'];
        const half = plan.round1Keys ? keys.length : Math.max(1, Math.ceil(keys.length / 2));
        round1.keys = await dispatchKeys(gameFrame, page, keys.slice(0, half), plan.holdMs || 120);
        await sleep(plan.settleMs || 500);
      }
      const shotR1 = await frameShot();
      const infoR1 = await readGameFrame(gameFrame);
      result.steps.push({ step: 'input-round-1', ...round1 });
      if (shotR1) result.evidence.push(await writeShot(folder, `${viewport.label}-after-input.png`, shotR1));
      const diffR1 = shotB && shotR1 ? diffStats(shotB, shotR1) : null;
      const text1 = normalizeText(infoR1 && infoR1.text);
      const svg1 = infoR1 && typeof infoR1.svgLength === 'number' ? infoR1.svgLength : 0;
      const domChanged1 = text1 !== baseText || svg1 !== baseSvg;

      // The game's own motion in the state the input left behind, measured
      // before judging that input: for a game whose boot or attract screen
      // animates on its own, the pre-input idle says nothing about the state
      // the input changed. The input counts when the picture changed beyond
      // either baseline: beyond what the game was doing before the input, or
      // beyond what it keeps doing on its own in the state the input left.
      let playIdle = null;
      let inputThreshold = threshold;
      let playThreshold = threshold;
      let lastPicture = shotR1;
      if ((plan.kind === 'canvas-keys' || plan.kind === 'wasm4') && shotR1) {
        await sleep(150);
        const idleA = await frameShot();
        await sleep(900);
        const idleB = await frameShot();
        if (idleA && idleB) {
          playIdle = diffStats(idleA, idleB);
          playThreshold = Math.max(0.0015, playIdle.diffRatio * 1.05);
          lastPicture = idleB;
        }
      }
      const pixelPass1 = Boolean(diffR1 && (diffR1.diffRatio > inputThreshold || diffR1.diffRatio > playThreshold));
      const inputEffect = pixelPass1 || domChanged1;
      result.checks.input_effect = inputEffect;
      result.measurements.round1 = {
        diff: diffR1,
        domChanged: domChanged1,
        textChanged: text1 !== baseText,
        svgChanged: svg1 !== baseSvg,
        pixelPass: pixelPass1,
      };
      result.measurements.playIdle = playIdle;
      result.measurements.playThreshold = playThreshold;
      result.measurements.inputThreshold = inputThreshold;

      if (!inputEffect) {
        result.status = 'NOT_PLAYABLE';
        result.reason = round1.clickedRun || round1.clicked || round1.clicks || (round1.keys && round1.keys.length)
          ? 'real input was delivered but neither the rendered picture nor the game DOM changed'
          : 'no real input could be delivered to the game inside the frame';
      } else {
        // ---------- input round 2 ----------
        let round2 = { clicked: null, keys: [], clickedRun: null };
        if (plan.kind === 'dom-buttons') {
          const clicked = await clickMatchingButton(gameFrame, String(plan.buttonPattern.source || plan.buttonPattern), plan.waitForPatternMs || 20000);
          round2.clicked = clicked;
          await sleep(plan.settleMs || 800);
        } else if (plan.kind === 'blockly') {
          round2.clickedRun = await pressRunProgram(gameFrame, plan.runButtons || [/reset program/i, /run program/i]);
          await sleep(plan.settleMs || 900);
        } else if (plan.kind === 'wasm4') {
          round2.clicks = [];
          for (const selector of plan.round2Selectors || []) {
            round2.clicks.push(await clickWasm4Button(gameFrame, selector, 4000, plan.holdMs || 450));
            await sleep(350);
          }
          for (const direction of plan.round2Dpad || []) {
            round2.clicks.push(await tapWasm4Dpad(gameFrame, direction, 3000, plan.holdMs || 450));
            await sleep(350);
          }
          for (const key of plan.round2Keys || []) {
            round2.keys = round2.keys.concat(await dispatchKeys(gameFrame, page, [key], plan.holdMs || 140));
            await sleep(150);
          }
          await sleep(plan.settleMs || 800);
        } else if (plan.kind === 'canvas-clicks') {
          const points = plan.round2Clicks || plan.clicks || [[0.5, 0.55], [0.42, 0.42], [0.58, 0.58]];
          round2.clicks = await clickRelativeOf(gameFrame, frameEl, points);
          await sleep(plan.settleMs || 700);
        } else {
          const keys = plan.keys || ['Space', 'ArrowUp'];
          const half = Math.max(1, Math.ceil(keys.length / 2));
          const rest = plan.round2Keys || (keys.slice(half).length ? keys.slice(half) : keys);
          round2.keys = await dispatchKeys(gameFrame, page, rest, plan.holdMs || 120);
          await sleep(plan.settleMs || 500);
        }
        const shotR2 = await frameShot();
        const infoR2 = await readGameFrame(gameFrame);
        result.steps.push({ step: 'input-round-2', ...round2 });
        if (shotR2) result.evidence.push(await writeShot(folder, `${viewport.label}-after-round2.png`, shotR2));
        const diffR2 = lastPicture && shotR2 ? diffStats(lastPicture, shotR2) : null;
        const text2 = normalizeText(infoR2 && infoR2.text);
        const svg2 = infoR2 && typeof infoR2.svgLength === 'number' ? infoR2.svgLength : 0;
        const domChanged2 = text2 !== text1 || svg2 !== svg1;
        const pixelPass2 = Boolean(diffR2 && diffR2.diffRatio > playThreshold);
        const round2Changed = pixelPass2 || domChanged2;
        result.measurements.round2 = {
          diff: diffR2,
          domChanged: domChanged2,
          textChanged: text2 !== text1,
          svgChanged: svg2 !== svg1,
          pixelPass: pixelPass2,
        };
        result.checks.progression_observed = Boolean(round2Changed);

        // ---------- audio ----------
        const pit = infoR2 && !infoR2.error ? infoR2.audit : infoR1 && !infoR1.error ? infoR1.audit : null;
        const bridgeNow = await readBridge(page);
        result.bridgeAudio = bridgeNow ? bridgeNow.bridgeAudio || null : null;
        const audioObserved = Boolean(
          pit &&
          (pit.audioContexts > 0 || pit.mediaPlayCalls > 0) &&
          (pit.audioRunning > 0 || pit.mediaPlayResolved > 0 || pit.audioSourcesStarted > 0 ||
            (Array.isArray(pit.audioStates) && pit.audioStates.includes('running')))
        );
        result.audio = pit
          ? {
            contexts: pit.audioContexts,
            running: pit.audioRunning,
            states: pit.audioStates,
            sourcesStarted: pit.audioSourcesStarted,
            mediaPlayCalls: pit.mediaPlayCalls,
            mediaPlayResolved: pit.mediaPlayResolved,
            mediaPlayRejected: pit.mediaPlayRejected,
            errors: pit.errors || [],
            audibleOutputObservable: false,
            note: 'Measured with AudioContext/HTMLMediaElement instrumentation inside the game frame. Audible speaker output is not observable in headless Chromium.',
          }
          : null;
        result.checks.audio_observed = audioObserved;

        // ---------- save persistence across a bridge Restart ----------
        const keysBefore = (infoR2 && Array.isArray(infoR2.storageKeys) ? infoR2.storageKeys : []).slice();
        const saveExpected = Boolean(candidate.saveExpected);
        if (saveExpected || keysBefore.length > 0) {
          const save = { expected: saveExpected, keysBefore, keysAfter: [], measured: keysBefore.length > 0, persisted: null, restarted: false };
          if (keysBefore.length > 0) {
            const restart = page.locator('[data-rt-restart]').first();
            await restart.waitFor({ state: 'visible', timeout: 6000 });
            await restart.click({ timeout: 8000 });
            save.restarted = true;
            const restartedState = await waitForBridgeLoaded(page, 50000);
            save.bridgePhaseAfterRestart = restartedState && restartedState.bridge ? restartedState.bridge.phase : '';
            const newFrame = await waitForContentFrame(frameEl, 30000);
            if (newFrame && !/^chrome-error:/.test(newFrame.url())) {
              try {
                await newFrame.waitForFunction(() => document.readyState === 'complete', null, { timeout: 10000 });
              } catch (error) { /* recorded by whatever storage is readable */ }
              await sleep(2000);
              const after = await readGameFrame(newFrame);
              save.keysAfter = after && Array.isArray(after.storageKeys) ? after.storageKeys.slice() : [];
              const overlap = save.keysAfter.filter((key) => keysBefore.includes(key));
              save.overlap = overlap;
              save.persisted = save.keysAfter.length >= keysBefore.length && overlap.length > 0;
            } else {
              save.note = 'the restarted frame did not load';
              save.persisted = false;
            }
            gameFrame = newFrame || gameFrame;
          } else {
            save.persisted = saveExpected ? false : null;
            save.note = saveExpected
              ? 'no localStorage keys were written by the game in this run, so nothing could be persisted across a Restart'
              : 'the game wrote no localStorage keys; no save data is expected';
          }
          result.save = save;
          result.checks.save_measured = Boolean(save.measured);
          result.checks.save_persisted = save.persisted;
        } else {
          result.save = { expected: false, keysBefore: [], keysAfter: [], measured: false, persisted: null, note: 'no save data expected and no localStorage keys written' };
        }

        // ---------- clean exit back to Console TV ----------
        try {
          const exitButton = page.locator('[data-rt-exit]').first();
          await exitButton.waitFor({ state: 'visible', timeout: 8000 });
          try {
            await exitButton.click({ timeout: 4000 });
          } catch (error) {
            // The frame can cover the bar on a narrow screen; the button is
            // AIGAMERIA's own control, so a DOM click reaches the same handler.
            await exitButton.evaluate((node) => node.click()).catch(() => {});
          }
          await page.waitForURL(/\/console-tv\.html/, { timeout: 25000 }).catch(() => {});
          await page.locator('.tv-card[data-maker]').first().waitFor({ state: 'visible', timeout: 45000 }).catch(() => {});
          const exitState = await page.evaluate(() => ({
            url: location.href,
            view: window.__consoleTV ? window.__consoleTV.view : '',
            makerCards: document.querySelectorAll('.tv-card[data-maker]').length,
          }));
          result.exit = exitState;
          result.checks.exit_returned_to_console_tv = /\/console-tv\.html/.test(exitState.url) && (exitState.makerCards > 0 || exitState.view === 'makers');
          const exitShot = await page.screenshot().catch(() => null);
          if (exitShot) result.evidence.push(await writeShot(folder, `${viewport.label}-exit-console-tv.png`, exitShot));
        } catch (error) {
          result.checks.exit_returned_to_console_tv = false;
          result.errors.push(`exit: ${String((error && error.message) || error)}`);
        }

        // ---------- classification ----------
        const missing = [];
        if (!round2Changed) missing.push('a second input showed no continued progression');
        if (candidate.audioExpected && !audioObserved) missing.push('audio initialisation was expected but not observed in the game frame');
        if (candidate.saveExpected && !(result.save && result.save.persisted === true)) missing.push('save data was expected but did not survive the bridge Restart');
        if (!result.checks.exit_returned_to_console_tv) missing.push('exit did not return to Console TV');
        if (result.checks.upstream === 'FAIL') missing.push('the manifest does not match the pinned Vault record');
        if (missing.length === 0) {
          result.status = 'PASS';
          result.reason = 'measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit';
        } else {
          result.status = 'PARTIAL';
          result.reason = `real input changed the game, but: ${missing.join('; ')}`;
        }
      }
    }
  } catch (error) {
    result.errors.push(String((error && error.message) || error).slice(0, 300));
    if (result.status !== 'NOT_PLAYABLE' && result.status !== 'PARTIAL') {
      result.status = 'BLOCKED';
      result.reason = `the Phase 8 probe could not complete: ${String((error && error.message) || error).slice(0, 200)}`;
    }
  } finally {
    if (pageErrors.length) result.errors.push(...pageErrors.slice(0, 6));
    try {
      await page.close();
    } catch (error) { /* already closed */ }
  }
  result.duration_ms = Date.now() - started;
  return result;
}

function combineStatus(...statuses) {
  const list = statuses.map((value) => value || 'BLOCKED');
  if (list.some((value) => value === 'BLOCKED')) return 'BLOCKED';
  if (list.some((value) => value === 'NOT_PLAYABLE')) return 'NOT_PLAYABLE';
  if (list.every((value) => value === 'PASS')) return 'PASS';
  return 'PARTIAL';
}

function summarize(games) {
  const counts = { PASS: 0, PARTIAL: 0, BLOCKED: 0, NOT_PLAYABLE: 0 };
  const byGame = {};
  for (const row of games) {
    counts[row.status] = (counts[row.status] || 0) + 1;
    if (!byGame[row.id]) byGame[row.id] = {};
    byGame[row.id][row.viewport] = row.status;
  }
  const combined = {};
  for (const [id, viewports] of Object.entries(byGame)) {
    combined[id] = combineStatus(viewports.desktop, viewports.mobile);
  }
  const passedFamilies = new Set();
  for (const candidate of CANDIDATES.filter((one) => one.tested)) {
    if (combined[candidate.id] === 'PASS') passedFamilies.add(candidate.runtimeId);
  }
  return {
    rows: games.length,
    counts,
    combined,
    passedRuntimeFamilies: Array.from(passedFamilies),
  };
}

async function readJSON(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
}

async function writeGameFile(candidate, browserVersion) {
  const desktop = await readJSON(path.join(OUT, candidate.id, 'desktop.json'));
  const mobile = await readJSON(path.join(OUT, candidate.id, 'mobile.json'));
  if (!desktop && !mobile) return;
  const status = combineStatus(desktop && desktop.status, mobile && mobile.status);
  await writeJSON(path.join(OUT, candidate.id, 'game.json'), {
    schema: 'aigameria.phase8.game-validation/1',
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    browser: browserVersion,
    id: candidate.id,
    title: candidate.title,
    runtimeId: candidate.runtimeId,
    control: Boolean(candidate.control),
    launchUrl: candidate.launchUrl,
    license: candidate.license,
    legalStatus: candidate.legalStatus,
    status,
    viewports: { desktop, mobile },
  });
}

async function main() {
  const startedAt = Date.now();
  await fs.mkdir(OUT, { recursive: true });
  const report = {
    schema: 'aigameria.phase8.real-game-audit/1',
    phase: 8,
    generated_at: new Date().toISOString(),
    started_at: new Date(startedAt).toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    job: process.env.GITHUB_JOB || '',
    node: process.version,
    platform: `${process.platform} ${process.arch}`,
    browser: '',
    serves: 'scripts/serve-web.mjs from tests/fixtures/archive on the same origin',
    upstream: UPSTREAM,
    viewports: VIEWPORTS.map((one) => ({ label: one.label, width: one.width, height: one.height, isMobile: one.isMobile, hasTouch: one.hasTouch })),
    games: [],
    fatal: '',
  };
  const tested = CANDIDATES.filter((candidate) => candidate.tested);
  let server = null;
  let browser = null;
  try {
    server = startServer();
    await waitForServer();
    browser = await chromium.launch({
      headless: true,
      args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox', '--disable-dev-shm-usage'],
    });
    report.browser = `Chromium ${browser.version()}`;
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.deviceScaleFactor,
        isMobile: viewport.isMobile,
        hasTouch: viewport.hasTouch,
        locale: 'en-US',
        timezoneId: 'UTC',
        colorScheme: 'dark',
      });
      await context.addInitScript(auditInitScript);
      for (const candidate of tested) {
        let result;
        try {
          result = await auditGame(context, viewport, candidate);
        } catch (error) {
          result = {
            id: candidate.id,
            title: candidate.title,
            runtimeId: candidate.runtimeId,
            control: Boolean(candidate.control),
            viewport: viewport.label,
            launchUrl: candidate.launchUrl,
            status: 'BLOCKED',
            reason: `the Phase 8 probe could not complete: ${String((error && error.message) || error).slice(0, 200)}`,
            checks: {},
            measurements: {},
            evidence: [],
            errors: [String((error && error.stack) || error).slice(0, 400)],
            duration_ms: 0,
          };
        }
        report.games.push(result);
        await writeJSON(path.join(OUT, candidate.id, `${viewport.label}.json`), result);
        await writeGameFile(candidate, report.browser);
        console.log(`${result.status}\t${candidate.id}\t${viewport.label}\t${result.reason || ''}`);
      }
      await context.close().catch(() => {});
    }
  } catch (error) {
    report.fatal = String((error && error.stack) || error).slice(0, 2000);
    console.error(report.fatal);
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await stopServer(server.child);
  }
  report.duration_ms = Date.now() - startedAt;
  report.finished_at = new Date().toISOString();
  report.summary = summarize(report.games);
  console.log(
    'games ' + report.games.length +
    ', summary ' + JSON.stringify(report.summary.counts) +
    ', runtime families passing ' + (report.summary.passedRuntimeFamilies.join(', ') || 'none') +
    ', duration ' + report.duration_ms + ' ms'
  );
  await writeJSON(path.join(OUT, 'audit.json'), report);
  if (report.fatal) process.exitCode = 1;
}

main().catch(async (error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
