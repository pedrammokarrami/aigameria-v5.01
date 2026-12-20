// Console TV against the live site, in a real browser.
//
// The page is https://aigameria.com/ai/console-tv.html. Every console's games
// come over the network from the AIGAMERIA HTML5 & WASM Game Archive's own
// static API on GitHub; the requests and their answers are captured here as the
// proof. No local fixture title may appear on a visitor's screen.
//
// Runs on a desktop viewport and two phone profiles (playwright.config.js).

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { watch, assertClean } = require('./helpers.live');

const SHOTS = path.resolve(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const TV = '/ai/console-tv.html';

const MAKERS = [
  'sony', 'microsoft', 'sega', 'nintendo', 'atari', 'valve', 'pc', 'cdprojekt',
  'epic', 'nec', 'snk', 'commodore', 'ascii', 'panasonic', 'bandai',
];

// What the Game Archive really holds for each console (api/v1/games.json and
// platforms.json of AIGAMERIA-HTML5-Game-Archive): a console with no platform
// or no game in the archive shows its honest empty collection, and a console
// with games shows exactly those titles.
const CASES = [
  { maker: 'sony', id: 'ps5', empty: true, has: [], not: ['Gran Turismo 7', 'Astral Drift', 'Neon Ronin'] },
  { maker: 'sony', id: 'ps1', empty: false, has: ['Tomb Raider', 'Crash Bash'], not: ['Astral Drift', 'Turbo Circuit'] },
  { maker: 'atari', id: 'atari2600', empty: false, has: ['River Raid'], not: ['Outlaw Canyon', 'Combat Tanks'] },
  { maker: 'nintendo', id: 'nes', empty: false, has: ['Battle City', 'Zelda II: The Adventure of Link'], not: ['Pixel Knight', 'Tank Brigade'] },
  { maker: 'nintendo', id: 'switch', empty: true, has: [], not: ['Mario Kart 8 Deluxe', 'Wonder Isles'] },
  { maker: 'microsoft', id: 'xboxseries', empty: true, has: [], not: ['Halo Infinite', 'Bloodborne'] },
  { maker: 'microsoft', id: 'xbox', empty: false, has: ['Halo: Combat Evolved'], not: ['Crimson Sector'] },
  { maker: 'sega', id: 'dreamcast', empty: true, has: [], not: ['Blue Harbor', 'Sonic Adventure'] },
];

async function openTv(page) {
  const problems = watch(page);
  const archive = [];
  page.on('response', async (response) => {
    const url = response.url();
    let body = null;
    if (/\/api\/catalog\/archive(?:$|\?)/.test(url)) {
      // AIGAMERIA's own snapshot endpoint, on the same origin as the page.
      try {
        body = await response.json();
      } catch (error) {
        body = null;
      }
      const games =
        body && body.datasets && body.datasets.games && Array.isArray(body.datasets.games.games)
          ? body.datasets.games.games
          : [];
      archive.push({
        kind: 'snapshot',
        url,
        status: response.status(),
        count: body && body.counts && typeof body.counts.games === 'number' ? body.counts.games : games.length,
        titles: games.map((game) => String(game.title || '')),
      });
      return;
    }
    if (!/AIGAMERIA-HTML5-Game-Archive\/main\/api\/v1\/games\.json/.test(url)) return;
    try {
      body = await response.json();
    } catch (error) {
      body = null;
    }
    archive.push({
      kind: 'archive',
      url,
      status: response.status(),
      count: body && typeof body.count === 'number' ? body.count : -1,
      titles: body && Array.isArray(body.games) ? body.games.map((game) => String(game.title || '')) : [],
    });
  });
  const response = await page.goto(TV, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  expect(response, 'no response for Console TV').not.toBeNull();
  expect(response.status(), 'Console TV must be served').toBeLessThan(400);
  await page.waitForFunction(() => document.querySelectorAll('[data-maker]').length > 0, null, { timeout: 25_000 });
  return { problems, archive };
}

// Pick a manufacturer, then its console, and let the page reach the console:
// its own interface when it has games, or its honest empty collection.
async function pickConsole(page, maker, consoleId) {
  await page.locator(`[data-maker="${maker}"]`).click();
  await page.waitForSelector(`[data-console="${consoleId}"]`, { timeout: 15_000 });
  await page.locator(`[data-console="${consoleId}"]`).click();
  // Move the intro film near its own end so the run keeps inside its budget.
  await page
    .waitForFunction(
      () => {
        const video = document.getElementById('tvVideo');
        const film = window.__consoleTV && window.__consoleTV.film;
        return Boolean(video && !video.hidden && film && Number(film.end) > 0 && video.readyState >= 1);
      },
      null,
      { timeout: 8_000 }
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
      if (!tv || tv.consoleId !== id) return false;
      return tv.view === 'os' || tv.view === 'collection';
    },
    consoleId,
    { timeout: 30_000 }
  );
  await page.waitForTimeout(1200);
}

test('the manufacturers are all on the TV, each one once', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const { problems } = await openTv(page);
  const makers = await page.evaluate(() =>
    [...document.querySelectorAll('[data-maker]')].map((node) => ({
      id: node.dataset.maker,
      width: Math.round(node.getBoundingClientRect().width),
      height: Math.round(node.getBoundingClientRect().height),
    }))
  );
  const ids = makers.map((one) => one.id);
  for (const id of MAKERS) expect(ids, `maker ${id} is on the TV`).toContain(id);
  expect(new Set(ids).size, 'no maker is listed twice').toBe(ids.length);
  for (const one of makers) {
    expect(one.width, `${one.id} is drawn`).toBeGreaterThan(20);
    expect(one.height, `${one.id} is drawn`).toBeGreaterThan(20);
  }
  await page.screenshot({ path: path.join(SHOTS, `${testInfo.project.name}-console-tv-makers.png`), animations: 'disabled' });
  assertClean(problems);
});

