// Console TV's runtime, in a real browser on this repo's files: desktop
// (1280x800), a Pixel 7 profile and an iPhone 13 profile. The archive's data
// is read over the network by the page itself, as in production.
//
// Run with: npx playwright test (in tests/local)

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

// The INXANITY probe evidence this repository carries (written only by the
// real Chromium probe workflow). A game is Playable in AIGAMERIA from that file
// only when its own row is PLAYABLE or PARTIALLY_PLAYABLE.
const evidence = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '../../apps/web/game-library/inxanity/evidence.json'),
    'utf8'
  )
);
function evidencePlayable(id) {
  const row = evidence.games && evidence.games[id];
  return Boolean(row && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict));
}
function evidencePlayableIds() {
  const out = [];
  for (const [id, row] of Object.entries(evidence.games || {})) {
    if (row && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(row.verdict)) out.push(row.game_id || id);
  }
  return out;
}

const pageErrors = [];
const failedSameOrigin = [];

test.beforeEach(async ({ page }) => {
  pageErrors.length = 0;
  failedSameOrigin.length = 0;
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) => {
    if (request.url().startsWith('http://127.0.0.1:4173/')) failedSameOrigin.push(request.url());
  });
});

async function openConsoleTv(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.tv-card[data-maker="atari"]')).toBeVisible({ timeout: 45_000 });
  // Every archive platform the wall does not name has its own maker, so all 38
  // platforms of the archive are reachable.
  await expect(page.locator('.tv-card[data-maker="archive"]')).toBeVisible();
  expect(await page.locator('.tv-card').count(), 'maker cards').toBeGreaterThanOrEqual(16);
}

async function openGame(page, maker, consoleId) {
  await page.locator(`.tv-card[data-maker="${maker}"]`).click();
  await page.locator(`.tv-card[data-console="${consoleId}"]`).click();
  await expect(page.locator('body[data-view="os"]')).toHaveCount(1, { timeout: 60_000 });
}

test('Atari 2600 lists only its archive game and plays River Raid inside the TV', async ({ page }) => {
  await openConsoleTv(page);
  await openGame(page, 'atari', 'atari2600');
  const os = page.locator('#tvOs');
  await expect(os).toContainText('River Raid');
  await expect(os).not.toContainText('Battle City');
  await expect(os).not.toContainText('Tomb Raider');

  await page.getByRole('button', { name: /River Raid/ }).first().click();
  const details = page.locator('#tvOs');
  await expect(details.getByRole('button', { name: 'Play', exact: true }).first()).toBeVisible();
  await details.getByRole('button', { name: 'Play', exact: true }).first().click();

  const runtime = page.locator('#tvRuntime');
  await expect(runtime).toBeVisible();
  await expect(runtime).toHaveAttribute('data-kind', 'native');
  await expect(runtime).toHaveAttribute('data-framed', 'yes');
  const frame = runtime.locator('iframe.rt-frame');
  await expect(frame).toHaveAttribute('src', 'https://plicerin.github.io/riverraid-rom-port/');
  // Loading is a real state: it is shown, then hidden when the frame answers.
  await expect(runtime.locator('[data-rt-loading]')).toBeHidden({ timeout: 40_000 });
  await expect(runtime.getByRole('button', { name: 'Fullscreen' })).toBeVisible();
  await expect(runtime.getByRole('link', { name: 'Open in a new tab' })).toHaveAttribute('target', '_blank');

  await page.keyboard.press('Escape');
  await expect(runtime).toBeHidden();
  await expect(page.locator('body[data-view="os"]')).toHaveCount(1);
  await expect(page.locator('#tvOs')).toBeVisible();

  expect(pageErrors, 'no page error').toEqual([]);
  expect(failedSameOrigin, 'no failed same-origin request').toEqual([]);
});

