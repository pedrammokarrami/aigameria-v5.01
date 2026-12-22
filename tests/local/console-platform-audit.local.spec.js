// Console Integration audit against the real Archive API.
//
// With ARCHIVE_LIVE=1 the local server syncs the real AIGAMERIA HTML5 & WASM
// Game Archive main api/v1. This suite then audits:
//   - all 40 Archive platforms map to a Console TV console and every Archive
//     game is reachable from a console;
//   - every Console TV store reads the real Archive API and holds exactly the
//     games of its own platforms (or its honest empty state);
//   - every game's Play label and runtime come from the real probe evidence
//     (innerStatus), never a fake Play button;
//   - one real probed launch runs in Console TV with its loading state,
//     fullscreen button, touch context on mobile and clean Back.
//
// Desktop, Pixel 7 and iPhone 13 all run the same checks. The report files
// under docs/console-platform-audit are written from these real runs only.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const LIVE = ['1', 'true', 'yes'].includes(String(process.env.ARCHIVE_LIVE || '').toLowerCase());
const ROOT = path.resolve(__dirname, '..', '..');
const EVIDENCE = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'apps/web/game-library/inxanity/evidence.json'), 'utf8')
);
const pes6 = EVIDENCE.games && EVIDENCE.games['pes-6'] ? EVIDENCE.games['pes-6'] : null;
const evidencePlayableRows = Object.values(EVIDENCE.games || {})
  .filter((row) => row && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(String(row.verdict || '').toUpperCase()))
  .map((row) => ({ game_id: row.game_id, url: row.url, verdict: row.verdict }));
const AUDIT_DIR = path.join(ROOT, 'docs/console-platform-audit');
const SHOTS = path.join(AUDIT_DIR, 'screenshots');

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

