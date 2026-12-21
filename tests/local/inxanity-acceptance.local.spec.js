// The INXANITY acceptance suite in a real browser: desktop, Pixel 7 (Android)
// and iPhone 13 run the same journeys against scripts/serve-web.mjs.
//
// It proves:
//   - every one of the 306 INXANITY games is in Console TV and every probed
//     playable game is reachable from a console, embeddable, and its runtime
//     launch URL is exactly the URL the real probe measured;
//   - a PLAYABLE game (PES 6), a PARTIALLY_PLAYABLE game (PES 2014) and an
//     EXTERNAL_ONLY game (GTA III) show their real status and Play label;
//   - a real runtime starts in Console TV and Back returns to the console;
//   - with every external site blocked (offline), the catalog, details and
//     statuses still work and the runtime returns cleanly;
//   - UNAVAILABLE (Mario Kart 8 Deluxe) and BROKEN (Darkwood) games show their
//     real status and never claim Play inside AIGAMERIA.
//
// Run with: npx playwright test inxanity-acceptance.local.spec.js (in tests/local)

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const evidence = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '../../apps/web/game-library/inxanity/evidence.json'),
    'utf8'
  )
);
const rows = Object.values(evidence.games || {}).filter(Boolean);
const pes6 = evidence.games['pes-6'];
const pes2014 = evidence.games['pes-2014'];
const gta3 = evidence.games['grand-theft-auto-iii'];

function evidenceScreenshot(id) {
  const row = evidence.games && evidence.games[id];
  if (!row || !row.screenshot) return null;
  return path.join(__dirname, '../..', row.screenshot);
}

async function openWall(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.tv-card[data-maker="archive"]')).toBeVisible();
}

async function openConsole(page, maker, consoleId) {
  await expect(page.locator(`.tv-card[data-maker="${maker}"]`)).toBeVisible({ timeout: 45_000 });
  await page.locator(`.tv-card[data-maker="${maker}"]`).click();
  await page.locator(`.tv-card[data-console="${consoleId}"]`).click();
  await page.waitForFunction(
    (id) => {
      const tv = window.__consoleTV;
      return Boolean(tv && tv.consoleId === id && (tv.view === 'os' || tv.view === 'collection' || tv.view === 'home'));
    },
    consoleId,
    { timeout: 60_000 }
  );
  await expect(page.locator('#tvOs')).toBeVisible({ timeout: 30_000 });
}

async function searchInConsole(page, title) {
  await page.keyboard.press('/');
  const input = page.locator('.ck-search-input');
  await expect(input).toBeVisible({ timeout: 15_000 });
  await input.fill(title);
  const result = page.locator('.ck-result').filter({ hasText: title }).first();
  await expect(result).toBeVisible({ timeout: 20_000 });
  await result.click();
  await expect(page.locator('.ck-details')).toBeVisible({ timeout: 15_000 });
}

async function wallSearchOpen(page, title) {
  await openWall(page);
  const input = page.locator('#tvSearchInput');
  await input.fill(title);
  const result = page.locator('.tv-result').filter({ hasText: title }).first();
  await expect(result).toBeVisible({ timeout: 30_000 });
  await page.keyboard.press('Enter');
  await expect
    .poll(
      async () =>
        (await page.locator('#tvOs').isVisible().catch(() => false)) ||
        (await page.locator('#tvGames').isVisible().catch(() => false)),
      { timeout: 60_000 }
    )
    .toBe(true);
}

async function openDetailFor(page, title) {
  if ((await page.locator('#tvOs .ck').count().catch(() => 0)) > 0) {
    await searchInConsole(page, title);
    return '.ck-details';
  }
  const tile = page.locator('#tvGames .tv-tile').filter({ hasText: title }).first();
  await expect(tile).toBeVisible({ timeout: 30_000 });
  await tile.click();
  await expect(page.locator('#tvDetail')).toBeVisible({ timeout: 15_000 });
  return '#tvDetail';
}

