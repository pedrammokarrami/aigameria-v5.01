#!/usr/bin/env node
'use strict';

// Phase 8.2 real game validation in Chromium. It opens the Universal Runtime
// launcher, checks the manifest digest and the Vault record, launches each
// tested candidate through the runtime bridge, and measures what really happens
// on Desktop (1440x900), iPhone 15 Pro Max (430x932) and iPhone SE (375x667):
// the frame load, the rendered scene, a real start input, a measurable state
// change, a real second input with its own effect, touch and keyboard control,
// a resize, a clean exit back to Console TV, JS errors, failed requests,
// missing assets, overflow on a phone, audio initialisation, save persistence
// across a bridge Restart, and that the bridge state stayed intact (no input
// leaked to the launcher and the game frame was never reloaded).
//
// Phase 8 learned that a synthetic KeyboardEvent built in Chromium carries
// keyCode 0, so a game that reads keyCode never saw the synthetic key, and
// that pressing Space while the launcher's Play button still had the focus
// re-launched the game frame underneath the probe. Phase 8.2 records the real
// input channels, defines keyCode/which on synthetic keys, blurs the Play
// button, focuses the game frame before a real key, keeps the frame identity
// (a reload or a re-launch is detected) and reads the game's own state where
// the game exposes it.
//
// Everything written here comes from this browser run.

const { chromium } = require('@playwright/test');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { CANDIDATES, RUNTIMES, UPSTREAM } = require('./candidates.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs/phase8.2/real-game-validation');
const TRACES = path.join(ROOT, 'docs/phase8.2/traces');
const TESTS = path.join(ROOT, 'docs/phase8.2/test-results');
const PORT = Number(process.env.CONSOLE_PHASE82_PORT || 4199);
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWPORTS = [
  { label: 'desktop', name: 'Desktop Chromium', width: 1440, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1, resize: { width: 1024, height: 700 }, mobile: false },
  { label: 'iphone15promax', name: 'iPhone 15 Pro Max', width: 430, height: 932, isMobile: true, hasTouch: true, deviceScaleFactor: 3, resize: { width: 932, height: 430 }, mobile: true },
  { label: 'iphonese', name: 'iPhone SE (2nd/3rd generation)', width: 375, height: 667, isMobile: true, hasTouch: true, deviceScaleFactor: 2, resize: { width: 667, height: 375 }, mobile: true },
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

async function writeText(file, text) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, text, 'utf8');
}

async function writeShot(folder, name, buffer) {
  await fs.mkdir(folder, { recursive: true });
  const file = path.join(folder, name);
  await fs.writeFile(file, buffer);
  return path.relative(ROOT, file).split(path.sep).join('/');
}

async function readJSON(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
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
// contexts, media play calls, frame errors, a synthetic gamepad and which real
// (trusted) and synthetic key/pointer/touch events actually reach the frame.
// Every frame gets its own frameInstance id, so a reloaded or re-mounted game
// frame is detected instead of being mistaken for a state change.
function auditInitScript() {
  const pit = {
    startedAt: Date.now(),
    frameInstance: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    audioContexts: 0,
    audioRunning: 0,
    audioStates: [],
    audioSourcesStarted: 0,
    mediaPlayCalls: 0,
    mediaPlayResolved: 0,
    mediaPlayRejected: 0,
    errors: [],
    input: {
      trustedKeydowns: 0,
      trustedKeyups: 0,
      trustedPointers: 0,
      trustedTouches: 0,
      syntheticKeydowns: 0,
      syntheticPointers: 0,
      touchPointers: 0,
      pointerTypes: [],
      lastKeydown: null,
      lastPointer: null,
    },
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

  // Which input really reaches this frame: trusted (browser) events and the
  // synthetic events the probe dispatches on the frame's window and document.
  const names = ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'];
  for (const name of names) {
    window.addEventListener(name, (event) => {
      const input = pit.input;
      const trusted = Boolean(event && event.isTrusted);
      if (name === 'keydown') {
        if (trusted) input.trustedKeydowns += 1;
        else input.syntheticKeydowns += 1;
        input.lastKeydown = {
          code: String((event && event.code) || ''),
          key: String((event && event.key) || ''),
          keyCode: Number((event && event.keyCode) || 0),
          isTrusted: trusted,
        };
      } else if (name === 'keyup') {
        if (trusted) input.trustedKeyups += 1;
      } else if (name === 'pointerdown' || name === 'pointerup') {
        if (name === 'pointerdown') {
          if (trusted) input.trustedPointers += 1;
          else input.syntheticPointers += 1;
        }
        const type = String((event && event.pointerType) || '');
        if (type && !input.pointerTypes.includes(type)) input.pointerTypes.push(type);
        if (type === 'touch' && name === 'pointerdown') input.touchPointers += 1;
        input.lastPointer = { type: name, pointerType: type, isTrusted: trusted };
      } else if (name === 'touchstart') {
        if (trusted) input.trustedTouches += 1;
      }
    }, true);
  }

  const pad = {
    connected: true,
    id: 'Phase 8.2 Synthetic Gamepad (Standard Gamepad)',
    index: 0,
    mapping: 'standard',
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
    axes: [0, 0, 0, 0],
  };
  window.__phase8Pad = pad;
  try {
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
  } catch (error) {
    try { navigator.getGamepads = () => [pad]; } catch (inner) { /* ignore */ }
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

async function readGameFrame(gameFrame, plan) {
  if (!gameFrame) return null;
  try {
    return await gameFrame.evaluate((probeName) => {
      const bodyText = document.body && typeof document.body.innerText === 'string' ? document.body.innerText : '';
      const svg = document.querySelector('#svgMaze') || document.querySelector('svg');
      const canvases = Array.from(document.querySelectorAll('canvas')).map((canvas) => {
        const rect = canvas.getBoundingClientRect();
        return { w: canvas.width, h: canvas.height, cssW: Math.round(rect.width), cssH: Math.round(rect.height), x: Math.round(rect.x), y: Math.round(rect.y) };
      });
      let storageKeys = [];
      try {
        storageKeys = Object.keys(localStorage);
      } catch (error) {
        storageKeys = [];
      }
      const root = document.documentElement;
      const rects = [];
      for (const node of Array.from(document.querySelectorAll('canvas, svg, button, a, h1, iframe'))) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          rects.push({
            tag: node.tagName,
            id: String(node.id || ''),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            bottom: Math.round(rect.bottom),
          });
        }
      }
      const images = Array.from(document.querySelectorAll('img')).map((img) => ({
        src: String(img.currentSrc || img.src || '').slice(-80),
        ok: Boolean(img.complete && img.naturalWidth > 0),
      }));
      // The game's own surface: the first visible canvas, else the maze SVG,
      // else the frame viewport. A hidden default 300x150 canvas is not a game.
      let surface = null;
      for (const canvas of Array.from(document.querySelectorAll('canvas'))) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1) {
          surface = { kind: 'canvas', x: Math.round(rect.x), y: Math.round(rect.y), cssW: Math.round(rect.width), cssH: Math.round(rect.height) };
          break;
        }
      }
      if (!surface) {
        for (const node of Array.from(document.querySelectorAll('#svgMaze, #svgBird'))) {
          const rect = node.getBoundingClientRect();
          if (rect.width > 1 && rect.height > 1) {
            surface = { kind: 'svg', x: Math.round(rect.x), y: Math.round(rect.y), cssW: Math.round(rect.width), cssH: Math.round(rect.height) };
            break;
          }
        }
      }
      if (!surface) surface = { kind: 'viewport', x: 0, y: 0, cssW: window.innerWidth, cssH: window.innerHeight };
      const svgText = svg ? String(svg.innerHTML || '') : '';
      const hashText = (text) => {
        let h = 5381;
        for (let i = 0; i < text.length && i < 6000; i += 1) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
        return h;
      };
      let state = null;
      try {
        if (probeName === 'melonjs' && window.me && window.me.state) {
          const me = window.me;
          const data = window.game && window.game.data ? window.game.data : null;
          let screen = 'other';
          try {
            if (me.state.isCurrent(me.state.MENU)) screen = 'menu';
            else if (me.state.isCurrent(me.state.PLAY)) screen = 'play';
            else if (me.state.isCurrent(me.state.GAME_OVER)) screen = 'game-over';
          } catch (error) { /* the screen is unknown */ }
          let bird = null;
          try {
            const current = me.state.current();
            if (current && current.bird && current.bird.pos) {
              bird = {
                x: Math.round(Number(current.bird.pos.x) * 10) / 10,
                y: Math.round(Number(current.bird.pos.y) * 10) / 10,
                collided: Boolean(current.bird.collided),
              };
            }
          } catch (error) {
            bird = null;
          }
          state = {
            kind: 'melonjs',
            screen,
            started: data ? Boolean(data.start) : null,
            score: data && data.score !== undefined ? Number(data.score) : null,
            steps: data && data.steps !== undefined ? Number(data.steps) : null,
            bird,
          };
        }
      } catch (error) {
        state = { kind: probeName || 'none', error: String((error && error.message) || error).slice(0, 160) };
      }
      return {
        url: location.href,
        title: document.title,
        readyState: document.readyState,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: root.scrollWidth,
        scrollHeight: root.scrollHeight,
        overflowX: Math.max(0, root.scrollWidth - window.innerWidth),
        overflowY: Math.max(0, root.scrollHeight - window.innerHeight),
        rects,
        text: bodyText.slice(0, 4000),
        textLength: bodyText.length,
        textHash: hashText(bodyText),
        svgLength: svgText.length,
        svgHash: hashText(svgText),
        surface,
        canvases,
        images,
        storageKeys,
        audit: window.__phase8Audit || null,
        frameInstance: window.__phase8Audit && window.__phase8Audit.frameInstance ? window.__phase8Audit.frameInstance : null,
        state,
      };
    }, plan && plan.probe ? plan.probe : null);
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

async function blurLauncher(page) {
  try {
    await page.evaluate(() => {
      const active = document.activeElement;
      // The top page's activeElement is the iframe itself once the game frame
      // has the focus; blurring it would move the focus back out of the game.
      if (active && active.tagName !== 'IFRAME' && typeof active.blur === 'function') active.blur();
    });
  } catch (error) { /* the launcher has no focused element */ }
}

async function surfacePoint(frameEl, gameFrame) {
  try {
    const box = await frameEl.boundingBox();
    if (!box) return null;
    const inner = await gameFrame.evaluate(() => {
      const pick = (node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
          x: rect.x + rect.width / 2,
          y: rect.y + rect.height / 2,
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          kind: node.tagName.toLowerCase(),
        };
      };
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const hit = pick(canvas);
        if (hit) return hit;
      }
      const svg = document.querySelector('#svgMaze') || document.querySelector('svg');
      if (svg) {
        const hit = pick(svg);
        if (hit) return hit;
      }
      return { x: window.innerWidth / 2, y: window.innerHeight / 2, w: window.innerWidth, h: window.innerHeight, kind: 'viewport' };
    });
    if (!inner) return null;
    return { x: Math.round(box.x + inner.x), y: Math.round(box.y + inner.y), inner, frame: { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) } };
  } catch (error) {
    return null;
  }
}

