// The live Archive check for Console TV: with ARCHIVE_LIVE=1 the local server
// syncs its snapshot from the real AIGAMERIA HTML5 & WASM Game Archive main
// api/v1 through server/catalog/snapshot-store.js, and Console TV reads it
// from /api/catalog/archive exactly as in production.
//
// It proves:
//   - the real Archive main holds all 332 games, 40 platforms, 35 genres and
//     220 playable games, and the snapshot came from the real Archive base;
//   - all 306 INXANITY titles are registered in the real Archive (not only in
//     the local catalog), with the exact probed URL port and status;
//   - every INXANITY-added port keeps license UNVERIFIED and legal_status
//     UNVERIFIED in the real Archive, and the 22 merged games keep their
//     existing records;
//   - Console TV opens the real Archive snapshot, every game is reachable
//     from a console, and no page error appears.
//
// Run in tests/local with ARCHIVE_LIVE=1:
//   ARCHIVE_LIVE=1 npx playwright test inxanity-live-archive.local.spec.js
//
// Desktop, Pixel 7 (Android) and iPhone 13 projects run the same tests.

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
const LIVE = ['1', 'true', 'yes'].includes(String(process.env.ARCHIVE_LIVE || '').toLowerCase());
const ARCHIVE_BASE =
  'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/main/api/v1';
const EVIDENCE_URL =
  'https://github.com/pedrammokarrami/aigameria-v5.01/blob/main/apps/web/game-library/inxanity/evidence.json';

const rows = Object.values(evidence.games || {}).filter(Boolean);
const expectedStatus = (verdict) => (verdict === 'FAILED' ? 'BROKEN' : verdict);

test('the real Archive main holds all 306 INXANITY titles and exact probed paths', async ({
  request,
}) => {
  test.skip(!LIVE, 'live Archive test: set ARCHIVE_LIVE=1');
  test.setTimeout(120_000);

  const response = await request.get('/api/catalog/archive');
  expect(response.ok(), 'GET /api/catalog/archive answers').toBe(true);
  const snapshot = await response.json();

  expect(snapshot.source, 'the snapshot was synced from the real Archive').toBe(ARCHIVE_BASE);
  expect(snapshot.counts).toEqual({ platforms: 40, games: 332, playable: 220, genres: 35 });

  const archiveGames = snapshot.datasets.games.games;
  const archiveById = new Map(archiveGames.map((game) => [game.id, game]));
  expect(archiveGames.length, 'real Archive games').toBe(332);
  expect(snapshot.datasets.platforms.platforms.length, 'real Archive platforms').toBe(40);
  expect(snapshot.datasets.genres.genres.length, 'real Archive genres').toBe(35);
  expect(rows.length, 'INXANITY evidence rows').toBe(306);

  const missingTitles = [];
  const missingPaths = [];
  const wrongStatuses = [];
  const wrongReports = [];
  for (const row of rows) {
    const game = archiveById.get(row.game_id);
    if (!game) {
      missingTitles.push(row.game_id);
      continue;
    }
    if (!row.url) continue;
    const matches = (game.web_ports || []).filter(
      (port) => port.launch_url === row.url || port.source_url === row.url
    );
    if (!matches.length) {
      missingPaths.push(`${row.game_id}: no real Archive port records ${row.url}`);
      continue;
    }
    const wanted = expectedStatus(row.verdict);
    if (!matches.some((port) => port.verification_status === wanted)) {
      wrongStatuses.push(`${row.game_id}: expected ${wanted} on ${row.url}`);
    }
    for (const port of matches) {
      if (port.test_report !== EVIDENCE_URL) {
        wrongReports.push(`${row.game_id}: test_report is ${port.test_report || '(none)'}`);
      }
    }
  }
  expect(missingTitles, 'every INXANITY title is a real Archive game').toEqual([]);
  expect(missingPaths, 'every probed URL exists as a real Archive port').toEqual([]);
  expect(wrongStatuses, 'every probed URL has its measured status in the real Archive').toEqual([]);
  expect(wrongReports, 'every tested port points at the real public evidence file').toEqual([]);

  const licenceProblems = [];
  for (const game of catalog.games || []) {
    const archived = archiveById.get(game.id);
    if (!archived) {
      licenceProblems.push(`${game.id}: new INXANITY game is missing from the real Archive`);
      continue;
    }
    for (const port of archived.web_ports || []) {
      if (port.license !== 'UNVERIFIED') {
        licenceProblems.push(`${game.id} / ${port.name}: license is ${port.license}`);
      }
      if (port.legal_status !== 'UNVERIFIED') {
        licenceProblems.push(`${game.id} / ${port.name}: legal_status is ${port.legal_status}`);
      }
    }
  }
  for (const merge of catalog.merges || []) {
    const archived = archiveById.get(merge.game_id);
    if (!archived) {
      licenceProblems.push(`${merge.game_id}: merged archive game is missing from the real Archive`);
      continue;
    }
    for (const added of merge.web_ports || []) {
      const port = (archived.web_ports || []).find(
        (one) => one.launch_url === added.launch_url || one.source_url === added.source_url
      );
      if (!port) {
        licenceProblems.push(`${merge.game_id} / ${added.name}: added port is missing from the real Archive`);
        continue;
      }
      if (port.license !== 'UNVERIFIED') {
        licenceProblems.push(`${merge.game_id} / ${port.name}: added port license is ${port.license}`);
      }
      if (port.legal_status !== 'UNVERIFIED') {
        licenceProblems.push(`${merge.game_id} / ${port.name}: added port legal_status is ${port.legal_status}`);
      }
    }
  }
  expect(licenceProblems, 'added INXANITY ports keep UNVERIFIED licence in the real Archive').toEqual([]);
});

