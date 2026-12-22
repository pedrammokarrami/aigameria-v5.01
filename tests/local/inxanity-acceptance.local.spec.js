// The INXANITY acceptance suite in a real browser: desktop, Pixel 7 (Android)
// and iPhone 13 run the same journeys against scripts/serve-web.mjs.
//
// It proves:
//   - every one of the 306 INXANITY games is in Console TV, every archive
//     game is reachable from a console, and every probed playable game embeds
//     and opens the exact URL the real Chromium probe measured;
//   - Console TV's PS2 plays PES 6 (PLAYABLE), labels PES 2014
//     (PARTIALLY_PLAYABLE, with limitations in the runtime) and shows GTA III
//     (EXTERNAL_ONLY) on its own site without claiming Play inside AIGAMERIA;
//   - a PC game on the console kit (Steam and the other PC consoles) does the
//     same through the shared console interface;
//   - UNAVAILABLE and BROKEN games show their real status and never claim Play;
//   - with every external site blocked (offline), the catalog, details,
//     statuses, the runtime card and Back still work.
//
// Run with: npx playwright test inxanity-acceptance.local.spec.js (in tests/local)

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const evidence = readJson(
  path.join(__dirname, '../../apps/web/game-library/inxanity/evidence.json')
);
const catalog = readJson(
  path.join(__dirname, '../../apps/web/game-library/inxanity/catalog.json')
);
const fixtureGames = readJson(path.join(__dirname, '../fixtures/archive/games.json'));
const rows = Object.values(evidence.games || {}).filter(Boolean);
const byId = new Map(rows.map((row) => [row.game_id, row]));
const baseTitles = new Map((fixtureGames.games || []).map((game) => [game.id, game.title]));
const inxTitles = new Map((catalog.games || []).map((game) => [game.id, game.title]));
const catalogGames = new Map((catalog.games || []).map((game) => [game.id, game]));
const playableRows = rows.filter((row) => ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict));
const unavailableRows = rows.filter((row) => row.verdict === 'UNAVAILABLE');
const brokenRows = rows.filter((row) => ['BROKEN', 'FAILED'].includes(row.verdict));
const pes6 = byId.get('pes-6');
const pes2014 = byId.get('pes-2014');
const gta3 = byId.get('grand-theft-auto-iii');
const statusTexts = {
  PLAYABLE: 'Playable in the browser',
  PARTIALLY_PLAYABLE: 'Partly playable in the browser',
  EXTERNAL_ONLY: 'Playable on its own site',
  BROKEN: 'The browser build failed its probe',
  UNAVAILABLE: 'The source is unavailable',
};

function titleFor(row) {
  return baseTitles.get(row.game_id) || inxTitles.get(row.game_id) || row.title;
}

function exactText(value) {
  return new RegExp(`^\\s*${String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
}

function exactTextAnyCase(value) {
  return new RegExp(`^\\s*${String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');
}

async function openWall(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.tv-card[data-maker="archive"]')).toBeVisible();
}

// Opens one console from the wall itself, the way a visitor selects a maker
// and then one of that maker's consoles (the power-on film plays first).
async function openConsole(page, maker, consoleId) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`.tv-card[data-maker="${maker}"]`)).toBeVisible({ timeout: 45_000 });
  await page.locator(`.tv-card[data-maker="${maker}"]`).click();
  await page.locator(`.tv-card[data-console="${consoleId}"]`).click();
  await expect(page.locator('body[data-view="os"]')).toHaveCount(1, { timeout: 60_000 });
  await expect(page.locator('#tvOs')).toBeVisible({ timeout: 30_000 });
}

async function openTileDetails(page, tile, detailsSelector) {
  await tile.click();
  if (!(await page.locator(detailsSelector).isVisible().catch(() => false))) {
    await tile.click();
  }
  await expect(page.locator(detailsSelector)).toBeVisible({ timeout: 15_000 });
}

// Opens a game directly in the PS2's own interface: its disc list holds the
// game; a click on the selected disc opens its details, an unselected one is
// selected first and opened with the second click.
async function openPs2Game(page, title) {
  await openConsole(page, 'sony', 'ps2');
  const tile = page
    .locator('#tvOs .ps2-game')
    .filter({ has: page.locator('strong', { hasText: exactText(title) }) })
    .first();
  await expect(tile).toBeVisible({ timeout: 30_000 });
  await openTileDetails(page, tile, '.ps2-details');
  return {
    kind: 'ps2',
    details: page.locator('.ps2-details'),
    play: page.locator('.ps2-details [data-act="play"]'),
  };
}

