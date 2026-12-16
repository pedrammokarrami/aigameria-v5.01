// Boot video handling: a licensed startup MP4, when present, plays in the
// boot layer with Skip; when absent or broken the reconstructed startup
// runs and is labelled 'synth' — never presented as original footage.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

async function openChooser(page, consoleId) {
  await page.goto('/console.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.maker-mark', { timeout: 20_000 });
  await page.click('.maker-mark[data-maker="sony"]');
  await page.click(`.product-mark[data-console="${consoleId}"]`);
  await page.waitForSelector('.chooser-panel', { timeout: 20_000 });
}

async function waitForHome(page) {
  await page.waitForFunction(
    () => {
      const layer = document.getElementById('osLayer');
      return Boolean(layer && !layer.hidden && layer.firstElementChild && document.body.dataset.view === 'os');
    },
    null,
    { timeout: 60_000, polling: 100 }
  );
}

test.describe('the boot video step', () => {
  test('with no video asset the reconstructed startup runs and is labelled synth', async ({ page }) => {
    await page.addInitScript(() => {
      window.__bootVideoSeen = false;
      new MutationObserver(() => {
        if (document.querySelector('.boot-video')) window.__bootVideoSeen = true;
      }).observe(document.documentElement, { childList: true, subtree: true });
    });
    await powerOn(page, { maker: 'sony', consoleId: 'ps5', fixtures: true });
    expect(await page.evaluate(() => window.__bootVideoSeen), 'a video element appeared with no asset').toBe(false);
    expect(await page.evaluate(() => document.body.dataset.bootSource)).toBe('synth');
  });

  test('a video that plays shows in the boot layer and Skip hands over to the home', async ({ page }) => {
    // The HEAD probe answers (the asset exists); the GET is left pending,
    // so the video holds on its first frame and Skip is the way out.
    await page.route('**/console-boot/videos/ps2.mp4', (route) => {
      if (route.request().method() === 'HEAD') {
        return route.fulfill({ status: 200, contentType: 'video/mp4', body: '' });
      }
      return undefined;
    });
    await page.addInitScript(() => {
      window.__bootVideoSeen = false;
      new MutationObserver(() => {
        if (document.querySelector('.boot-video')) window.__bootVideoSeen = true;
      }).observe(document.documentElement, { childList: true, subtree: true });
    });
    await openChooser(page, 'ps2');
    await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');
    await page.waitForSelector('.boot-video', { timeout: 20_000 });
    await expect(page.locator('.boot-skip')).toBeVisible();
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('boot');
    await page.click('.boot-skip');
    await waitForHome(page);
    expect(await page.evaluate(() => window.__bootVideoSeen)).toBe(true);
    expect(await page.evaluate(() => document.body.dataset.bootSource)).toBe('video');
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
  });

  test('a broken video falls back to the reconstructed startup, never a dead end', async ({ page }) => {
    await page.route('**/console-boot/videos/ps3.mp4', (route) =>
      route.fulfill({ status: 200, contentType: 'video/mp4', body: 'not a video' })
    );
    await openChooser(page, 'ps3');
    await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');
    await waitForHome(page);
    expect(await page.evaluate(() => document.body.dataset.bootSource)).toBe('synth');
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
  });
});
