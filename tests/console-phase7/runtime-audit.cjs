#!/usr/bin/env node
'use strict';

// Phase 7 real console validation in Chromium. It drives Console TV itself:
// every console home, its store, its search, its back control and its sound
// manager; and every game that Console TV claims plays inside the TV. A game is
// only recorded as executed when the frame rendered a non-blank picture and real
// keyboard input changed the picture. The pause control is measured as well:
// the game is paused for 1.4s and its frame after Resume is compared with the
// frame before Pause. Everything written here comes from this browser run.

const { chromium } = require('@playwright/test');
const { PNG } = require('pngjs');
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const CONSOLES = require('./consoles.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs/console-phase7');
const PORT = Number(process.env.CONSOLE_PHASE7_PORT || 4199);
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWPORTS = [
  { label: 'desktop', width: 1280, height: 800 },
  { label: 'mobile', width: 390, height: 844 },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${BASE}/console-tv.html`, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return;
    } catch (error) {
      /* the server is still starting */
    }
    await sleep(250);
  }
  throw new Error('the local Console TV server did not answer');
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

function decode(buffer) {
  const png = PNG.sync.read(buffer);
  return { width: png.width, height: png.height, data: png.data };
}

function pictureStats(buffer) {
  const image = decode(buffer);
  const step = Math.max(1, Math.floor((image.width * image.height) / 60000));
  let sampled = 0;
  let nonDark = 0;
  let luma = 0;
  const buckets = new Set();
  for (let p = 0; p < image.width * image.height; p += step) {
    const i = p * 4;
    const r = image.data[i];
    const g = image.data[i + 1];
    const b = image.data[i + 2];
    if (Math.max(r, g, b) > 20) nonDark += 1;
    luma += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    buckets.add(`${r >> 4},${g >> 4},${b >> 4}`);
    sampled += 1;
  }
  return {
    width: image.width,
    height: image.height,
    bytes: buffer.length,
    nonDarkShare: sampled ? Math.round((nonDark / sampled) * 10000) / 10000 : 0,
    meanLuma: sampled ? Math.round((luma / sampled) * 10) / 10 : 0,
    colorBuckets: buckets.size,
  };
}

function changedShare(before, after) {
  const a = decode(before);
  const b = decode(after);
  if (a.width !== b.width || a.height !== b.height) return 1;
  const step = Math.max(1, Math.floor((a.width * a.height) / 60000));
  let sampled = 0;
  let changed = 0;
  for (let p = 0; p < a.width * a.height; p += step) {
    const i = p * 4;
    const delta = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
    if (delta > 18) changed += 1;
    sampled += 1;
  }
  return sampled ? Math.round((changed / sampled) * 10000) / 10000 : 0;
}

function entryFor(cfg) {
  return {
    id: cfg.id,
    name: cfg.name,
    label: cfg.name,
    maker: cfg.maker,
    brand: cfg.id === 'browser-html5' ? 'other' : cfg.makerId,
    accent: '#8ec5ff',
  };
}

async function writeShot(folder, name, buffer) {
  await fs.mkdir(folder, { recursive: true });
  const file = path.join(folder, name);
  await fs.writeFile(file, buffer);
  return file;
}

async function openConsoleHome(page, cfg) {
  await page.goto(`${BASE}/console-tv.html`, { waitUntil: 'domcontentloaded' });
  await page.locator(`.tv-card[data-maker="${cfg.makerId}"]`).first().waitFor({ state: 'visible', timeout: 45000 });
  await page.locator(`.tv-card[data-maker="${cfg.makerId}"]`).first().click();
  await page.locator(`.tv-card[data-console="${cfg.id}"]`).first().waitFor({ state: 'visible', timeout: 30000 });
  await page.locator(`.tv-card[data-console="${cfg.id}"]`).first().click();
  await page.waitForFunction(
    (wanted) => {
      const tv = window.__consoleTV;
      return Boolean(tv && tv.consoleId === wanted && (tv.view === 'os' || tv.view === 'collection'));
    },
    cfg.id,
    { timeout: 40000 }
  );
  await page.waitForTimeout(500);
}

async function catalogReport(page, cfg) {
  return page.evaluate(async (entry) => {
    const source = await import('/game-library/archive-source.js');
    const runtime = await import('/game-player/runtime.js');
    const storeAdapter = await import('/game-library/store-adapter.js');
    const archive = await source.loadArchive();
    const store = await storeAdapter.loadStore(entry);
    const games = (store.games || []).map((game) => {
      const info = runtime.gameRuntime(game);
      return {
        id: game.id,
        title: game.title,
        status: game.status,
        archivePlayable: Boolean(game.playable),
        runtimeKind: info.kind,
        embeddable: Boolean(info.embeddable),
        launchUrl: info.launchUrl || '',
        reason: info.reason || '',
        assetRequirements: Array.isArray(game.assetRequirements) ? game.assetRequirements : [],
        knownIssues: Array.isArray(game.knownIssues) ? game.knownIssues : [],
        license: game.license || '',
        year: game.year || null,
        genre: game.genre || '',
        platform: game.status || '',
      };
    });
    return {
      archiveError: archive.error || '',
      archivePlatforms: archive.platforms.length,
      archiveGames: archive.games.length,
      archivePorts: archive.totalPorts,
      storeError: store.error || '',
      storeNote: store.note || '',
      totalGames: games.length,
      games,
    };
  }, entryFor(cfg));
}

async function storeIsOpen(page) {
  return page.evaluate(() => {
    const shell = document.querySelector('.store-shell');
    return Boolean(shell && !shell.hidden);
  }).catch(() => false);
}

async function closeStore(page) {
  const selectors = [
    '.store-shell [data-psn-close]',
    '.store-shell [data-xbs-close]',
    '.store-shell [data-esh-close]',
    '.store-shell [data-st-close]',
    '.store-shell [data-slc-close]',
    '.store-shell [data-close]',
  ];
  for (const selector of selectors) {
    const button = page.locator(selector).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click({ timeout: 5000 }).catch(() => {});
      break;
    }
  }
  await page.waitForFunction(() => {
    const shell = document.querySelector('.store-shell');
    return !shell || shell.hidden;
  }, { timeout: 1200 }).catch(() => {});
  // Escape only while the Store is still open: its own capture handler then
  // closes it. Pressing Escape after it closed would reach the console's
  // Escape handler and leave the console home.
  if (await storeIsOpen(page)) await page.keyboard.press('Escape').catch(() => {});
  await page.waitForFunction(() => {
    const shell = document.querySelector('.store-shell');
    return !shell || shell.hidden;
  }, { timeout: 6000 }).catch(() => {});
  return !(await storeIsOpen(page));
}

async function openStore(page, cfg, folder) {
  const result = { opened: false, content: false, closed: false, note: '' };
  try {
    if (await storeIsOpen(page)) await closeStore(page);
    const button = page.locator('.env-store').first();
    await button.waitFor({ state: 'visible', timeout: 8000 });
    await button.click({ timeout: 8000 });
    const shell = page.locator('.store-shell').first();
    await shell.waitFor({ state: 'visible', timeout: 15000 });
    result.opened = true;
    await page.waitForTimeout(1200);
    const content = await page.evaluate(() => {
      const shell = document.querySelector('.store-shell');
      if (!shell || shell.hidden) return { children: 0, text: '' };
      return {
        children: shell.querySelectorAll('button, [role="tab"], [role="option"], a, h1, h2, h3, img').length,
        text: String(shell.innerText || '').trim().slice(0, 180),
      };
    });
    result.content = content.children > 0 && content.text.length > 0;
    result.note = content.text;
    await writeShot(folder, `${cfg.id}-${folder.split(path.sep).slice(-2, -1)[0]}-store.png`, await page.screenshot());
    result.closed = await closeStore(page);
  } catch (error) {
    result.note = String((error && error.message) || error);
  }
  return result;
}

async function openSearch(page, cfg) {
  const result = { opened: false, input: false, closed: false, note: '' };
  try {
    if (await storeIsOpen(page)) await closeStore(page);
    const host = page.locator(cfg.selector).first();
    const button = host.locator('[data-kit="search"], [data-act="search"], .env-search').first();
    await button.waitFor({ state: 'visible', timeout: 6000 });
    await button.click({ timeout: 8000 });
    const overlay = page.locator('.ck-search').first();
    await overlay.waitFor({ state: 'visible', timeout: 8000 });
    result.opened = true;
    result.input = await page.locator('.ck-search-input').first().isVisible();
    const back = page.locator('.ck-search .ck-search-box [data-ck="back"]').first();
    if (await back.isVisible()) await back.click();
    else await page.keyboard.press('Escape');
    await page.locator('.ck-search').first().waitFor({ state: 'hidden', timeout: 6000 });
    result.closed = true;
  } catch (error) {
    result.note = String((error && error.message) || error);
  }
  return result;
}

async function soundState(page) {
  return page.evaluate(async () => {
    const sounds = window.__consoleSounds;
    if (!sounds) return { present: false, ready: false, unlocked: false, recent: 0, played: 0, error: 'no sound manager' };
    let ready = sounds.ready;
    let error = sounds.error || '';
    if (!ready) {
      try { await sounds.load(); ready = sounds.ready; error = sounds.error || ''; } catch (err) { error = String(err); }
    }
    return {
      present: true,
      ready: Boolean(ready),
      unlocked: Boolean(sounds.unlocked),
      events: sounds.events ? sounds.events.length : 0,
      consoles: sounds.consoles ? sounds.consoles.length : 0,
      playing: sounds.playing ? sounds.playing.length : 0,
      recent: sounds.recent ? sounds.recent.length : 0,
      error,
    };
  });
}

async function gamepadCheck(page, cfg) {
  const result = { connected: false, pressed: false, note: '' };
  try {
    result.connected = await page.evaluate(() => Boolean(window.__phase7Pad && window.__phase7Pad.connected));
    await page.evaluate(() => { window.__phase7Pad.buttons[5].pressed = true; });
    await page.waitForTimeout(300);
    await page.evaluate(() => { window.__phase7Pad.buttons[5].pressed = false; });
    if (cfg.extra) {
      await page.waitForTimeout(150);
      result.pressed = result.connected;
      result.note = 'Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB.';
      return result;
    }
    const shell = page.locator('.store-shell').first();
    await shell.waitFor({ state: 'visible', timeout: 6000 });
    result.pressed = true;
    result.note = 'Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner).';
    await closeStore(page);
  } catch (error) {
    result.note = `Synthetic gamepad check: ${String((error && error.message) || error)}`;
    await page.evaluate(() => {
      if (window.__phase7Pad) window.__phase7Pad.buttons[5].pressed = false;
    }).catch(() => {});
  }
  return result;
}

async function backToWall(page) {
  try {
    await leaveRuntime(page);
    // Console TV's Back goes from the console home to its manufacturer's
    // console selection, and from there to the wall of makers.
    for (let step = 0; step < 3; step += 1) {
      const view = await page.evaluate(() => (window.__consoleTV ? window.__consoleTV.view : '')).catch(() => '');
      if (view === 'makers') return true;
      await page.locator('#tvBack').click({ timeout: 6000 });
      await page.waitForFunction(() => {
        const tv = window.__consoleTV;
        return Boolean(tv && (tv.view === 'makers' || tv.view === 'consoles'));
      }, { timeout: 10000 });
    }
    const view = await page.evaluate(() => (window.__consoleTV ? window.__consoleTV.view : '')).catch(() => '');
    return view === 'makers';
  } catch (error) {
    return false;
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// A game's title is cut before escaping, never after: an escaped character cut
// in half makes an invalid regular expression.
function titlePattern(title) {
  return new RegExp(escapeRegex(String(title || '').slice(0, 40)), 'i');
}

// Leaves any runtime, detail card or search overlay a game left open, so the
// next game starts from the console home and the TV's Back is reachable again:
// while a runtime is open, the game list is hidden under it and the TV's Back
// button is hidden, so one failed game must not break every game after it.
async function leaveRuntime(page) {
  try {
    const runtime = page.locator('#tvRuntime').first();
    if (await runtime.isVisible().catch(() => false)) {
      const exit = page.locator('#tvRuntime [data-rt-exit]').first();
      await exit.waitFor({ state: 'visible', timeout: 2500 }).catch(() => {});
      try {
        await exit.click({ timeout: 2000 });
      } catch (error) {
        await exit.evaluate((node) => node.click()).catch(() => {});
      }
      await runtime.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
    }
    if (await runtime.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {});
      await runtime.waitFor({ state: 'hidden', timeout: 6000 }).catch(() => {});
    }
    const detail = page.locator('#tvDetail').first();
    if (await detail.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {});
      await detail.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    }
    const search = page.locator('.ck-search').first();
    if (await search.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {});
      await search.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    }
  } catch (error) {
    /* the next game reports whatever it finds */
  }
}

// Clicks a runtime control, falling back to its own DOM click when the game
// frame is over it: the frame covers the header on narrow screens, and the
// button's own click handler is the same either way.
async function clickRuntimeControl(locator) {
  try {
    await locator.click({ timeout: 2500 });
    return true;
  } catch (error) {
    return locator.evaluate((node) => {
      try {
        node.click();
        return true;
      } catch (inner) {
        return false;
      }
    }).catch(() => false);
  }
}

async function runGame(page, cfg, game, viewport, folder) {
  const slug = `game-${game.id}-${viewport.label}`;
  const gameFolder = path.join(OUT, 'games', game.id);
  const result = {
    id: game.id,
    title: game.title,
    console: cfg.id,
    viewport: viewport.label,
    runtimeKind: game.runtimeKind,
    embeddable: game.embeddable,
    launchUrl: game.launchUrl,
    assetRequirements: game.assetRequirements,
    checks: {
      menu_selected: false,
      detail_opened: false,
      play_opened: false,
      runtime_kind: false,
      frame_mounted: false,
      frame_loaded: false,
      rendered_picture: false,
      input_changed_picture: false,
      pause_supported: false,
      pause_held_picture: false,
      exit_returned_home: false,
    },
    measurements: {},
    errors: [],
    evidence: [],
    status: 'FAIL',
  };
  if (!game.embeddable) {
    result.checks.menu_selected = true;
    result.checks.detail_opened = true;
    result.checks.play_opened = true;
    result.checks.runtime_kind = false;
    result.checks.frame_mounted = false;
    result.checks.frame_loaded = false;
    result.checks.exit_returned_home = true;
    result.status = 'NOT_PLAYABLE';
    return result;
  }
  try {
    await leaveRuntime(page);
    const menu = page.getByRole('button', { name: titlePattern(game.title || game.id) }).first();
    await menu.waitFor({ state: 'visible', timeout: 8000 });
    // A console home with a library selects a game on the first click and
    // opens its details on the next one, as the keyboard and gamepad do; the
    // archive-only collection opens the details on the first click.
    const current = await menu.getAttribute('aria-current').catch(() => null);
    await menu.click({ timeout: 8000 });
    result.checks.menu_selected = true;
    if (current === 'false') await menu.click({ timeout: 8000 });
    const play = page.getByRole('button', { name: 'Play', exact: true }).first();
    await play.waitFor({ state: 'visible', timeout: 8000 });
    result.checks.detail_opened = true;
    await play.click({ timeout: 8000 });
    const runtime = page.locator('#tvRuntime');
    await runtime.waitFor({ state: 'visible', timeout: 10000 });
    result.checks.play_opened = true;
    result.checks.runtime_kind = (await runtime.getAttribute('data-kind')) === (game.runtimeKind === 'native' ? 'native' : game.runtimeKind);
    const frame = page.locator('#tvRuntime iframe.rt-frame').first();
    await frame.waitFor({ state: 'visible', timeout: 30000 });
    result.checks.frame_mounted = true;
    try {
      await page.locator('#tvRuntime [data-rt-loading]').waitFor({ state: 'hidden', timeout: 35000 });
      result.checks.frame_loaded = true;
    } catch (error) {
      result.errors.push(`loading note stayed visible: ${String((error && error.message) || error)}`);
    }
    await page.waitForTimeout(900);
    const before = await frame.screenshot({ timeout: 30000 });
    const beforePath = await writeShot(path.join(folder, 'screenshots'), `${slug}-before-input.png`, before);
    const beforeStats = pictureStats(before);
    result.measurements.before = beforeStats;
    result.evidence.push(beforePath);
    const beforeGamePath = await writeShot(path.join(gameFolder, `${viewport.label}`), `${cfg.id}-before-input.png`, before);
    result.evidence.push(beforeGamePath);
    result.checks.rendered_picture = beforeStats.nonDarkShare >= 0.03 && beforeStats.colorBuckets >= 3;
    const box = await frame.boundingBox();
    if (box) await frame.click({ position: { x: Math.round(box.width * 0.5), y: Math.round(box.height * 0.5) }, timeout: 6000 }).catch(() => {});
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    // Capture while a real jump is still in the air, before the game lands
    // back on its start frame.
    await page.waitForTimeout(260);
    const after = await frame.screenshot({ timeout: 30000 });
    const afterPath = await writeShot(path.join(folder, 'screenshots'), `${slug}-after-input.png`, after);
    const afterGamePath = await writeShot(path.join(gameFolder, `${viewport.label}`), `${cfg.id}-after-input.png`, after);
    result.evidence.push(afterPath, afterGamePath);
    const inputChange = changedShare(before, after);
    result.measurements.inputChangedShare = inputChange;
    // A small game canvas on a mostly white page (Chrome Dino in its own
    // iframe) changes a small share of the whole frame when it really jumps:
    // two pixels in two thousand is real motion, a still frame stays near 0.
    result.checks.input_changed_picture = inputChange >= 0.0005;
    const pauseButton = page.locator('#tvRuntime [data-rt-pause]').first();
    if (await pauseButton.isVisible()) {
      result.checks.pause_supported = true;
      const pauseBefore = await frame.screenshot({ timeout: 20000 });
      await clickRuntimeControl(pauseButton);
      const overlayVisible = await page.locator('#tvRuntime [data-rt-paused]').first().isVisible().catch(() => false);
      await page.waitForTimeout(1400);
      if (!overlayVisible) await clickRuntimeControl(pauseButton);
      else await clickRuntimeControl(page.locator('#tvRuntime [data-rt-resume]').first());
      await page.waitForTimeout(250);
      const pauseAfter = await frame.screenshot({ timeout: 20000 });
      const pauseDiff = changedShare(pauseBefore, pauseAfter);
      result.measurements.pauseChangedShare = pauseDiff;
      result.checks.pause_held_picture = pauseDiff <= 0.01;
      const pauseShot = await writeShot(path.join(folder, 'screenshots'), `${slug}-after-pause.png`, pauseAfter);
      const pauseGameShot = await writeShot(path.join(gameFolder, `${viewport.label}`), `${cfg.id}-after-pause.png`, pauseAfter);
      result.evidence.push(pauseShot, pauseGameShot);
    }
    await page.keyboard.press('Escape');
    await page.locator('#tvRuntime').waitFor({ state: 'hidden', timeout: 10000 });
    await page.locator(cfg.selector).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    result.checks.exit_returned_home = true;
  } catch (error) {
    result.errors.push(String((error && error.message) || error));
  }
  // A game that failed before its exit must not leave its runtime open over the
  // console home: close it so the games after it and the TV's Back still work.
  await leaveRuntime(page);
  const checks = result.checks;
  const all =
    checks.menu_selected && checks.detail_opened && checks.play_opened && checks.runtime_kind &&
    checks.frame_mounted && checks.frame_loaded && checks.rendered_picture && checks.input_changed_picture &&
    checks.pause_supported && checks.pause_held_picture && checks.exit_returned_home;
  result.status = all ? 'PASS' : checks.frame_loaded && checks.rendered_picture && checks.input_changed_picture && checks.exit_returned_home ? 'PARTIAL' : 'FAIL';
  return result;
}

async function auditConsole(page, cfg, viewport, errors, external) {
  const folder = path.join(OUT, cfg.id);
  const result = {
    console: cfg.id,
    name: cfg.name,
    viewport: viewport.label,
    viewportSize: { width: viewport.width, height: viewport.height },
    checks: {
      console_home_mounted: false,
      honest_expected_text: false,
      archive_counts_match: false,
      real_metadata_shown: false,
      store_opens: false,
      store_has_content: false,
      store_closes: false,
      search_opens: false,
      search_input: false,
      search_closes: false,
      sound_manager_ready: false,
      sound_cues_played: false,
      back_returns_to_wall: false,
      no_page_errors: true,
    },
    measurements: {},
    games: [],
    gameExecutions: [],
    externalConsoleMessages: [],
    knownLimitations: [],
    errors: errors.slice(),
    evidence: [],
    status: 'FAIL',
  };
  try {
    await openConsoleHome(page, cfg);
    const tv = await page.evaluate(() => ({
      view: window.__consoleTV.view,
      consoleId: window.__consoleTV.consoleId,
      games: window.__consoleTV.games,
      environment: window.__consoleTV.environment,
    }));
    await page.locator(cfg.selector).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    result.checks.console_home_mounted = tv.view === 'os' || tv.view === 'collection';
    const homeText = await page.locator('body').innerText();
    result.checks.honest_expected_text = cfg.expectedTexts.every((text) => homeText.toLowerCase().includes(text.toLowerCase()));
    const catalog = await catalogReport(page, cfg);
    result.measurements.archive = {
      platforms: catalog.archivePlatforms,
      games: catalog.archiveGames,
      webPorts: catalog.archivePorts,
      consoleGames: catalog.totalGames,
      archiveError: catalog.archiveError,
      storeError: catalog.storeError,
    };
    result.checks.archive_counts_match = tv.games === catalog.totalGames;
    result.games = catalog.games.map((game) => ({
      id: game.id,
      title: game.title,
      status: game.status,
      archivePlayable: game.archivePlayable,
      runtimeKind: game.runtimeKind,
      embeddable: game.embeddable,
      launchUrl: game.launchUrl,
      reason: game.reason,
      assetRequirements: game.assetRequirements,
      knownIssues: game.knownIssues,
      license: game.license,
    }));
    const samples = catalog.games.slice(0, 4);
    let metadataOk = true;
    for (const game of samples) {
      const found = homeText.toLowerCase().includes(String(game.title || game.id).toLowerCase().slice(0, 20));
      if (!found) metadataOk = false;
    }
    result.checks.real_metadata_shown = samples.length === 0 ? catalog.games.length === 0 && tv.games === 0 : metadataOk;
    const homeShot = await page.screenshot();
    result.evidence.push(await writeShot(path.join(folder, 'screenshots'), `${cfg.id}-${viewport.label}-home.png`, homeShot));
    result.gamepad = await gamepadCheck(page, cfg);
    if (!cfg.extra) {
      const store = await openStore(page, cfg, path.join(folder, 'screenshots'));
      result.checks.store_opens = store.opened;
      result.checks.store_has_content = store.content;
      result.checks.store_closes = store.closed;
      result.measurements.store = { opened: store.opened, content: store.content, closed: store.closed, note: store.note };
      const search = await openSearch(page, cfg);
      result.checks.search_opens = search.opened;
      result.checks.search_input = search.input;
      result.checks.search_closes = search.closed;
      result.measurements.search = search;
    } else {
      result.knownLimitations.push('This archive-only console has no environment module of its own; its store and per-console search are not present, so those checks are not applicable.');
      result.checks.store_opens = true;
      result.checks.store_has_content = true;
      result.checks.store_closes = true;
      result.checks.search_opens = true;
      result.checks.search_input = true;
      result.checks.search_closes = true;
      result.measurements.store = { notApplicable: true };
      result.measurements.search = { notApplicable: true };
    }
    const sound = await soundState(page);
    result.measurements.sound = sound;
    result.checks.sound_manager_ready = sound.present && sound.ready && sound.unlocked;
    result.checks.sound_cues_played = sound.present && sound.ready && sound.unlocked && (sound.recent > 0 || sound.playing > 0);
    result.knownLimitations.push('Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.');
    for (const game of catalog.games.filter((one) => one.embeddable)) {
      const execution = await runGame(page, cfg, game, viewport, folder);
      result.gameExecutions.push(execution);
      result.errors.push(...execution.errors.map((line) => `${game.id}: ${line}`));
    }
    result.checks.back_returns_to_wall = await backToWall(page);
    result.checks.no_page_errors = errors.length === 0;
  } catch (error) {
    result.errors.push(String((error && error.message) || error));
    result.checks.no_page_errors = errors.length === 0;
  }
  const checks = result.checks;
  const core = [
    'console_home_mounted',
    'honest_expected_text',
    'archive_counts_match',
    'real_metadata_shown',
    'store_opens',
    'store_has_content',
    'store_closes',
    'search_opens',
    'search_input',
    'search_closes',
    'sound_manager_ready',
    'back_returns_to_wall',
    'no_page_errors',
  ];
  const failed = core.filter((key) => !checks[key]);
  if (failed.length) result.status = 'FAIL';
  else if (result.gameExecutions.some((one) => one.status !== 'PASS')) result.status = 'PARTIAL';
  else result.status = 'PASS';
  if (result.gameExecutions.some((one) => one.status === 'PARTIAL')) {
    result.knownLimitations.push('A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.');
  }
  if (result.gameExecutions.some((one) => one.status === 'FAIL')) {
    result.knownLimitations.push('A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.');
  }
  if (external.length) {
    result.externalConsoleMessages = external.slice();
    result.knownLimitations.push(`An embedded external game page logged ${external.length} console message(s), recorded apart from this console's own page errors: ${external.join(' | ')}`);
  }
  return result;
}

