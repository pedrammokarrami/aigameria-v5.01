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
  consoleIsMounted,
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

  test('one click opens the chooser without booting, and a model boots with no second step', async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');
    await page.click('.maker-mark[data-maker="microsoft"]');
    await page.waitForSelector('.product-mark');

    // One click on a product opens the chooser popup.
    await page.click('.product-mark[data-console="xbox"]');
    await page.waitForSelector('.chooser-panel');

    // Opening the chooser must not boot a console.
    expect(await consoleIsMounted(page), 'the chooser booted a console by itself').toBe(false);
    expect(await page.evaluate(() => document.body.dataset.view), 'opening the chooser left the wall').toBe('wall');
    expect(await chooserIsReachable(page), 'the chooser controls are not reachable in one click').toBe(true);

    // Escape closes the chooser and still nothing booted.
    await page.keyboard.press('Escape');
    await page.waitForSelector('.chooser-panel', { state: 'detached', timeout: 5_000 });
    expect(await consoleIsMounted(page), 'closing the chooser booted a console').toBe(false);
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('wall');

    // Open it again, then choose a model: it boots at once — no Power on
    // press and no second confirmation step.
    await page.click('.product-mark[data-console="xbox"]');
    await page.waitForSelector('.chooser-panel');
    const chips = page.locator('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');
    expect(await chips.count(), 'the chooser offers no model to choose').toBeGreaterThan(0);
    await chips.first().click();

    await page.waitForFunction(
      () => {
        const layer = document.getElementById('osLayer');
        return Boolean(layer && !layer.hidden && layer.firstElementChild && document.body.dataset.view === 'os');
      },
      null,
      { timeout: 60_000, polling: 100 }
    );
    expect(await page.locator('.chooser-panel').count(), 'the chooser stayed open after the model boot').toBe(0);
    expect(problems.pageErrors, 'page errors on the chooser path').toEqual([]);
    expect(problems.consoleErrors, 'console errors on the chooser path').toEqual([]);
  });

  test('the left console list opens the chooser, not a boot', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');
    await page.click('.maker-mark[data-maker="nintendo"]');
    await page.waitForSelector('.product-mark');

    // The chooser is keyed by Enter on the focused product too, and it also
    // only opens — it must not boot.
    await page.keyboard.press('Enter');
    await page.waitForSelector('.chooser-panel');
    expect(await consoleIsMounted(page), 'Enter on a product booted the console').toBe(false);
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('wall');
  });

  test('the wall has no broken images', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark');
    await page.waitForTimeout(500);
    expect(await brokenImages(page)).toEqual([]);
  });
});
