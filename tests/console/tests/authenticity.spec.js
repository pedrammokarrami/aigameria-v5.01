// Phase 2 acceptance for the first pair, PS2 and PS3, with development
// fixtures. What each test can and cannot prove:
//   - DOM behaviour, keyboard, touch and focus are proven by the run;
//   - sound is only a call check (sound.spec.js); nothing is heard;
//   - the gamepad tests here are synthetic, never physical hardware;
//   - visual checks measure structure; no firmware capture is stored.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

test.describe('PS2 — configuration and memory card screens', () => {
  test('System Configuration opens a simulated screen; arrows move the focus; Esc returns', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error && error.message ? error.message : error)));
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });

    // Icon row: Browser (0), System Configuration (1). One click selects,
    // the next opens.
    const config = page.locator('.ps2-icon[data-icon="1"]');
    await config.click();
    await config.click();

    const screen = page.locator('.ps2-screen[data-screen="config"]');
    await expect(screen).toBeVisible();
    await expect(screen.locator('.ps2-screen-title')).toHaveText('System Configuration');
    expect(await screen.locator('.ps2-row').count()).toBeGreaterThanOrEqual(3);
    await expect(screen).toContainText('simulated');
    await expect(screen.locator('.ps2-row.is-selected')).toHaveCount(1);
    expect(await screen.locator('.ps2-row.is-selected').getAttribute('data-row')).toBe('0');

    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    expect(await screen.locator('.ps2-row.is-selected').getAttribute('data-row')).toBe('1');

    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    await expect(screen).toBeHidden();
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
    expect(errors, 'page errors on the PS2 configuration screen').toEqual([]);
  });

  test('Memory Card reads the real local saves and is honest when there are none', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });

    // Start with no PS2 saves at all: the screen must say so.
    await page.evaluate(() => {
      Object.keys(localStorage)
        .filter((key) => key.startsWith('aigameria.console.save.ps2.'))
        .forEach((key) => localStorage.removeItem(key));
    });
    await page.click('.ps2-memory-open');
    const screen = page.locator('.ps2-screen[data-screen="memory"]');
    await expect(screen).toBeVisible();
    await expect(screen.locator('.ps2-mem-none')).toBeVisible();
    await expect(screen.locator('.ps2-mem-none')).toContainText('No save data on Memory Card (PS2)');
    await expect(screen.locator('.ps2-mem-list li')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(screen).toBeHidden();

    // Write one local save slot the way the player does, then open again.
    await page.evaluate(() => {
      localStorage.setItem('aigameria.console.save.ps2.astral-drift.1', 'x'.repeat(120));
    });
    await page.click('.ps2-memory-open');
    await expect(screen.locator('.ps2-mem-list li')).toHaveCount(1);
    const row = screen.locator('.ps2-mem-list li');
    await expect(row).toContainText('astral-drift');
    await expect(row).toContainText('Slot 1');
    await expect(row).toContainText('120 bytes');
    await expect(screen.locator('.ps2-mem-none')).toBeHidden();
    await page.evaluate(() => localStorage.removeItem('aigameria.console.save.ps2.astral-drift.1'));
    await page.keyboard.press('Escape');
  });

  test('Memory Card selects a slot, deletes one save by its Delete button or key, and keeps the rest', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await page.evaluate(() => {
      localStorage.setItem('aigameria.console.save.ps2.astral-drift.1', 'a'.repeat(9000));
      localStorage.setItem('aigameria.console.save.ps2.neon-ronin.2', 'b'.repeat(100));
    });
    await page.click('.ps2-memory-open');
    const screen = page.locator('.ps2-screen[data-screen="memory"]');
    await expect(screen.locator('.ps2-mem-list li')).toHaveCount(2);
    expect(await screen.locator('.ps2-mem-none').textContent()).toContain('local browser storage');
    await expect(screen.locator('.ps2-mem-row').first()).toContainText('~2 blocks');

    // Up/Down selects a slot; the first is selected on open.
    expect(await screen.locator('.ps2-mem-row.is-selected').getAttribute('data-pos')).toBe('0');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);
    expect(await screen.locator('.ps2-mem-row.is-selected').getAttribute('data-pos')).toBe('1');

    // The Delete key removes the selected slot (neon-ronin slot 2).
    await page.keyboard.press('Delete');
    await page.waitForTimeout(100);
    await expect(screen.locator('.ps2-mem-list li')).toHaveCount(1);
    await expect(screen).not.toContainText('neon-ronin');
    expect(await page.evaluate(() => localStorage.getItem('aigameria.console.save.ps2.neon-ronin.2'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('aigameria.console.save.ps2.astral-drift.1'))).not.toBeNull();

    // The row's own Delete button removes the last one: honest empty stays.
    await screen.locator('.ps2-save-del').first().click();
    await expect(screen.locator('.ps2-mem-list li')).toHaveCount(0);
    await expect(screen.locator('.ps2-mem-none')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(screen).toBeHidden();
  });

  test('both screens fit a phone without sideways scrolling and respect reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await page.click('.ps2-memory-open');
    const screen = page.locator('.ps2-screen[data-screen="memory"]');
    await expect(screen).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'the PS2 memory screen scrolls sideways on a phone').toBeLessThanOrEqual(1);
    expect(await screen.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
  });
});

