// The PlayStation 5 home, seen in a real browser under the new art direction:
// one living film, no cards, no frames, and a form that changes when a game is
// chosen. The screenshots are the evidence; the assertions are the check.
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const SHOTS = path.resolve(__dirname, '..', '..', 'docs', 'console-art');
fs.mkdirSync(SHOTS, { recursive: true });

async function open(page) {
  const problems = [];
  page.on('pageerror', (error) => problems.push('pageerror: ' + error.message));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/Failed to load resource/.test(message.text())) return;
    problems.push('console: ' + message.text());
  });
  page.on('requestfailed', (request) => problems.push('request: ' + request.url()));
  await page.goto('/tests/console-ps5/preview.html', { waitUntil: 'load' });
  try {
    await page.waitForFunction(() => document.querySelectorAll('.ps5-tile').length > 0 && window.__ps5, null, { timeout: 15_000 });
  } catch (error) {
    const state = await page.evaluate(() => ({
      ready: document.readyState,
      root: (document.getElementById('root') || {}).innerHTML || '',
      tiles: document.querySelectorAll('.ps5-tile').length,
    })).catch(() => null);
    throw new Error('the PS5 preview did not mount: ' + JSON.stringify(state) + '\n' + problems.join('\n'));
  }
  await page.waitForTimeout(1000);
  return problems;
}

