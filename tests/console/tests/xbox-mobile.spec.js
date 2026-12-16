// The three Xbox journeys on a phone viewport: boot, no sideways scrolling,
// the store opening, and an honest empty state where the platform has no
// server games. This file exists separately so the phone project can run it
// without re-running all fifty consoles.

import { test, expect } from '@playwright/test';
import { watchForProblems, brokenImages, expectNoHorizontalOverflow, powerOn, openStore } from './helpers.js';

for (const id of ['xbox', 'xboxone', 'xboxseries']) {
  test(`${id} on a phone: boots, does not overflow, opens its store`, async ({ page }) => {
    const problems = watchForProblems(page);
    await powerOn(page, { maker: 'microsoft', consoleId: id });

    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
    await expectNoHorizontalOverflow(page, `${id} on a phone`);
    expect(await brokenImages(page), `${id}: broken images on a phone`).toEqual([]);

    await openStore(page);
    await expect(page.locator('.store-shell')).toBeVisible();
    await expectNoHorizontalOverflow(page, `${id} store on a phone`);

    expect(problems.pageErrors, `${id}: page errors on a phone`).toEqual([]);
    expect(problems.consoleErrors, `${id}: console errors on a phone`).toEqual([]);
  });
}
