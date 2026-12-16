// Backend contract: what the store actually puts on screen must be real
// records from the AIGAMERIA API, matched to the right platform.
//
// The suite replays a recorded response (fixtures/games-api.json, captured
// from https://aigameria.com/api/v1/games) so it can run offline, and it also
// asserts the recording's own shape — so if the real API changes shape, this
// test is where it shows up.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { powerOn, openStore } from './helpers.js';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const RECORDED = JSON.parse(readFileSync(resolve(HERE, '../fixtures/games-api.json'), 'utf8'));
const RECORDED_GAMES = RECORDED.data.games;

test.describe('the recorded API answer', () => {
  test('has the shape the adapter reads', async () => {
    expect(RECORDED.success).toBe(true);
    expect(Array.isArray(RECORDED_GAMES)).toBe(true);
    expect(RECORDED_GAMES.length).toBeGreaterThan(0);
    expect(RECORDED.data.count).toBe(RECORDED_GAMES.length);

    for (const game of RECORDED_GAMES) {
      expect(typeof game.game_id, 'every record has a game_id').toBe('string');
      expect(game.game_id.length).toBeGreaterThan(0);
      expect(typeof game.name).toBe('string');
      expect(Array.isArray(game.platforms)).toBe(true);
    }
  });

  test('carries the platforms the consoles read', async () => {
    const counts = {};
    for (const game of RECORDED_GAMES) {
      for (const platform of game.platforms) counts[platform] = (counts[platform] || 0) + 1;
    }
    // These are the platforms the adapter maps consoles onto.
    expect(counts.xbox, 'the xbox platform is present').toBeGreaterThan(0);
    expect(counts.ps5, 'the ps5 platform is present').toBeGreaterThan(0);
    expect(counts.pc, 'the pc platform is present').toBeGreaterThan(0);

    // Recorded here so a change in the catalogue is visible in the diff.
    console.log('platform counts in the recorded answer:', JSON.stringify(counts));
  });

  test('has no duplicate game ids', async () => {
    const ids = RECORDED_GAMES.map((game) => game.game_id);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect([...new Set(duplicates)], 'duplicate game ids').toEqual([]);
  });
});

test.describe('the store shows real server records', () => {
  test('the Original Xbox store lists exact records from the API', async ({ page }) => {
    await powerOn(page, { maker: 'microsoft', consoleId: 'xbox' });
    await openStore(page);

    // Every game id the store renders must exist in the recorded answer with
    // xbox among its platforms.
    const shown = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('.store-shell [data-game]'));
      return nodes.map((node) => node.dataset.game).filter(Boolean);
    });
    expect(shown.length, 'the store rendered no game records').toBeGreaterThan(0);

    const expected = new Set(
      RECORDED_GAMES.filter((game) => game.platforms.includes('xbox')).map((game) => game.game_id)
    );
    const invented = shown.filter((id) => !expected.has(id));
    expect(invented, 'game ids shown that the API did not return for xbox').toEqual([]);

    // And the platform association is right: no ps5-only game may appear.
    const ps5Only = RECORDED_GAMES.filter(
      (game) => game.platforms.includes('ps5') && !game.platforms.includes('xbox')
    ).map((game) => game.game_id);
    const wrongPlatform = shown.filter((id) => ps5Only.includes(id));
    expect(wrongPlatform, 'ps5-only games shown in the Xbox store').toEqual([]);
  });

  test('the fixture games are never shown as production data', async ({ page }) => {
    await powerOn(page, { maker: 'microsoft', consoleId: 'xbox' });
    await openStore(page);

    // games.json holds 12 local Xbox titles as development fixtures. They must
    // not appear unless ?fixtures=1 asks for them.
    const fixtureIds = JSON.parse(
      readFileSync(resolve(HERE, '../../../apps/web/game-library/games.json'), 'utf8')
    ).platforms.xbox.map((game) => game.id);

    const shown = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.store-shell [data-game]')).map((node) => node.dataset.game)
    );
    const leaked = shown.filter((id) => fixtureIds.includes(id));
    expect(leaked, 'local fixture games leaked into the production store').toEqual([]);
  });

  test('a platform with no server games shows an honest empty state', async ({ page }) => {
    // The 3DO has no games on the server and no games of its own in the
    // production catalog, so its store must say so rather than invent them.
    await powerOn(page, { maker: 'commodore', consoleId: '3do' });
    await openStore(page);
    const text = await page.locator('.store-shell').innerText();
    expect(text.toLowerCase()).toMatch(/no games|nothing|empty|could not be read/);
  });
});
