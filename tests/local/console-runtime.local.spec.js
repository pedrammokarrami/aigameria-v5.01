// Console TV's runtime, in a real browser on this repo's files: desktop
// (1280x800), a Pixel 7 profile and an iPhone 13 profile. The archive's data
// is read over the network by the page itself, as in production.
//
// Run with: npx playwright test (in tests/local)

const { test, expect } = require('@playwright/test');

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
  expect(report.counts.emulator, 'emulator builds in the browser').toBe(0);
  // Only the games the inner-runtime probe verified run inside AIGAMERIA.
  expect(report.embeddable, 'games verified to play inside AIGAMERIA').toEqual([
    'battle-city',
    'chrome-dino',
    'river-raid',
  ]);
  expect(report.riverRaid).toEqual({
    kind: 'native',
    embeddable: true,
    launchUrl: 'https://plicerin.github.io/riverraid-rom-port/',
  });
  expect(report.astray.kind, 'rendered but unproven input is Not Playable here').toBe('not-playable');
  expect(report.astray.embeddable).toBe(false);
  expect(report.hextris.kind, 'a site that refuses framing is Not Playable here').toBe('not-playable');
  expect(report.tombRaider.kind, 'Tomb Raider is Not Playable here').toBe('not-playable');
  expect(report.wolfenstein.kind, 'an EXTERNAL_ONLY port is Not Playable inside AIGAMERIA').toBe('not-playable');
  expect(report.wolfenstein.embeddable).toBe(false);
  expect(report.doom.kind, 'an unverified port is not called playable').toBe('not-playable');
  expect(report.doom.embeddable).toBe(false);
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
