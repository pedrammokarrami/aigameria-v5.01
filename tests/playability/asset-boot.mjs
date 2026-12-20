// The Asset Vault runtime check in a real browser.
//
// 1. Fake rejection, always run: two synthetic files (52 bytes of IMG, 30
//    bytes of EXE) are imported through the Console TV, the page is reloaded
//    and Play opens the vault runtime. It must refuse the fake copy with
//    ASSETS_INCOMPLETE: a small file can never pass as GTA San Andreas.
//
// 2. The real GTA San Andreas boot: uses the visitor's own legal PC copy from
//    GTA_SA_FILES_DIR (or tests/assets/grand-theft-auto-san-andreas). With no
//    real files the result is BLOCKED, never PASS. The same-origin boot page
//    validates the real files; a full BOOT_VERIFIED also needs the engine
//    adapter bundled in this build, otherwise it says RUNTIME_READY and the
//    real boot stays BLOCKED.

import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const BASE = String(process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const project = fileURLToPath(new URL('../..', import.meta.url));
const OUT = join(project, 'docs/game-playability');
const GAME = 'grand-theft-auto-san-andreas';
const realDir = process.env.GTA_SA_FILES_DIR || join(project, 'tests/assets/grand-theft-auto-san-andreas');
const hasReal = existsSync(realDir) && readdirSync(realDir).length > 0;

mkdirSync(OUT, { recursive: true });
const result = {
  game: GAME,
  at: new Date().toISOString(),
  fakeRejection: { status: 'NOT_RUN' },
  realBoot: {
    status: hasReal ? 'NOT_RUN' : 'BLOCKED',
    source: hasReal ? realDir : '',
    reasons: hasReal ? [] : ['the visitor\'s real, legally owned GTA San Andreas files were not provided (GTA_SA_FILES_DIR)'],
    screenshot: '',
  },
};

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (error) => pageErrors.push(String((error && error.message) || error).slice(0, 200)));
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 200)); });