test('the PlayStation 5 home is one living film with the chosen game at its size', async ({ page }, testInfo) => {
  const problems = await open(page);
  const project = testInfo.project.name;

  const home = await page.evaluate(() => {
    const tiles = [...document.querySelectorAll('.ps5-tile')];
    const chosen = document.querySelector('.ps5-tile.is-selected');
    const art = chosen ? chosen.querySelector('.ps5-tile-art') : null;
    const play = document.querySelector('.ps5-btn--play');
    const title = document.querySelector('.ps5-title');
    const kicker = document.querySelector('.ps5-kicker');
    const titleStyle = title ? getComputedStyle(title) : null;
    const kickerStyle = kicker ? getComputedStyle(kicker) : null;
    const playStyle = play ? getComputedStyle(play) : null;
    const artStyle = art ? getComputedStyle(art) : null;
    const grain = document.querySelector('.ps5-grain');
    return {
      count: tiles.length,
      chosen: chosen ? chosen.dataset.game : null,
      chosenWidth: chosen ? Math.round(chosen.getBoundingClientRect().width) : 0,
      otherWidth: tiles[1] ? Math.round(tiles[1].getBoundingClientRect().width) : 0,
      chosenHeight: chosen ? Math.round(chosen.getBoundingClientRect().height) : 0,
      artBorder: artStyle ? artStyle.borderTopWidth : '',
      artRadius: artStyle ? artStyle.borderTopLeftRadius : '',
      playBorder: playStyle ? playStyle.borderTopWidth : '',
      playBackground: playStyle ? playStyle.backgroundColor : '',
      playHeight: play ? Math.round(play.getBoundingClientRect().height) : 0,
      titleSize: titleStyle ? parseFloat(titleStyle.fontSize) : 0,
      titleWeight: titleStyle ? Number(titleStyle.fontWeight) : 900,
      titleSpacing: titleStyle ? parseFloat(titleStyle.letterSpacing) || 0 : 0,
      kickerSize: kickerStyle ? parseFloat(kickerStyle.fontSize) : 99,
      kickerSpacing: kickerStyle ? parseFloat(kickerStyle.letterSpacing) : 0,
      grain: grain ? getComputedStyle(grain).backgroundImage : '',
      layers: document.querySelectorAll('.ps5-ambient-art').length,
      launchDisplay: getComputedStyle(document.querySelector('.ps5-launch')).display,
      storeDisplay: getComputedStyle(document.querySelector('.ps5-storeview')).display,
      searchDisplay: getComputedStyle(document.querySelector('.ps5-search')).display,
      first: tiles[0] ? tiles[0].dataset.game : '',
      second: tiles[1] ? tiles[1].dataset.game : '',
    };
  });

  // the console's own games, one chosen, and no card or frame anywhere
  expect(home.count).toBeGreaterThanOrEqual(2);
  expect(home.chosen, 'a game is chosen').toBe(home.first);
  expect(home.layers, 'two film layers crossfade the world').toBe(2);
  expect(home.launchDisplay, 'the launch layer waits until a game starts').toBe('none');
  expect(home.storeDisplay, 'the store waits until it is opened').toBe('none');
  expect(home.searchDisplay, 'the search waits until it is opened').toBe('none');
  expect(home.artBorder, 'the chosen art has no frame').toBe('0px');
  expect(home.artRadius, 'the chosen art is one organic form, not a box').not.toBe('0px');
  expect(home.chosenWidth, 'the chosen pane is an asymmetric strip').toBeGreaterThanOrEqual(160);
  expect(home.otherWidth, 'an unchosen thumb is small').toBeLessThanOrEqual(72);
  expect(home.chosenWidth).toBeGreaterThan(home.otherWidth * 2);

  // every primary action is type and a hairline, never a pill or a box
  expect(home.playBorder, 'the play button has no border').toBe('0px');
  expect(home.playBackground, 'the play button has no plate').toBe('rgba(0, 0, 0, 0)');
  expect(home.playHeight, 'the play control is a thumb high').toBeGreaterThanOrEqual(44);

  // hierarchy through size, weight and tracking, not lines
  expect(home.titleSize, 'the title is set large').toBeGreaterThanOrEqual(30);
  expect(home.titleWeight, 'the title is a light face').toBeLessThanOrEqual(300);
  expect(home.titleSpacing, 'the title tracks tight').toBeLessThan(0);
  expect(home.kickerSize, 'the kicker is a micro line').toBeLessThanOrEqual(10);
  expect(home.kickerSpacing, 'the kicker is tracked wide').toBeGreaterThanOrEqual(2);

  // the matte surface is real
  expect(home.grain, 'the film grain is drawn').toContain('data:image/svg+xml');

  await page.screenshot({ path: path.join(SHOTS, `${project}-ps5-home.png`), animations: 'disabled' });

  // choosing another game changes the form itself: its thumb becomes the strip
  await page.locator('.ps5-tile').nth(1).dispatchEvent('click');
  await page.waitForTimeout(1100);
  const picked = await page.evaluate(() => {
    const chosen = document.querySelector('.ps5-tile.is-selected');
    const art = chosen.querySelector('.ps5-tile-art');
    const style = getComputedStyle(art);
    const on = [...document.querySelectorAll('.ps5-ambient-art')].filter((layer) => layer.getAttribute('data-on') === '1');
    return {
      app: chosen.dataset.game,
      width: Math.round(chosen.getBoundingClientRect().width),
      border: style.borderTopWidth,
      radius: style.borderTopLeftRadius,
      layersOn: on.length,
      cover: on[0] ? on[0].style.backgroundImage : '',
      title: (document.querySelector('.ps5-title').textContent || '').trim(),
    };
  });
  expect(picked.app).toBe(home.second);
  expect(picked.width, 'the chosen pane opens').toBeGreaterThanOrEqual(160);
  expect(picked.border).toBe('0px');
  expect(picked.radius, 'the opened form stays organic, never a card').not.toBe('0px');
  expect(picked.layersOn, 'one film layer is lit').toBe(1);
  expect(picked.cover, 'the chosen cover became the whole world').toContain('url(');
  expect(picked.title.length, 'the page names the game in its own voice').toBeGreaterThan(0);

  await page.screenshot({ path: path.join(SHOTS, `${project}-ps5-picked.png`), animations: 'disabled' });

  // the details are a sheet of the same world, not a card on top of it
  await page.locator('.ps5-btn--details').dispatchEvent('click');
  await page.waitForTimeout(300);
  const details = await page.evaluate(() => {
    const panel = document.querySelector('.ps5-details');
    const style = getComputedStyle(panel);
    return {
      hidden: panel.hidden,
      border: style.borderTopWidth,
      radius: style.borderTopLeftRadius,
      title: (document.querySelector('.ps5-details-title').textContent || '').trim(),
    };
  });
  expect(details.hidden).toBe(false);
  expect(details.border, 'the details sheet has no frame').toBe('0px');
  expect(details.radius, 'the details sheet has no box radius').toBe('0px');
  expect(details.title.length).toBeGreaterThan(0);
  await page.screenshot({ path: path.join(SHOTS, `${project}-ps5-details.png`), animations: 'disabled' });

  // the store is the same world: type on grain, no framed grid of cards
  await page.locator('.ps5-details .ps5-close').dispatchEvent('click');
  await page.locator('.ps5-storebtn').dispatchEvent('click');
  await page.waitForTimeout(300);
  const store = await page.evaluate(() => {
    const view = document.querySelector('.ps5-storeview');
    const card = document.querySelector('.ps5-store-card');
    const art = card ? card.querySelector('.ps5-store-art') : null;
    const artStyle = art ? getComputedStyle(art) : null;
    const cardStyle = card ? getComputedStyle(card) : null;
    return {
      hidden: view.hidden,
      artBorder: artStyle ? artStyle.borderTopWidth : '',
      artRadius: artStyle ? artStyle.borderTopLeftRadius : '',
      cardBackground: cardStyle ? cardStyle.backgroundColor : '',
      count: document.querySelectorAll('.ps5-store-card').length,
      grain: getComputedStyle(view, '::after').backgroundImage,
    };
  });
  expect(store.hidden).toBe(false);
  expect(store.count).toBeGreaterThan(0);
  expect(store.artBorder, 'a shelf tile is its art, no frame').toBe('0px');
  expect(store.cardBackground, 'a shelf tile is not a card').toBe('rgba(0, 0, 0, 0)');
  expect(store.artRadius, 'a shelf tile is an organic pebble, not a rectangle').not.toBe('0px');
  expect(store.grain).toContain('data:image/svg+xml');
  await page.screenshot({ path: path.join(SHOTS, `${project}-ps5-store.png`), animations: 'disabled' });

  expect(problems, problems.join('\n')).toEqual([]);
});
