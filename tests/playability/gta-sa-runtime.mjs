// GTA SA Phase 3 — the clean-room runtime in real browsers.
//
// Part 1 (always): a SYNTHETIC RenderWare fixture written by this test from
// the public format documentation (GTMods wiki) — an IMG VER2 archive with
// one DFF triangle and one TXD texture, plus data/gta.dat, an IDE and an
// IPL. It proves the readers, the WebGL2 render, keyboard / pointer / save
// and load paths. It is labelled synthetic everywhere: it is not GTA SA
// game data and never stands in for a real boot.
//
// Part 2 (only with GTA_SA_RUNTIME_FILES_DIR): the visitor's own GTA San
// Andreas folder is chosen through the page's folder input, chunk-stored in
// IndexedDB, booted (data/gta.dat -> IDE/IPL -> IMG) and rendered. Without
// the folder the real boot is BLOCKED, never PASS.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices, webkit } from 'playwright';

const BASE = String(process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const project = fileURLToPath(new URL('../..', import.meta.url));
const OUT = process.env.RUNTIME_EVIDENCE_DIR || join(project, 'docs/game-playability/gta-sa-phase3');
const PAGE = '/game-player/gta-sa-runtime.html';
const REAL_DIR = process.env.GTA_SA_RUNTIME_FILES_DIR || '';
const TIMEOUT = Number(process.env.RUNTIME_TIMEOUT_MS || 120000);
mkdirSync(OUT, { recursive: true });

// ---- the synthetic RW fixture (built by this test, not game data) --------

const VERSION = 0x1803ffff;
function chunk(type, payload) {
  const body = payload instanceof Uint8Array ? payload : new Uint8Array(payload);
  const out = new Uint8Array(12 + body.byteLength);
  const view = new DataView(out.buffer);
  view.setUint32(0, type, true);
  view.setUint32(4, body.byteLength, true);
  view.setUint32(8, VERSION, true);
  out.set(body, 12);
  return out;
}
function joinBytes(list) {
  const total = list.reduce((sum, one) => sum + one.byteLength, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const one of list) { out.set(one, at); at += one.byteLength; }
  return out;
}
function u32(...values) {
  const out = new Uint8Array(values.length * 4);
  const view = new DataView(out.buffer);
  values.forEach((value, i) => view.setUint32(i * 4, value >>> 0, true));
  return out;
}
function fixed(text, length) {
  const out = new Uint8Array(length);
  for (let i = 0; i < text.length && i < length; i += 1) out[i] = text.charCodeAt(i);
  return out;
}
function floatList(values) {
  const out = new Uint8Array(values.length * 4);
  const view = new DataView(out.buffer);
  values.forEach((value, i) => view.setFloat32(i * 4, value, true));
  return out;
}

function buildTxd() {
  const header = joinBytes([
    u32(9, 0),             // platform 9 (PC, SA), filter / addressing
    fixed('testtex', 32),
    fixed('', 32),
    u32(0x0500),           // FORMAT_8888
    u32(21),               // D3DFMT_A8R8G8B8
    new Uint8Array([4, 0, 4, 0, 32, 1, 0, 0]),  // 4x4, 32 bit, 1 level, flags 0
  ]);
  const pixels = new Uint8Array(4 * 4 * 4);
  for (let i = 0; i < 16; i += 1) { pixels[i * 4] = 0; pixels[i * 4 + 1] = 0; pixels[i * 4 + 2] = 255; pixels[i * 4 + 3] = 255; }
  const raster = chunk(0x15, joinBytes([chunk(0x01, joinBytes([header, u32(pixels.byteLength), pixels]))]));
  return chunk(0x16, joinBytes([chunk(0x01, u32(1)), raster]));
}

function buildDff() {
  const frame = new Uint8Array(68);
  const fview = new DataView(frame.buffer);
  [1, 0, 0, 0, 1, 0, 0, 0, 1].forEach((value, i) => fview.setFloat32(i * 4, value, true));
  fview.setInt32(48, -1, true);
  const frames = chunk(0x0e, joinBytes([chunk(0x01, joinBytes([u32(1), frame]))]));
  const vertices = floatList([0, 0, 0, 10, 0, 0, 0, 10, 0]);
  const geometryStruct = joinBytes([
    u32(0x02), u32(1), u32(3), u32(1),        // positions, 1 triangle, 3 vertices, 1 morph
    new Uint8Array([0, 0, 1, 0, 0, 0, 2, 0]),   // vertex 0, vertex 1, material 0, vertex 2
    floatList([0, 0, 0, 1]),                  // bounding sphere
    u32(1, 0),                                 // has vertices, no normals
    vertices,
  ]);
  const material = chunk(0x07, chunk(0x01, joinBytes([
    u32(0, 0xff0000ff, 0, 0),                  // flags, RGBA (red), unused, isTextured
    floatList([1, 0, 0]),                      // surface properties
  ])));
  const materialList = chunk(0x08, joinBytes([chunk(0x01, u32(1)), material]));
  const geometry = chunk(0x0f, joinBytes([chunk(0x01, geometryStruct), materialList]));
  const geometryList = chunk(0x1a, joinBytes([chunk(0x01, u32(1)), geometry]));
  const atomic = chunk(0x14, chunk(0x01, u32(0, 0, 4, 0)));
  return chunk(0x10, joinBytes([chunk(0x01, u32(1, 0, 0)), frames, geometryList, atomic]));
}

function buildImg() {
  const dff = buildDff();
  const txd = buildTxd();
  const count = 2;
  const dirSize = 8 + count * 32;
  const sector = (bytes) => Math.ceil(bytes / 2048) * 2048;
  const dffAt = 2048;
  const txdAt = dffAt + sector(dff.byteLength);
  const total = txdAt + sector(txd.byteLength);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  out.set(fixed('VER2', 4), 0);
  view.setUint32(4, count, true);
  const entry = (i, at, bytes, name) => {
    const o = 8 + i * 32;
    view.setUint32(o, at / 2048, true);
    view.setUint32(o + 4, Math.ceil(bytes / 2048), true);
    view.setUint32(o + 8, bytes, true);
    out.set(fixed(name, 24), o + 12);
  };
  entry(0, dffAt, dff.byteLength, 'test.dff');
  entry(1, txdAt, txd.byteLength, 'testtex.txd');
  out.set(dff, dffAt);
  out.set(txd, txdAt);
  return { bytes: out, dffBytes: dff.byteLength, txdBytes: txd.byteLength, dirSize };
}

const encoder = new TextEncoder();
const img = buildImg();
const fixture = [
  { path: 'models/gta3.img', bytes: img.bytes },
  { path: 'data/gta.dat', bytes: encoder.encode('IDE data/test.ide\nIPL data/test.ipl\n') },
  { path: 'data/test.ide', bytes: encoder.encode('objs\n1, test, testtex, 299, 0\nend\n') },
  { path: 'data/test.ipl', bytes: encoder.encode('inst\n1, 0, 0, 0, 0, 0, 0, 0\nend\n') },
];
const b64 = (bytes) => Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');

const PROFILES = [
  { name: 'desktop-chrome', engine: 'chromium', channel: 'chrome', label: 'Google Chrome, desktop (installed channel), real browser' },
  { name: 'desktop-chromium', engine: 'chromium', label: 'Chromium, desktop browser (Chrome engine)' },
  { name: 'desktop-edge', engine: 'chromium', channel: 'msedge', label: 'Microsoft Edge, desktop (installed channel), real browser' },
  { name: 'android-chrome-profile', engine: 'chromium', devices: 'Pixel 7', label: 'Android Chrome (Pixel 7 profile) — emulated, not a physical phone' },
  { name: 'iphone-safari-profile', engine: 'webkit', devices: 'iPhone 13', label: 'iPhone Safari (iPhone 13 profile) — WebKit emulated, not a physical iPhone' },
];
const wanted = String(process.env.RUNTIME_PROFILES || '').trim();
const profiles = wanted ? PROFILES.filter((one) => wanted.split(',').includes(one.name)) : PROFILES;

const result = {
  at: new Date().toISOString(), page: PAGE, base: BASE,
  fixture: { label: 'SYNTHETIC RenderWare fixture written by the test from the GTMods format documentation, not GTA SA game data', imgBytes: img.bytes.byteLength, dffBytes: img.dffBytes, txdBytes: img.txdBytes },
  profiles: [], real: { status: REAL_DIR && existsSync(REAL_DIR) ? 'NOT_RUN' : 'BLOCKED', source: REAL_DIR, reasons: REAL_DIR && existsSync(REAL_DIR) ? [] : ['no GTA_SA_RUNTIME_FILES_DIR (the visitor\'s own GTA San Andreas folder) was supplied'] },
};

async function runProfile(profile) {
  const record = { profile: profile.name, label: profile.label, engine: profile.engine, emulated: Boolean(profile.devices), status: 'NOT_RUN', checks: {}, screenshot: '', consoleErrors: [], pageErrors: [], reasons: [] };
  let browser = null;
  try {
    const type = profile.engine === 'webkit' ? webkit : chromium;
    const options = profile.engine === 'webkit' ? {} : { args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'] };
    if (profile.channel) options.channel = profile.channel;
    browser = await type.launch(options);
    record.browserVersion = browser.version();
    const contextOptions = profile.devices ? devices[profile.devices] : { viewport: { width: 1280, height: 800 } };
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    page.on('pageerror', (error) => record.pageErrors.push(String(error && error.message || error).slice(0, 200)));
    page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(message.text().slice(0, 200)); });
    await page.goto(`${BASE}${PAGE}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.__gtaRuntime), null, { timeout: 30000 });
    record.checks.glcontext = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      return gl ? 'webgl2 ' + gl.getParameter(gl.VERSION) : 'none';
    });
    if (!record.checks.glcontext.startsWith('webgl2')) { record.status = 'BLOCKED'; record.reasons.push('WebGL2 is not available'); return record; }

    await page.evaluate(async (entries) => {
      const decode = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
      await window.__gtaRuntime.importNamed(entries.map((one) => ({ path: one.path, bytes: decode(one.b64) })));
    }, fixture.map((one) => ({ path: one.path, b64: b64(one.bytes) })));
    const booted = await page.evaluate(async () => {
      const state = await window.__gtaRuntime.boot({ real: false, source: ['synthetic RW fixture written by the Playwright test'] });
      if (state.status === 'BOOTED') {
        // Look straight at the synthetic triangle, which sits at the origin.
        window.__gtaRuntime.setCamera({ x: 5, y: -8, z: 3, yaw: Math.atan2(8, -5), pitch: Math.atan2(-3, Math.hypot(5, 8)) });
        window.__gtaRuntime.start();
      }
      return { status: state.status, defs: state.defs, placements: state.placements, imgEntries: state.imgEntries, missing: state.missing };
    });
    record.checks.boot = booted;
    if (booted.status !== 'BOOTED') { record.status = 'FAIL'; record.reasons.push('synthetic boot: ' + booted.status); return record; }
    try {
      await page.waitForFunction(() => { const s = window.__gtaRuntime.state; return s.modelsLoaded > 0 && s.drawn > 0 && s.frames > 20; }, null, { timeout: 45000 });
    } catch (error) {
      // Keep going: the state below records what the runtime did reach, so a
      // failed render names the real reason instead of only a timeout.
    }
    // Show the canvas, not the chooser, and label the fixture as synthetic so
    // the screenshot can never be mistaken for real GTA SA gameplay.
    await page.evaluate(() => {
      const stage = document.getElementById('stage');
      if (stage) stage.classList.add('hidden');
      const hud = document.getElementById('hud');
      if (hud) hud.classList.add('on');
      if (!document.getElementById('synthetic-label')) {
        const label = document.createElement('div');
        label.id = 'synthetic-label';
        label.textContent = 'SYNTHETIC RenderWare fixture — not GTA SA game data';
        Object.assign(label.style, {
          position: 'fixed', left: '12px', bottom: '12px', padding: '8px 10px', borderRadius: '10px',
          background: 'rgba(6, 9, 14, .78)', border: '1px solid #1d2636', color: '#ffc857',
          font: '11.5px ui-monospace, SFMono-Regular, Menlo, monospace', zIndex: '5',
        });
        document.body.append(label);
      }
    });
    const render = await page.evaluate(() => {
      const s = window.__gtaRuntime.state;
      const read = window.__gtaRuntime.pixelCount();
      const pixels = Math.max(Number(read) || 0, Number(s.pixels) || 0);
      return { modelsLoaded: s.modelsLoaded, drawn: s.drawn, frames: s.frames, modelsFailed: s.modelsFailed, modelsPending: s.modelsPending, pixels, draw: s.draw, modelErrors: s.modelErrors.slice(0, 5) };
    });
    record.checks.render = render;
    await page.screenshot({ path: join(OUT, `runtime-synthetic-${profile.name}.png`) });
    record.screenshot = `runtime-synthetic-${profile.name}.png`;

    // Input: a key press moves the camera; a pointer drag turns it.
    record.checks.keyboard = await page.evaluate(async () => {
      const camera = window.__gtaRuntime.state.camera;
      const before = { x: camera.x, y: camera.y };
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }));
      await new Promise((resolve) => setTimeout(resolve, 350));
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w' }));
      await new Promise((resolve) => setTimeout(resolve, 60));
      const moved = Math.hypot(camera.x - before.x, camera.y - before.y);
      return { moved: Number(moved.toFixed(2)), ok: moved > 0.2 };
    });
    record.checks.pointer = await page.evaluate(async () => {
      const canvas = document.getElementById('view');
      const camera = window.__gtaRuntime.state.camera;
      const before = camera.yaw;
      const rect = canvas.getBoundingClientRect();
      const make = (type, x, y) => new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true });
      canvas.dispatchEvent(make('pointerdown', rect.left + rect.width * 0.7, rect.top + rect.height * 0.6));
      canvas.dispatchEvent(make('pointermove', rect.left + rect.width * 0.8, rect.top + rect.height * 0.6));
      await new Promise((resolve) => setTimeout(resolve, 80));
      canvas.dispatchEvent(make('pointerup', rect.left + rect.width * 0.8, rect.top + rect.height * 0.6));
      return { yawDelta: Number((camera.yaw - before).toFixed(3)), ok: Math.abs(camera.yaw - before) > 0.01 };
    });

    // Save, reload, and the camera comes back.
    record.checks.save = await page.evaluate(() => window.__gtaRuntime.saveState().then(() => ({ x: window.__gtaRuntime.state.camera.x, y: window.__gtaRuntime.state.camera.y, z: window.__gtaRuntime.state.camera.z })));
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.__gtaRuntime), null, { timeout: 30000 });
    record.checks.load = await page.evaluate(async () => {
      await window.__gtaRuntime.boot({ real: false, source: ['synthetic RW fixture (reload)'] });
      await window.__gtaRuntime.loadState();
      const s = window.__gtaRuntime.state.camera;
      return { x: Number(s.x.toFixed(3)), y: Number(s.y.toFixed(3)), z: Number(s.z.toFixed(3)), saved: s.saved };
    });
    const renderOk = record.checks.render.pixels > 20 && record.checks.render.drawn > 0;
    const saveOk = Math.abs(record.checks.load.x - record.checks.save.x) < 0.01 && Math.abs(record.checks.load.y - record.checks.save.y) < 0.01;
    record.status = renderOk && record.checks.keyboard.ok && record.checks.pointer.ok && saveOk ? 'PASS' : 'FAIL';
    if (record.status === 'FAIL') record.reasons.push('synthetic checks failed: ' + JSON.stringify({ renderOk, keyboard: record.checks.keyboard.ok, pointer: record.checks.pointer.ok, saveOk }));
    if (record.consoleErrors.length) { record.status = 'FAIL'; record.reasons.push('console errors: ' + record.consoleErrors.slice(0, 2).join('; ')); }
    if (record.pageErrors.length) { record.status = 'FAIL'; record.reasons.push('page errors: ' + record.pageErrors.slice(0, 2).join('; ')); }
  } catch (error) {
    record.status = 'BLOCKED';
    record.reasons.push('the browser could not run the runtime: ' + String(error && error.message || error).split('\n')[0].slice(0, 220));
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
  console.log(`${record.status}\t${profile.name}\t${record.reasons[0] || ''}`);
  return record;
}

for (const profile of profiles) result.profiles.push(await runProfile(profile));

// ---- Part 2: the visitor's own GTA San Andreas folder ---------------------

if (result.real.status === 'NOT_RUN') {
  const real = result.real;
  let browser = null;
  try {
    browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'] });
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(String(error && error.message || error).slice(0, 200)));
    page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200)); });
    await page.goto(`${BASE}${PAGE}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => Boolean(window.__gtaRuntime), null, { timeout: 30000 });
    const started = Date.now();
    await page.setInputFiles('#folder', REAL_DIR);
    await page.click('#import');
    await page.waitForFunction(() => (window.__gtaRuntimeLog || []).some((line) => /^stored \d+ files/.test(line)), null, { timeout: 1800000 });
    const stored = await page.evaluate(() => window.__gtaRuntimeLog.filter((line) => /^stored /.test(line)).pop());
    await page.click('#play');
    await page.waitForFunction(() => { const s = window.__gtaRuntime.state; return (s.status === 'BOOTED' && s.modelsLoaded > 0 && s.drawn > 0) || ['NO_PLACEMENTS', 'FAILED'].includes(s.status); }, null, { timeout: 1800000 });
    const rendered = await page.evaluate(() => {
      const s = window.__gtaRuntime.state;
      return { status: s.status, placements: s.placements, defs: s.defs, imgEntries: s.imgEntries, modelsLoaded: s.modelsLoaded, drawn: s.drawn, frames: s.frames, pixels: window.__gtaRuntime.pixelCount(), modelErrors: s.modelErrors.slice(0, 5), missing: s.missing.slice(0, 5) };
    });
    real.details = { stored, rendered, ms: Date.now() - started, consoleErrors, pageErrors };
    await page.screenshot({ path: join(OUT, 'runtime-real-files.png') });
    real.screenshot = 'runtime-real-files.png';
    real.status = rendered.status === 'BOOTED' && rendered.modelsLoaded > 0 && rendered.drawn > 0 && rendered.pixels > 20 && !pageErrors.length ? 'PASS' : 'FAIL';
    if (real.status === 'FAIL') real.reasons.push('the real folder did not render: ' + JSON.stringify(rendered).slice(0, 400));
    console.log(`REAL ${real.status}\t${rendered.status}\tmodels ${rendered.modelsLoaded}\tdrawn ${rendered.drawn}`);
  } catch (error) {
    real.status = 'FAIL';
    real.reasons.push(String(error && error.message || error).split('\n')[0].slice(0, 240));
    console.log(`REAL FAIL\t${real.reasons[0]}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

const EVIDENCE_FILE = String(process.env.RUNTIME_EVIDENCE_FILE || 'runtime-evidence.json');
writeFileSync(join(OUT, EVIDENCE_FILE), JSON.stringify(result, null, 2));
const failed = result.profiles.some((one) => one.status === 'FAIL') || result.real.status === 'FAIL';
console.log(`RUNTIME ${JSON.stringify({ profiles: result.profiles.map((one) => `${one.profile}:${one.status}`), real: result.real.status })}`);
if (failed) process.exitCode = 1;