// Real (trusted) pointer input at a point of the game surface: a held mouse
// click on desktop, a held touch on a phone profile.
async function realPointer(page, cdp, viewport, point, holdMs) {
  try {
    if (viewport.hasTouch) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: point.x, y: point.y, radiusX: 4, radiusY: 4, force: 1, id: 1 }],
      });
      await sleep(holdMs);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return 'touch';
    }
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await sleep(holdMs);
    await page.mouse.up();
    return 'mouse';
  } catch (error) {
    return `failed: ${String((error && error.message) || error).slice(0, 120)}`;
  }
}

async function realKey(page, key, holdMs) {
  try {
    await page.keyboard.down(key);
    await sleep(holdMs);
    await page.keyboard.up(key);
    return true;
  } catch (error) {
    return false;
  }
}

const KEY_INFO = {
  Space: { code: 'Space', key: ' ', keyCode: 32 },
  ArrowUp: { code: 'ArrowUp', key: 'ArrowUp', keyCode: 38 },
  ArrowDown: { code: 'ArrowDown', key: 'ArrowDown', keyCode: 40 },
  ArrowLeft: { code: 'ArrowLeft', key: 'ArrowLeft', keyCode: 37 },
  ArrowRight: { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
  Enter: { code: 'Enter', key: 'Enter', keyCode: 13 },
};

// Synthetic key events dispatched on the game frame's window and document.
// Chromium ignores keyCode/which in the KeyboardEvent init dictionary, so they
// are defined on the event itself; a game that reads keyCode sees the same
// keyCode a real key press would carry.
async function syntheticKey(gameFrame, key, holdMs) {
  const info = KEY_INFO[key] || { code: key, key: String(key), keyCode: 0 };
  try {
    await gameFrame.evaluate(async (request) => {
      const build = (type) => {
        const event = new KeyboardEvent(type, {
          code: request.code,
          key: request.key,
          bubbles: true,
          cancelable: true,
          composed: true,
        });
        try {
          Object.defineProperty(event, 'keyCode', { get: () => request.keyCode });
          Object.defineProperty(event, 'which', { get: () => request.keyCode });
        } catch (error) { /* the event keeps its own value */ }
        return event;
      };
      for (const target of [window, document]) {
        try { target.dispatchEvent(build('keydown')); } catch (error) { /* the other target may still take it */ }
      }
      await new Promise((resolve) => setTimeout(resolve, request.holdMs));
      for (const target of [document, window]) {
        try { target.dispatchEvent(build('keyup')); } catch (error) { /* the other target may still take it */ }
      }
    }, { code: info.code, key: info.key, keyCode: info.keyCode, holdMs: holdMs || 110 });
    return true;
  } catch (error) {
    return false;
  }
}

// Synthetic pointer events on the game surface, only as a recorded fallback
// when the trusted pointer input did not reach the game.
async function syntheticPointer(gameFrame, viewport, holdMs) {
  try {
    await gameFrame.evaluate(async (request) => {
      const node = document.querySelector('canvas') || document.querySelector('#svgMaze') || document.body;
      const rect = node.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      const options = {
        pointerId: 41,
        pointerType: request.pointerType,
        isPrimary: true,
        button: 0,
        buttons: 1,
        clientX: x,
        clientY: y,
        bubbles: true,
        cancelable: true,
        composed: true,
      };
      for (const target of [node, window, document]) {
        try { target.dispatchEvent(new PointerEvent('pointerdown', options)); } catch (error) { /* try the next target */ }
      }
      await new Promise((resolve) => setTimeout(resolve, request.holdMs));
      for (const target of [node, window, document]) {
        try { target.dispatchEvent(new PointerEvent('pointerup', { ...options, buttons: 0 })); } catch (error) { /* try the next target */ }
      }
    }, { pointerType: viewport.hasTouch ? 'touch' : 'mouse', holdMs: holdMs || 110 });
    return true;
  } catch (error) {
    return false;
  }
}

// Clicks (or taps, on a phone profile) the first visible, enabled button in
// the game frame whose words match the pattern. Playwright's locator sends the
// trusted input; the in-frame DOM click is the recorded fallback.
async function clickMatchingButton(gameFrame, viewport, patternSource, waitMs) {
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
        let channel = '';
        try {
          if (viewport.hasTouch) {
            await node.tap({ timeout: 4000, force: true });
            channel = 'tap';
          } else {
            await node.click({ timeout: 4000, force: true });
            channel = 'click';
          }
        } catch (error) {
          await node.click({ timeout: 4000, force: true }).catch(() => {});
          channel = 'click-fallback';
        }
        if (!channel) {
          await node.evaluate((element) => {
            try { element.click(); } catch (error) { /* the pointer input may be enough */ }
          }).catch(() => {});
          channel = 'dom-click';
        }
        return {
          id: (await node.getAttribute('id').catch(() => '')) || '',
          text: text.slice(0, 90),
          className: cls.slice(0, 60),
          channel,
        };
      }
    } catch (error) {
      /* the frame may be navigating; keep trying */
    }
    await sleep(600);
  }
  return null;
}

async function pressRunProgram(gameFrame, viewport, patterns) {
  for (const pattern of patterns) {
    const source = String(pattern.source || pattern).slice(0, 120);
    try {
      const buttons = gameFrame.locator('button, .button, [role="button"], input[type="button"]');
      const count = await buttons.count();
      for (let i = 0; i < count; i += 1) {
        const node = buttons.nth(i);
        const visible = await node.isVisible().catch(() => false);
        if (!visible) continue;
        const words = ((await node.innerText().catch(() => '')) || (await node.getAttribute('value').catch(() => '')) || '').trim();
        if (!new RegExp(source, 'i').test(words)) continue;
        const disabled = await node.isDisabled().catch(() => false);
        if (disabled) continue;
        try {
          if (viewport.hasTouch) await node.tap({ timeout: 4000, force: true });
          else await node.click({ timeout: 4000, force: true });
          return { text: words.slice(0, 90), id: (await node.getAttribute('id').catch(() => '')) || '', channel: viewport.hasTouch ? 'tap' : 'click' };
        } catch (error) {
          /* try the in-frame DOM click below */
        }
      }
    } catch (error) {
      /* fall through to the DOM click */
    }
    const clicked = await gameFrame.evaluate((patternSource) => {
      const re = new RegExp(patternSource, 'i');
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
        return { text: words.slice(0, 90), id: node.id || '', channel: 'dom-click' };
      }
      return null;
    }, source).catch(() => null);
    if (clicked) return clicked;
    await sleep(250);
  }
  return null;
}

async function waitForFunctionQuiet(gameFrame, fn, timeoutMs) {
  try {
    return await gameFrame.waitForFunction(fn, null, { timeout: timeoutMs, polling: 16 });
  } catch (error) {
    return false;
  }
}

function stateOf(info) {
  return info && info.state ? info.state : null;
}

function stateChanged(before, after) {
  const a = stateOf(before);
  const b = stateOf(after);
  if (!a || !b || a.kind !== 'melonjs' || b.kind !== 'melonjs') return false;
  if (a.screen !== b.screen) return true;
  if (a.started !== b.started) return true;
  if (a.score !== b.score) return true;
  if (a.steps !== b.steps) return true;
  return false;
}

