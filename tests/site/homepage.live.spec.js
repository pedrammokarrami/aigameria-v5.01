// The live homepage, aigameria.com, in a real browser.
//
// The nine rooms, the live game archive, the global search over every room,
// the guest's sign-in gate, the Game Sub panel, the profile door, the layouts
// and the WebKit path are all exercised against the deployed page. The API is
// the real one; nothing is mocked.

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { watch, openPage, assertClean } = require('./helpers.live');

const ROOMS = ['games', 'petros', 'console', 'game-sub', 'social', 'arena', 'coach', 'search', 'profile'];

async function openHome(page) {
  const problems = watch(page);
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage);
  await expect(page.locator('.mod')).toHaveCount(9);
  await expect
    .poll(async () => page.locator('.game-tile').count(), { timeout: 25_000 })
    .toBeGreaterThan(0);
  await page.waitForFunction(
    () => {
      const node = document.getElementById('gameCount');
      return node && /^\d+ games?$/.test(String(node.textContent || '').trim());
    },
    null,
    { timeout: 25_000 }
  );
  return problems;
}

test.describe('the live homepage', () => {
  test('the nine rooms, the live archive and the facts strip are real', async ({ page }) => {
    const problems = await openHome(page);
    await expect(page).toHaveTitle('AIGAMERIA — One World of Working Rooms');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Your world.');
    await expect(page.getByText('Enter the world')).toHaveCount(0);
    await expect(page.locator('.hero, .manifesto, .depths, .doors')).toHaveCount(0);

    for (const id of ROOMS) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} is on the stage`).toHaveCount(1);
      await expect(mod.locator('.mod-title')).not.toBeEmpty();
      await expect(mod.locator('.mod-glyph svg')).toHaveCount(1);
      await expect(mod.locator('.cta')).toBeVisible();
    }
    await expect(page.locator('.mod[data-app="petros"]')).toHaveAttribute('href', '/ai/');
    await expect(page.locator('.mod[data-app="console"]')).toHaveAttribute('href', '/ai/console-tv.html');
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('href', '/social/');
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('href', '/arena/');
    await expect(page.locator('.mod[data-app="coach"]')).toHaveAttribute('href', '/coach/');
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveAttribute('data-open-game-sub', '');
    await expect(page.locator('.mod[data-app="search"]')).toHaveAttribute('data-world-search', '');
    await expect(page.locator('.mod[data-app="profile"]')).toHaveAttribute('data-ag-profile', '');
    const socialBackground = await page
      .locator('.mod[data-app="social"] .mod-media')
      .evaluate((node) => getComputedStyle(node).backgroundImage);
    expect(socialBackground, 'the Social room wears the GIF background').toContain(
      '/media/social-hub.gif'
    );
    await expect(page.locator('.mod[data-app="social"] .scene-lounge')).toBeHidden();

    const buttons = await page.locator('.mod .cta').evaluateAll((nodes) =>
      nodes.map((node) => {
        const style = getComputedStyle(node);
        const label = node.querySelector('.cta-label');
        return {
          label: node.textContent.trim(),
          glass: style.backdropFilter || style.webkitBackdropFilter || '',
          fade: label ? getComputedStyle(label).animationName : '',
        };
      })
    );
    expect(buttons.length, 'every room has a button').toBe(9);
    for (const button of buttons) {
      expect(button.glass, `${button.label} is liquid glass`).toContain('blur');
      expect(button.fade, `${button.label} fades like a game title`).toBe('ctaTextFade');
    }

    await expect(page.locator('#worldAccess')).toHaveText('Guest');
    await expect(page.locator('#worldDoors')).toHaveText('09');
    await expect(page.locator('#worldClock')).toHaveText(/^\d{2}:\d{2}$/);
    const countText = (await page.locator('#gameCount').innerText()).trim();
    expect(countText, 'the archive count reads real games').toMatch(/^\d+ games?$/);
    const total = Number(countText.split(' ')[0]);
    const tiles = await page.locator('.game-tile').count();
    expect(tiles, 'the archive shows game tiles').toBeGreaterThan(0);
    expect(tiles, 'the archive shows at most twelve tiles').toBeLessThanOrEqual(12);
    expect(total, 'the archive count is at least the tiles shown').toBeGreaterThanOrEqual(tiles);
    await expect(page.locator('#worldServer')).toHaveText(countText);
    expect(await page.locator('.game-chip').count(), 'the categories are drawn').toBeGreaterThan(0);

    const overflow = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      viewport: window.innerWidth,
      widest: Math.max(...Array.from(document.querySelectorAll('.mod')).map((node) => node.getBoundingClientRect().right)),
    }));
    expect(overflow.doc, 'no horizontal page scroll').toBeLessThanOrEqual(1);
    expect(overflow.widest, 'every room stays inside the page').toBeLessThanOrEqual(overflow.viewport + 1);
    assertClean(problems);
  });

  test('the archive search narrows games and the header search reaches every room', async ({
    page,
  }) => {
    const problems = await openHome(page);

    await page.locator('#gameQuery').fill('minecraft');
    await page.locator('.games-search').dispatchEvent('submit');
    await expect
      .poll(async () => page.locator('.game-rail .game-tile').count(), { timeout: 10_000 })
      .toBeGreaterThan(0);
    await expect(page.locator('#gameRail')).toContainText('Minecraft');

    await page.locator('#q').fill('station');
    await page.locator('#searchForm').dispatchEvent('submit');
    const sheet = page.locator('#agc-sheet');
    await expect(sheet).toBeVisible({ timeout: 20_000 });
    for (const type of ['agc-type-tutorial', 'agc-type-console', 'agc-type-gamesub']) {
      await expect(sheet.locator('.' + type), `${type} is part of the answer`).toHaveCount(1);
    }
    const sections = await sheet.locator('.agc-section').count();
    expect(sections, 'the answer is grouped by room').toBeGreaterThanOrEqual(3);

    await page.evaluate(() => {
      window.__opened = null;
      window.onAigameriaCardClick = (item) => {
        window.__opened = item.href || item.action || 'room';
      };
    });
    const consoleCard = sheet.locator('.agc-type-console .agc-card').first();
    await expect(consoleCard).toBeVisible();
    await consoleCard.click();
    const opened = await page.evaluate(() => window.__opened);
    expect(opened, 'a console result opens a real destination').toBeTruthy();
    expect(String(opened).startsWith('#')).toBe(false);

    await page.locator('#clear').click();
    await expect(sheet).toBeHidden();
    assertClean(problems);
  });

  test('a guest meets the sign-in gate, the Game Sub panel and the profile door', async ({
    page,
  }) => {
    const problems = await openHome(page);

    await page.locator('.mod[data-app="social"] .cta').click();
    await expect(page.locator('#ag-wrap')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('#ag-wrap')).toContainText('Continue as guest');
    await page.locator('#ag-wrap .guest').click();
    await expect(page.locator('#ag-wrap')).toHaveCount(0);

    await page.locator('.mod[data-app="game-sub"] .cta').click();
    await expect(page.locator('#ag-sub')).toBeVisible();
    await expect(page.locator('#ag-sub')).toContainText('Game sub');
    await expect(page.locator('#ag-sub-in')).toBeVisible();
    await expect(page.locator('#ag-sub-run')).toBeVisible();
    await page.locator('#ag-sub').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.locator('#ag-sub')).toHaveCount(0);

    await page.locator('.mod[data-app="search"] .cta').click();
    await expect
      .poll(async () => page.evaluate(() => document.activeElement && document.activeElement.id))
      .toBe('q');
    expect(new URL(page.url()).pathname).toBe('/');

    await page.locator('.mod[data-app="profile"] .cta').click();
    await expect(page.locator('#ag-wrap')).toBeVisible();
    assertClean(problems);
  });

  test('the layout re-packs by width and a phone never scrolls sideways', async ({
    page,
  }, testInfo) => {
    const problems = await openHome(page);
    const state = await page.evaluate(() => ({
      width: window.innerWidth,
      cols: getComputedStyle(document.getElementById('stage')).gridTemplateColumns.split(' ').length,
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      viewport: window.innerWidth,
      modules: Array.from(document.querySelectorAll('.mod')).map((node) => {
        const rect = node.getBoundingClientRect();
        return { id: node.dataset.app, left: Math.round(rect.left), right: Math.round(rect.right) };
      }),
    }));
    const expected = state.width >= 1180 ? 12 : state.width >= 760 ? 6 : 2;
    expect(state.cols, `columns at ${state.width}px`).toBe(expected);
    expect(state.doc, 'no horizontal page scroll').toBeLessThanOrEqual(1);
    for (const room of state.modules) {
      expect(room.left, `${room.id} starts inside the page`).toBeGreaterThanOrEqual(-1);
      expect(room.right, `${room.id} ends inside the page`).toBeLessThanOrEqual(state.viewport + 1);
    }

    if (state.width < 760) {
      const small = await page.locator('.mod .cta, #resetStage, .search-submit, .avatar').evaluateAll((nodes) =>
        nodes
          .map((node) => {
            const rect = node.getBoundingClientRect();
            return {
              size: Math.round(
                node.classList.contains('search-submit') || node.classList.contains('avatar')
                  ? Math.min(rect.width, rect.height)
                  : rect.height
              ),
              label: (node.textContent || '').trim().slice(0, 20) || node.className,
            };
          })
          .filter((row) => row.size < 44)
      );
      expect(small, 'every control is at least a thumb wide').toEqual([]);
    }
    assertClean(problems);
    expect(testInfo.project.name.length).toBeGreaterThan(0);
  });

  test('the live page is pictured as it is served', async ({ page }, testInfo) => {
    const problems = await openHome(page);
    const dir = path.join(__dirname, 'shots');
    fs.mkdirSync(dir, { recursive: true });
    await page.waitForTimeout(800);
    const modules = page.locator('.mod');
    const count = await modules.count();
    for (let i = 0; i < count; i += 1) {
      await modules.nth(i).scrollIntoViewIfNeeded();
      await page.waitForTimeout(160);
    }
    await page.locator('.foot').scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(250);
    const file = path.join(dir, `${testInfo.project.name}-home-full.png`);
    await page.screenshot({ path: file, fullPage: true });
    expect(fs.statSync(file).size, 'the screenshot is a real image').toBeGreaterThan(10_000);
    assertClean(problems);
  });
});