for (const one of CASES) {
  test(`${one.maker} → ${one.id}: the Game Archive's own games, or an honest empty screen`, async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    const { problems, archive } = await openTv(page);
    await pickConsole(page, one.maker, one.id);

    const state = await page.evaluate(() => ({
      view: window.__consoleTV.view,
      consoleId: window.__consoleTV.consoleId,
      games: window.__consoleTV.games,
      text: (document.body.innerText || '').slice(0, 30_000),
    }));

    expect(state.consoleId, 'the console opened is the one picked').toBe(one.id);

    // The games came over the network from the Game Archive, for real.
    expect(archive.length, 'the page called the Game Archive games.json').toBeGreaterThan(0);
    const answer = archive[archive.length - 1];
    expect(answer.status, 'the archive answered 200').toBe(200);
    expect(answer.count, 'the archive holds its 48 games').toBe(48);

    if (one.empty) {
      expect(state.games, `${one.id} shows no games: the archive holds none`).toBe(0);
    } else {
      expect(state.games, `${one.id} shows the archive's own count`).toBeGreaterThan(0);
      expect(answer.titles.length, 'the archive titles are the server answer').toBe(48);
      for (const title of one.has) {
        expect(answer.titles, `the archive holds ${title}`).toContain(title);
        expect(state.text, `${title} is on the ${one.id} screen`).toContain(title);
      }
    }
    for (const title of one.not) {
      expect(state.text, `${title} must not be shown on ${one.id}`).not.toContain(title);
    }
    // No local fixture game from the development library is shown to a visitor.
    expect(state.text, 'no local fixture title is shown').not.toContain('Astral Drift');
    expect(state.text, 'no local fixture title is shown').not.toContain('Pixel Knight');

    await page.screenshot({ path: path.join(SHOTS, `${testInfo.project.name}-${one.id}.png`), animations: 'disabled' });
    assertClean(problems);
  });
}