async function openTv() {
  await page.goto(`${BASE}/console-tv.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => Boolean(document.body), null, { timeout: 30000 });
}
async function openShelfAndGame() {
  await page.click('#tvFiles');
  await page.waitForSelector('.ai-shelf .ai-row', { timeout: 20000 });
  await page.fill('.ai-shelf [data-ai-search]', 'San Andreas');
  await page.waitForSelector(`.ai-shelf .ai-row[data-ai-open="${GAME}"]`, { timeout: 15000 });
  await page.click(`.ai-shelf .ai-row[data-ai-open="${GAME}"]`);
  await page.waitForSelector('.ai-dialog', { timeout: 15000 });
}
async function exitRuntime() {
  await page.click('[data-rt-exit]').catch(() => {});
  await page.waitForFunction(() => !document.querySelector('.rt-frame'), null, { timeout: 15000 }).catch(() => {});
}

async function readBootFrame() {
  const frame = page.frameLocator('.rt-frame');
  await frame.locator('body[data-status]').waitFor({ timeout: 30000 });
  const status = await frame.locator('body').getAttribute('data-status');
  const text = await frame.locator('body').innerText();
  return { status, text };
}

try {
  // 1. The synthetic copy must be rejected by the real runtime manifest.
  await openTv();
  await openShelfAndGame();
  await page.setInputFiles('.ai-dialog input[data-ai-input="files"]', [
    { name: 'gta_sa.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ synthetic 30-byte file'.padEnd(30, ' ')) },
    { name: 'gta3.img', mimeType: 'application/octet-stream', buffer: Buffer.from('VER2'.padEnd(52, ' ')) },
  ]);
  await page.waitForSelector('.ai-dialog .ai-result.is-ok', { timeout: 15000 });
  await page.click('.ai-dialog [data-ai-save]');
  await page.waitForSelector('.ai-dialog', { state: 'detached', timeout: 15000 });
  await page.waitForFunction((id) => {
    const row = document.querySelector(`.ai-shelf .ai-row[data-ai-open="${id}"]`);
    return Boolean(row && /imported:/.test(row.textContent || ''));
  }, GAME, { timeout: 15000 });

  // Reload the page, choose the game again and Play from the vault.
  await openTv();
  await openShelfAndGame();
  await page.click('.ai-dialog [data-ai-play]');
  await page.waitForSelector('.rt-frame', { timeout: 15000 });
  const fake = await readBootFrame();
  assert.equal(fake.status, 'ASSETS_INCOMPLETE', `the synthetic copy was not rejected: ${fake.text.slice(0, 200)}`);
  assert.match(fake.text, /gta3\.img/, 'the rejection names the IMG archive');
  assert.match(fake.text, /models\/gta_int\.img|gta_int\.img/, 'the rejection names the missing interior archive');
  const fakeShot = 'runtime-fake-rejected.png';
  await page.screenshot({ path: join(OUT, fakeShot) });
  result.fakeRejection = { status: 'PASS', bootStatus: fake.status, screenshot: fakeShot };
  console.log('FAKE REJECTED', fake.status, '- synthetic files are not a boot');
  await exitRuntime();

  // 2. The real user-owned copy, when provided, is imported from its folder.
  if (hasReal) {
    // Clean the synthetic import before the real one.
    await page.evaluate(async (id) => {
      const vault = await import('/game-library/asset-vault.js');
      await vault.removeImported(id);
    }, GAME);
    await openTv();
    await openShelfAndGame();
    await page.setInputFiles('.ai-dialog input[data-ai-input="folder"]', realDir);
    await page.waitForFunction(() => {
      const result = document.querySelector('.ai-dialog [data-ai-result]');
      return Boolean(result && /Ready:|Missing:/.test(result.textContent || ''));
    }, null, { timeout: 60000 });
    const check = await page.locator('.ai-dialog [data-ai-result]').innerText();
    result.realBoot.importCheck = check;
    const save = page.locator('.ai-dialog [data-ai-save]');
    if (await save.isDisabled()) {
      result.realBoot.status = 'BLOCKED';
      result.realBoot.reasons.push(`the real folder was not accepted: ${check}`);
    } else {
      await save.click();
      await page.waitForSelector('.ai-dialog', { state: 'detached', timeout: 30000 });
      // Reload and Play from the vault runtime.
      await openTv();
      await openShelfAndGame();
      await page.click('.ai-dialog [data-ai-play]');
      await page.waitForSelector('.rt-frame', { timeout: 15000 });
      const boot = await readBootFrame();
      result.realBoot.bootStatus = boot.status;
      result.realBoot.text = boot.text.slice(0, 600);
      const realShot = 'runtime-real-boot.png';
      await page.screenshot({ path: join(OUT, realShot) });
      result.realBoot.screenshot = realShot;
      if (boot.status === 'BOOT_VERIFIED') {
        result.realBoot.status = 'PASS';
        console.log('REAL BOOT VERIFIED', boot.status);
      } else {
        result.realBoot.status = 'BLOCKED';
        result.realBoot.reasons.push(boot.status === 'RUNTIME_READY'
          ? 'the imported files passed every path, size and signature check, but this build has no engine adapter bundled, so no frame is verified'
          : `the boot page answered ${boot.status}: ${boot.text.slice(0, 200)}`);
        console.log('REAL BOOT BLOCKED', boot.status);
      }
      await exitRuntime();
    }
  } else {
    console.log('REAL BOOT BLOCKED: no real GTA San Andreas files were provided (GTA_SA_FILES_DIR)');
  }

  result.pageErrors = pageErrors;
  result.consoleErrors = consoleErrors;
  assert.equal(pageErrors.length, 0, `page errors: ${pageErrors.slice(0, 2).join('; ')}`);
  writeFileSync(join(OUT, 'runtime-verification.json'), JSON.stringify(result, null, 2));
  console.log(`RUNTIME ${JSON.stringify({ fakeRejection: result.fakeRejection.status, realBoot: result.realBoot.status })}`);
} finally {
  await browser.close().catch(() => {});
  if (!existsSync(join(OUT, 'runtime-verification.json'))) {
    writeFileSync(join(OUT, 'runtime-verification.json'), JSON.stringify(result, null, 2));
  }
}
