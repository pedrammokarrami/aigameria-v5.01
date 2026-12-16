// The data contract between the screens: the home, the store, the wall's
// search, History, Favourites and the Continue card must all read the same
// games, from the server in production. A local fixture may be shown only
// when ?fixtures=1 asks for it, and a console with no server games must
// say so honestly instead of showing anything invented.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { WALL, powerOn, openStore, storeGameIds } from './helpers.js';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const GAMES = JSON.parse(readFileSync(resolve(HERE, '../../../apps/web/game-library/games.json'), 'utf8'));
const RECORDED = JSON.parse(readFileSync(resolve(HERE, '../fixtures/games-api.json'), 'utf8'));

// Every id in the local mock file, across all platforms: none of these may
// appear anywhere in production.
const FIXTURE_IDS = new Set();
Object.values(GAMES.platforms).forEach((list) => (list || []).forEach((game) => FIXTURE_IDS.add(game.id)));

const SERVER_IDS = new Set(RECORDED.data.games.map((game) => String(game.game_id)));

// Load every console's catalog the way the app does, in the page itself.
async function readCatalogs(page) {
  return page.evaluate(async () => {
    const catalog = await (await fetch('./console-catalog/catalog.json')).json();
    const source = await import('./game-library/catalog-source.js');
    const loaded = [];
    for (const entry of catalog.consoles) {
      const result = await source.loadConsoleCatalog(entry);
      loaded.push({
        id: entry.id,
        name: entry.name,
        source: result.source,
        empty: result.empty,
        error: result.error,
        note: result.note,
        ids: result.games.map((game) => game.id),
        titles: result.games.map((game) => game.title),
      });
    }
    return { fixturesEnabled: source.fixturesEnabled(), loaded };
  });
}

test.describe('the game data contract', () => {
  test('production reads only the server, and no fixture id reaches any console', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark', { timeout: 20_000 });
    const { fixturesEnabled, loaded } = await readCatalogs(page);

    expect(fixturesEnabled, 'fixtures are on without ?fixtures=1').toBe(false);
    expect(loaded.length, 'no console was read').toBeGreaterThan(50);

    for (const catalog of loaded) {
      expect(catalog.source, `${catalog.id} did not read the server`).toBe('server');
      const leaked = catalog.ids.filter((id) => FIXTURE_IDS.has(id));
      expect(leaked, `${catalog.id} shows local fixture games in production`).toEqual([]);
      const unknown = catalog.ids.filter((id) => !SERVER_IDS.has(id));
      expect(unknown, `${catalog.id} shows ids the server never sent`).toEqual([]);
    }

    // A console with no platform on the server is honestly empty and says so.
    const ps2 = loaded.find((item) => item.id === 'ps2');
    expect(ps2.ids, 'PS2 has games although the server has none for it').toEqual([]);
    expect(ps2.empty).toBe(true);
    expect(ps2.note).toBe('No PlayStation 2 games are on the AIGAMERIA server yet.');

    // A console whose platform the server does carry reads real games.
    const ps5 = loaded.find((item) => item.id === 'ps5');
    expect(ps5.ids.length).toBeGreaterThan(0);
    expect(ps5.note).toBe('');
  });

  test('PS2 home and store both say the server has no PS2 games, and show none', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error && error.message ? error.message : error)));
    await powerOn(page, { maker: 'sony', consoleId: 'ps2' });

    const note = page.locator('.ps2 .env-none');
    await expect(note).toBeVisible();
    await expect(note.locator('.env-none-text')).toHaveText('No PlayStation 2 games are on the AIGAMERIA server yet.');
    await expect(page.locator('.ps2-game')).toHaveCount(0);
    expect(await page.locator('.ps2').innerText(), 'a fixture title is on the PS2 home').not.toContain('Jade Harbor');

    await openStore(page);
    const text = await page.locator('.store-shell').innerText();
    expect(text, 'the store and the home disagree').toMatch(/No PlayStation 2 games are on the AIGAMERIA server yet/i);
    expect(await storeGameIds(page)).toEqual([]);
    expect(text).not.toContain('Jade Harbor');

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
    expect(errors, 'page errors during the PS2 journey').toEqual([]);
  });

  test('PS4 home and store show exactly the games the catalog source gives', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps4' });
    const catalog = await page.evaluate(async () => {
      const all = await (await fetch('./console-catalog/catalog.json')).json();
      const entry = all.consoles.find((item) => item.id === 'ps4');
      const source = await import('./game-library/catalog-source.js');
      const loaded = await source.loadConsoleCatalog(entry);
      return {
        source: loaded.source,
        ids: loaded.games.map((game) => game.id),
        titles: loaded.games.map((game) => game.title).sort(),
      };
    });
    expect(catalog.source).toBe('server');
    expect(catalog.ids.length, 'the recorded server has no PS4 games').toBeGreaterThan(0);

    const homeTitles = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.ps4-tile')).map((tile) => tile.getAttribute('aria-label')).sort()
    );
    expect(homeTitles, 'the home does not show the source games').toEqual(catalog.titles);

    await openStore(page);
    // A store shows a game twice by design when it is featured at the top
    // and again in the grid, so the comparison is of the set of ids.
    const storeIds = Array.from(new Set(await storeGameIds(page))).sort();
    expect(storeIds, 'the store does not show the same games as the home').toEqual(catalog.ids.slice().sort());
    expect(catalog.ids.filter((id) => FIXTURE_IDS.has(id)), 'a fixture id reached the PS4 store').toEqual([]);
  });

  test('the wall search reads the same server games, never the fixtures', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.wall-search-open', { timeout: 20_000 });
    await page.click('.wall-search-open');
    await page.waitForSelector('.wall-search-input');

    await page.fill('.wall-search-input', 'Jade Harbor');
    await expect(page.locator('.wall-search-empty')).toBeVisible();
    await expect(page.locator('.ws-row')).toHaveCount(0);

    await page.fill('.wall-search-input', 'apex');
    expect(await page.locator('.ws-row').count(), 'the wall search found no server game').toBeGreaterThan(0);
  });

  test('local fixtures appear only when ?fixtures=1 asks for them', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await expect(page.locator('.ps2-game')).toHaveCount(6);
    await expect(page.locator('.env-none')).toHaveCount(0);
    const source = await page.evaluate(async () => {
      const all = await (await fetch('./console-catalog/catalog.json')).json();
      const entry = all.consoles.find((item) => item.id === 'ps2');
      const module = await import('./game-library/catalog-source.js');
      const loaded = await module.loadConsoleCatalog(entry);
      return { enabled: module.fixturesEnabled(), source: loaded.source };
    });
    expect(source.enabled).toBe(true);
    expect(source.source).toBe('fixtures');
  });

  test('a failed server read shows the error and Try again re-reads it, with no fixtures', async ({ page }) => {
    await page.route('**/api/v1/games', (route) => route.abort());
    await powerOn(page, { maker: 'sony', consoleId: 'ps2' });

    const note = page.locator('.ps2 .env-none');
    await expect(note).toBeVisible();
    await expect(note.locator('.env-none-text')).toContainText('could not be read');
    await expect(page.locator('.ps2-game')).toHaveCount(0);

    // The server answers again; Try again remounts the console from it.
    await page.unroute('**/api/v1/games');
    await note.locator('.env-none-retry').click();
    await expect(page.locator('.ps2 .env-none-text')).toHaveText(
      'No PlayStation 2 games are on the AIGAMERIA server yet.',
      { timeout: 30_000 }
    );
    await expect(page.locator('.ps2-game')).toHaveCount(0);
  });
});