test('every INXANITY game is in Console TV and every probed playable game is reachable and embeds', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await openWall(page);

  const report = await page.evaluate(async () => {
    const archiveSource = await import('/game-library/archive-source.js');
    const catalogSource = await import('/game-library/catalog-source.js');
    const runtime = await import('/game-player/runtime.js');
    const inx = await import('/game-library/inxanity-source.js');
    const catalogData = await (await import('/console-catalog/catalog.js')).loadCatalog();
    const archive = await archiveSource.loadArchive();
    const extras = archiveSource.archiveOnlyConsoles(archive, catalogData.consoles);
    const consoles = [...catalogData.consoles, ...extras];
    const accessible = new Set();
    for (const entry of consoles) {
      const catalog = await catalogSource.loadConsoleCatalog(entry);
      for (const game of catalog.games) accessible.add(game.id);
    }
    const manifest = inx.INXANITY_MANIFEST;
    const probe = inx.INXANITY_EVIDENCE.games || {};
    const targetIds = (manifest.targets || []).map((target) => target.game_id);
    const probeRows = Object.values(probe).filter(Boolean);
    const playableRows = probeRows.filter((row) =>
      ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict)
    );
    const nonPlayableRows = probeRows.filter((row) =>
      ['EXTERNAL_ONLY', 'BROKEN', 'FAILED', 'UNAVAILABLE'].includes(row.verdict)
    );
    const missingTargets = targetIds.filter((id) => !accessible.has(id));
    const missingPlayable = playableRows
      .filter((row) => !accessible.has(row.game_id))
      .map((row) => row.game_id);
    const statusTexts = {
      PLAYABLE: 'Playable in the browser',
      PARTIALLY_PLAYABLE: 'Partly playable in the browser',
      EXTERNAL_ONLY: 'Playable on its own site',
      BROKEN: 'The browser build failed its probe',
      UNAVAILABLE: 'The source is unavailable',
    };
    const problems = [];
    for (const row of [...playableRows, ...nonPlayableRows]) {
      const game = archive.gamesById.get(row.game_id);
      if (!game) {
        problems.push(`${row.game_id}: not in the merged archive`);
        continue;
      }
      const mapped = archiveSource.fromArchive(game, { id: 'collection', label: 'Collection', accent: '#3d7dff' });
      if (!mapped) {
        problems.push(`${row.game_id}: fromArchive returned nothing`);
        continue;
      }
      const info = runtime.gameRuntime(mapped);
      const playable = ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict);
      if (playable) {
        if (!info.embeddable) problems.push(`${row.game_id}: runtime is not embeddable`);
        if (info.kind !== 'native') problems.push(`${row.game_id}: runtime kind is ${info.kind}`);
        if (info.launchUrl !== row.url) problems.push(`${row.game_id}: launch URL is not the probed URL`);
        if (mapped.playable !== true) problems.push(`${row.game_id}: fromArchive is not playable`);
      } else {
        if (info.embeddable) problems.push(`${row.game_id}: non-playable is marked embeddable`);
        if (mapped.playable) problems.push(`${row.game_id}: non-playable fromArchive.playable is true`);
      }
      if (statusTexts[row.verdict] && mapped.statusText !== statusTexts[row.verdict]) {
        problems.push(`${row.game_id}: statusText is ${mapped.statusText}`);
      }
    }
    return {
      error: archive.error,
      archiveGames: archive.games.length,
      archivePlatforms: archive.platforms.length,
      consoles: consoles.length,
      accessible: accessible.size,
      targets: targetIds.length,
      manifestGames: manifest.counts.catalog_games,
      playable: playableRows.length,
      nonPlayable: nonPlayableRows.length,
      missingTargets,
      missingPlayable,
      problems: problems.slice(0, 40),
      playwrightScreenshot: null,
    };
  });

  expect(report.error, 'the merged archive answers').toBe('');
  expect(report.archiveGames, 'archive games after merge').toBe(332);
  expect(report.archivePlatforms, 'archive platforms after merge').toBe(40);
  expect(report.targets, 'INXANITY targets').toBe(306);
  expect(report.manifestGames, 'INXANITY catalog games').toBe(306);
  expect(report.accessible, 'every archive game is reachable from a console').toBe(332);
  expect(report.missingTargets, 'every INXANITY game is reachable from a console').toEqual([]);
  expect(report.missingPlayable, 'every probed playable game is reachable from a console').toEqual([]);
  expect(report.playable, 'probed playable games').toBe(214);
  expect(report.problems, 'runtime and status integration').toEqual([]);
  expect(errors, 'no page error').toEqual([]);
});

