// GTA SA Phase 3 — the Asset Vault Bridge in real browsers.
//
// Runs gta-sa-vfs-probe.html in the browser a profile names and records what
// the bridge actually did with synthetic test files: a 512 MiB sparse file in
// IndexedDB, a 64 MiB file in OPFS, random seeks and streamed ranges, missing
// chunks, bad ranges, a closed reader, a storage error and static magic
// validation. Nothing here is a game file, nothing is uploaded and nothing is
// downloaded: the test files are made in the browser and removed at the end.
//
// Profiles (SPIKE_PROFILES, comma separated, or all four):
//   desktop-chrome    Google Chrome for desktop (channel chrome)
//   desktop-edge      Microsoft Edge for desktop (channel msedge)
//   android-chrome    Chromium with the Pixel 7 profile (Android Chrome
//                     emulation, not a real Android device)
//   iphone-safari     WebKit with the iPhone 13 profile (iOS Safari
//                     emulation, not a real iPhone)
//
// A profile whose browser cannot be launched is BLOCKED, never PASS, and a run
// whose checks fail writes FAIL with the failing rows.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices, webkit } from 'playwright';

const BASE = String(process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const project = fileURLToPath(new URL('../..', import.meta.url));
const OUT = join(project, 'docs/game-playability/gta-sa-phase3');
const PAGE = '/game-player/gta-sa-vfs-probe.html';
const TIMEOUT = Number(process.env.SPIKE_TIMEOUT_MS || 300000);

const PROFILES = {
  'desktop-chrome': {
    engine: 'chromium',
    channel: 'chrome',
    label: 'Google Chrome, desktop',
    emulated: false,
    note: 'the installed Google Chrome channel on the desktop viewport',
  },
  'desktop-edge': {
    engine: 'chromium',
    channel: 'msedge',
    label: 'Microsoft Edge, desktop',
    emulated: false,
    note: 'the installed Microsoft Edge channel on the desktop viewport',
  },
  'android-chrome': {
    engine: 'chromium',
    devices: 'Pixel 7',
    label: 'Android Chrome (Pixel 7 profile)',
    emulated: true,
    note: 'Chromium with Playwright\'s Pixel 7 device profile: Android Chrome emulation, not a real Android device',
  },
  'iphone-safari': {
    engine: 'webkit',
    devices: 'iPhone 13',
    label: 'iPhone Safari (iPhone 13 profile)',
    emulated: true,
    note: 'WebKit with Playwright\'s iPhone 13 device profile: iOS Safari emulation, not a real iPhone',
  },
};

function requested() {
  const raw = String(process.env.SPIKE_PROFILES || '').trim();
  const list = raw ? raw.split(',').map((one) => one.trim()).filter(Boolean) : Object.keys(PROFILES);
  for (const one of list) {
    if (!PROFILES[one]) throw new Error(`unknown SPIKE_PROFILES entry: ${one}`);
  }
  return list;
}

mkdirSync(OUT, { recursive: true });

async function runProfile(name) {
  const profile = PROFILES[name];
  const at = new Date().toISOString();
  const record = {
    profile: name,
    label: profile.label,
    engine: profile.engine,
    channel: profile.channel || '',
    emulated: profile.emulated,
    note: profile.note,
    at,
    status: 'NOT_RUN',
    browserVersion: '',
    userAgent: '',
    probe: null,
    pageErrors: [],
    consoleErrors: [],
    screenshot: '',
    reasons: [],
  };
  let browser = null;
  try {
    let browserType = profile.engine === 'webkit' ? webkit : chromium;
    const options = profile.engine === 'webkit' ? {} : { args: ['--no-sandbox', '--disable-dev-shm-usage'] };
    if (profile.channel) options.channel = profile.channel;
    browser = await browserType.launch(options);
    record.browserVersion = browser.version();
    let contextOptions = { viewport: { width: 1280, height: 800 } };
    if (profile.devices) {
      // The Pixel 7 and iPhone 13 profiles name their own browser; keep the
      // engine this profile chose and drop that hint from the context.
      const { defaultBrowserType, ...deviceOptions } = devices[profile.devices];
      contextOptions = deviceOptions;
    }
    const context = await browser.newContext(contextOptions);
    const page = await context.newPage();
    record.userAgent = await page.evaluate(() => navigator.userAgent);
    page.on('pageerror', (error) => record.pageErrors.push(String((error && error.message) || error).slice(0, 200)));
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      const at = typeof message.location === 'function' ? message.location() : null;
      const where = at && at.url ? ' @ ' + String(at.url).slice(0, 160) : '';
      record.consoleErrors.push((message.text().slice(0, 200) + where).slice(0, 360));
    });
    const navigation = await page.goto(`${BASE}${PAGE}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    record.httpStatus = navigation ? navigation.status() : 0;
    await page.waitForFunction(() => Boolean(window.__probeResult), null, { timeout: TIMEOUT });
    record.probe = await page.evaluate(() => window.__probeResult);
    const shot = `vfs-probe-${name}.png`;
    await page.screenshot({ path: join(OUT, shot), fullPage: true });
    record.screenshot = shot;
    const failed = (record.probe && record.probe.rows ? record.probe.rows : []).filter((row) => row.status === 'FAIL');
    const blockedRows = (record.probe && record.probe.rows ? record.probe.rows : []).filter((row) => row.status === 'BLOCKED');
    record.status = failed.length || record.probe.status === 'FAIL' ? 'FAIL' : (blockedRows.length || record.probe.status === 'BLOCKED') ? 'BLOCKED' : 'PASS';
    if (record.pageErrors.length) record.reasons.push('page errors: ' + record.pageErrors.slice(0, 2).join('; '));
    if (record.consoleErrors.length) record.reasons.push('console errors: ' + record.consoleErrors.slice(0, 2).join('; '));
    if (failed.length) record.reasons.push('failed checks: ' + failed.map((row) => row.name).join(', '));
    if (blockedRows.length) record.reasons.push('blocked checks: ' + blockedRows.map((row) => row.name).join(', '));
    console.log(`${record.status}\t${name}\t${record.probe.loadMs} ms\t${record.browserVersion}`);
  } catch (error) {
    const message = String((error && error.message) || error).split('\n')[0].slice(0, 240);
    if (record.probe) {
      record.status = 'FAIL';
      record.reasons.push(message);
    } else {
      record.status = 'BLOCKED';
      record.reasons.push('the browser could not run the probe: ' + message);
    }
    console.log(`${record.status}\t${name}\t${message}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    const target = join(OUT, `vfs-probe-${name}.json`);
    if (!existsSync(dirname(target))) mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, JSON.stringify(record, null, 2));
  }
  return record;
}

const records = [];
for (const name of requested()) records.push(await runProfile(name));
writeFileSync(join(OUT, 'vfs-evidence.json'), JSON.stringify({
  at: new Date().toISOString(),
  page: PAGE,
  base: BASE,
  profiles: records,
}, null, 2));
const failed = records.filter((one) => one.status === 'FAIL');
console.log(`VFS ${JSON.stringify({ pass: records.filter((one) => one.status === 'PASS').length, blocked: records.filter((one) => one.status === 'BLOCKED').length, fail: failed.length })}`);
if (failed.length) process.exitCode = 1;
