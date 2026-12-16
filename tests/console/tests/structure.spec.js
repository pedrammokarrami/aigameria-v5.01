// Reference-based structure tests for the six priority consoles: PS1, PS2,
// PS3, PS4, Xbox 360 and Wii. No firmware capture is stored (it is not ours
// to redistribute), so each test measures the documented structure in the
// DOM — the order and hierarchy of the main parts, the signature controls,
// duplicates, selection and focus, and whether a decorative layer covers a
// control — with data from the explicit development fixtures.

import { test, expect } from '@playwright/test';
import { powerOn, openStore } from './helpers.js';

const SIX = [
  { id: 'ps1', name: 'PS1', maker: 'sony' },
  { id: 'ps2', name: 'PS2', maker: 'sony' },
  { id: 'ps3', name: 'PS3', maker: 'sony' },
  { id: 'ps4', name: 'PS4', maker: 'sony' },
  { id: 'xbox360', name: 'Xbox 360', maker: 'microsoft' },
  { id: 'wii', name: 'Wii', maker: 'nintendo' },
];

// Is the element's own centre hit by itself (not covered by a decorative
// layer)? The 3DS Store button was visible but covered by .threeds-top::after.
async function hitAt(page, selector) {
  return page.evaluate((sel) => {
    const element = document.querySelector(sel);
    if (!element) return { found: false };
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const top = document.elementFromPoint(x, y);
    return {
      found: true,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      inside: Boolean(top && (top === element || element.contains(top))),
      top: top ? `${top.tagName}.${typeof top.className === 'string' ? top.className : ''}` : 'none',
    };
  }, selector);
}

async function rectOf(page, selector) {
  return page.evaluate((sel) => {
    const element = document.querySelector(sel);
    if (!element) return null;
    const r = element.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  }, selector);
}

// The console's fixture game count, read from the same catalog source the
// home uses, so a fixture edit does not break a count in this file.
async function sourceTitles(page, id) {
  return page.evaluate(async (consoleId) => {
    const all = await (await fetch('./console-catalog/catalog.json')).json();
    const entry = all.consoles.find((item) => item.id === consoleId);
    const source = await import('./game-library/catalog-source.js');
    const loaded = await source.loadConsoleCatalog(entry);
    return { source: loaded.source, titles: loaded.games.map((game) => game.title) };
  }, id);
}