test('Console TV plays PES 6, labels PARTIALLY_PLAYABLE and EXTERNAL_ONLY, and returns to the catalog', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await openWall(page);
  await openConsole(page, 'sony', 'ps2');

  // PES 6 is probed PLAYABLE: Play opens its exact probed URL in the frame.
  await searchInConsole(page, 'PES 6');
  await expect(page.locator('.ck-details')).toContainText('Playable in the browser');
  const play = page.locator('.ck-details [data-ck="play"]');
  await expect(play).toHaveText('Play');
  await play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toHaveAttribute('data-framed', 'yes');
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pes6.url);
  await expect(runtime.locator('[data-rt-loading]')).toBeHidden({ timeout: 45_000 });
  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden();
  await expect(page.locator('#tvOs')).toBeVisible();

  // PES 2014 is probed PARTIALLY_PLAYABLE: the details and runtime say so.
  await searchInConsole(page, 'PES 2014');
  await expect(page.locator('.ck-details')).toContainText('Partly playable in the browser');
  await expect(page.locator('.ck-details [data-ck="play"]')).toHaveText('Play');
  await page.locator('.ck-details [data-ck="play"]').click();
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime.locator('.rt-meta')).toContainText('Playable in AIGAMERIA (with limitations)');
  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden();
  await expect(page.locator('#tvOs')).toBeVisible();

  // GTA III is EXTERNAL_ONLY: the details say it plays on its own site and the
  // Play label never claims it runs inside AIGAMERIA.
  await searchInConsole(page, 'Grand Theft Auto III');
  await expect(page.locator('.ck-details')).toContainText('Playable on its own site');
  await expect(page.locator('.ck-details [data-ck="play"]')).toHaveText('Not playable in AIGAMERIA');
  await page.locator('.ck-details [data-ck="play"]').click();
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toContainText('Playable on its own site');
  await runtime.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(runtime).toBeHidden();
  await expect(page.locator('#tvOs')).toBeVisible();

  expect(errors, 'no page error').toEqual([]);
  expect(evidenceScreenshot('pes-6'), 'PES 6 has a real evidence screenshot').toBeTruthy();
  expect(pes2014.verdict, 'PES 2014 is PARTIALLY_PLAYABLE').toBe('PARTIALLY_PLAYABLE');
  expect(gta3 && gta3.verdict, 'GTA III is EXTERNAL_ONLY').toBe('EXTERNAL_ONLY');
});

test('with every external site blocked, the catalog, statuses and Back still work', async ({ page }) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/i, (route) => route.abort());
  await openWall(page);
  await openConsole(page, 'sony', 'ps2');
  await searchInConsole(page, 'PES 2014');
  await expect(page.locator('.ck-details')).toContainText('Partly playable in the browser');
  await page.locator('.ck-details [data-ck="play"]').click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pes2014.url);
  await runtime.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(runtime).toBeHidden();
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error while offline').toEqual([]);
});

test('UNAVAILABLE and BROKEN games show their real status and never claim Play', async ({ page }) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));

  await wallSearchOpen(page, 'Mario Kart 8 Deluxe');
  const unavailableDetail = await openDetailFor(page, 'Mario Kart 8 Deluxe');
  await expect(page.locator(unavailableDetail)).toContainText('The source is unavailable');
  const unavailablePlay = page.locator(`${unavailableDetail} [data-ck="play"], ${unavailableDetail} [data-play]`);
  if ((await unavailablePlay.count()) > 0) {
    await expect(unavailablePlay.first()).toContainText('Not playable in AIGAMERIA');
  }
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  await wallSearchOpen(page, 'Darkwood');
  const brokenDetail = await openDetailFor(page, 'Darkwood');
  await expect(page.locator(brokenDetail)).toContainText('The browser build failed its probe');
  const brokenPlay = page.locator(`${brokenDetail} [data-ck="play"], ${brokenDetail} [data-play]`);
  if ((await brokenPlay.count()) > 0) {
    await expect(brokenPlay.first()).toContainText('Not playable in AIGAMERIA');
  }
  expect(rows.filter((row) => row.verdict === 'UNAVAILABLE').length, 'UNAVAILABLE games').toBe(16);
  expect(rows.filter((row) => ['BROKEN', 'FAILED'].includes(row.verdict)).length, 'BROKEN games').toBe(1);
  expect(errors, 'no page error').toEqual([]);
});
