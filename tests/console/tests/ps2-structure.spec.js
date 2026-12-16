// PS2 structural phase 1: a single vertical disc list, the Memory Card as an
// entry in the Browser list, crystal-like icon prototypes labelled as
// approximations, Store/Notice kept apart from PS2 chrome, and a reversible
// background comparison. Structure is checked against documented behaviour
// only — no pixel accuracy is claimed.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

test.describe('PS2 structural corrections', () => {
  test('the Memory Card is the first entry inside the Browser list and is labelled simulated', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await expect(page.locator('.ps2-games .ps2-memory-open')).toHaveCount(1);
    await expect(page.locator('.ps2-browser > .ps2-memory-open')).toHaveCount(0);
    const order = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.ps2-games > li'));
      return { first: rows[0] ? rows[0].querySelector('.ps2-memory-open') !== null : false, total: rows.length };
    });
    expect(order.first, 'the Memory Card entry is not the first row in the list').toBe(true);
    expect(order.total, 'the list holds the Memory Card plus the discs').toBe(7);
    await expect(page.locator('.ps2-memory-open')).toContainText('simulated');
  });

  test('the disc list clamps at both ends (no wrap) with the keyboard', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    const selected = () => page.locator('.ps2-game.is-selected').getAttribute('data-index');
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(120);
    expect(await selected(), 'ArrowUp at the first disc wrapped').toBe('0');
    for (let step = 0; step < 8; step += 1) await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(120);
    expect(await selected(), 'ArrowDown past the last disc did not clamp').toBe('5');
  });

  test('the icons are crystal-like SVG prototypes, labelled as approximations', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await expect(page.locator('.ps2-icon-art svg')).toHaveCount(2);
    expect(
      await page.locator('.ps2-icon-art svg linearGradient').count(),
      'the icons carry no gradient shading'
    ).toBeGreaterThanOrEqual(2);
    expect(
      await page.locator('.ps2-icon-art svg path, .ps2-icon-art svg circle').count(),
      'the icons are not layered shapes'
    ).toBeGreaterThanOrEqual(6);
    expect(await page.locator('.ps2-hints').textContent()).toContain('approximations');
  });

  test('Store and Notice stay outside PS2 chrome; the empty card is a project element', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    expect(await page.evaluate(() => Boolean(document.querySelector('.ps2 #notice')))).toBe(false);
    expect(await page.locator('#notice').count()).toBe(1);
    expect(
      await page.locator('.ps2 .env-store').evaluate((element) => getComputedStyle(element).borderStyle)
    ).toBe('dashed');
    // The empty card only exists when the server has no games (it is hidden
    // when fixtures supply discs), and it is never a .ps2-* component.
    expect(await page.locator('.env-none').count()).toBe(0);
  });

  test('the background comparison mode toggles the cubes and remembers the choice', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    const cubesShown = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('.ps2-cube')).every((cube) => getComputedStyle(cube).display !== 'none')
      );
    expect(await page.evaluate(() => document.querySelector('.ps2').dataset.cubes)).toBe('on');
    expect(await cubesShown()).toBe(true);

    await page.keyboard.press('c');
    await page.waitForTimeout(120);
    expect(await page.evaluate(() => document.querySelector('.ps2').dataset.cubes)).toBe('off');
    expect(await cubesShown(), 'the cubes are still shown with the comparison mode off').toBe(false);
    expect(await page.evaluate(() => localStorage.getItem('aigameria.console.ps2.cubes'))).toBe('off');

    await page.keyboard.press('c');
    await page.waitForTimeout(120);
    expect(await page.evaluate(() => document.querySelector('.ps2').dataset.cubes)).toBe('on');
    expect(await cubesShown()).toBe(true);
  });

  test('simulated save data stays safe with the Memory Card inside the Browser list', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await page.evaluate(() => {
      localStorage.setItem('aigameria.console.save.ps2.astral-drift.1', 'a'.repeat(9000));
    });
    await page.click('.ps2-games .ps2-memory-open');
    const screen = page.locator('.ps2-screen[data-screen="memory"]');
    await expect(screen).toBeVisible();
    await expect(screen.locator('.ps2-mem-row')).toHaveCount(1);
    await expect(screen).toContainText('astral-drift');
    await page.keyboard.press('Escape');
    await expect(screen).toBeHidden();
    expect(
      await page.evaluate(() => localStorage.getItem('aigameria.console.save.ps2.astral-drift.1')),
      'the save data was lost'
    ).not.toBeNull();
    await page.evaluate(() => localStorage.removeItem('aigameria.console.save.ps2.astral-drift.1'));
  });
});