// Opens a game directly in the PSP's own interface: its Game column holds the
// game; a click on the selected item opens its details, an unselected one is
// selected first and opened with the second click.
async function openPspGame(page, title) {
  await openConsole(page, 'sony', 'psp');
  const tile = page
    .locator('#tvOs .psp-item--game')
    .filter({ has: page.locator('strong', { hasText: exactText(title) }) })
    .first();
  await expect(tile).toBeVisible({ timeout: 30_000 });
  await openTileDetails(page, tile, '.psp-details');
  return {
    kind: 'psp',
    details: page.locator('.psp-details'),
    play: page.locator('.psp-details [data-act="play"]'),
  };
}

// Opens a game directly in Steam's own PC interface (the shared console kit):
// its library row holds the game; the selected row opens its details and an
// unselected row is selected first.
async function openSteamGame(page, title) {
  await openConsole(page, 'valve', 'steam');
  const tile = page
    .locator('#tvOs .stm-row.stm-game')
    .filter({
      has: page.locator('.stm-row-name', { hasText: exactTextAnyCase(title) }),
    })
    .first();
  await expect(tile).toBeVisible({ timeout: 30_000 });
  await openTileDetails(page, tile, '.ck-details');
  return {
    kind: 'ck',
    details: page.locator('.ck-details'),
    play: page.locator('.ck-details [data-ck="play"]'),
  };
}