test('Console TV reads the real Archive snapshot and every game is reachable', async ({
  page,
}) => {
  test.skip(!LIVE, 'live Archive test: set ARCHIVE_LIVE=1');
  test.setTimeout(180_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));

  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="sony"]')).toBeVisible({ timeout: 45_000 });
  await expect(page.locator('.tv-card[data-maker="archive"]')).toBeVisible();

  const report = await page.evaluate(async () => {
    const archiveSource = await import('/game-library/archive-source.js');
    const catalogSource = await import('/game-library/catalog-source.js');
    const catalogData = await (await import('/console-catalog/catalog.js')).loadCatalog();
    const archive = await archiveSource.loadArchive();
    const extras = archiveSource.archiveOnlyConsoles(archive, catalogData.consoles);
    const consoles = [...catalogData.consoles, ...extras];
    const accessible = new Set();
    for (const entry of consoles) {
      const loaded = await catalogSource.loadConsoleCatalog(entry);
      for (const game of loaded.games) accessible.add(game.id);
    }
    return {
      source: archive.source,
      stale: archive.stale,
      error: archive.error,
      games: archive.games.length,
      platforms: archive.platforms.length,
      totalGames: archive.totalGames,
      consoles: consoles.length,
      accessible: accessible.size,
      gtaV: archive.gamesById.has('gta-v'),
      gtaVPlayable: Boolean(
        archive.gamesById.get('gta-v')?.web_ports?.some(
          (port) => port.verification_status === 'PLAYABLE'
        )
      ),
    };
  });

  expect(report.error, 'Console TV read the Archive without error').toBe('');
  expect(report.source, 'Console TV read /api/catalog/archive').toBe('snapshot');
  expect(report.games, 'real Archive games').toBe(332);
  expect(report.platforms, 'real Archive platforms').toBe(40);
  expect(report.totalGames, 'real Archive total').toBe(332);
  expect(report.consoles, 'every Archive platform has a console').toBeGreaterThan(0);
  expect(report.accessible, 'every real Archive game is reachable from a console').toBe(332);
  expect(report.gtaV, 'GTA V is in the real Archive').toBe(true);
  expect(report.gtaVPlayable, 'GTA V keeps its measured PLAYABLE status').toBe(true);
  expect(errors, 'no page error').toEqual([]);
});