test.describe('the six priority consoles — structure', () => {
  test('PS1: a MAIN MENU column beside the CD player list, selection reversed, controls uncovered', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps1', fixtures: true });
    const { source, titles } = await sourceTitles(page, 'ps1');

    await expect(page.locator('.ps1-menu-label')).toHaveText('MAIN MENU');
    await expect(page.locator('.ps1-menu-item')).toHaveCount(2);
    await expect(page.locator('.ps1-games .ps1-game')).toHaveCount(titles.length);
    await expect(page.locator('.ps1-menu')).toBeVisible();

    // The menu column sits left of the disc panel, not over it.
    const menu = await rectOf(page, '.ps1-menu');
    const panel = await rectOf(page, '.ps1-panel[data-panel="cd"]');
    expect(menu.right, 'the menu overlaps the disc panel').toBeLessThanOrEqual(panel.left + 2);

    // Exactly one row is selected and marked for assistive tech.
    await expect(page.locator('.ps1-game.is-selected')).toHaveCount(1);
    expect(await page.locator('.ps1-game.is-selected').getAttribute('aria-current')).toBe('true');

    // The disc list fills the panel instead of leaving its lower half bare:
    // before, the six rows ended at 49% of the panel's height.
    const list = await page.locator('.ps1-games').evaluate((element) => {
      const panelRect = element.closest('.ps1-panel').getBoundingClientRect();
      const rows = Array.from(element.querySelectorAll('.ps1-game'));
      const last = rows[rows.length - 1].getBoundingClientRect();
      return { filled: (last.bottom - panelRect.top) / panelRect.height };
    });
    expect(list.filled, `the rows fill only ${Math.round(list.filled * 100)}% of the panel`).toBeGreaterThanOrEqual(0.75);

    const store = await hitAt(page, '.env-store');
    expect(store.inside, `the PS1 Store button is covered by ${store.top}`).toBe(true);
    expect(source).toBe('fixtures');
  });

  test('PS2: the icon row above the disc grid, the grid filling the browser panel, controls uncovered', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    const { titles } = await sourceTitles(page, 'ps2');

    await expect(page.locator('.ps2-icon')).toHaveCount(2);
    await expect(page.locator('.ps2-games .ps2-game')).toHaveCount(titles.length);
    await expect(page.locator('.ps2-cube')).toHaveCount(3);

    const icons = await rectOf(page, '.ps2-icons');
    const games = await rectOf(page, '.ps2-games');
    expect(icons.bottom, 'the icon row is not above the disc grid').toBeLessThanOrEqual(games.top + 2);

    await expect(page.locator('.ps2-game.is-selected')).toHaveCount(1);

    // Documented PS2 Browser: one vertical disc list. Every row shares one
    // left edge and each next row sits below the last (phase 1 replaced the
    // two-column grid that had been made to fill the panel).
    const list = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.ps2-game')).map((el) => el.getBoundingClientRect());
      return {
        oneColumn: new Set(rows.map((r) => Math.round(r.left))).size === 1,
        stacked: rows.every((r, i) => i === 0 || r.top > rows[i - 1].top),
      };
    });
    expect(list.oneColumn, 'the PS2 disc list is not a single column').toBe(true);
    expect(list.stacked, 'the PS2 disc rows are not stacked vertically').toBe(true);

    const store = await hitAt(page, '.env-store');
    expect(store.inside, `the PS2 Store button is covered by ${store.top}`).toBe(true);
    const icon = await hitAt(page, '.ps2-icon.is-selected');
    expect(icon.inside, `the selected PS2 icon is covered by ${icon.top}`).toBe(true);
  });

  test('PS3: the XMB category row on one line, items falling beneath it, the wave present and moving', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps3', fixtures: true });

    expect(await page.locator('.xmb-category').count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('.xmb-category.is-active')).toHaveCount(1);

    // Every category tab shares one horizontal line.
    const spread = await page.evaluate(() => {
      const tops = Array.from(document.querySelectorAll('.xmb-cat-btn')).map((button) => button.getBoundingClientRect().top);
      return Math.max(...tops) - Math.min(...tops);
    });
    expect(spread, `the XMB categories are not on one row (spread ${spread}px)`).toBeLessThanOrEqual(8);

    // The active category's items fall below the category row.
    const active = await page.evaluate(() => {
      const column = document.querySelector('.xmb-category.is-active');
      const button = column.querySelector('.xmb-cat-btn').getBoundingClientRect();
      const list = column.querySelector('.xmb-items').getBoundingClientRect();
      return { buttonBottom: button.bottom, listTop: list.top, items: column.querySelectorAll('.xmb-item').length };
    });
    expect(active.listTop, 'the item column is not beneath its category').toBeGreaterThanOrEqual(active.buttonBottom - 4);
    expect(active.items).toBeGreaterThan(0);
    await expect(page.locator('.xmb-category.is-active .xmb-item.is-selected')).toHaveCount(1);

    // The wave: three ribbons, a real height, and a running animation.
    const wave = await page.evaluate(() => {
      const svg = document.querySelector('.xmb-wave');
      if (!svg) return null;
      const paths = Array.from(svg.querySelectorAll('.xmb-wave-path'));
      const rect = svg.getBoundingClientRect();
      return {
        paths: paths.length,
        height: Math.round(rect.height),
        animations: paths.map((path) => getComputedStyle(path).animationName),
      };
    });
    expect(wave, 'the PS3 XMB wave is missing').not.toBeNull();
    expect(wave.paths).toBe(3);
    expect(wave.height).toBeGreaterThan(200);
    expect(wave.animations.every((name) => name && name !== 'none'), 'the wave does not move').toBe(true);

    const store = await hitAt(page, '.env-store');
    expect(store.inside, `the PS3 Store button is covered by ${store.top}`).toBe(true);
  });

  test('PS4: one tile row, one title per tile, raised selection, the info strip reading the same title', async ({ page }) => {
    await powerOn(page, { maker: 'sony', consoleId: 'ps4', fixtures: true });
    const { titles } = await sourceTitles(page, 'ps4');

    await expect(page.locator('.ps4-tile')).toHaveCount(titles.length);

    // One row: the tiles share a top line, the selected tile raised 10px.
    const row = await page.evaluate(() => {
      const tiles = Array.from(document.querySelectorAll('.ps4-tile')).map((tile) => ({
        top: tile.getBoundingClientRect().top,
        selected: tile.classList.contains('is-selected'),
        label: tile.getAttribute('aria-label'),
      }));
      const raised = tiles.filter((tile) => !tile.selected).map((tile) => tile.top);
      const selected = tiles.find((tile) => tile.selected);
      return {
        count: tiles.length,
        selectedCount: tiles.filter((tile) => tile.selected).length,
        spread: Math.max(...tiles.map((tile) => tile.top)) - Math.min(...tiles.map((tile) => tile.top)),
        raisedBy: selected ? Math.min(...raised) - selected.top : 0,
        selectedLabel: selected ? selected.label : '',
      };
    });
    await expect(page.locator('.ps4-tile.is-selected')).toHaveCount(1);
    expect(row.spread, `the PS4 tiles are not on one row (spread ${row.spread}px)`).toBeLessThanOrEqual(16);
    expect(row.raisedBy, 'the selected PS4 tile is not raised').toBeGreaterThanOrEqual(6);

    // One title per tile: no caption repeats the title the art already carries.
    await expect(page.locator('.ps4-tile-title')).toHaveCount(0);

    // The shelf label is centred over the row it names.
    expect(await page.locator('.ps4-shelf-head').evaluate((element) => getComputedStyle(element).justifyContent)).toBe('center');

    // The info strip reads the selected tile's title and carries Play.
    await expect(page.locator('.ps4-info .ps4-title')).toHaveText(row.selectedLabel);
    await expect(page.locator('.ps4-info [data-act="play"]')).toBeVisible();

    const store = await hitAt(page, '.env-store');
    expect(store.inside, `the PS4 Store button is covered by ${store.top}`).toBe(true);
    await openStore(page);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
  });

  test('Xbox 360: three dashboards switched by Tab, the blade stack ordered, selection intact', async ({ page }) => {
    await powerOn(page, { maker: 'microsoft', consoleId: 'xbox360', fixtures: true });
    const { titles } = await sourceTitles(page, 'xbox360');

    await expect(page.locator('.x360-switch-btn')).toHaveCount(3);
    await expect(page.locator('.x360-switch-btn[aria-selected="true"]')).toHaveCount(1);
    expect(await page.locator('.xbox360').getAttribute('data-interface')).toBe('blades');

    // Blades: five vertical blades, the open one holding the game rows.
    await expect(page.locator('.bl .bl-blade')).toHaveCount(5);
    await expect(page.locator('.bl-blade-tab')).toHaveCount(5);
    await expect(page.locator('.bl-item--game')).toHaveCount(titles.length);
    const blades = await page.evaluate(() => {
      const tabs = Array.from(document.querySelectorAll('.bl-blade-tab')).map((tab) => tab.getBoundingClientRect());
      const open = document.querySelector('.bl-blade.is-active') || document.querySelector('.bl-blade');
      return { spread: Math.max(...tabs.map((t) => t.left)) - Math.min(...tabs.map((t) => t.left)), open: Boolean(open) };
    });
    expect(blades.spread, 'the blades are not laid out across the row').toBeGreaterThan(100);
    expect(blades.open).toBe(true);
    await expect(page.locator('.bl-item--game.is-selected, .bl-blade.is-active .is-selected').first()).toBeVisible();

    // Tab cycles Blades → NXE → Metro → Blades.
    await page.keyboard.press('Tab');
    await expect(page.locator('.xbox360')).toHaveAttribute('data-interface', 'nxe');
    await expect(page.locator('.nxe')).toBeVisible();
    await expect(page.locator('.nxe-game')).toHaveCount(titles.length);
    expect(await page.locator('.x360-switch-btn[aria-selected="true"]').getAttribute('data-interface')).toBe('nxe');

    await page.keyboard.press('Tab');
    await expect(page.locator('.xbox360')).toHaveAttribute('data-interface', 'metro');
    await expect(page.locator('.mt')).toBeVisible();
    expect(await page.locator('.mt-panel').count()).toBeGreaterThanOrEqual(3);
    expect(await page.locator('.mt-tile').count()).toBeGreaterThan(0);

    await page.keyboard.press('Tab');
    await expect(page.locator('.xbox360')).toHaveAttribute('data-interface', 'blades');

    const store = await hitAt(page, '.env-store');
    expect(store.inside, `the Xbox 360 Store button is covered by ${store.top}`).toBe(true);
  });

  test('Wii: a 4×3 channel grid, Disc Channel first, a wrench on Options, Store beside the clock, no dash', async ({ page }) => {
    await powerOn(page, { maker: 'nintendo', consoleId: 'wii', fixtures: true });
    const { titles } = await sourceTitles(page, 'wii');

    await expect(page.locator('.wii-channel')).toHaveCount(12);
    expect(await page.locator('.wii-channel').first().getAttribute('class')).toContain('wii-channel--disc');
    await expect(page.locator('.wii-channel:not(.wii-channel--disc):not(.wii-channel--empty)')).toHaveCount(titles.length);
    await expect(page.locator('.wii-hand')).toHaveCount(1);
    await expect(page.locator('.wii-clock')).toHaveText(/^\d\d:\d\d$/);
    expect((await page.locator('.wii-date').innerText()).trim().length).toBeGreaterThan(0);

    // The bottom-left round button is Wii Options with a wrench, not the
    // word "Wii" again.
    const options = page.locator('.wii-round[data-act="options"]');
    await expect(options).toHaveCount(1);
    await expect(options.locator('svg')).toHaveCount(1);
    expect((await options.innerText()).trim(), 'the Options button repeats the word Wii').not.toBe('Wii');

    // The Store item sits beside the clock, not above it.
    const store = await rectOf(page, '.env-store');
    const clock = await rectOf(page, '.wii-clock');
    expect(store, 'the Wii Store button is missing').not.toBeNull();
    expect(store.right, 'the Store item is not left of the clock').toBeLessThanOrEqual(clock.left + 2);
    expect(store.top < clock.bottom && store.bottom > clock.top, 'the Store item is not level with the clock').toBe(true);
    const hit = await hitAt(page, '.env-store');
    expect(hit.inside, `the Wii Store button is covered by ${hit.top}`).toBe(true);

    // The cover art no longer draws the short dash bar that read as a
    // placeholder on every channel tile.
    const dash = await page.evaluate(() => {
      const image = document.querySelector('.wii-channel-art img');
      if (!image) return false;
      const svg = decodeURIComponent(image.getAttribute('src') || '');
      return svg.includes('x="46" y="52"');
    });
    expect(dash, 'the placeholder dash is still drawn on the cover art').toBe(false);
  });
});