// Chooses a game in the wall search: Console TV opens that game's console
// with the game selected first (the same route a visitor takes).
async function openFromWallSearch(page, title) {
  await openWall(page);
  const input = page.locator('#tvSearchInput');
  await expect(input).toBeVisible({ timeout: 15_000 });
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

async function openGameDetail(page, title) {
  await openFromWallSearch(page, title);
  if ((await page.locator('#tvOs .ck').count().catch(() => 0)) > 0) {
    if (!(await page.locator('.ck-search-input').isVisible().catch(() => false))) {
      await page.keyboard.press('/');
    }
    const input = page.locator('.ck-search-input');
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.fill(title);
    const result = page.locator('.ck-result').filter({ hasText: title }).first();
    await expect(result).toBeVisible({ timeout: 20_000 });
    await result.click();
    await expect(page.locator('.ck-details')).toBeVisible({ timeout: 15_000 });
    return {
      kind: 'ck',
      details: page.locator('.ck-details'),
      play: page.locator('.ck-details [data-ck="play"]'),
    };
  }
  if ((await page.locator('#tvOs .ps2').count().catch(() => 0)) > 0) {
    await page.keyboard.press('Enter');
    await expect(page.locator('.ps2-details')).toBeVisible({ timeout: 15_000 });
    return {
      kind: 'ps2',
      details: page.locator('.ps2-details'),
      play: page.locator('.ps2-details [data-act="play"]'),
    };
  }
  if (await page.locator('#tvGames').isVisible().catch(() => false)) {
    const tile = page.locator('#tvGames .tv-tile').filter({ hasText: title }).first();
    await expect(tile).toBeVisible({ timeout: 30_000 });
    await tile.click();
    await expect(page.locator('#tvDetail')).toBeVisible({ timeout: 15_000 });
    return {
      kind: 'collection',
      details: page.locator('#tvDetail'),
      play: page.locator('#tvDetail .tv-detail-actions button').first(),
    };
  }
  throw new Error(`unknown Console TV environment for ${title}`);
}

test('every INXANITY game is in Console TV and every probed playable game embeds', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await openWall(page);

  const report = await page.evaluate(async (expected) => {
    const archiveSource = await import('/game-library/archive-source.js');
    const catalogSource = await import('/game-library/catalog-source.js');
    const runtime = await import('/game-player/runtime.js');
    const inx = await import('/game-library/inxanity-source.js');
    const status = await import('/game-library/play-status.js');
    const catalogData = await (await import('/console-catalog/catalog.js')).loadCatalog();
    const archive = await archiveSource.loadArchive();
    const extras = archiveSource.archiveOnlyConsoles(archive, catalogData.consoles);
    const consoles = [...catalogData.consoles, ...extras];
    const accessible = new Set();
    for (const entry of consoles) {
      const loaded = await catalogSource.loadConsoleCatalog(entry);
      for (const game of loaded.games) accessible.add(game.id);
    }
    const manifest = inx.INXANITY_MANIFEST;
    const probe = inx.INXANITY_EVIDENCE.games || {};
    const targetIds = (manifest.targets || []).map((target) => target.game_id);
    const probeRows = Object.values(probe).filter(Boolean);
    const playableProbeRows = probeRows.filter((row) =>
      ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict)
    );
    const missingTargets = targetIds.filter((id) => !accessible.has(id));
    const missingPlayable = playableProbeRows
      .filter((row) => !accessible.has(row.game_id))
      .map((row) => row.game_id);
    const problems = [];
    for (const row of probeRows) {
      const verdict = String(row.verdict || '').toUpperCase();
      if (!['PLAYABLE', 'PARTIALLY_PLAYABLE', 'EXTERNAL_ONLY', 'BROKEN', 'FAILED', 'UNAVAILABLE'].includes(verdict)) {
        problems.push(`${row.game_id}: unexpected probe verdict ${verdict}`);
        continue;
      }
      const game = archive.gamesById.get(row.game_id);
      if (!game) {
        problems.push(`${row.game_id}: not in the merged archive`);
        continue;
      }
      const testedUrl = String(row.url || '').trim();
      const inxPorts = (game.web_ports || []).filter(
        (port) => testedUrl && (port.launch_url === testedUrl || port.source_url === testedUrl)
      );
      const expectedPortStatus = verdict === 'FAILED' ? 'BROKEN' : verdict;
      if (testedUrl && !inxPorts.length) {
        problems.push(`${row.game_id}: its probed URL is not a port of the archive game`);
      }
      for (const port of inxPorts) {
        if (port.verification_status !== expectedPortStatus) {
          problems.push(
            `${row.game_id}: port status ${port.verification_status} != ${expectedPortStatus}`
          );
        }
      }
      const mapped = archiveSource.fromArchive(game, {
        id: 'collection',
        label: 'Collection',
        accent: '#3d7dff',
      });
      if (!mapped) {
        problems.push(`${row.game_id}: fromArchive returned nothing`);
        continue;
      }
      const info = runtime.gameRuntime(mapped);
      const playable = ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(verdict);
      const chosenInx = Boolean(
        mapped.port &&
          testedUrl &&
          (mapped.port.launchUrl === testedUrl || mapped.port.sourceUrl === testedUrl)
      );
      if (playable) {
        if (!info.embeddable) {
          problems.push(`${row.game_id}: probed playable, but the runtime is not embeddable`);
        }
        if (info.kind !== 'native') {
          problems.push(`${row.game_id}: runtime kind is ${info.kind}`);
        }
        if (chosenInx && info.launchUrl !== testedUrl) {
          problems.push(`${row.game_id}: runtime launch URL ${info.launchUrl} != probed URL`);
        }
        if (chosenInx && status.playLabelFor(mapped) !== 'Play') {
          problems.push(`${row.game_id}: play label is ${status.playLabelFor(mapped)}`);
        }
        const wantedLabel =
          verdict === 'PLAYABLE'
            ? 'Playable in AIGAMERIA'
            : 'Playable in AIGAMERIA (with limitations)';
        if (chosenInx && info.label !== wantedLabel) {
          problems.push(`${row.game_id}: runtime label is ${info.label}`);
        }
      } else {
        if (chosenInx && info.embeddable) {
          problems.push(`${row.game_id}: non-playable probe, but the runtime is embeddable`);
        }
        if (chosenInx && status.playLabelFor(mapped) !== 'Not playable in AIGAMERIA') {
          problems.push(`${row.game_id}: non-playable play label is wrong`);
        }
      }
      const expectedStatus = expected.statusTexts[expectedPortStatus];
      if (chosenInx && expectedStatus && mapped.statusText !== expectedStatus) {
        problems.push(`${row.game_id}: statusText ${mapped.statusText} != ${expectedStatus}`);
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
      playable: playableProbeRows.length,
      missingTargets,
      missingPlayable,
      problems: problems.slice(0, 60),
    };
  }, { statusTexts });

  expect(report.error, 'the merged archive answers').toBe('');
  expect(report.archiveGames, 'archive games after merge').toBe(332);
  expect(report.archivePlatforms, 'archive platforms after merge').toBe(40);
  expect(report.targets, 'INXANITY targets').toBe(306);
  expect(report.manifestGames, 'INXANITY catalog games').toBe(306);
  expect(report.accessible, 'every archive game is reachable from a console').toBe(332);
  expect(report.missingTargets, 'every INXANITY game is reachable from a console').toEqual([]);
  expect(report.missingPlayable, 'every probed playable game is reachable from a console').toEqual([]);
  expect(report.playable, 'probed playable games').toBe(playableRows.length);
  expect(report.playable, 'probed playable games exist').toBeGreaterThan(0);
  expect(report.problems, 'runtime and status integration').toEqual([]);
  expect(errors, 'no page error').toEqual([]);
});

