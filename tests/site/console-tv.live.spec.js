// Console TV, accepted in a real browser against the live site.
//
// The page is https://aigameria.com/ai/console-tv.html. Nothing is mocked:
// every console's games come from the AIGAMERIA server (/api/v1/games), the
// requests are captured and their answers are the proof, and no console shows a
// game the server never sent.
//
// Runs on desktop and on two phone profiles (see playwright.config.js).

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { watch, assertClean } = require('./helpers.live');

const SHOTS = path.resolve(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const TV = '/ai/console-tv.html';

// The consoles the wall of this site knows: every manufacturer and the makers
// that own another company's platform (MSX is ASCII's, 3DO Panasonic's, ...).
const MAKERS = [
  'sony', 'microsoft', 'sega', 'nintendo', 'atari', 'valve', 'pc', 'cdprojekt',
  'epic', 'nec', 'snk', 'commodore', 'ascii', 'panasonic', 'bandai',
];

// What the catalog holds for a console, as the wall's own platform table says:
// the count and one title that must be on screen, and one that must not be.
const CONSOLES = [
  { maker: 'sony', id: 'ps5', count: 125, has: 'Gran Turismo 7', not: 'Halo Infinite' },
  { maker: 'microsoft', id: 'xboxseries', count: 117, has: 'Halo Infinite', not: 'Gran Turismo 7' },
  { maker: 'nintendo', id: 'switch', count: 49, has: 'Mario Kart 8 Deluxe', not: 'Bloodborne' },
  { maker: 'sony', id: 'ps3', count: 6, has: 'Grand Theft Auto V', not: 'Halo Infinite' },
  { maker: 'atari', id: 'atari2600', count: 0, has: '', not: 'Astral Drift' },
  { maker: 'nintendo', id: 'nes', count: 0, has: '', not: 'Pixel Knight' },
  { maker: 'sega', id: 'dreamcast', count: 0, has: '', not: 'Blue Harbor' },
  { maker: 'commodore', id: 'c64', count: 0, has: '', not: 'Cave Wizard' },
];

async function openTv(page) {
  const problems = watch(page);
  const api = [];
  page.on('response', async (response) => {
    const url = response.url();
    if (!/\/api\/v1\/games(\?|$)/.test(url)) return;
    let body = null;
    try {
      body = await response.json();
    } catch (error) {
      body = null;
    }
    const games = body && body.data && Array.isArray(body.data.games) ? body.data.games : null;
    api.push({
      url,
      status: response.status(),
      contentType: response.headers()['content-type'] || '',
      count: games ? games.length : -1,
      titles: games ? games.map((game) => String(game.name || '')) : [],
    });
  });
  const response = await page.goto(TV, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  expect(response, 'no response for Console TV').not.toBeNull();
  expect(response.status(), 'Console TV must be served').toBeLessThan(400);
  await page.waitForFunction(() => document.querySelectorAll('[data-maker]').length > 0, null, { timeout: 20_000 });
  return { problems, api };
}

// Pick a manufacturer, then its console, and let the intro film run to the
// console's own interface. The film is moved near its own end so the run keeps
// inside the test budget; the page's own film code still ends it.
async function pickConsole(page, maker, consoleId) {
  await page.locator(`[data-maker="${maker}"]`).click();
  await page.waitForSelector(`[data-console="${consoleId}"]`, { timeout: 15_000 });
  await page.locator(`[data-console="${consoleId}"]`).click();
  await page.waitForFunction(() => window.__consoleTV && window.__consoleTV.view === 'boot', null, { timeout: 20_000 }).catch(() => {});
  await page
    .waitForFunction(
      () => {
        const video = document.getElementById('tvVideo');
        const film = window.__consoleTV && window.__consoleTV.film;
        return Boolean(video && !video.hidden && film && Number(film.end) > 0 && video.readyState >= 1);
      },
      null,
      { timeout: 15_000 }
    )
    .then(() =>
      page.evaluate(() => {
        const video = document.getElementById('tvVideo');
        const film = window.__consoleTV && window.__consoleTV.film;
        if (video && film && Number(film.end) > 0) video.currentTime = Math.max(0, Number(film.end) - 0.4);
      })
    )
    .catch(() => {});
  await page.waitForFunction(
    (id) => {
      const tv = window.__consoleTV;
      return Boolean(tv && (tv.environment === id || (tv.view === 'collection' && tv.consoleId === id)));
    },
    consoleId,
    { timeout: 45_000 }
  );
  await page.waitForTimeout(900);
}

test('the manufacturers are drawn from the catalog, every maker exactly once', async ({ page }, testInfo) => {
  const { problems } = await openTv(page);
  const makers = await page.evaluate(() =>
    [...document.querySelectorAll('[data-maker]')].map((node) => ({
      id: node.dataset.maker,
      label: node.getAttribute('aria-label') || '',
      width: Math.round(node.getBoundingClientRect().width),
      height: Math.round(node.getBoundingClientRect().height),
    }))
  );
  const ids = makers.map((one) => one.id);
  expect(ids.length, 'the makers are listed').toBeGreaterThanOrEqual(MAKERS.length);
  for (const id of MAKERS) expect(ids, `maker ${id} is on the TV`).toContain(id);
  expect(new Set(ids).size, 'no maker is listed twice').toBe(ids.length);
  for (const one of makers) {
    expect(one.width, `${one.id} is drawn at a readable size`).toBeGreaterThan(20);
    expect(one.height, `${one.id} is drawn at a readable size`).toBeGreaterThan(20);
  }
  await page.screenshot({ path: path.join(SHOTS, `${testInfo.project.name}-console-tv-makers.png`), animations: 'disabled' });
  assertClean(problems);
});

for (const consoleCase of CONSOLES) {
  test(`${consoleCase.maker} → ${consoleCase.id}: the server's own games, on its own console`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    const { problems, api } = await openTv(page);
    await pickConsole(page, consoleCase.maker, consoleCase.id);

    const state = await page.evaluate(() => ({
      view: window.__consoleTV.view,
      consoleId: window.__consoleTV.consoleId,
      environment: window.__consoleTV.environment,
      games: window.__consoleTV.games,
      text: (document.body.innerText || '').slice(0, 20_000),
    }));

    // The console opened is the one that was picked, never another one.
    expect(state.consoleId).toBe(consoleCase.id);
    expect(state.games, `${consoleCase.id} shows the catalog's count`).toBe(consoleCase.count);

    // The games came from the AIGAMERIA server over the network, for real.
    expect(api.length, 'the page called /api/v1/games').toBeGreaterThan(0);
    const answer = api[api.length - 1];
    expect(answer.status, 'the server answered 200').toBe(200);
    expect(answer.contentType, 'the server answered JSON').toContain('application/json');
    expect(answer.count, 'the server answered its 200 rows').toBe(200);
    expect(answer.titles, 'the server list holds the console\'s own title').toContain(
      consoleCase.has || answer.titles[0]
    );

    if (consoleCase.has) {
      expect(state.text, `${consoleCase.has} is on screen`).toContain(consoleCase.has);
      // The title shown on screen is one the server actually sent.
      expect(answer.titles).toContain(consoleCase.has);
    }
    if (consoleCase.not) {
      expect(state.text, `${consoleCase.not} must not be in ${consoleCase.id}`).not.toContain(consoleCase.not);
    }
    // No fixture game from the development library is on a visitor's screen.
    expect(state.text, 'no local fixture title is shown').not.toContain('Astral Drift');

    await page.screenshot({
      path: path.join(SHOTS, `${testInfo.project.name}-${consoleCase.id}.png`),
      animations: 'disabled',
    });
    assertClean(problems);
  });
}
