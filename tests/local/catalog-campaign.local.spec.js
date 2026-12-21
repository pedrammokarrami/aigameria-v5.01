// Console TV's catalog stabilization in a real browser on this repo's files:
// the page reads the catalog snapshot from /api/catalog/archive (served by
// scripts/serve-web.mjs from tests/fixtures/archive on the same origin), never
// from raw.githubusercontent.com and never from the legacy /api/v1/games
// endpoint. Also proves the last-known-good snapshot keeps the TV working when
// the snapshot endpoint is down, and that a non-playable game is never shown
// as playable.
//
// Run with: npx playwright test catalog-campaign.local.spec.js (in tests/local)

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const ORIGIN = 'http://127.0.0.1:4173';

// The console merges the INXANITY Games catalog into the archive answer: the
// 48 archive games plus the 284 new INXANITY games, and the 38 archive
// platforms plus the two INXANITY additions.
const INXANITY_NEW_GAMES = 284;
const ARCHIVE_GAMES_AFTER_MERGE = 48 + INXANITY_NEW_GAMES;

// The INXANITY probe evidence written by the real Chromium probe workflow.
const evidence = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '../../apps/web/game-library/inxanity/evidence.json'),
    'utf8'
  )
);
function evidencePlayable(id) {
  const row = evidence.games && evidence.games[id];
  return Boolean(row && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict));
}
function evidencePlayableIds() {
  const out = [];
  for (const [id, row] of Object.entries(evidence.games || {})) {
    if (row && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict)) out.push(row.game_id || id);
  }
  return out;
}

function watch(page, log) {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(ORIGIN)) log.sameOrigin.push(url);
    if (url.includes('raw.githubusercontent.com')) log.github.push(url);
    if (url.includes('/api/v1/games')) log.legacyApi.push(url);
  });
  page.on('response', (response) => {
    const url = response.url();
    if (url.startsWith(`${ORIGIN}/api/catalog/archive`)) {
      log.snapshot.push({ url, status: response.status() });
    }
  });
  return pageErrors;
}

function freshLog() {
  return { sameOrigin: [], github: [], legacyApi: [], snapshot: [] };
}

async function openCatalog(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="atari"]')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.tv-card[data-maker="archive"]')).toBeVisible();
}

async function openConsole(page, maker, consoleId, view) {
  await page.locator(`.tv-card[data-maker="${maker}"]`).click();
  await page.locator(`.tv-card[data-console="${consoleId}"]`).click();
  await page.waitForFunction(
    ({ id, wanted }) => {
      const tv = window.__consoleTV;
      return Boolean(tv && tv.consoleId === id && (tv.view === wanted || tv.view === 'collection' || tv.view === 'os'));
    },
    { id: consoleId, wanted: view },
    { timeout: 60_000 }
  );
  await page.waitForTimeout(600);
}

test('Console TV reads the catalog snapshot over the network, not GitHub and not the legacy API', async ({ page }) => {
  const log = freshLog();
  const errors = watch(page, log);
  await openCatalog(page);
  await openConsole(page, 'atari', 'atari2600', 'os');

  const os = page.locator('#tvOs');
  await expect(os).toContainText('River Raid');
  await expect(os).not.toContainText('Battle City');
  await expect(os).not.toContainText('Tomb Raider');

  expect(log.snapshot.length, 'the page requested /api/catalog/archive').toBeGreaterThan(0);
  const answer = log.snapshot[log.snapshot.length - 1];
  expect(answer.status, 'the snapshot endpoint answered 200').toBe(200);
  expect(log.github, 'no raw.githubusercontent request').toEqual([]);
  expect(log.legacyApi, 'no legacy /api/v1/games request').toEqual([]);
  expect(log.sameOrigin.some((url) => url.endsWith('/api/catalog/archive')), 'same-origin snapshot call').toBe(true);

  const archive = await page.evaluate(async () => {
    const source = await import('/game-library/archive-source.js');
    const loaded = await source.loadArchive();
    return {
      source: loaded.source,
      stale: loaded.stale,
      error: loaded.error,
      platforms: loaded.platforms.length,
      games: loaded.games.length,
      sha256: loaded.snapshotSha256 || '',
    };
  });
  expect(archive.error, 'the snapshot answered').toBe('');
  expect(archive.source, 'the catalog came from the snapshot').toBe('snapshot');
  expect(archive.stale, 'a fresh snapshot is not stale').toBe(false);
  expect(archive.platforms, 'archive platforms').toBeGreaterThanOrEqual(38);
  expect(archive.games, 'archive games after the INXANITY merge').toBe(ARCHIVE_GAMES_AFTER_MERGE);
  expect(archive.sha256, 'the snapshot carries its sha256').toMatch(/^[0-9a-f]{64}$/);
  expect(errors, 'no page error').toEqual([]);
});

