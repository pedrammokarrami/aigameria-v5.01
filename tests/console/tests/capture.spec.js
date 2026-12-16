// Captures PS2 and PS3 at three viewports and attaches the PNGs as test
// artifacts. This is the screenshot path: the repository is a monorepo with
// no root index.html for a preview, so the CI browser is what takes them.
// A picture here is evidence of what the shell draws, not of authenticity.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

const VIEWPORTS = [
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: 'phone-390x844', width: 390, height: 844 },
];

async function attach(page, testInfo, name) {
  const png = await page.screenshot();
  await testInfo.attach(name, { body: png, contentType: 'image/png' });
}

test.describe('captured screens (CI browser, development fixtures)', () => {
  for (const viewport of VIEWPORTS) {
    test(`PS2 screens at ${viewport.name}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
      await attach(page, testInfo, `ps2-home-${viewport.name}.png`);

      const config = page.locator('.ps2-icon[data-icon="1"]');
      await config.click();
      await config.click();
      await expect(page.locator('.ps2-screen[data-screen="config"]')).toBeVisible();
      await attach(page, testInfo, `ps2-config-${viewport.name}.png`);
      await page.keyboard.press('Escape');

      await page.evaluate(() => {
        localStorage.setItem('aigameria.console.save.ps2.astral-drift.1', 'a'.repeat(9000));
        localStorage.setItem('aigameria.console.save.ps2.neon-ronin.2', 'b'.repeat(900));
      });
      const memory = await page.locator('.ps2-memory-open').count();
      if (memory === 0) {
        // The browser panel is under the icon zone after Escape: back to games.
        await page.keyboard.press('ArrowDown');
      }
      await page.click('.ps2-memory-open');
      await expect(page.locator('.ps2-screen[data-screen="memory"]')).toBeVisible();
      await attach(page, testInfo, `ps2-memory-${viewport.name}.png`);
      await page.evaluate(() => {
        localStorage.removeItem('aigameria.console.save.ps2.astral-drift.1');
        localStorage.removeItem('aigameria.console.save.ps2.neon-ronin.2');
      });
    });

    test(`PS3 screens at ${viewport.name}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await powerOn(page, { maker: 'sony', consoleId: 'ps3', fixtures: true });
      await attach(page, testInfo, `ps3-home-${viewport.name}.png`);

      // Game → Video → Music → Photo → Settings.
      for (let step = 0; step < 4; step += 1) {
        await page.keyboard.press('ArrowLeft');
        await page.waitForTimeout(80);
      }
      await page.keyboard.press('Enter');
      await expect(page.locator('.xmb-panel')).toBeVisible();
      await attach(page, testInfo, `ps3-settings-panel-${viewport.name}.png`);
      await page.keyboard.press('Escape');
    });
  }
});