function describeState(state) {
  if (!state) return null;
  return {
    kind: state.kind,
    screen: state.screen,
    started: state.started,
    score: state.score,
    steps: state.steps,
    bird: state.bird || null,
    error: state.error || undefined,
  };
}

function inputSnapshot(audit) {
  if (!audit || !audit.input) return null;
  const input = audit.input;
  return {
    trustedKeydowns: input.trustedKeydowns,
    trustedKeyups: input.trustedKeyups,
    trustedPointers: input.trustedPointers,
    trustedTouches: input.trustedTouches,
    syntheticKeydowns: input.syntheticKeydowns,
    syntheticPointers: input.syntheticPointers,
    touchPointers: input.touchPointers,
    pointerTypes: input.pointerTypes || [],
    lastKeydown: input.lastKeydown || null,
    lastPointer: input.lastPointer || null,
    audioSourcesStarted: Number(audit.audioSourcesStarted || 0),
    mediaPlayCalls: Number(audit.mediaPlayCalls || 0),
  };
}

function inputDelta(before, after) {
  const a = before || {};
  const b = after || {};
  return {
    trustedKeydowns: (b.trustedKeydowns || 0) - (a.trustedKeydowns || 0),
    trustedKeyups: (b.trustedKeyups || 0) - (a.trustedKeyups || 0),
    trustedPointers: (b.trustedPointers || 0) - (a.trustedPointers || 0),
    trustedTouches: (b.trustedTouches || 0) - (a.trustedTouches || 0),
    syntheticKeydowns: (b.syntheticKeydowns || 0) - (a.syntheticKeydowns || 0),
    syntheticPointers: (b.syntheticPointers || 0) - (a.syntheticPointers || 0),
    touchPointers: (b.touchPointers || 0) - (a.touchPointers || 0),
    lastKeydown: b.lastKeydown || null,
    lastPointer: b.lastPointer || null,
  };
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
    combined[id] = combineStatus(viewports.desktop, viewports.iphone15promax, viewports.iphonese);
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

const REPLAY = ['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowDown'];

async function auditGame(context, viewport, candidate) {
  const started = Date.now();
  const folder = path.join(OUT, candidate.id);
  await fs.mkdir(folder, { recursive: true });
  const plan = candidate.test || {};
  let stepLabel = 'setup';
  const result = {
    schema: 'aigameria.phase8.2.real-game-validation/1',
    id: candidate.id,
    title: candidate.title,
    runtimeId: candidate.runtimeId,
    role: candidate.role || '',
    viewport: viewport.label,
    viewportName: viewport.name,
    viewportProfile: { width: viewport.width, height: viewport.height, deviceScaleFactor: viewport.deviceScaleFactor, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch },
    launchUrl: candidate.launchUrl,
    sourceRepository: candidate.sourceRepository || '',
    license: candidate.license,
    legalStatus: candidate.legalStatus,
    runtime: RUNTIMES[candidate.runtimeId] || null,
    status: 'BLOCKED',
    reason: '',
    checks: {
      load: false,
      scene_visible: false,
      game_start: false,
      input_effect: false,
      second_input_effect: false,
      progress_observed: false,
      touch_control: 'NOT_APPLICABLE',
      keyboard_control: 'NOT_APPLICABLE',
      resize: false,
      exit_to_console_tv: false,
      js_errors: false,
      failed_requests: false,
      assets: false,
      overflow: false,
      audio_expected: Boolean(candidate.audioExpected),
      audio_observed: false,
      save_expected: Boolean(candidate.saveExpected),
      save_persisted: null,
      bridge_intact: false,
    },
    pause: {
      supported: Boolean(candidate.pauseSupported),
      tested: false,
      note: candidate.pauseSupported
        ? 'Declared in the manifest; tested only where the runtime exposes a pause contract.'
        : 'Not supported by the cross-origin hosted page; reported as not supported, never faked.',
    },
    measurements: {},
    inputs: {},
    steps: [],
    audio: null,
    bridgeAudio: null,
    save: null,
    frame: null,
    resources: { requests: 0, failed: [], badResponses: [], gameOrigin: '' },
    errors: [],
    consoleLog: [],
    notes: [],
    evidence: [],
    trace: '',
    duration_ms: 0,
  };
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const pageErrors = [];
  const consoleLines = [];
  const failedRequests = [];
  const badResponses = [];
  const requestLog = [];
  let gameOrigin = '';
  page.on('pageerror', (error) => {
    pageErrors.push(`pageerror: ${String((error && error.message) || error).slice(0, 240)}`);
  });
  page.on('console', (message) => {
    const location = message.location();
    const url = location && location.url ? location.url : '';
    const line = `[${message.type()}] ${message.text().slice(0, 300)}${url ? ` (${url.slice(0, 140)})` : ''}`;
    consoleLines.push(line);
    if (message.type() === 'error' && !url.includes('/favicon.ico')) {
      pageErrors.push(`console: ${message.text().slice(0, 240)}${url ? ` (${url.slice(0, 140)})` : ''}`);
    }
  });
  page.on('request', (request) => {
    requestLog.push({ url: request.url().slice(0, 220), type: request.resourceType() });
  });
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (url.includes('/favicon.ico')) return;
    failedRequests.push({
      url: url.slice(0, 220),
      type: request.resourceType(),
      error: String((request.failure() && request.failure().errorText) || 'failed').slice(0, 120),
      phase: stepLabel,
      atMs: Date.now() - started,
    });
  });
  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('/favicon.ico')) return;
    if (response.status() >= 400) badResponses.push({ url: url.slice(0, 220), status: response.status(), phase: stepLabel, atMs: Date.now() - started });
  });

  try {
    await page.goto(`${BASE}/universal-runtime.html`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForFunction(() => window.__runtimeBridge && window.__runtimeBridge.ready === true, null, { timeout: 35000 });
    const launcher = await readLauncher(page);
    result.launcher = launcher;
    result.checks.manifest = launcher.integrity ? String(launcher.integrity.status) : 'MISSING';
    result.evidence.push(await writeShot(folder, `${viewport.label}-launcher.png`, await page.screenshot()));
    result.measurements.launcher = {
      registry: launcher.registry,
      integrity: launcher.integrity,
      upstream: launcher.upstream ? { status: launcher.upstream.status, note: launcher.upstream.note, mismatches: launcher.upstream.mismatches || [] } : null,
    };
    const registryErrors = (launcher.registry && launcher.registry.errors) || [];
    if (!launcher.ready || result.checks.manifest === 'FAIL' || (launcher.registry && launcher.registry.ok === false)) {
      result.status = 'BLOCKED';
      result.reason = !launcher.ready
        ? `the launcher did not become ready: ${(launcher.errors || []).join('; ')}`
        : result.checks.manifest === 'FAIL'
          ? 'the served manifest does not match the pinned integrity digest'
          : `the manifest did not validate: ${registryErrors.join('; ')}`;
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
    stepLabel = 'wait-frame';
    result.steps.push({ step: 'play-clicked', at: new Date().toISOString() });
    await blurLauncher(page);

    const frameEl = page.locator('#universalRuntime iframe.rt-frame').first();
    await frameEl.waitFor({ state: 'visible', timeout: 15000 });
    const bridgeState = await waitForBridgeLoaded(page, 50000);
    result.measurements.bridge = bridgeState ? bridgeState.bridge : null;
    let gameFrame = await waitForContentFrame(frameEl, 30000);
    const frameUrl = gameFrame ? gameFrame.url() : '';
    gameOrigin = (() => {
      try { return new URL(frameUrl).origin; } catch (error) { return ''; }
    })();
    const errorPage = /^chrome-error:/.test(frameUrl) || /^chrome:\/\/chromewebdata/.test(frameUrl);
    result.frame = { url: frameUrl, origin: gameOrigin, errorPage };
    result.resources.gameOrigin = gameOrigin;
    if (gameFrame && !errorPage) {
      try {
        await gameFrame.waitForFunction(() => document.readyState === 'complete', null, { timeout: 15000 });
      } catch (error) { /* readyState stayed partial; recorded below */ }
    }
    result.checks.load = Boolean(gameFrame && !errorPage);
    if (!gameFrame || errorPage) {
      result.status = 'NOT_PLAYABLE';
      result.reason = errorPage
        ? `the hosted page refused to load in the frame (${frameUrl || 'no frame URL'})`
        : 'the game frame did not attach inside the bridge';
      return result;
    }
    await sleep(plan.settledMs || 900);

    const frameShot = async () => frameEl.screenshot({ timeout: 25000 }).catch(() => null);
    const baseInfo = await readGameFrame(gameFrame, plan);
    const baseInstance = baseInfo && baseInfo.frameInstance ? baseInfo.frameInstance : '';
    // The launcher's own page at this viewport. The game's own document inside
    // the cross-origin frame is measured separately (its own scrollbars are the
    // game's page, not AIGAMERIA's launcher or frame box).
    const baseLauncher = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    })).catch(() => null);
    result.measurements.baseLauncher = baseLauncher;
    const shot0 = await frameShot();
    const picture = shot0 ? pictureStats(shot0) : null;
    result.measurements.picture = picture;
    result.measurements.base = baseInfo
      ? {
        title: baseInfo.title,
        readyState: baseInfo.readyState,
        innerWidth: baseInfo.innerWidth,
        innerHeight: baseInfo.innerHeight,
        overflowX: baseInfo.overflowX,
        overflowY: baseInfo.overflowY,
        textLength: baseInfo.textLength,
        svgLength: baseInfo.svgLength,
        canvases: baseInfo.canvases,
        images: baseInfo.images,
        storageKeys: baseInfo.storageKeys,
        state: describeState(baseInfo.state),
        frameInstance: baseInstance,
        auditPresent: Boolean(baseInfo.audit),
      }
      : baseInfo;
    if (!baseInfo || baseInfo.error) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `the game frame could not be read: ${baseInfo && baseInfo.error ? baseInfo.error : 'no frame'}`;
      result.errors.push(String((baseInfo && baseInfo.error) || 'no frame'));
      return result;
    }
    result.checks.manifest = result.checks.manifest || 'MISSING';
    result.checks.bridge_intact = (() => {
      const launches = result.measurements.bridge ? Number(result.measurements.bridge.launches || 0) : 0;
      return launches === 1;
    })();
    result.inputs.base = inputSnapshot(baseInfo.audit);
    if (!baseInfo.audit) {
      result.notes.push('The Phase 8.2 instrumentation was not present in the game frame; input channel counts are unavailable for this run.');
    }
    const rendered = Boolean(picture && picture.nonBlankRatio >= 0.02 && picture.colors >= 3);
    result.checks.scene_visible = rendered && Boolean(baseInfo.title || baseInfo.textLength || baseInfo.svgLength || baseInfo.canvases.length);
    if (shot0) result.evidence.push(await writeShot(folder, `${viewport.label}-before-input.png`, shot0));
    const motionFrames = await countMotionFrames(gameFrame);
    result.measurements.motion = { frames: motionFrames };

    if (!rendered) {
      result.status = 'NOT_PLAYABLE';
      result.reason = 'the frame produced no rendered picture (blank or flat)';
      return result;
    }

    // ---------- the game's own idle motion, sampled before any input ----------
    stepLabel = 'idle';
    const idleSamples = [];
    let lastShot = shot0;
    let lastInfo = baseInfo;
    const idleCount = Math.max(2, Number(plan.idleSamples || 3));
    for (let i = 0; i < idleCount; i += 1) {
      await sleep(Number(plan.idleIntervalMs || 300));
      const next = await frameShot();
      const nextInfo = await readGameFrame(gameFrame, plan);
      if (next && lastShot) idleSamples.push(diffStats(lastShot, next));
      if (next) lastShot = next;
      if (nextInfo && !nextInfo.error) lastInfo = nextInfo;
    }
    const idleMax = idleSamples.reduce((max, one) => Math.max(max, one.diffRatio), 0);
    const idleMean = idleSamples.length ? idleSamples.reduce((sum, one) => sum + one.diffRatio, 0) / idleSamples.length : 0;
    const idleThreshold = Math.max(0.0015, idleMax * 1.2);
    result.measurements.idle = { samples: idleSamples, max: idleMax, mean: Math.round(idleMean * 10000) / 10000, threshold: idleThreshold };
    const preInputInfo = lastInfo;

    // ---------- input round 1: the real start input ----------
    stepLabel = 'round-1';
    const beforeInput = inputSnapshot(preInputInfo.audit);
    let startChannel = '';
    let round1 = { step: 'input-round-1', channel: '', detail: {} };
    if (plan.kind === 'melonjs') {
      const point = await surfacePoint(frameEl, gameFrame);
      round1.detail.point = point ? { x: point.x, y: point.y, inner: point.inner } : null;
      if (!point) {
        result.status = 'NOT_PLAYABLE';
        result.reason = 'the game surface (canvas) could not be located in the frame';
        return result;
      }
      const pointerChannel = await realPointer(page, cdp, viewport, point, plan.pressHoldMs || 110);
      round1.detail.pointer = pointerChannel;
      await sleep(450);
      let after = await readGameFrame(gameFrame, plan);
      if (!stateChanged(preInputInfo, after) && plan.keyboard) {
        await blurLauncher(page);
        const key = await realKey(page, 'Space', plan.pressHoldMs || 110);
        round1.detail.keyboard = key;
        await sleep(450);
        after = await readGameFrame(gameFrame, plan);
      }
      if (!stateChanged(preInputInfo, after)) {
        const synthetic = await syntheticKey(gameFrame, 'Space', plan.pressHoldMs || 110);
        round1.detail.synthetic = synthetic;
        await sleep(450);
        after = await readGameFrame(gameFrame, plan);
      }
      startChannel = `pointer(${pointerChannel})`;
      round1.channel = startChannel;
      await sleep(350);
      const shotR1 = await frameShot();
      const infoR1 = await readGameFrame(gameFrame, plan);
      const diff1 = lastShot && shotR1 ? diffStats(lastShot, shotR1) : null;
      const text1 = normalizeText(infoR1 && infoR1.text);
      const svg1 = infoR1 && typeof infoR1.svgLength === 'number' ? infoR1.svgLength : 0;
      const domChanged1 = text1 !== normalizeText(preInputInfo.text) || svg1 !== preInputInfo.svgLength;
      const stateChange1 = stateChanged(preInputInfo, infoR1);
      const pictureChange1 = Boolean(diff1 && diff1.diffRatio > idleThreshold);
      const delta1 = inputDelta(beforeInput, inputSnapshot(infoR1 && infoR1.audit));
      round1.detail.input = delta1;
      result.inputs.round1 = { before: beforeInput, after: inputSnapshot(infoR1 && infoR1.audit), delta: delta1 };
      result.measurements.round1 = { diff: diff1, domChanged: domChanged1, textChanged: text1 !== normalizeText(preInputInfo.text), stateChanged: stateChange1, pictureChanged: pictureChange1, stateBefore: describeState(preInputInfo.state), stateAfter: describeState(infoR1 && infoR1.state) };
      if (shotR1) result.evidence.push(await writeShot(folder, `${viewport.label}-after-start-input.png`, shotR1));
      result.checks.input_effect = Boolean(stateChange1 || pictureChange1 || domChanged1);
      result.checks.game_start = Boolean(stateChange1 || pictureChange1 || domChanged1);
      result.steps.push(round1);
      const instanceAfterStart = infoR1 && infoR1.frameInstance ? infoR1.frameInstance : '';
      result.checks.bridge_intact = result.checks.bridge_intact && instanceAfterStart === baseInstance;
      if (!result.checks.input_effect) {
        result.status = 'NOT_PLAYABLE';
        result.reason = 'real input was delivered but neither the game state, the rendered picture nor the game DOM changed';
        return result;
      }
      if (!result.checks.bridge_intact) {
        result.status = 'PARTIAL';
        result.reason = 'the game frame was reloaded or re-launched during the run, so the measured state cannot be attributed to the input alone';
        return result;
      }

      // ---------- input round 2: the flap after the game's own start ----------
      stepLabel = 'round-2';
      // The game's own state decides when it begins playing; the position of its
      // sprite is then sampled every animation frame inside the frame, so the
      // rise caused by the real second input is measured at the game's own
      // frame rate rather than at the probe's round-trip rate.
      const shotBeforeB = await frameShot();
      if (shotBeforeB) result.evidence.push(await writeShot(folder, `${viewport.label}-before-second-input.png`, shotBeforeB));
      await gameFrame.evaluate(() => {
        window.__phase82Bird = [];
        window.__phase82Start = performance.now();
        const tick = () => {
          try {
            if (window.me && window.me.state) {
              const me = window.me;
              const current = me.state.current();
              if (current && current.bird && current.bird.pos) {
                window.__phase82Bird.push({
                  t: Math.round(performance.now() - window.__phase82Start),
                  y: Math.round(Number(current.bird.pos.y) * 10) / 10,
                  collided: Boolean(current.bird.collided),
                  screen: me.state.isCurrent(me.state.PLAY) ? 'play' : me.state.isCurrent(me.state.GAME_OVER) ? 'game-over' : me.state.isCurrent(me.state.MENU) ? 'menu' : 'other',
                });
              }
            }
          } catch (error) { /* the sampler keeps going */ }
          if (performance.now() - window.__phase82Start < 6000) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }).catch(() => {});
      const ready = await waitForFunctionQuiet(gameFrame, () => Boolean(window.game && window.game.data && window.game.data.start === true), plan.readyTimeoutMs || 5000);
      const round2 = { step: 'input-round-2', channel: '', detail: { readyForSecondInput: Boolean(ready) } };
      const quickInput = async () => gameFrame.evaluate(() => {
        const pit = window.__phase8Audit;
        if (!pit || !pit.input) return null;
        return {
          trustedKeydowns: pit.input.trustedKeydowns,
          trustedPointers: pit.input.trustedPointers,
          trustedKeys: pit.input.trustedKeydowns,
          syntheticKeydowns: pit.input.syntheticKeydowns,
          syntheticPointers: pit.input.syntheticPointers,
          lastKeydown: pit.input.lastKeydown || null,
          lastPointer: pit.input.lastPointer || null,
          audioSourcesStarted: Number(pit.audioSourcesStarted || 0),
          mediaPlayCalls: Number(pit.mediaPlayCalls || 0),
        };
      }).catch(() => null);
      if (ready) {
        const beforeQuick = await quickInput();
        if (viewport.hasTouch) {
          const point = await surfacePoint(frameEl, gameFrame);
          if (point) {
            try {
              await cdp.send('Input.dispatchTouchEvent', {
                type: 'touchStart',
                touchPoints: [{ x: point.x, y: point.y, radiusX: 4, radiusY: 4, force: 1, id: 1 }],
              });
            } catch (error) {
              round2.detail.touchError = String((error && error.message) || error).slice(0, 120);
            }
          }
          await gameFrame.evaluate(() => { if (window.__phase82Bird) window.__phase82Bird.push({ mark: 'input' }); }).catch(() => {});
          await sleep(55);
          try {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          } catch (error) { /* the pointer may already be up */ }
          round2.channel = 'touch';
        } else {
          await blurLauncher(page);
          // The cross-origin frame must be the focused frame for the browser's
          // own keyboard press to reach it in headless Chromium: focus the
          // iframe element, its body and its window, and record the focus.
          try { await frameEl.focus({ timeout: 2000 }); } catch (error) { /* not focusable here */ }
          try { await gameFrame.locator('body').focus({ timeout: 2000 }); } catch (error) { /* the body keeps its own focus */ }
          await gameFrame.evaluate(() => { try { window.focus(); } catch (error) { /* focus is a hint */ } }).catch(() => {});
          round2.detail.focusBeforeKey = await gameFrame.evaluate(() => document.hasFocus()).catch(() => null);
          try {
            await page.keyboard.down('Space');
          } catch (error) {
            round2.detail.keyError = String((error && error.message) || error).slice(0, 120);
          }
          await gameFrame.evaluate(() => { if (window.__phase82Bird) window.__phase82Bird.push({ mark: 'input' }); }).catch(() => {});
          await sleep(60);
          try {
            await page.keyboard.up('Space');
          } catch (error) { /* the key may already be up */ }
          round2.channel = 'keyboard';
        }
        await sleep(120);
        const afterQuick = await quickInput();
        const delivered = inputDelta(beforeQuick, afterQuick);
        round2.detail.deliveredBy = delivered;
        const trustedDelivered = Boolean(
          beforeQuick && afterQuick &&
          (viewport.hasTouch ? delivered.trustedPointers > 0 : delivered.trustedKeydowns > 0)
        );
        if (!trustedDelivered && beforeQuick) {
          // the trusted input did not reach the frame; the synthetic event is
          // the recorded fallback and the channel is named after it
          if (viewport.hasTouch) {
            await syntheticPointer(gameFrame, viewport, 60);
            round2.channel = `${round2.channel}+synthetic`;
          } else {
            await syntheticKey(gameFrame, 'Space', 80);
            round2.channel = `${round2.channel}+synthetic`;
          }
          await sleep(80);
        }
        await sleep(170);
        const samples = await gameFrame.evaluate(() => window.__phase82Bird || []).catch(() => []);
        const afterB = await readGameFrame(gameFrame, plan);
        const shotAfterB = await frameShot();
        const markerAt = samples.findIndex((one) => one && one.mark === 'input');
        const preSamples = markerAt > 0 ? samples.slice(0, markerAt).filter((one) => one && typeof one.y === 'number') : [];
        const postSamples = (markerAt >= 0 ? samples.slice(markerAt + 1) : samples).filter((one) => one && typeof one.y === 'number');
        const lastPre = preSamples.length ? preSamples[preSamples.length - 1] : null;
        const lastPost = postSamples.length ? postSamples[postSamples.length - 1] : null;
        const seq = lastPre && postSamples.length ? [lastPre, ...postSamples] : postSamples;
        let maxDrop = 0;
        let dropAt = null;
        for (let i = 1; i < seq.length; i += 1) {
          const drop = seq[i - 1].y - seq[i].y;
          if (drop > maxDrop) {
            maxDrop = drop;
            dropAt = { fromY: seq[i - 1].y, toY: seq[i].y, atMs: seq[i].t };
          }
        }
        let preMaxDrop = 0;
        for (let i = 1; i < preSamples.length; i += 1) {
          preMaxDrop = Math.max(preMaxDrop, preSamples[i - 1].y - preSamples[i].y);
        }
        const birdMovedUp = maxDrop >= 8 && maxDrop > preMaxDrop;
        const collidedBeforeInput = lastPre ? Boolean(lastPre.collided) : null;
        const stateChangedB = Boolean(lastPre && lastPost && (lastPre.screen !== lastPost.screen || lastPre.collided !== lastPost.collided));
        const diffB = shotBeforeB && shotAfterB ? diffStats(shotBeforeB, shotAfterB) : null;
        const afterBInput = inputSnapshot(afterB && afterB.audit);
        const deltaB = inputDelta(beforeQuick, afterBInput);
        const audioStarted = Boolean(
          beforeQuick && afterBInput &&
          ((afterBInput.audioSourcesStarted || 0) > (beforeQuick.audioSourcesStarted || 0) || (afterBInput.mediaPlayCalls || 0) > (beforeQuick.mediaPlayCalls || 0))
        );
        const pictureChangedB = Boolean(diffB && diffB.diffRatio > idleThreshold);
        round2.detail.input = deltaB;
        round2.detail.samples = {
          count: samples.length,
          preCount: preSamples.length,
          postCount: postSamples.length,
          maxDrop: Math.round(maxDrop * 10) / 10,
          preMaxDrop: Math.round(preMaxDrop * 10) / 10,
          dropAt,
          collidedBeforeInput,
          first: seq.slice(0, 3),
          last: seq.slice(-3),
        };
        round2.detail.after = describeState(afterB && afterB.state);
        round2.detail.flap = { birdMovedUp, stateChanged: stateChangedB, audioStarted, pictureChanged: pictureChangedB };
        result.inputs.round2 = { before: beforeQuick, after: afterBInput, delta: deltaB };
        result.measurements.round2 = {
          diff: diffB,
          samples: round2.detail.samples,
          birdMovedUp,
          stateChanged: stateChangedB,
          audioStarted,
          pictureChanged: pictureChangedB,
          readyForSecondInput: true,
          stateAfter: describeState(afterB && afterB.state),
        };
        if (shotAfterB) result.evidence.push(await writeShot(folder, `${viewport.label}-after-second-input.png`, shotAfterB));
        result.checks.second_input_effect = Boolean(birdMovedUp || stateChangedB || audioStarted);
        result.checks.progress_observed = Boolean(birdMovedUp || stateChangedB || audioStarted);
        if (viewport.hasTouch) result.checks.touch_control = deltaB.trustedPointers > 0 ? (result.checks.second_input_effect ? 'PASS' : 'FAIL') : 'FAIL';
        else result.checks.keyboard_control = deltaB.trustedKeydowns > 0 ? (result.checks.second_input_effect ? 'PASS' : 'FAIL') : 'FAIL';
        result.checks.bridge_intact = result.checks.bridge_intact && ((afterB && afterB.frameInstance) || '') === baseInstance;
        result.steps.push(round2);
      } else {
        round2.detail.note = 'the game did not reach its playing state in time for the second input';
        result.steps.push(round2);
        result.checks.second_input_effect = false;
        result.checks.progress_observed = false;
        if (viewport.hasTouch) result.checks.touch_control = 'FAIL';
        else result.checks.keyboard_control = 'FAIL';
        result.measurements.round2 = { readyForSecondInput: false };
      }
    } else if (plan.kind === 'dom-buttons') {
      const firstPattern = (plan.firstClick || plan.buttonPattern).source || String(plan.firstClick || plan.buttonPattern);
      const beforeTextHash = preInputInfo.textHash;
      const beforeSvgHash = preInputInfo.svgHash;
      // a real pointer click/tap on the game's first button: this is the game's
      // own first gesture, and a game may open its own sound dialog on it
      const clicked = await clickMatchingButton(gameFrame, viewport, firstPattern, plan.waitForPatternMs || 20000);
      await sleep(plan.settleMs || 800);
      const dialogButton = await clickMatchingButton(gameFrame, viewport, 'enable audio|disable audio', 3000);
      if (dialogButton) await sleep(500);
      const startClick = dialogButton ? await clickMatchingButton(gameFrame, viewport, firstPattern, 1200) : clicked;
      await sleep(plan.settleMs || 800);
      const second = dialogButton ? null : await clickMatchingButton(gameFrame, viewport, String(plan.buttonPattern.source || plan.buttonPattern), 1500);
      const shotR1 = await frameShot();
      const infoR1 = await readGameFrame(gameFrame, plan);
      const diff1 = lastShot && shotR1 ? diffStats(lastShot, shotR1) : null;
      const textChanged1 = Boolean(infoR1 && !infoR1.error && infoR1.textHash !== beforeTextHash);
      const svgChanged1 = Boolean(infoR1 && !infoR1.error && infoR1.svgHash !== beforeSvgHash);
      const domChanged1 = textChanged1 || svgChanged1;
      const pictureChange1 = Boolean(diff1 && diff1.diffRatio > idleThreshold);
      round1.channel = startClick ? startClick.channel || 'dom-click' : '';
      round1.detail = { first: clicked, dialogButton, start: startClick, second };
      const delta1 = inputDelta(beforeInput, inputSnapshot(infoR1 && infoR1.audit));
      result.inputs.round1 = { before: beforeInput, after: inputSnapshot(infoR1 && infoR1.audit), delta: delta1 };
      result.measurements.round1 = {
        diff: diff1,
        domChanged: domChanged1,
        textChanged: textChanged1,
        svgChanged: svgChanged1,
        pictureChanged: pictureChange1,
        dialogButton: dialogButton || null,
      };
      if (shotR1) result.evidence.push(await writeShot(folder, `${viewport.label}-after-start-input.png`, shotR1));
      result.checks.input_effect = Boolean(domChanged1 || pictureChange1);
      result.checks.game_start = Boolean(domChanged1 || pictureChange1);
      result.steps.push(round1);
      if (viewport.hasTouch) result.checks.touch_control = startClick && result.checks.input_effect ? 'PASS' : 'FAIL';
      if (!result.checks.input_effect) {
        result.status = 'NOT_PLAYABLE';
        result.reason = 'real input was delivered but neither the game DOM nor the rendered picture changed';
        return result;
      }
      result.checks.bridge_intact = result.checks.bridge_intact && (((infoR1 && infoR1.frameInstance) || '') === baseInstance);
      // the second click: the game's next action ("stoke fire" is on its own
      // 10 s cooldown after the fire was lit, so wait for it to be enabled)
      const clicked2 = await clickMatchingButton(gameFrame, viewport, String(plan.buttonPattern.source || plan.buttonPattern), 15000);
      await sleep(plan.settleMs || 800);
      const shotR2 = await frameShot();
      const infoR2 = await readGameFrame(gameFrame, plan);
      const diff2 = shotR1 && shotR2 ? diffStats(shotR1, shotR2) : null;
      const textChanged2 = Boolean(infoR2 && !infoR2.error && infoR2.textHash !== (infoR1 && infoR1.textHash));
      const svgChanged2 = Boolean(infoR2 && !infoR2.error && infoR2.svgHash !== (infoR1 && infoR1.svgHash));
      const domChanged2 = textChanged2 || svgChanged2;
      const pictureChange2 = Boolean(diff2 && diff2.diffRatio > idleThreshold);
      const delta2 = inputDelta(inputSnapshot(infoR1 && infoR1.audit), inputSnapshot(infoR2 && infoR2.audit));
      const round2 = { step: 'input-round-2', channel: clicked2 ? clicked2.channel || 'dom-click' : '', detail: { second: clicked2, input: delta2 } };
      result.inputs.round2 = { before: inputSnapshot(infoR1 && infoR1.audit), after: inputSnapshot(infoR2 && infoR2.audit), delta: delta2 };
      result.measurements.round2 = {
        diff: diff2,
        domChanged: domChanged2,
        textChanged: textChanged2,
        svgChanged: svgChanged2,
        pictureChanged: pictureChange2,
      };
      if (shotR2) result.evidence.push(await writeShot(folder, `${viewport.label}-after-second-input.png`, shotR2));
      result.checks.second_input_effect = Boolean(domChanged2 || pictureChange2);
      result.checks.progress_observed = Boolean(result.checks.second_input_effect);
      result.steps.push(round2);
      result.checks.bridge_intact = result.checks.bridge_intact && (((infoR2 && infoR2.frameInstance) || '') === baseInstance);
      if (viewport.hasTouch) result.checks.touch_control = result.checks.touch_control === 'PASS' && result.checks.second_input_effect ? 'PASS' : 'FAIL';
      if (result.checks.audio_expected) {
        result.audio = audioFromFrame(infoR2 || infoR1);
        result.checks.audio_observed = audioObserved(result.audio);
      }
    } else if (plan.kind === 'blockly') {
      const surface = await surfacePoint(frameEl, gameFrame);
      if (surface) round1.detail.point = { x: surface.x, y: surface.y };
      await blurLauncher(page);
      const ran = await pressRunProgram(gameFrame, viewport, plan.runButtons || [/run program/i]);
      await sleep(plan.settleMs || 700);
      const shotR1 = await frameShot();
      const infoR1 = await readGameFrame(gameFrame, plan);
      const diff1 = lastShot && shotR1 ? diffStats(lastShot, shotR1) : null;
      const svgChanged1 = Boolean(infoR1 && infoR1.svgHash !== preInputInfo.svgHash);
      const textChanged1 = Boolean(infoR1 && infoR1.textHash !== preInputInfo.textHash);
      const domChanged1 = svgChanged1 || textChanged1;
      const pictureChange1 = Boolean(diff1 && diff1.diffRatio > idleThreshold);
      round1.channel = ran ? ran.channel || 'dom-click' : '';
      round1.detail.run = ran;
      const delta1 = inputDelta(beforeInput, inputSnapshot(infoR1 && infoR1.audit));
      result.inputs.round1 = { before: beforeInput, after: inputSnapshot(infoR1 && infoR1.audit), delta: delta1 };
      result.measurements.round1 = { diff: diff1, domChanged: domChanged1, textChanged: textChanged1, svgChanged: svgChanged1, pictureChanged: pictureChange1 };
      if (shotR1) result.evidence.push(await writeShot(folder, `${viewport.label}-after-start-input.png`, shotR1));
      result.checks.input_effect = Boolean(domChanged1 || pictureChange1);
      result.checks.game_start = Boolean(domChanged1 || pictureChange1);
      result.steps.push(round1);
      if (viewport.hasTouch) result.checks.touch_control = ran && (ran.channel === 'tap' || ran.channel === 'click') ? (result.checks.input_effect ? 'PASS' : 'FAIL') : 'NOT_APPLICABLE';
      if (!result.checks.input_effect) {
        result.status = 'NOT_PLAYABLE';
        result.reason = 'real input was delivered but neither the rendered maze nor the rendered picture changed';
        return result;
      }
      result.checks.bridge_intact = result.checks.bridge_intact && (((infoR1 && infoR1.frameInstance) || '') === baseInstance);
      const ran2 = await pressRunProgram(gameFrame, viewport, plan.runButtons || [/run program/i]);
      await sleep(plan.settleMs || 700);
      const shotR2 = await frameShot();
      const infoR2 = await readGameFrame(gameFrame, plan);
      const svgChanged2 = Boolean(infoR2 && infoR2.svgHash !== (infoR1 && infoR1.svgHash));
      const textChanged2 = Boolean(infoR2 && infoR2.textHash !== (infoR1 && infoR1.textHash));
      const diff2 = shotR1 && shotR2 ? diffStats(shotR1, shotR2) : null;
      const domChanged2 = svgChanged2 || textChanged2;
      const pictureChange2 = Boolean(diff2 && diff2.diffRatio > idleThreshold);
      const delta2 = inputDelta(inputSnapshot(infoR1 && infoR1.audit), inputSnapshot(infoR2 && infoR2.audit));
      const round2 = { step: 'input-round-2', channel: ran2 ? ran2.channel || 'dom-click' : '', detail: { run: ran2, input: delta2 } };
      result.inputs.round2 = { before: inputSnapshot(infoR1 && infoR1.audit), after: inputSnapshot(infoR2 && infoR2.audit), delta: delta2 };
      result.measurements.round2 = { diff: diff2, domChanged: domChanged2, textChanged: textChanged2, svgChanged: svgChanged2, pictureChanged: pictureChange2 };
      if (shotR2) result.evidence.push(await writeShot(folder, `${viewport.label}-after-second-input.png`, shotR2));
      result.checks.second_input_effect = Boolean(domChanged2 || pictureChange2);
      result.checks.progress_observed = Boolean(result.checks.second_input_effect);
      result.steps.push(round2);
      result.checks.bridge_intact = result.checks.bridge_intact && (((infoR2 && infoR2.frameInstance) || '') === baseInstance);
    }

    // ---------- resize ----------
    stepLabel = 'resize';
    try {
      const beforeResize = await readGameFrame(gameFrame, plan);
      const frameBoxBefore = await frameEl.boundingBox().catch(() => null);
      await page.setViewportSize(viewport.resize);
      await sleep(plan.resizeWaitMs || 900);
      const afterResize = await readGameFrame(gameFrame, plan);
      const frameBoxAfter = await frameEl.boundingBox().catch(() => null);
      const resizeShot = await frameShot();
      const resizePicture = resizeShot ? pictureStats(resizeShot) : null;
      const surfaceBefore = beforeResize && beforeResize.surface ? beforeResize.surface : null;
      const surfaceAfter = afterResize && afterResize.surface ? afterResize.surface : null;
      const surfaceChanged = Boolean(surfaceBefore && surfaceAfter && (surfaceBefore.cssW !== surfaceAfter.cssW || surfaceBefore.cssH !== surfaceAfter.cssH || surfaceBefore.x !== surfaceAfter.x || surfaceBefore.y !== surfaceAfter.y));
      const surfaceFits = Boolean(surfaceAfter && surfaceAfter.x >= -1 && surfaceAfter.y >= -1 && surfaceAfter.x + surfaceAfter.cssW <= afterResize.innerWidth + 1 && surfaceAfter.y + surfaceAfter.cssH <= afterResize.innerHeight + 1);
      const frameBoxChanged = Boolean(frameBoxBefore && frameBoxAfter && (Math.round(frameBoxBefore.width) !== Math.round(frameBoxAfter.width) || Math.round(frameBoxBefore.height) !== Math.round(frameBoxAfter.height)));
      const frameBoxFits = Boolean(frameBoxAfter && frameBoxAfter.x >= -1 && frameBoxAfter.y >= -1 && frameBoxAfter.x + frameBoxAfter.width <= viewport.resize.width + 1 && frameBoxAfter.y + frameBoxAfter.height <= viewport.resize.height + 1);
      const launcherAfter = await page.evaluate(() => {
        const exit = document.querySelector('[data-rt-exit]');
        const exitRect = exit ? exit.getBoundingClientRect() : null;
        return {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          exitVisible: Boolean(exitRect && exitRect.width > 0 && exitRect.height > 0 && exitRect.left >= -1 && exitRect.right <= window.innerWidth + 1),
        };
      }).catch(() => null);
      const stillRendered = Boolean(resizePicture && resizePicture.nonBlankRatio >= 0.02 && resizePicture.colors >= 3);
      result.measurements.resize = {
        viewport: viewport.resize,
        before: beforeResize ? { innerWidth: beforeResize.innerWidth, innerHeight: beforeResize.innerHeight, frameBox: frameBoxBefore, surface: surfaceBefore, overflowX: beforeResize.overflowX, frameContentOverflowX: beforeResize.overflowX, frameContentOverflowY: beforeResize.overflowY } : null,
        after: afterResize ? { innerWidth: afterResize.innerWidth, innerHeight: afterResize.innerHeight, frameBox: frameBoxAfter, surface: surfaceAfter, overflowX: afterResize.overflowX, frameContentOverflowX: afterResize.overflowX, frameContentOverflowY: afterResize.overflowY } : null,
        launcher: launcherAfter,
        frameBoxChanged,
        frameBoxFits,
        viewportChanged: Boolean(beforeResize && afterResize && beforeResize.innerWidth !== afterResize.innerWidth),
        surfaceChanged,
        surfaceFits,
        stillRendered,
        picture: resizePicture,
      };
      if (resizeShot) result.evidence.push(await writeShot(folder, `${viewport.label}-after-resize.png`, resizeShot));
      result.checks.resize = Boolean(afterResize && !afterResize.error && frameBoxChanged && frameBoxFits && launcherAfter && launcherAfter.overflowX <= 1 && launcherAfter.exitVisible && stillRendered);
      if (afterResize && !afterResize.error) {
        result.checks.bridge_intact = result.checks.bridge_intact && (((afterResize.frameInstance) || '') === baseInstance);
      }
    } catch (error) {
      result.checks.resize = false;
      result.measurements.resize = { error: String((error && error.message) || error).slice(0, 200) };
    }

    // ---------- audio ----------
    const finalInfo = await readGameFrame(gameFrame, plan);
    const pit = finalInfo && !finalInfo.error ? finalInfo.audit : null;
    const bridgeNow = await readBridge(page);
    result.bridgeAudio = bridgeNow ? bridgeNow.bridgeAudio || null : null;
    result.audio = audioFromFrame(finalInfo);
    result.checks.audio_observed = result.checks.audio_expected ? audioObserved(result.audio) : false;
    if (finalInfo && pit) {
      result.measurements.audio = {
        contexts: pit.audioContexts,
        running: pit.audioRunning,
        states: pit.audioStates,
        sourcesStarted: pit.audioSourcesStarted,
        mediaPlayCalls: pit.mediaPlayCalls,
        mediaPlayResolved: pit.mediaPlayResolved,
        mediaPlayRejected: pit.mediaPlayRejected,
        errors: pit.errors || [],
        frameErrors: pit.errors || [],
      };
    }

    // ---------- save persistence across a bridge Restart ----------
    const keysBefore = finalInfo && Array.isArray(finalInfo.storageKeys) ? finalInfo.storageKeys.slice() : [];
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
          const after = await readGameFrame(newFrame, plan);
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

    // ---------- overflow ----------
    try {
      const launcherOverflow = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        exitVisible: (() => {
          const node = document.querySelector('[data-rt-exit]');
          if (!node) return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.left >= -1 && rect.right <= window.innerWidth + 1;
        })(),
      }));
      const frameOverflow = await readGameFrame(gameFrame, plan);
      const frameBoxNow = await frameEl.boundingBox().catch(() => null);
      const frameBoxFits = Boolean(frameBoxNow && frameBoxNow.x >= -1 && frameBoxNow.y >= -1 && frameBoxNow.x + frameBoxNow.width <= launcherOverflow.innerWidth + 1 && frameBoxNow.y + frameBoxNow.height <= launcherOverflow.innerHeight + 1);
      const surfaceNow = frameOverflow && frameOverflow.surface ? frameOverflow.surface : null;
      result.measurements.overflow = {
        baseLauncher,
        launcher: launcherOverflow,
        frameBox: frameBoxNow,
        frameBoxFits,
        surface: surfaceNow,
        // The game's own page inside the cross-origin frame is the game's
        // document: its own scrollbars are recorded here, not counted against
        // the launcher's or the frame box's layout.
        frameContent: frameOverflow && !frameOverflow.error
          ? { innerWidth: frameOverflow.innerWidth, innerHeight: frameOverflow.innerHeight, scrollWidth: frameOverflow.scrollWidth, scrollHeight: frameOverflow.scrollHeight, overflowX: frameOverflow.overflowX, overflowY: frameOverflow.overflowY }
          : null,
      };
      result.checks.overflow = Boolean(
        baseLauncher && baseLauncher.overflowX <= 1 &&
        launcherOverflow.overflowX <= 1 && launcherOverflow.exitVisible &&
        frameBoxFits && frameOverflow && !frameOverflow.error && surfaceNow
      );
    } catch (error) {
      result.checks.overflow = false;
      result.measurements.overflow = { error: String((error && error.message) || error).slice(0, 200) };
    }

    // ---------- clean exit back to Console TV ----------
    stepLabel = 'exit';
    try {
      const exitButton = page.locator('[data-rt-exit]').first();
      await exitButton.waitFor({ state: 'visible', timeout: 8000 });
      try {
        await exitButton.click({ timeout: 4000 });
      } catch (error) {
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
      result.checks.exit_to_console_tv = /\/console-tv\.html/.test(exitState.url) && (exitState.makerCards > 0 || exitState.view === 'makers');
      const exitShot = await page.screenshot().catch(() => null);
      if (exitShot) result.evidence.push(await writeShot(folder, `${viewport.label}-exit-console-tv.png`, exitShot));
    } catch (error) {
      result.checks.exit_to_console_tv = false;
      result.errors.push(`exit: ${String((error && error.message) || error).slice(0, 200)}`);
    }

    // ---------- errors, failed requests, missing assets ----------
    const frameErrors = (pit && Array.isArray(pit.errors)) ? pit.errors.slice() : [];
    const combinedErrors = [...pageErrors, ...frameErrors.map((line) => `frame error: ${line}`)];
    result.jsErrorList = combinedErrors.slice(0, 12);
    result.checks.js_errors = combinedErrors.length === 0;
    result.resources.failed = failedRequests.slice(0, 12);
    result.resources.badResponses = badResponses.slice(0, 12);
    result.resources.requests = requestLog.length;
    // net::ERR_ABORTED of the game's own document request (the bridge's old
    // iframe move at setup, an aborted re-navigation that left the frame
    // instance unchanged, or the frame's teardown on Exit) and of the game's
    // own Cloudflare analytics beacon are browser aborts of a page whose
    // document loaded: recorded on their own, not counted as failed asset
    // requests.
    const gameUrl = String(candidate.launchUrl || '');
    const gameOriginOf = (() => {
      try {
        return new URL(gameUrl).origin;
      } catch (error) {
        return '';
      }
    })();
    const sameGameDocument = (one) => Boolean(one.url) && one.type === 'document' &&
      (gameUrl.startsWith(one.url) || gameUrl.replace(/\/$/, '') === String(one.url).replace(/\/$/, ''));
    const abortedRequests = failedRequests.filter((one) =>
      one.error === 'net::ERR_ABORTED' &&
      (sameGameDocument(one) || Boolean(gameOriginOf) && String(one.url || '').startsWith(`${gameOriginOf}/cdn-cgi/rum`))
    );
    const failedAssets = failedRequests.filter((one) => !abortedRequests.includes(one));
    result.resources.aborted = abortedRequests;
    result.checks.failed_requests = failedAssets.length === 0 && badResponses.length === 0;
    const brokenImages = baseInfo && Array.isArray(baseInfo.images) ? baseInfo.images.filter((img) => !img.ok) : [];
    const assetFailures = [...failedRequests, ...badResponses].filter((one) => /\.(png|jpe?g|gif|webp|svg|mp3|ogg|wav|m4a|woff2?|ttf|json|js|css)(\?|$)/i.test(one.url));
    result.assets = { brokenImages, assetFailures };
    result.checks.assets = brokenImages.length === 0 && assetFailures.length === 0;
    result.checks.bridge_intact = result.checks.bridge_intact && Boolean(gameOrigin) && requestLog.some((one) => one.url.startsWith(gameOrigin));

    // ---------- classification ----------
    const missing = [];
    if (!result.checks.game_start) missing.push('the game did not start from the real input');
    if (!result.checks.second_input_effect) missing.push('the second input showed no effect of its own');
    if (viewport.hasTouch && result.checks.touch_control === 'FAIL') missing.push('the touch control test failed');
    if (!viewport.hasTouch && plan.keyboard && result.checks.keyboard_control === 'FAIL') missing.push('the keyboard control test failed');
    if (!result.checks.resize) missing.push('the resize test failed');
    if (!result.checks.exit_to_console_tv) missing.push('exit did not return to Console TV');
    if (!result.checks.js_errors) missing.push(`${combinedErrors.length} JS error(s) were reported`);
    if (!result.checks.failed_requests) missing.push(`${failedRequests.length} failed request(s) and ${badResponses.length} error response(s) were seen`);
    if (!result.checks.assets) missing.push('a game asset was missing or broken');
    if (!result.checks.overflow) missing.push('the frame or the launcher overflowed on this viewport');
    if (candidate.audioExpected && !result.checks.audio_observed) missing.push('audio initialisation was expected but not observed in the game frame');
    if (candidate.saveExpected && !(result.save && result.save.persisted === true)) missing.push('save data was expected but did not survive the bridge Restart');
    if (!result.checks.bridge_intact) missing.push('the bridge state did not stay intact (the frame was reloaded or re-launched)');
    if (missing.length === 0) {
      result.status = 'PASS';
      result.reason = 'measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen';
    } else if (!result.checks.input_effect) {
      result.status = 'NOT_PLAYABLE';
      result.reason = `real input had no measurable effect: ${missing.join('; ')}`;
    } else {
      result.status = 'PARTIAL';
      result.reason = `real input changed the game, but: ${missing.join('; ')}`;
    }
  } catch (error) {
    result.errors.push(String((error && error.message) || error).slice(0, 300));
    if (result.status !== 'NOT_PLAYABLE' && result.status !== 'PARTIAL') {
      result.status = 'BLOCKED';
      result.reason = `the Phase 8.2 probe could not complete: ${String((error && error.message) || error).slice(0, 200)}`;
    }
  } finally {
    if (pageErrors.length) result.errors.push(...pageErrors.slice(0, 6));
    try {
      await cdp.detach().catch(() => {});
    } catch (error) { /* already detached */ }
    try {
      await page.close();
    } catch (error) { /* already closed */ }
  }
  result.consoleLog = consoleLines.slice(0, 80);
  result.duration_ms = Date.now() - started;
  return result;
}