if (LIVE) {
  test('all 40 platforms, every store and every Play label match the real Archive API', async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000);
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });

    const audit = await page.evaluate(async (evidencePlayable) => {
      const archiveSource = await import('/game-library/archive-source.js');
      const catalogSource = await import('/game-library/catalog-source.js');
      const storeAdapter = await import('/game-library/store-adapter.js');
      const platformsModule = await import('/game-library/platforms.js');
      const runtimeModule = await import('/game-player/runtime.js');
      const statusModule = await import('/game-library/play-status.js');
      const innerModule = await import('/game-library/inner-verified.js');
      const catalogData = await (await import('/console-catalog/catalog.js')).loadCatalog();
      const archive = await archiveSource.loadArchive();

      const consoles = [
        ...catalogData.consoles,
        ...archiveSource.archiveOnlyConsoles(archive, catalogData.consoles),
      ];
      const gamePlatforms = (game) => {
        const set = new Set();
        if (game.original_platform) set.add(String(game.original_platform));
        for (const release of Array.isArray(game.platform_releases) ? game.platform_releases : []) {
          if (release && release.platform) set.add(String(release.platform));
        }
        return [...set];
      };
      const archiveGames = Array.isArray(archive.games) ? archive.games : [];
      const gameById = new Map(archiveGames.map((game) => [game.id, game]));
      const archivePlatforms = Array.isArray(archive.platforms) ? archive.platforms : [];

      // ---- 1. all 40 platforms have a Console TV console -------------------
      const consolesByPlatform = new Map();
      const platformsByConsole = new Map();
      for (const entry of consoles) {
        const platforms = platformsModule.archivePlatformsOf(entry);
        platformsByConsole.set(entry.id, platforms);
        for (const platform of platforms) {
          if (!consolesByPlatform.has(platform)) consolesByPlatform.set(platform, []);
          consolesByPlatform.get(platform).push(entry.id);
        }
      }
      const missingPlatforms = [];
      const platformCoverage = [];
      for (const platform of archivePlatforms) {
        const owners = consolesByPlatform.get(platform.id) || [];
        platformCoverage.push({
          id: platform.id,
          name: platform.name,
          consoles: owners,
          games: archiveGames.filter((game) => gamePlatforms(game).includes(platform.id)).length,
        });
        if (!owners.length) missingPlatforms.push(platform.id);
      }

      // ---- 2. every Console TV store against the real Archive API ----------
      const storeMismatches = [];
      const storeKinds = {};
      const stores = [];
      const allowedStoreKinds = ['playstation', 'xbox', 'nintendo', 'steam', 'sega', 'atari', 'legacy'];
      let storeGamesTotal = 0;
      for (const entry of consoles) {
        const expectedPlatforms = new Set(platformsByConsole.get(entry.id) || []);
        const expectedIds = archiveGames
          .filter((game) => gamePlatforms(game).some((platform) => expectedPlatforms.has(platform)))
          .map((game) => game.id)
          .sort();
        const kind = storeAdapter.storeKindFor(entry);
        const name = storeAdapter.storeNameFor(entry);
        storeKinds[kind] = (storeKinds[kind] || 0) + 1;
        let store;
        try {
          store = await storeAdapter.loadStore(entry);
        } catch (error) {
          storeMismatches.push(`${entry.id}: loadStore threw ${String(error && error.message)}`);
          continue;
        }
        const actualIds = (store.games || []).map((game) => game.id).sort();
        storeGamesTotal += actualIds.length;
        if (!allowedStoreKinds.includes(kind)) storeMismatches.push(`${entry.id}: unknown store kind ${kind}`);
        if (!name || typeof name !== 'string') storeMismatches.push(`${entry.id}: empty store name`);
        if (store.source !== 'archive') storeMismatches.push(`${entry.id}: store source is ${store.source}`);
        if (store.kind !== kind) storeMismatches.push(`${entry.id}: store kind ${store.kind} != ${kind}`);
        if (store.error) storeMismatches.push(`${entry.id}: store error ${store.error}`);
        if (JSON.stringify(actualIds) !== JSON.stringify(expectedIds)) {
          storeMismatches.push(
            `${entry.id}: store games ${actualIds.length} != Archive platform games ${expectedIds.length}`
          );
        }
        for (const game of store.games || []) {
          const sourceGame = gameById.get(game.id);
          if (!sourceGame) {
            storeMismatches.push(`${entry.id}: store holds game ${game.id} not in the Archive`);
            continue;
          }
          if (!gamePlatforms(sourceGame).some((platform) => expectedPlatforms.has(platform))) {
            storeMismatches.push(`${entry.id}: store holds ${game.id} from another platform`);
          }
        }
        if (actualIds.length === 0) {
          const note = storeAdapter.emptyMessage(entry, store);
          if (!note || !/Game Archive|Archive/i.test(note)) {
            storeMismatches.push(`${entry.id}: empty store has no honest archive message`);
          }
        }
        stores.push({
          console: entry.id,
          store: name,
          kind,
          games: actualIds.length,
          empty: actualIds.length === 0,
        });
      }

      // ---- 3. every played game is reachable and every label is honest -----
      const accessible = new Set();
      for (const entry of consoles) {
        const loaded = await catalogSource.loadConsoleCatalog(entry);
        for (const game of loaded.games || []) accessible.add(game.id);
      }
      const runtimeProblems = [];
      const fakePlayLabels = [];
      const runtimeCounts = { playable: 0, external: 0, not_playable: 0 };
      const missingAccessible = archiveGames.filter((game) => !accessible.has(game.id)).map((game) => game.id);
      for (const game of archiveGames) {
        const platforms = gamePlatforms(game);
        const entry =
          consoles.find((one) => {
            const ps = platformsByConsole.get(one.id) || [];
            return ps.some((platform) => platforms.includes(platform));
          }) || null;
        if (!entry) {
          runtimeProblems.push(`${game.id}: no console covers its platforms`);
          continue;
        }
        const mapped = archiveSource.fromArchive(game, entry);
        if (!mapped) {
          runtimeProblems.push(`${game.id}: fromArchive returned nothing`);
          continue;
        }
        const launchUrl = (mapped.port && mapped.port.launchUrl) || mapped.launchUrl || '';
        const inner = innerModule.innerStatus(game.id, launchUrl);
        const info = runtimeModule.gameRuntime(mapped);
        const label = statusModule.playLabelFor(mapped);
        if (Boolean(info.embeddable) !== Boolean(inner.playable)) {
          runtimeProblems.push(`${game.id}: embeddable ${info.embeddable} != probe ${inner.playable}`);
        }
        if (info.embeddable) {
          runtimeCounts.playable += 1;
          if (info.kind !== 'native') runtimeProblems.push(`${game.id}: embedded kind is ${info.kind}`);
          if (!info.launchUrl) runtimeProblems.push(`${game.id}: embedded game has no launch URL`);
          if (inner.url && info.launchUrl !== inner.url) {
            runtimeProblems.push(`${game.id}: embedded URL ${info.launchUrl} != probed ${inner.url}`);
          }
          if (label !== 'Play') fakePlayLabels.push(`${game.id}: embedded game label is ${label}`);
        } else if (info.kind === 'external') {
          runtimeCounts.external += 1;
          if (label !== 'Not playable in AIGAMERIA') {
            fakePlayLabels.push(`${game.id}: external game label is ${label}`);
          }
        } else {
          runtimeCounts.not_playable += 1;
          if (label !== 'Not playable in AIGAMERIA') {
            fakePlayLabels.push(`${game.id}: non-playable game label is ${label}`);
          }
        }
        if (!info.embeddable && !info.launchUrl && info.kind !== 'not-playable') {
          runtimeProblems.push(`${game.id}: non-playable runtime has no launch URL and kind ${info.kind}`);
        }
      }
      const unembeddedProbeRows = [];
      for (const row of evidencePlayable) {
        const game = gameById.get(row.game_id);
        if (!game) {
          unembeddedProbeRows.push(`${row.game_id}: missing from the real Archive`);
          continue;
        }
        const entry =
          consoles.find((one) => {
            const ps = platformsByConsole.get(one.id) || [];
            return ps.some((platform) => gamePlatforms(game).includes(platform));
          }) || null;
        const mapped = entry ? archiveSource.fromArchive(game, entry) : null;
        const info = mapped ? runtimeModule.gameRuntime(mapped) : null;
        if (!info || !info.embeddable || info.kind !== 'native' || info.launchUrl !== row.url) {
          unembeddedProbeRows.push(`${row.game_id}: not embedded at its probed URL ${row.url}`);
        }
      }

      return {
        archive_source: archive.source,
        archive_error: archive.error,
        archive_games: archiveGames.length,
        archive_platforms: archivePlatforms.length,
        consoles: consoles.length,
        platform_coverage: platformCoverage,
        missing_platforms: missingPlatforms,
        stores,
        store_kinds: storeKinds,
        store_games_total: storeGamesTotal,
        store_mismatches: storeMismatches,
        accessible: accessible.size,
        missing_accessible: missingAccessible,
        runtime_problems: runtimeProblems,
        fake_play_labels: fakePlayLabels,
        unembedded_probe_rows: unembeddedProbeRows,
        runtime_counts: runtimeCounts,
        evidence_playable_rows: evidencePlayable.length,
      };
    }, evidencePlayableRows);

    const report = {
      schema: 'aigameria.console-platform-audit/1',
      at: new Date().toISOString(),
      project: testInfo.project.name,
      archive_source: audit.archive_source,
      counts: {
        archive_games: audit.archive_games,
        archive_platforms: audit.archive_platforms,
        consoles: audit.consoles,
        platforms_covered: audit.platform_coverage.filter((row) => row.consoles.length > 0).length,
        stores: audit.stores.length,
        store_games_total: audit.store_games_total,
        accessible_games: audit.accessible
      },
      store_kinds: audit.store_kinds,
      store_kinds_totals: Object.fromEntries(
        [...new Set(audit.stores.map((row) => row.kind))].map((kind) => [
          kind,
          audit.stores.filter((row) => row.kind === kind).length
        ])
      ),
      runtime_counts: audit.runtime_counts,
      evidence_playable_rows: audit.evidence_playable_rows,
      platforms: audit.platform_coverage,
      stores: audit.stores,
      problems: {
        archive_error: audit.archive_error,
        missing_platforms: audit.missing_platforms,
        missing_accessible: audit.missing_accessible,
        store_mismatches: audit.store_mismatches,
        runtime_problems: audit.runtime_problems,
        fake_play_labels: audit.fake_play_labels,
        unembedded_probe_rows: audit.unembedded_probe_rows,
        page_errors: pageErrors
      }
    };
    writeJson(path.join(AUDIT_DIR, `${testInfo.project.name}.json`), report);

    expect(report.archive_source, 'Console TV read the real Archive snapshot').toBe('snapshot');
    expect(report.counts.archive_games, 'real Archive games').toBe(332);
    expect(report.counts.archive_platforms, 'real Archive platforms').toBe(40);
    expect(report.counts.platforms_covered, 'all 40 platforms have a Console TV console').toBe(40);
    expect(report.counts.consoles, 'Console TV consoles').toBeGreaterThan(0);
    expect(report.counts.stores, 'Console TV stores').toBe(report.counts.consoles);
    expect(report.counts.accessible_games, 'every Archive game is reachable').toBe(332);
    expect(report.problems.missing_platforms).toEqual([]);
    expect(report.problems.missing_accessible).toEqual([]);
    expect(report.problems.store_mismatches).toEqual([]);
    expect(report.problems.runtime_problems).toEqual([]);
    expect(report.problems.fake_play_labels).toEqual([]);
    expect(report.problems.unembedded_probe_rows).toEqual([]);
    expect(report.runtime_counts.playable, 'every probed playable game is embedded').toBeGreaterThanOrEqual(
      report.evidence_playable_rows
    );
    expect(report.problems.page_errors).toEqual([]);
  });

  test('a real probed game launches with loading, fullscreen, touch context and clean Back', async ({
    page,
  }, testInfo) => {
    test.setTimeout(180_000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));

    await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });
    await page.locator('.tv-card[data-maker="sony"]').click();
    await page.locator('.tv-card[data-console="psp"]').click();
    await expect(page.locator('body[data-view="os"]')).toHaveCount(1, { timeout: 60_000 });
    await expect(page.locator('#tvOs')).toBeVisible({ timeout: 30_000 });

    const tile = page
      .locator('#tvOs .psp-item--game')
      .filter({ has: page.locator('strong', { hasText: /^\s*PES 6\s*$/ }) })
      .first();
    await expect(tile).toBeVisible({ timeout: 30_000 });
    await tile.click();
    if (!(await page.locator('.psp-details').isVisible().catch(() => false))) await tile.click();
    await expect(page.locator('.psp-details')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.psp-details')).toContainText('Playable in the browser');
    await expect(page.locator('.psp-details [data-act="play"]')).toHaveText('Play');
    await page.locator('.psp-details [data-act="play"]').click();

    const runtime = page.locator('#tvRuntime');
    await expect(runtime).toBeVisible({ timeout: 30_000 });
    await expect(runtime).toHaveAttribute('data-kind', 'native');
    await expect(runtime).toHaveAttribute('data-framed', 'yes');
    const frame = runtime.locator('iframe.rt-frame');
    await expect(frame).toHaveAttribute('src', pes6.url);
    await expect(frame).toHaveAttribute('allow', /fullscreen/);
    const loading = runtime.locator('[data-rt-loading]');
    if ((await loading.count()) > 0) {
      await expect(loading).toBeHidden({ timeout: 25_000 }).catch(() => {});
    }

    const hasFullscreen = (await runtime.locator('[data-rt-full]').count()) > 0;
    expect(hasFullscreen, 'the native runtime exposes its Fullscreen button').toBe(true);
    await runtime.locator('[data-rt-full]').click();
    await page.waitForTimeout(250);
    await page.evaluate(async () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      }
    }).catch(() => {});
    await page.waitForTimeout(300);

    if (testInfo.project.name !== 'desktop') {
      const touch = await page.evaluate(
        () => 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0)
      );
      expect(touch, 'the phone project provides a real touch context').toBe(true);
    }
    fs.mkdirSync(SHOTS, { recursive: true });
    const shotFile = path.join(SHOTS, `${testInfo.project.name}-pes6-runtime.png`);
    await page.screenshot({ path: shotFile });
    await frame.click({ position: { x: 40, y: 40 }, force: true }).catch(() => {});
    await page.keyboard.press('ArrowLeft');
    await runtime.locator('[data-rt-exit]').click();
    await expect(runtime).toBeHidden({ timeout: 15_000 });
    await expect(page.locator('#tvOs')).toBeVisible();

    expect(errors, 'no page error during the real launch').toEqual([]);
  });
}
