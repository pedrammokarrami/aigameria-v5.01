// One test per console, generated from the catalog so nothing is missed and
// nothing is invented. Each console is powered on through the real UI, then
// checked for: the environment mounting, navigation working, the store
// opening, Back returning, no console or page errors, no broken images, and
// no sideways scrolling.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import {
  watchForProblems,
  brokenImages,
  expectNoHorizontalOverflow,
  powerOn,
  openStore,
  closeGameOverlay,
  storeGameIds,
} from './helpers.js';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const CATALOG = JSON.parse(readFileSync(resolve(HERE, '../../../apps/web/console-catalog/catalog.json'), 'utf8'));

// The manufacturer each console belongs to, mirroring makers.js. A console
// added to the catalog without an entry here fails the first test rather than
// being silently skipped.
const MAKER_OF = {
  ps1: 'sony', ps2: 'sony', ps3: 'sony', ps4: 'sony', ps5: 'sony', psp: 'sony', psvita: 'sony',
  nes: 'nintendo', snes: 'nintendo', n64: 'nintendo', gamecube: 'nintendo', wii: 'nintendo',
  wiiu: 'nintendo', switch: 'nintendo', switch2: 'nintendo', gameboy: 'nintendo', gbc: 'nintendo',
  gba: 'nintendo', ds: 'nintendo', '3ds': 'nintendo',
  xbox: 'microsoft', xbox360: 'microsoft', xboxone: 'microsoft', xboxseries: 'microsoft',
  sg1000: 'sega', mastersystem: 'sega', genesis: 'sega', megadrive: 'sega', segacd: 'sega',
  sega32x: 'sega', saturn: 'sega', gamegear: 'sega', dreamcast: 'sega',
  atari2600: 'atari', atari5200: 'atari', atari7800: 'atari', lynx: 'atari', jaguar: 'atari',
  pcengine: 'nec', turbografx16: 'nec',
  neogeo: 'snk', neogeopocket: 'snk',
  c64: 'commodore', amiga: 'commodore', msx: 'commodore', '3do': 'commodore', wonderswan: 'commodore',
  steam: 'valve', steambigpicture: 'valve', steamdeck: 'valve', pcdesktop: 'valve', gog: 'valve',
  epicgames: 'valve',
};

test.describe('every console in the catalog', () => {
  test('no console is left without a maker mapping', async () => {
    const untested = CATALOG.consoles.map((entry) => entry.id).filter((id) => !MAKER_OF[id]);
    expect(untested, 'consoles with no maker mapping in this suite').toEqual([]);
  });

  for (const entry of CATALOG.consoles) {
    const maker = MAKER_OF[entry.id];

    test(`${entry.id} — ${entry.name}`, async ({ page }) => {
      test.skip(!maker, `no maker mapping for ${entry.id}`);

      const problems = watchForProblems(page);
      await powerOn(page, { maker, consoleId: entry.id });

      // The environment mounted and is the visible view. The ten bespoke
      // consoles mount a root class of their own (ps1, wii, dreamcast…), so
      // this looks for a mounted root in the os layer, not for .console-env.
      const mounted = await page.evaluate(() => {
        const layer = document.getElementById('osLayer');
        return Boolean(layer && !layer.hidden && layer.firstElementChild);
      });
      expect(mounted, `${entry.id}: no environment mounted`).toBe(true);
      expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');

      // Navigation: direction keys must not throw and must leave the view up.
      for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
        await page.keyboard.press(key);
      }
      expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');

      // A direction key may have opened a game's details card (PS4:
      // ArrowDown); it covers the top bar, so close it before the store.
      await closeGameOverlay(page);

      await expectNoHorizontalOverflow(page, entry.id);
      expect(await brokenImages(page), `${entry.id}: broken images on the home`).toEqual([]);

      // The store opens from the console's own top bar.
      await openStore(page);
      await expect(page.locator('.store-shell')).toBeVisible();

      // It shows games or an honest empty state — never nothing at all.
      const tiles = await storeGameIds(page);
      const text = await page.locator('.store-shell').innerText();
      const honestEmpty = /no games|nothing here|empty|could not be read/i.test(text);
      expect(tiles.length > 0 || honestEmpty, `${entry.id}: the store showed neither games nor an empty state`).toBe(true);

      // Back closes the store and returns to the console.
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');

      // The whole journey must be free of script errors.
      expect(problems.pageErrors, `${entry.id}: page errors`).toEqual([]);
      expect(problems.consoleErrors, `${entry.id}: console errors`).toEqual([]);
    });
  }
});

test.describe('the three Xbox generations, separately', () => {
  for (const id of ['xbox', 'xboxone', 'xboxseries']) {
    test(`${id} mounts its own environment`, async ({ page }) => {
      await powerOn(page, { maker: 'microsoft', consoleId: id });
      const envClass = await page.locator('.console-env').first().getAttribute('class');
      expect(envClass, `${id} did not mount its own environment`).toContain(`env-${id}`);
      expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
    });
  }
});