function audioFromFrame(info) {
  const pit = info && !info.error ? info.audit : null;
  if (!pit) return null;
  return {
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
  };
}

function audioObserved(audio) {
  return Boolean(
    audio &&
    (audio.contexts > 0 || audio.mediaPlayCalls > 0) &&
    (audio.running > 0 || audio.mediaPlayResolved > 0 || audio.sourcesStarted > 0 ||
      (Array.isArray(audio.states) && audio.states.includes('running')))
  );
}

async function writeGameFile(candidate, browserVersion) {
  const rows = {};
  for (const viewport of VIEWPORTS) {
    rows[viewport.label] = await readJSON(path.join(OUT, candidate.id, `${viewport.label}.json`));
  }
  if (!Object.values(rows).some(Boolean)) return;
  const status = combineStatus(rows.desktop && rows.desktop.status, rows.iphone15promax && rows.iphone15promax.status, rows.iphonese && rows.iphonese.status);
  await writeJSON(path.join(OUT, candidate.id, 'game.json'), {
    schema: 'aigameria.phase8.2.game-validation/1',
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    browser: browserVersion,
    id: candidate.id,
    title: candidate.title,
    runtimeId: candidate.runtimeId,
    role: candidate.role || '',
    control: Boolean(candidate.control),
    launchUrl: candidate.launchUrl,
    license: candidate.license,
    legalStatus: candidate.legalStatus,
    status,
    viewports: rows,
  });
}

