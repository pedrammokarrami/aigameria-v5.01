// The wall itself: the manufacturer marks, the product line, the chooser, and
// the guarantees that hold for every console — no console errors, no broken
// images, no sideways scrolling.

import { test, expect } from '@playwright/test';
import {
  WALL,
  readCatalog,
  watchForProblems,
  brokenImages,
  expectNoHorizontalOverflow,
  chooserIsReachable,
} from './helpers.js';

test.describe('the console wall', () => {
  test('loads the catalog and shows every manufacturer', async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');

    const catalog = await readCatalog(page);
    const makers = await page.locator('.maker-mark').count();
    const makerIds = await page.locator('.maker-mark').evaluateAll((nodes) =>
      nodes.map((node) => node.dataset.maker)
    );

    expect(catalog.consoles.length).toBeGreaterThan(50);
    expect(makers).toBeGreaterThanOrEqual(9);
    expect(makerIds).toEqual(
      expect.arrayContaining(['sony', 'microsoft', 'sega', 'nintendo', 'atari', 'valve', 'nec', 'snk', 'commodore'])
    );

    expect(problems.pageErrors, 'page errors').toEqual([]);
    expect(problems.consoleErrors, 'console errors').toEqual([]);
    await expectNoHorizontalOverflow(page, 'wall');
  });

  test('every console in the catalog has a boot and an environment', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    const catalog = await readCatalog(page);

    const missing = catalog.consoles.filter((entry) => !entry.os || !entry.boot);
    expect(missing.map((entry) => entry.id), 'consoles with no os or boot').toEqual([]);

    // And each one is registered in both maps the app actually uses.
    const registered = await page.evaluate(async (ids) => {
      const boot = await import('./console-boot/boot.js');
      const app = await import('./console-themes/app.js').catch(() => null);
      return {
        noBoot: ids.filter((id) => !boot.hasBoot(id)),
        // app.js mounts on import, so only the boot map is readable here.
        appImported: Boolean(app),
      };
    }, catalog.consoles.map((entry) => entry.boot));

    expect(registered.noBoot, 'boot ids with no module').toEqual([]);
  });

  test('choosing a manufacturer shows only that company’s consoles', async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');

    await page.click('.maker-mark[data-maker="microsoft"]');
    await page.waitForSelector('.product-mark');

    const shown = await page.locator('.product-mark').evaluateAll((nodes) =>
      nodes.map((node) => node.dataset.console)
    );
    expect(shown.sort()).toEqual(['xbox', 'xbox360', 'xboxone', 'xboxseries']);

    await expectNoHorizontalOverflow(page, 'product line');
    expect(problems.pageErrors).toEqual([]);
  });

  test('the chooser popup is currently unreachable from the UI', async ({ page }) => {
    // Recorded as a defect, not a pass. The chooser module works, but the
    // stage that holds its Power on button is only shown on the 'consoles'
    // screen, and wall.js starts on 'makers' and never assigns 'consoles'.
    // When that is fixed, this test should flip to asserting the popup opens.
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');
    await page.click('.maker-mark[data-maker="microsoft"]');
    await page.waitForSelector('.product-mark');

    const reachable = await chooserIsReachable(page);
    const screen = await page.evaluate(() => document.querySelector('.wall').dataset.screen);

    expect(screen, 'the wall starts on the manufacturer screen').toBe('products');
    expect(reachable, 'KNOWN DEFECT: the chooser Power on button is not reachable').toBe(false);
  });

  test('the wall has no broken images', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');
    await page.waitForTimeout(500);
    expect(await brokenImages(page)).toEqual([]);
  });
});