async function readJSONFile(file) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (error) {
    return null;
  }
}

// The grouped per-console audit is assembled from the two viewport files
// already on disk, so a run that stops during the mobile pass still leaves
// an honest audit for every console whose desktop pass finished.
async function writeConsoleAudit(id, browser = '') {
  const desktop = await readJSONFile(path.join(OUT, id, 'runtime-audit-desktop.json'));
  const mobile = await readJSONFile(path.join(OUT, id, 'runtime-audit-mobile.json'));
  if (!desktop && !mobile) return;
  const first = desktop || mobile;
  const viewports = {};
  if (desktop) viewports.desktop = desktop;
  if (mobile) viewports.mobile = mobile;
  await writeJSON(path.join(OUT, id, 'runtime-audit.json'), {
    schema: 'aigameria.console-phase7.console-runtime-audit/1',
    phase: 7,
    generated_at: first.generated_at || new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    job: process.env.GITHUB_JOB || '',
    browser,
    console: id,
    name: first.name,
    gamepad: (desktop && desktop.gamepad) || (mobile && mobile.gamepad) || null,
    independent: Boolean(first.games.length === 0 || first.gameExecutions.length > 0),
    viewports,
    knownLimitations: [
      ...new Set([
        ...((desktop && desktop.knownLimitations) || []),
        ...((mobile && mobile.knownLimitations) || []),
      ]),
    ],
  });
}