async function writeTestResult(candidate, viewport, result) {
  const checks = result.checks || {};
  const required = ['load', 'scene_visible', 'game_start', 'input_effect', 'second_input_effect', 'progress_observed', 'resize', 'exit_to_console_tv', 'js_errors', 'failed_requests', 'assets', 'overflow'];
  const passed = required.filter((key) => checks[key] === true);
  const failed = required.filter((key) => checks[key] !== true);
  await writeJSON(path.join(TESTS, `${candidate.id}-${viewport.label}.json`), {
    schema: 'aigameria.phase8.2.test-result/1',
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    game: candidate.id,
    runtime: candidate.runtimeId,
    profile: viewport.label,
    profileName: viewport.name,
    viewport: { width: viewport.width, height: viewport.height, deviceScaleFactor: viewport.deviceScaleFactor, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch },
    status: result.status,
    reason: result.reason,
    required_checks_passed: passed.length,
    required_checks_total: required.length,
    failed_checks: failed,
    touch_control: checks.touch_control || 'NOT_APPLICABLE',
    keyboard_control: checks.keyboard_control || 'NOT_APPLICABLE',
    inputs: result.inputs || {},
    measurements: result.measurements || {},
    js_errors: result.jsErrorList || [],
    failed_requests: result.resources ? result.resources.failed : [],
    bad_responses: result.resources ? result.resources.badResponses : [],
    assets: result.assets || null,
    screenshots: (result.evidence || []).filter((one) => /\.png$/.test(one)),
    console_log: `docs/phase8.2/real-game-validation/${candidate.id}/${viewport.label}-console.txt`,
    trace: result.trace || '',
    duration_ms: result.duration_ms || 0,
  });
}