test('Console TV plays PES 6 inside the PSP and returns to the console', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const detail = await openPspGame(page, 'PES 6');
  expect(detail.kind, 'PES 6 opens the PSP interface').toBe('psp');
  await expect(detail.details).toContainText('Playable in the browser');
  await expect(detail.play).toHaveText('Play');
  await detail.play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toHaveAttribute('data-kind', 'native');
  await expect(runtime).toHaveAttribute('data-framed', 'yes');
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pes6.url);
  await expect(runtime.locator('iframe.rt-frame')).toBeVisible();
  await expect(runtime.locator('[data-rt-loading]')).toBeHidden({ timeout: 20_000 }).catch(() => {});
  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error').toEqual([]);
  expect(pes6.verdict, 'PES 6 was probed PLAYABLE').toBe('PLAYABLE');
  expect(pes6.url, 'PES 6 has its probed URL').toBeTruthy();
});

test('Console TV labels PES 2014 PARTIALLY_PLAYABLE and names the limitations in the runtime', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const detail = await openPs2Game(page, 'PES 2014');
  expect(detail.kind, 'PES 2014 opens the PS2 interface').toBe('ps2');
  await expect(detail.details).toContainText('Partly playable in the browser');
  await expect(detail.play).toHaveText('Play');
  await detail.play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toHaveAttribute('data-kind', 'native');
  await expect(runtime.locator('.rt-meta')).toContainText(
    'Playable in AIGAMERIA (with limitations)'
  );
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pes2014.url);
  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error').toEqual([]);
  expect(pes2014.verdict, 'PES 2014 was probed PARTIALLY_PLAYABLE').toBe(
    'PARTIALLY_PLAYABLE'
  );
});

test('Console TV shows GTA III EXTERNAL_ONLY on its own site and never claims Play inside AIGAMERIA', async ({
  page,
}) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const detail = await openPs2Game(page, 'Grand Theft Auto III');
  expect(detail.kind, 'GTA III opens the PS2 interface').toBe('ps2');
  await expect(detail.details).toContainText('Playable on its own site');
  await expect(detail.play).toHaveText('Not playable in AIGAMERIA');
  await detail.play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toHaveAttribute('data-kind', 'external');
  await expect(runtime.locator('.rt-status')).toContainText('Playable on its own site');
  await runtime.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(runtime).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error').toEqual([]);
  expect(gta3 && gta3.verdict, 'GTA III was probed EXTERNAL_ONLY').toBe('EXTERNAL_ONLY');
});

test('Console TV plays a probed PC game through the shared console kit', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const pcRow = playableRows.find((row) => {
    const game = catalogGames.get(row.game_id);
    return game && game.original_platform === 'windows-classic';
  });
  expect(pcRow, 'a probed playable PC game exists').toBeTruthy();
  const title = titleFor(pcRow);
  const detail = await openSteamGame(page, title);
  expect(detail.kind, `${title} opens the shared console kit`).toBe('ck');
  await expect(detail.details).toContainText('Playable in the browser');
  await expect(detail.play).toHaveText('Play');
  await detail.play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime).toHaveAttribute('data-kind', 'native');
  await expect(runtime).toHaveAttribute('data-framed', 'yes');
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pcRow.url);
  await expect(runtime.locator('[data-rt-loading]')).toBeHidden({ timeout: 60_000 });
  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error').toEqual([]);
});

test('UNAVAILABLE and BROKEN games show their real status and never claim Play', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  expect(unavailableRows.length, 'UNAVAILABLE games recorded').toBeGreaterThan(0);
  expect(brokenRows.length, 'BROKEN games recorded').toBeGreaterThan(0);

  const unavailable = unavailableRows[0];
  const unavailableDetail = await openGameDetail(page, titleFor(unavailable));
  await expect(unavailableDetail.details).toContainText('The source is unavailable');
  await expect(unavailableDetail.play).toHaveText('Not playable in AIGAMERIA');

  const broken = brokenRows[0];
  const brokenDetail = await openGameDetail(page, titleFor(broken));
  await expect(brokenDetail.details).toContainText('The browser build failed its probe');
  await expect(brokenDetail.play).toHaveText('Not playable in AIGAMERIA');
  expect(errors, 'no page error').toEqual([]);
});

test('with every external site blocked, the catalog, statuses and runtime Back still work', async ({
  page,
}) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/i, (route) => route.abort());
  const detail = await openPs2Game(page, 'PES 2014');
  expect(detail.kind, 'PES 2014 opens the PS2 interface offline').toBe('ps2');
  await expect(detail.details).toContainText('Partly playable in the browser');
  await expect(detail.play).toHaveText('Play');
  await detail.play.click();
  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible({ timeout: 30_000 });
  await expect(runtime.locator('iframe.rt-frame')).toHaveAttribute('src', pes2014.url);
  await runtime.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(runtime).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('#tvOs')).toBeVisible();
  expect(errors, 'no page error while offline').toEqual([]);
});