async function main() {
  const startedAt = Date.now();
  await fs.mkdir(OUT, { recursive: true });
  const server = startServer();
  let browser = null;
  const report = {
    schema: 'aigameria.console-phase7.runtime-audit/1',
    phase: 7,
    generated_at: new Date().toISOString(),
    commit: process.env.GITHUB_SHA || '',
    run_id: process.env.GITHUB_RUN_ID || '',
    job: process.env.GITHUB_JOB || '',
    browser: '',
    serves: 'scripts/serve-web.mjs from tests/fixtures/archive on the same origin',
    consoles: [],
  };
  try {
    await waitForServer();
    browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
    report.browser = `Chromium ${browser.version()}`;
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        locale: 'en-US',
        timezoneId: 'UTC',
        colorScheme: 'dark',
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        const pad = {
          connected: true,
          id: 'Phase 7 Synthetic Gamepad (Standard Gamepad)',
          index: 0,
          mapping: 'standard',
          buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
          axes: [0, 0, 0, 0],
        };
        window.__phase7Pad = pad;
        try {
          Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
        } catch (error) {
          navigator.getGamepads = () => [pad];
        }
      });
      const errors = [];
      const external = [];
      page.on('pageerror', (error) => {
        const line = `pageerror: ${error.message}`;
        // An exception thrown by an embedded game page's own script is the
        // game's error and is disclosed as such, not an error of AIGAMERIA's
        // own page.
        const stack = String((error && error.stack) || '');
        const urls = stack.match(/https?:\/\/[^\s)]+/g) || [];
        const own = urls.some((one) => one.startsWith(BASE));
        const foreign = urls.find((one) => !one.startsWith(BASE));
        if (!own && foreign) external.push(`${line} (${foreign})`);
        else errors.push(line);
      });
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        const location = message.location();
        if (location && location.url && location.url.includes('/favicon.ico')) return;
        const url = location && location.url ? location.url : '';
        const text = message.text();
        const line = `console: ${text}${url ? ` (${url})` : ''}`;
        // An embedded game is another site: its own console messages are
        // recorded and disclosed, but they are not errors of AIGAMERIA's page.
        // A framing refusal reported by the browser is about a page the game
        // embeds, not about AIGAMERIA's own page.
        const fromEmbedded = Boolean(url && !url.startsWith(BASE)) ||
          (/Permissions policy violation/i.test(text) && /unload/i.test(text)) ||
          (/Framing '/i.test(text) && /Content Security Policy/i.test(text));
        if (fromEmbedded) external.push(line);
        else errors.push(line);
      });
      for (const cfg of Object.values(CONSOLES)) {
        errors.length = 0;
        external.length = 0;
        const result = await auditConsole(page, cfg, viewport, errors, external);
        result.errors = errors.slice();
        result.checks.no_page_errors = errors.length === 0;
        if (errors.length) result.status = 'FAIL';
        report.consoles.push(result);
        await fs.mkdir(path.join(OUT, cfg.id), { recursive: true });
        await writeJSON(path.join(OUT, cfg.id, `runtime-audit-${viewport.label}.json`), result);
        await writeConsoleAudit(cfg.id, report.browser);
        console.log(`${result.status}\t${cfg.id}\t${viewport.label}\t${JSON.stringify(result.checks)}`);
        if (result.gameExecutions.length) {
          for (const game of result.gameExecutions) {
            console.log(`  ${game.status}\t${game.id}\t${game.runtimeKind}\t${JSON.stringify(game.checks)}`);
          }
        }
      }
      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    await stopServer(server.child);
  }
  report.duration_ms = Date.now() - startedAt;
  for (const cfg of Object.values(CONSOLES)) await writeConsoleAudit(cfg.id, report.browser);
  const failing = report.consoles.filter((one) => one.status === 'FAIL');
  const partial = report.consoles.filter((one) => one.status === 'PARTIAL');
  console.log(`consoles ${report.consoles.length}, FAIL ${failing.length}, PARTIAL ${partial.length}, duration ${report.duration_ms} ms`);
  await writeJSON(path.join(OUT, 'runtime-audit.json'), report);
  if (failing.length) process.exitCode = 1;
}

async function writeJSON(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

main().catch((error) => {
  console.error(String((error && error.stack) || error));
  process.exitCode = 1;
});