async function main() {
  const startedAt = Date.now();
  await fs.mkdir(OUT, { recursive: true });
  await fs.mkdir(TRACES, { recursive: true });
  await fs.mkdir(TESTS, { recursive: true });
  const report = {
    schema: 'aigameria.phase8.2.real-game-audit/1',
    phase: '8.2',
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
    viewports: VIEWPORTS.map((one) => ({ label: one.label, name: one.name, width: one.width, height: one.height, deviceScaleFactor: one.deviceScaleFactor, isMobile: one.isMobile, hasTouch: one.hasTouch, resize: one.resize })),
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
        const traceFile = path.join(TRACES, `${candidate.id}-${viewport.label}.zip`);
        await context.tracing.start({ screenshots: false, snapshots: false, sources: false, title: `${candidate.id} on ${viewport.label}` }).catch(() => {});
        try {
          result = await auditGame(context, viewport, candidate);
        } catch (error) {
          result = {
            id: candidate.id,
            title: candidate.title,
            runtimeId: candidate.runtimeId,
            role: candidate.role || '',
            viewport: viewport.label,
            launchUrl: candidate.launchUrl,
            status: 'BLOCKED',
            reason: `the Phase 8.2 probe could not complete: ${String((error && error.message) || error).slice(0, 200)}`,
            checks: {},
            measurements: {},
            evidence: [],
            errors: [String((error && error.stack) || error).slice(0, 400)],
            duration_ms: 0,
          };
        }
        const traceStarted = await context.tracing.stop({ path: traceFile }).then(() => true).catch(() => false);
        if (traceStarted) {
          result.trace = path.relative(ROOT, traceFile).split(path.sep).join('/');
        }
        report.games.push(result);
        await writeJSON(path.join(OUT, candidate.id, `${viewport.label}.json`), result);
        await writeText(
          path.join(OUT, candidate.id, `${viewport.label}-console.txt`),
          [
            `game: ${candidate.id} (${candidate.title})`,
            `runtime: ${candidate.runtimeId}`,
            `profile: ${viewport.label} ${viewport.width}x${viewport.height}`,
            `status: ${result.status}`,
            `reason: ${result.reason || ''}`,
            '',
            '--- console messages ---',
            ...((result.consoleLog && result.consoleLog.length) ? result.consoleLog : ['(none)']),
            '',
            '--- JS errors ---',
            ...((result.jsErrorList && result.jsErrorList.length) ? result.jsErrorList : ['(none)']),
            '',
            '--- failed requests ---',
            ...(((result.resources && result.resources.failed) || []).length ? result.resources.failed.map((one) => `${one.url} ${one.error}`) : ['(none)']),
            '',
            '--- error responses (HTTP 4xx/5xx) ---',
            ...(((result.resources && result.resources.badResponses) || []).length ? result.resources.badResponses.map((one) => `${one.status} ${one.url}`) : ['(none)']),
            '',
          ].join('\n')
        );
        await writeTestResult(candidate, viewport, result);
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
  console.log(`games ${report.games.length}, summary ${JSON.stringify(report.summary.counts)}, runtime families passing ${report.summary.passedRuntimeFamilies.join(', ') || 'none'}, duration ${report.duration_ms} ms`);
  await writeJSON(path.join(OUT, 'audit.json'), report);
  if (report.fatal) process.exitCode = 1;
}

main().catch(async (error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
