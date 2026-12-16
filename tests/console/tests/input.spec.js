// Input tests: keyboard arrows on the six priority consoles must move the
// selection predictably and never lose focus; a synthetic gamepad injected
// into navigator.getGamepads() proves the app's own polling code path and is
// named as synthetic — it is not physical hardware, which no CI runner has.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

const arrows = {
  // The full selector of the selected item: most homes mark it
  // `is-selected`, the Wii's channel grid marks its focus `is-active`.
  async selectedIndex(page, selector, attribute = 'data-index') {
    return page.locator(selector).first().getAttribute(attribute);
  },
};

test.describe('keyboard navigation on the six consoles (development fixtures)', () => {
  const cases = [
    // PS1 opens on the MAIN MENU column; ArrowRight enters the CD list,
    // then ArrowDown moves the disc selection.
    { id: 'ps1', maker: 'sony', pre: ['ArrowRight'], key: 'ArrowDown', selected: '.ps1-game.is-selected' },
    { id: 'ps2', maker: 'sony', key: 'ArrowDown', selected: '.ps2-game.is-selected' },
    { id: 'ps3', maker: 'sony', key: 'ArrowDown', selected: '.xmb-category.is-active .xmb-item.is-selected' },
    { id: 'ps4', maker: 'sony', key: 'ArrowRight', selected: '.ps4-tile.is-selected' },
    { id: 'xbox360', maker: 'microsoft', key: 'ArrowDown', selected: '.bl-item.is-selected' },
    { id: 'wii', maker: 'nintendo', key: 'ArrowRight', selected: '.wii-channel.is-active' },
  ];

  for (const item of cases) {
    test(`${item.id}: ${item.key} moves the selection and focus stays`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error && error.message ? error.message : error)));
      await powerOn(page, { maker: item.maker, consoleId: item.id, fixtures: true });

      for (const key of item.pre || []) {
        await page.keyboard.press(key);
        await page.waitForTimeout(120);
      }
      const before = await arrows.selectedIndex(page, item.selected);
      await page.keyboard.press(item.key);
      await page.waitForTimeout(150);
      const after = await arrows.selectedIndex(page, item.selected);

      expect(before, `${item.id}: nothing was selected before the key`).not.toBeNull();
      expect(after, `${item.id}: nothing is selected after ${item.key}`).not.toBeNull();
      expect(after, `${item.id}: ${item.key} did not move the selection`).not.toBe(before);
      expect(await page.evaluate(() => document.activeElement !== null), `${item.id}: focus was lost`).toBe(true);
      expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
      expect(errors, `${item.id}: page errors during keyboard navigation`).toEqual([]);
    });
  }

  test('ps4: ArrowRight changes the title in the info strip to the new tile', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps4', fixtures: true });
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    const selected = page.locator('.ps4-tile.is-selected');
    await expect(page.locator('.ps4-info .ps4-title')).toHaveText(await selected.getAttribute('aria-label'));
  });

  test('the wall never scrolls sideways after keyboard navigation', async ({ page }) => {
    await powerOn(page, { maker: 'nintendo', consoleId: 'wii', fixtures: true });
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(key);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test.describe('a synthetic gamepad (NOT physical hardware)', () => {
  test('the app’s own poll reads d-pad down and moves the PS2 disc selection', async ({ page }) => {
    // A standard-mapping pad object the app's 55ms poll reads through
    // navigator.getGamepads(). This proves the code path, not the hardware.
    await page.addInitScript(() => {
      const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
      window.__testPad = { index: 0, id: 'Synthetic Test Pad (STANDARD GAMEPAD)', connected: true, mapping: 'standard', buttons, axes: [0, 0, 0, 0] };
      const original = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null;
      navigator.getGamepads = () => [window.__testPad, original ? (original()[1] || null) : null, null, null];
    });
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });

    const before = await page.locator('.ps2-game.is-selected').first().getAttribute('data-index');
    await page.evaluate(() => {
      window.__testPad.buttons[13].pressed = true;
      window.__testPad.buttons[13].value = 1;
    });
    await page.waitForTimeout(180);
    await page.evaluate(() => {
      window.__testPad.buttons[13].pressed = false;
      window.__testPad.buttons[13].value = 0;
    });
    const after = await page.locator('.ps2-game.is-selected').first().getAttribute('data-index');

    expect(before).toBe('0');
    expect(after, 'the synthetic d-pad down did not move the selection').toBe('1');
  });
});

// What CI cannot prove: a real DualSense or Xbox controller reports these
// button indices. No physical pad exists on a CI runner, so this stays
// NOT TESTED — it is not a pass.
test.describe('physical gamepad', () => {
  test.skip(true, 'NOT TESTED: no physical gamepad on a CI runner');
  test('a real controller presses the mapped buttons', async () => {});
});