test('every console shows only its own archive games, and an empty console is honest', async ({ page }) => {
  const log = freshLog();
  const errors = watch(page, log);
  await openCatalog(page);

  // PlayStation 1: its own two archive games only.
  await openConsole(page, 'sony', 'ps1', 'os');
  await expect(page.locator('#tvOs')).toContainText('Tomb Raider');
  await expect(page.locator('#tvOs')).toContainText('Crash Bash');
  await expect(page.locator('#tvOs')).not.toContainText('River Raid');
  await expect(page.locator('#tvOs')).not.toContainText('Battle City');

  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="nintendo"]')).toBeVisible({ timeout: 45_000 });
  await openConsole(page, 'nintendo', 'nes', 'os');
  await expect(page.locator('#tvOs')).toContainText('Battle City');
  await expect(page.locator('#tvOs')).toContainText('Zelda II: The Adventure of Link');
  await expect(page.locator('#tvOs')).not.toContainText('River Raid');

  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="microsoft"]')).toBeVisible({ timeout: 45_000 });
  await openConsole(page, 'microsoft', 'xbox', 'os');
  await expect(page.locator('#tvOs')).toContainText('Halo: Combat Evolved');
  await expect(page.locator('#tvOs')).not.toContainText('Tomb Raider');

  // A console the archive holds no games for says so, and lists none.
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });
  await openConsole(page, 'sony', 'ps5', 'collection');
  const empty = await page.evaluate(async () => {
    const source = await import('/game-library/archive-source.js');
    const archive = await source.loadArchive();
    const entry = { id: 'ps5', name: 'PlayStation 5', brand: 'sony' };
    return {
      games: window.__consoleTV.games,
      text: (document.body.innerText || '').slice(0, 4000),
      note: source.archiveEmptyNote(entry, archive),
    };
  });
  expect(empty.games, 'PS5 shows no games: the archive holds none').toBe(0);
  expect(empty.note).toContain('Game Archive');
  expect(empty.note).toContain('PlayStation 5');
  expect(empty.text).not.toContain('River Raid');
  expect(empty.text).not.toContain('Tomb Raider');
  expect(errors, 'no page error').toEqual([]);
});

