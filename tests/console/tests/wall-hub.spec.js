// The journey through the real AIGAMERIA interface: open the hub at /, click
// its Console button, pick a console in the selector, and watch that
// console's own startup run and hand over to its next screen. The test
// server mirrors the deployed paths: hub at /, the console wall at /ai/.
// The hub's own scripts may be absent from this static mirror, so the click
// on its Console node is the only hub step this checks.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const CATALOG = JSON.parse(readFileSync(resolve(HERE, '../../../apps/web/console-catalog/catalog.json'), 'utf8'));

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

// Open the hub, click its Console button, and wait for the selector.
async function openFromHub(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('button.node[onclick*="/ai/console.html"]', { timeout: 20_000 });
  await page.click('button.node[onclick*="/ai/console.html"]');
  await page.waitForSelector('.maker-mark', { timeout: 30_000 });
  expect(new URL(page.url()).pathname, 'the Console button did not open the selector').toBe('/ai/console.html');
}

test.describe('the console selector opens from the AIGAMERIA hub', () => {
  test('the hub’s Console button opens the selector with every console', async ({ page }) => {
    await openFromHub(page);
    await expect(page.locator('.maker-mark')).toHaveCount(9);
    await page.click('.maker-mark[data-maker="sony"]');
    expect(await page.locator('.product-mark').count()).toBeGreaterThan(0);
  });

  test('Back from a console returns to the selector', async ({ page }) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(String(error && error.message ? error.message : error)));
    await openFromHub(page);
    await page.click('.maker-mark[data-maker="nintendo"]');
    await page.click('.product-mark[data-console="nes"]');
    await page.waitForSelector('.chooser-panel', { timeout: 20_000 });
    await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');
    await page.waitForFunction(
      () => {
        const layer = document.getElementById('osLayer');
        return Boolean(layer && !layer.hidden && layer.firstElementChild && document.body.dataset.view === 'os');
      },
      null,
      { timeout: 60_000, polling: 100 }
    );
    await page.keyboard.press('Escape');
    // Exiting a console restores the wall on that console's product row.
    await page.waitForSelector('.product-mark[data-console="nes"]', { timeout: 20_000 });
    await expect(page.locator('.product-mark[data-console="nes"]')).toBeVisible();
    expect(await page.locator('.maker-mark').count()).toBe(9);
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('wall');
    expect(problems, 'page errors on the hub journey').toEqual([]);
  });

  for (const entry of CATALOG.consoles) {
    const maker = MAKER_OF[entry.id];
    test(`${entry.id} — ${entry.name}: console selected from the hub runs its own startup, then its home`, async ({ page }) => {
      const problems = [];
      page.on('pageerror', (error) => problems.push(String(error && error.message ? error.message : error)));
      await openFromHub(page);

      await page.click(`.maker-mark[data-maker="${maker}"]`);
      await page.click(`.product-mark[data-console="${entry.id}"]`);
      await page.waitForSelector('.chooser-panel', { timeout: 20_000 });
      await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');

      // The selected console's own startup ran (started by the selection).
      await page.waitForFunction((id) => window.__bootEntry === id, entry.id, { timeout: 30_000, polling: 50 });
      // Its startup finished and the next screen — its own home — is up.
      await page.waitForFunction(
        () => {
          const layer = document.getElementById('osLayer');
          const boot = document.getElementById('bootLayer');
          return Boolean(
            layer && !layer.hidden && layer.firstElementChild && boot && boot.hidden && document.body.dataset.view === 'os'
          );
        },
        null,
        { timeout: 60_000, polling: 100 }
      );
      expect(await page.evaluate(() => document.body.dataset.boot)).toBe(entry.id);
      expect(problems, `${entry.id}: page errors on the hub journey`).toEqual([]);
    });
  }
});