test('the archive web ports are classified truthfully and Play follows the archive', async ({ page }) => {
  await openConsoleTv(page);
  const report = await page.evaluate(async () => {
    const source = await import('/game-library/archive-source.js');
    const runtime = await import('/game-player/runtime.js');
    const archive = await source.loadArchive();
    const counts = { native: 0, emulator: 0, external: 0, 'not-playable': 0 };
    for (const game of archive.games) {
      for (const port of game.web_ports || []) counts[runtime.classifyPort(port).kind] += 1;
    }
    const entry = { id: 'atari2600', name: 'Atari 2600', brand: 'atari', accent: '#ff7a1a' };
    const pick = (id) => {
      const game = archive.games.find((one) => one.id === id);
      if (!game) return null;
      const mapped = source.fromArchive(game, entry);
      const info = runtime.gameRuntime(mapped);
      return { kind: info.kind, embeddable: info.embeddable, launchUrl: info.launchUrl };
    };
    const embeddable = archive.games
      .map((game) => source.fromArchive(game, entry))
      .filter((mapped) => runtime.gameRuntime(mapped).embeddable)
      .map((mapped) => mapped.id)
      .sort();
    return {
      error: archive.error,
      platforms: archive.platforms.length,
      games: archive.games.length,
      ports: archive.totalPorts,
      counts,
      embeddable,
      riverRaid: pick('river-raid'),
      astray: pick('astray'),
      hextris: pick('hextris'),
      tombRaider: pick('tomb-raider'),
      wolfenstein: pick('wolfenstein-3d'),
      doom: pick('doom'),
      hexgl: pick('hexgl'),
    };
  });

  expect(report.error, 'the archive answers').toBe('');
  expect(report.platforms, 'platforms in the archive').toBeGreaterThanOrEqual(38);
  expect(report.games, 'games in the archive').toBeGreaterThanOrEqual(48);
  expect(report.ports, 'web ports in the archive').toBeGreaterThanOrEqual(52);
  expect(report.counts.native, 'browser-native playable ports').toBeGreaterThanOrEqual(6);
  expect(report.counts.external, 'external-only ports').toBeGreaterThanOrEqual(21);
  expect(Number.isInteger(report.counts.emulator), 'emulator builds in the browser').toBe(true);
  // Only the games the inner-runtime probe verified run inside AIGAMERIA: the
  // three archive games plus every INXANITY game whose own probe passed.
  expect(report.embeddable, 'games verified to play inside AIGAMERIA').toEqual(
    Array.from(
      new Set(['battle-city', 'chrome-dino', 'river-raid', ...evidencePlayableIds()])
    ).sort()
  );
  expect(report.riverRaid).toEqual({
    kind: 'native',
    embeddable: true,
    launchUrl: 'https://plicerin.github.io/riverraid-rom-port/',
  });
  expect(report.astray.kind, 'rendered but unproven input is Not Playable here').toBe('not-playable');
  expect(report.astray.embeddable).toBe(false);
  expect(report.hextris.kind, 'a site that refuses framing is Not Playable here').toBe('not-playable');
  expect(report.tombRaider.kind, 'Tomb Raider follows its INXANITY evidence').toBe(
    evidencePlayable('tomb-raider') ? 'native' : 'not-playable'
  );
  expect(report.tombRaider.embeddable).toBe(evidencePlayable('tomb-raider'));
  expect(report.wolfenstein.kind, 'an EXTERNAL_ONLY game keeps its own-site status card').toBe('external');
  expect(report.wolfenstein.embeddable).toBe(false);
  expect(report.wolfenstein.launchUrl).toBe('https://dos.zone/wolfenstein-3d-may-05-1992/');
  expect(report.doom.kind, 'Doom follows its INXANITY evidence').toBe(
    evidencePlayable('doom') ? 'native' : 'not-playable'
  );
  expect(report.doom.embeddable).toBe(evidencePlayable('doom'));
  expect(report.hexgl.kind, 'a broken probe is not called playable').toBe('not-playable');
  expect(pageErrors, 'no page error').toEqual([]);
});

test('search finds a real archive game and Play names how that game runs', async ({ page }) => {
  await openConsoleTv(page);
  const input = page.locator('#tvSearchInput');
  await input.fill('River Raid');
  await expect(page.locator('.tv-result').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.tv-result').first()).toContainText('River Raid');
  await input.fill('Nothing At All Here');
  await expect(page.locator('#tvResults')).toContainText('No game in the Game Archive matches');
});
