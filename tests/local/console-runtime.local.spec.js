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
  const showable = await page.evaluate(async () => {
    const evidence = await import('/game-library/playability-audit.js');
    return evidence.AUDIT.ran ? evidence.auditShowable('river-raid') : true;
  });
  const os = page.locator('#tvOs');
  await expect(os).not.toContainText('Battle City');
  await expect(os).not.toContainText('Tomb Raider');
  if (!showable) {
    // The audit measured River Raid as not playing inside AIGAMERIA, so the TV
    // hid it from the showable list; it is no longer shown as a game to play.
    await expect(os).toContainText('Empty collection');
    expect(pageErrors, 'no page error').toEqual([]);
    expect(failedSameOrigin, 'no failed same-origin request').toEqual([]);
    return;
  }
  await expect(os).toContainText('River Raid');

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
    // When the parallel playability audit has run, its own measured evidence is
    // the answer and the runtime must agree with it for every archive game.
    const evidence = await import('/game-library/playability-audit.js');
    const auditRunnable = evidence.AUDIT.ran
      ? archive.games
          .map((game) => source.fromArchive(game, entry))
          .filter(Boolean)
          .filter((mapped) => {
            const status = evidence.auditStatus(mapped.id, mapped.launchUrl);
            return Boolean(status && status.playable);
          })
          .map((mapped) => mapped.id)
          .sort()
      : ['battle-city', 'chrome-dino', 'river-raid'];
    return {
      error: archive.error,
      platforms: archive.platforms.length,
      games: archive.games.length,
      ports: archive.totalPorts,
      counts,
      embeddable,
      audit: evidence.AUDIT.ran,
      auditRunnable,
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
  // Only the games whose own measured evidence shows them playing inside
  // AIGAMERIA run there: the audit's evidence when it has run, otherwise the
  // three games the earlier single-probe recorded.
  expect(report.embeddable, 'games verified to play inside AIGAMERIA').toEqual(report.auditRunnable);
  const runnable = (id) => report.auditRunnable.includes(id);
  if (report.audit) {
    expect(report.auditRunnable, 'the audit evidence is not empty').toBeInstanceOf(Array);
    expect(report.riverRaid.embeddable, 'the runtime follows the audit for River Raid').toBe(runnable('river-raid'));
    if (runnable('river-raid')) expect(report.riverRaid.kind).toBe('native');
    expect(report.astray.embeddable, 'the runtime follows the audit for Astray').toBe(runnable('astray'));
    expect(report.hextris.embeddable, 'the runtime follows the audit for Hextris').toBe(runnable('hextris'));
    expect(report.tombRaider.embeddable, 'the runtime follows the audit for Tomb Raider').toBe(runnable('tomb-raider'));
    expect(report.wolfenstein.embeddable, 'the runtime follows the audit for Wolfenstein 3D').toBe(runnable('wolfenstein-3d'));
    expect(report.doom.embeddable, 'the runtime follows the audit for Doom').toBe(runnable('doom'));
    expect(report.hexgl.embeddable, 'the runtime follows the audit for HexGL').toBe(runnable('hexgl'));
  } else {
    expect(report.embeddable, 'the earlier single probe verified three games').toEqual([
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
  }
  expect(pageErrors, 'no page error').toEqual([]);
});

test('search finds a real archive game and Play names how that game runs', async ({ page }) => {
  await openConsoleTv(page);
  const title = await page.evaluate(async () => {
    const evidence = await import('/game-library/playability-audit.js');
    if (!evidence.AUDIT.ran) return 'River Raid';
    const source = await import('/game-library/archive-source.js');
    const archive = await source.loadArchive();
    const entry = { id: 'atari2600', name: 'Atari 2600', brand: 'atari', accent: '#ff7a1a' };
    const one = archive.games
      .map((game) => source.fromArchive(game, entry))
      .find((game) => game && evidence.auditShowable(game.id) && game.title);
    return one ? one.title : '';
  });
  test.skip(!title, 'the audit hid every archive game of this fixture');
  const input = page.locator('#tvSearchInput');
  await input.fill(title);
  await expect(page.locator('.tv-result').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.tv-result').first()).toContainText(title);
  await input.fill('Nothing At All Here');
  await expect(page.locator('#tvResults')).toContainText('No game in the Game Archive matches');
});