test('a failed snapshot endpoint falls back to the last-known-good snapshot on the device', async ({ page, context }) => {
  // First visit: the snapshot is read and kept on the device.
  const firstLog = freshLog();
  const firstErrors = watch(page, firstLog);
  await openCatalog(page);
  await openConsole(page, 'atari', 'atari2600', 'os');
  await expect(page.locator('#tvOs')).toContainText('River Raid');
  expect(firstLog.snapshot.length, 'the first visit read the snapshot').toBeGreaterThan(0);
  expect(firstErrors, 'no page error on the first visit').toEqual([]);

  // Second page in the same context: the endpoint is down and GitHub is
  // blocked completely, so only the device snapshot can answer.
  const secondPage = await context.newPage();
  const secondLog = freshLog();
  const secondErrors = watch(secondPage, secondLog);
  await secondPage.route('**/api/catalog/archive', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'unavailable', error: 'the archive snapshot is unavailable' }),
    })
  );
  await secondPage.route('https://raw.githubusercontent.com/**', (route) => route.abort());
  await secondPage.goto('http://127.0.0.1:4173/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(secondPage.locator('.tv-card[data-maker="atari"]')).toBeVisible({ timeout: 45_000 });
  await openConsole(secondPage, 'atari', 'atari2600', 'os');
  await expect(secondPage.locator('#tvOs')).toContainText('River Raid');
  await expect(secondPage.locator('#tvOs')).not.toContainText('Battle City');

  const state = await secondPage.evaluate(async () => {
    const source = await import('/game-library/archive-source.js');
    const loaded = await source.loadArchive();
    return {
      source: loaded.source,
      stale: loaded.stale,
      error: loaded.error,
      games: loaded.games.length,
    };
  });
  expect(state.error, 'the stale snapshot is used without an error screen').toBe('');
  expect(state.source, 'the catalog came from the device snapshot').toBe('local-snapshot');
  expect(state.stale, 'the device snapshot is marked stale').toBe(true);
  expect(state.games, 'the device snapshot keeps the 48 archive games and the 284 INXANITY games').toBe(
    ARCHIVE_GAMES_AFTER_MERGE
  );
  expect(secondLog.snapshot.length, 'the endpoint was called and answered 503').toBeGreaterThan(0);
  expect(secondLog.snapshot.every((one) => one.status === 503)).toBe(true);
  expect(secondLog.github, 'nothing was read from GitHub').toEqual([]);
  expect(secondLog.legacyApi, 'no legacy /api/v1/games request').toEqual([]);
  expect(secondErrors, 'no page error on the fallback').toEqual([]);
});

test('a non-playable archive game is never shown as playable', async ({ page }) => {
  const log = freshLog();
  const errors = watch(page, log);
  await openCatalog(page);
  await openConsole(page, 'nintendo', 'nes', 'os');
  await expect(page.locator('#tvOs')).toContainText('Battle City');

  const report = await page.evaluate(async () => {
    const source = await import('/game-library/archive-source.js');
    const archive = await source.loadArchive();
    const entry = { id: 'nes', name: 'Nintendo Entertainment System (NES)', brand: 'nintendo', accent: '#e60012' };
    const check = (id) => {
      const game = archive.games.find((one) => one.id === id);
      if (!game) return null;
      const mapped = source.fromArchive(game, entry);
      return {
        id,
        playable: mapped.playable,
        status: mapped.status,
        statusText: mapped.statusText,
        launchUrl: mapped.launchUrl,
      };
    };
    const playable = archive.games
      .map((game) => source.fromArchive(game, entry))
      .filter((mapped) => mapped.playable)
      .map((mapped) => mapped.id)
      .sort();
    return {
      playable,
      battleCity: check('battle-city'),
      zelda: check('zelda-ii'),
      riverRaid: check('river-raid'),
      halo: check('halo-combat-evolved'),
    };
  });
  expect(report.playable, 'the archive probed games plus the INXANITY probe passes are playable').toEqual(
    Array.from(
      new Set([
        'a-dark-room',
        'astray',
        'battle-city',
        'chrome-dino',
        'hextris',
        'river-raid',
        ...evidencePlayableIds(),
      ])
    ).sort()
  );
  expect(report.battleCity.playable, 'Battle City is probed playable').toBe(true);
  expect(report.zelda).toMatchObject({
    playable: false,
    status: 'NEEDS_ASSETS',
    statusText: 'Needs the game files',
  });
  expect(report.zelda.launchUrl, 'a NEEDS_ASSETS game keeps its link but is not playable').not.toBe('');
  expect(report.halo.playable, 'Halo follows its INXANITY evidence').toBe(
    evidencePlayable('halo-combat-evolved')
  );
  expect(report.riverRaid.playable, 'River Raid is probed playable').toBe(true);
  expect(errors, 'no page error').toEqual([]);
});