test.describe('PS3 — XMB submenu and profile', () => {
  test('a Settings item opens an honest simulated panel; Esc closes it on the XMB', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error && error.message ? error.message : error)));
    await powerOn(page, { maker: 'sony', consoleId: 'ps3', fixtures: true });

    const activeCategory = async () => page.locator('.xmb-category.is-active').getAttribute('data-cat');
    // Game (index 5) → Video, Music, Photo, Settings.
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(80);
    }
    expect(await activeCategory()).toBe('settings');

    await page.keyboard.press('Enter');
    const panel = page.locator('.xmb-panel');
    await expect(panel).toBeVisible();
    const title = await panel.locator('.xmb-panel-title').innerText();
    expect(['Display Settings', 'Sound Settings', 'System Settings']).toContain(title);
    await expect(panel.locator('.xmb-panel-note')).toContainText('Simulated XMB screen');
    await expect(page.locator('.xmb-details')).toBeHidden();
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');

    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    await expect(panel).toBeHidden();
    expect(await activeCategory()).toBe('settings');
    expect(errors, 'page errors on the PS3 submenu').toEqual([]);
  });

  test('the profile name can be changed, is saved locally, and typing does not fire XMB shortcuts', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps3', fixtures: true });

    // Game (index 5) → Users (index 0).
    for (let step = 0; step < 5; step += 1) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(80);
    }
    expect(await page.locator('.xmb-category.is-active').getAttribute('data-cat')).toBe('users');
    await page.keyboard.press('Enter');

    const panel = page.locator('.xmb-panel');
    await expect(panel).toBeVisible();
    const input = panel.locator('.xmb-profile-input');
    await expect(input).toBeVisible();

    // Typing an "s" must not open the search layer.
    await input.fill('Samira');
    await page.waitForTimeout(100);
    await expect(page.locator('.xmb-search')).toBeHidden();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);

    await expect(panel.locator('.xmb-profile-saved')).toBeVisible();
    await expect(page.locator('.xmb-user')).toHaveText('Samira');
    expect(await page.evaluate(() => localStorage.getItem('aigameria.console.user'))).toBe('Samira');

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    // Default name restores cleanly for the next run.
    await page.evaluate(() => localStorage.removeItem('aigameria.console.user'));
  });

  test('the submenu fits a phone and its transition stops under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await powerOn(page, { maker: 'sony', consoleId: 'ps3', fixtures: true });
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(80);
    }
    await page.keyboard.press('Enter');
    const panel = page.locator('.xmb-panel');
    await expect(panel).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'the PS3 submenu scrolls sideways on a phone').toBeLessThanOrEqual(1);
    expect(await panel.locator('.xmb-panel-inner').evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
  });
});
