// Every frontend surface of aigameria.com, loaded and exercised live.
//
// These tests run on desktop Chrome and on the iPhone 15 Pro Max profile in
// Chromium. Each page is checked for its real content, its real interaction
// with the API, and a clean browser: no page error, no failed same-origin
// request, no same-origin error response.

const { test, expect } = require('@playwright/test');
const { watch, openPage, assertClean, getJson } = require('./helpers.live');

test.describe('the live frontend pages', () => {
  test('Petros AI core loads, takes a message and shows the real answer', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/ai/');
    await expect(page).toHaveTitle('Aigameria');
    await expect(page.locator('#stage canvas')).toHaveCount(1);
    await expect(page.locator('a.console-entry')).toHaveAttribute('href', './console-tv.html');
    await expect(page.locator('#text')).toBeVisible();
    await expect(page.locator('#send')).toBeDisabled();

    await page.locator('#text').fill('hello');
    await expect(page.locator('#send')).toBeEnabled();
    await page.locator('#send').click();

    await expect(page.locator('#thread')).toContainText("Aigameria's gaming coach", {
      timeout: 30_000,
    });
    await expect(page.locator('#thread')).toContainText('hello');
    assertClean(problems);
  });

  test('the Console Wall loads its makers, consoles and real game search', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/ai/console.html');
    await expect(page).toHaveTitle('Aigameria — Universal Console Wall');
    await expect(page.locator('.wall[data-screen="makers"]')).toBeVisible();
    const makers = page.locator('.maker-mark');
    expect(await makers.count(), 'the wall has maker tiles').toBeGreaterThanOrEqual(8);
    const consoles = page.locator('.console-row');
    expect(await consoles.count(), 'the wall lists the consoles').toBeGreaterThan(40);

    await page.locator('.wall-search-open').click();
    const input = page.locator('.wall-search-input');
    await expect(input).toBeVisible();
    // The search builds its index from the local library first; wait for that
    // real list before typing, then a game that is really in it.
    await expect(page.locator('.wall-search-meta')).toContainText(/games? on \d+ consoles?/);
    await input.fill('Astral Drift');
    await expect(page.locator('.wall-search-results .ws-row').first()).toBeVisible();
    expect(await page.locator('.wall-search-results .ws-row').count()).toBeGreaterThan(0);
    await page.locator('.wall-search-close').click();
    await expect(input).toBeHidden();
    assertClean(problems);
  });

  test('Console TV chooses a maker, shows its consoles and goes back', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/ai/console-tv.html');
    await expect(page).toHaveTitle('AIGAMERIA — Console TV');
    await expect(page.locator('body[data-view="makers"]')).toHaveCount(1);
    await expect(page.locator('.tv-card').first()).toBeVisible();
    const makers = page.locator('.tv-card');
    expect(await makers.count(), 'Console TV lists the makers').toBeGreaterThanOrEqual(8);
    await expect(page.locator('#tvSearchInput')).toBeVisible();

    await page.locator('.tv-card[data-maker="sony"]').click();
    await expect(page.locator('body[data-view="consoles"]')).toHaveCount(1);
    await expect(page.locator('.tv-card').first()).toBeVisible();
    const consoles = page.locator('.tv-card');
    expect(await consoles.count(), 'Sony has its consoles').toBeGreaterThanOrEqual(5);
    await expect(page.locator('#tvBack')).toHaveAttribute(
      'aria-label',
      'Back to the manufacturers'
    );
    await page.locator('#tvBack').click();
    await expect(page.locator('body[data-view="makers"]')).toHaveCount(1);
    assertClean(problems);
  });

  test('the Sound Test Lab reads the catalog and lists real consoles', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/ai/sound-lab.html');
    await expect(page).toHaveTitle('AIGAMERIA — Console Sound Test Lab');
    await expect(page.locator('#status')).toContainText('Ready ·');
    const cards = page.locator('#consoles .card[data-console]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count(), 'the lab lists consoles').toBeGreaterThan(20);
    expect(await page.locator('#brand option').count(), 'brands are offered').toBeGreaterThan(1);
    expect(await page.locator('#console option').count(), 'consoles are offered').toBeGreaterThan(20);
    expect(await page.locator('#event option').count(), 'events are offered').toBeGreaterThan(1);
    expect(await page.locator('#compareA option').count(), 'compare A is filled').toBeGreaterThan(20);
    expect(await page.locator('#compareB option').count(), 'compare B is filled').toBeGreaterThan(20);

    await page.locator('#query').fill('PlayStation');
    await expect(cards.first()).toBeVisible();
    const filtered = await page.locator('#consoles .card[data-console]').evaluateAll((nodes) =>
      nodes.map((node) => String(node.textContent || '').toLowerCase())
    );
    expect(filtered.length, 'PlayStation filters consoles').toBeGreaterThan(0);
    expect(filtered.every((text) => text.includes('playstation'))).toBe(true);
    assertClean(problems);
  });

  test('the Coach page wakes the core, opens the workspace and previews the creation', async ({
    page,
  }) => {
    const problems = watch(page);
    await openPage(page, '/coach/');
    await expect(page).toHaveTitle(/Petros/);

    // The entry: one core at the centre, nothing else on the page.
    const shell = page.locator('[data-testid="coach-page"]');
    await expect(shell).toHaveAttribute('data-phase', 'idle');
    await expect(page.locator('[data-testid="creation-core"]')).toBeVisible();
    await expect(page.locator('[data-testid="core-hint"]')).toBeVisible();
    await expect(page.locator('[data-testid="workspace"]')).toHaveAttribute('data-open', 'false');

    // Touch the core: it docks to the top and the workspace rises beneath it.
    await page.locator('[data-testid="creation-core"]').click();
    await expect(shell).toHaveAttribute('data-phase', 'workspace', { timeout: 5000 });
    await expect(page.locator('[data-testid="core-dock"]')).toHaveAttribute('data-docked', 'true');
    await expect(page.locator('[data-testid="core-hint"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="workspace"]')).toHaveAttribute('data-open', 'true');

    const input = page.locator('[data-testid="creation-input"]');
    await expect(input).toBeVisible();
    await expect(page.locator('[data-testid="creation-submit"]')).toBeDisabled();
    await input.fill('Generate a website for my football tactics');
    await expect(page.locator('[data-testid="creation-submit"]')).toBeEnabled();
    await page.locator('[data-testid="creation-submit"]').click();

    // The engine runs; the result materialises in a sandboxed iframe.
    await expect(page.locator('[data-testid="creation-progress"]')).toBeVisible();
    await expect(page.locator('[data-testid="creation-preview"]')).toBeVisible({ timeout: 20_000 });
    const frame = page.locator('[data-testid="creation-iframe"]');
    await expect(frame).toBeVisible();
    await expect(frame).toHaveAttribute('sandbox', 'allow-scripts');
    await expect(page.locator('[data-testid="preview-expand"]')).toBeVisible();
    const preview = page.frameLocator('[data-testid="creation-iframe"]');
    await expect(preview.locator('h1')).toContainText('Generate a website for my football tactics');
    await expect(preview.locator('[data-testid="tactics-pitch"]')).toBeVisible();

    // Close the result and start another creation.
    await page.locator('[data-testid="preview-close"]').click();
    await expect(shell).toHaveAttribute('data-phase', 'workspace', { timeout: 5000 });
    await expect(page.locator('[data-testid="creation-preview"]')).toHaveCount(0);
    await expect(input).toHaveValue('');
    await expect(input).toBeVisible();
    assertClean(problems);
  });

  test('the Coach page creates and previews a Persian creation', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/coach/');
    const shell = page.locator('[data-testid="coach-page"]');
    await page.locator('[data-testid="creation-core"]').click();
    await expect(shell).toHaveAttribute('data-phase', 'workspace', { timeout: 5000 });
    await page
      .locator('[data-testid="creation-input"]')
      .fill('یک وب‌سایت برای تاکتیک فوتبال بساز');
    await page.locator('[data-testid="creation-submit"]').click();
    await expect(shell).toHaveAttribute('data-language', 'fa');
    await expect(shell).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('[data-testid="creation-preview"]')).toBeVisible({ timeout: 20_000 });
    const preview = page.frameLocator('[data-testid="creation-iframe"]');
    await expect(preview.locator('h1')).toContainText('یک وب‌سایت برای تاکتیک فوتبال بساز');
    await expect(preview.locator('[data-testid="tactics-pitch"]')).toBeVisible();
    assertClean(problems);
  });

  test('Social loads real lounges, opens a room and switches every tab', async ({
    page,
    request,
  }) => {
    const problems = watch(page);
    const roomsAnswer = await getJson(request, '/api/v1/social/rooms');
    const rooms = (roomsAnswer.body && roomsAnswer.body.data && roomsAnswer.body.data.rooms) || [];
    const clubsAnswer = await getJson(request, '/api/v1/clubs');
    const clubs = (clubsAnswer.body && clubsAnswer.body.data && clubsAnswer.body.data.clubs) || [];
    const gamesAnswer = await getJson(request, '/api/v1/games');
    const games = (gamesAnswer.body && gamesAnswer.body.data && gamesAnswer.body.data.games) || [];
    const matchesAnswer = await getJson(request, '/api/v1/arena/matches');
    const matches =
      (matchesAnswer.body && matchesAnswer.body.data && matchesAnswer.body.data.matches) || [];

    await openPage(page, '/social/');
    await expect(page).toHaveTitle('AIGAMERIA — Social Universe');
    await expect(page.locator('#dock')).toBeVisible();
    await expect(page.locator('#view')).toContainText('The feed');
    await expect(page.locator('#feedCol')).toBeVisible();

    // Lounges: the live rooms are the cards the API returned.
    await page.locator('#dock button[data-tab="lounges"]').click();
    await expect(page.locator('#view')).toContainText('Lounges');
    const cards = page.locator('#loungeHolder .room');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count(), 'every live lounge is shown').toBe(rooms.length);
    const firstRoomName = (await cards.first().locator('h3').innerText()).trim();
    expect(firstRoomName.length, 'the leading lounge has a name').toBeGreaterThan(0);
    expect(
      rooms.some((room) => String(room.room_name) === firstRoomName),
      'the leading lounge is one the API returned'
    ).toBe(true);

    // One lounge opens with its real history and the guest's honest composer.
    await cards.first().click();
    await expect(page.locator('.room-head')).toBeVisible();
    await expect(page.locator('#messages')).toBeVisible();
    await expect(page.locator('.room-head h2')).toHaveText(firstRoomName);
    await expect(page.locator('#view')).toContainText('Sign in at the hub to write in this lounge.');
    await page.getByRole('button', { name: 'Back to the lounges' }).click();

    // Explore: the live game list.
    await page.locator('#dock button[data-tab="explore"]').click();
    await expect(page.locator('#view')).toContainText('Explore');
    if (games.length) {
      await expect(page.locator('#view .grid .card').first()).toBeVisible();
      await expect(page.locator('#view')).toContainText(String(games[0].name));
    } else {
      await expect(page.locator('#view')).toContainText('Nothing found');
    }

    // Social: the clubs, or the honest empty state when none exist.
    await page.locator('#dock button[data-tab="social"]').click();
    await expect(page.locator('#view')).toContainText('Social');
    if (clubs.length) {
      await expect(page.locator('#socialHolder .grid .card').first()).toBeVisible();
      await expect(page.locator('#view')).toContainText(String(clubs[0].name));
    } else {
      await expect(page.locator('#view')).toContainText('No club yet');
    }
    await expect(page.locator('#view')).not.toContainText('did not answer');

    // Alerts: guests are told what they need, not shown invented alerts.
    await page.locator('#dock button[data-tab="alerts"]').click();
    await expect(page.locator('#view')).toContainText('Sign in at the hub to keep your followers and unread lounges here.');
    assertClean(problems);
  });

  test('the Competitive Arena shows five worlds and its real match center', async ({
    page,
    request,
  }) => {
    const problems = watch(page);
    const matchesAnswer = await getJson(request, '/api/v1/competitions');
    const matches = (matchesAnswer.body && matchesAnswer.body.matches) || [];

    await openPage(page, '/arena/');
    await expect(page).toHaveTitle('AIGAMERIA · Competitive Arena');
    await expect(page.locator('body')).toContainText('Pick your arena');
    await expect(page.locator('#aigameria-search')).toBeVisible();
    const worlds = page.locator('[data-testid^="world-stage-"]');
    expect(await worlds.count(), 'five worlds are offered').toBe(5);
    for (const id of ['fc27', 'cs2', 'cod', 'moba', 'fighting']) {
      await expect(page.locator(`[data-testid="world-stage-${id}"]`)).toBeVisible();
    }

    if (matches.length) {
      await page.locator('[data-testid="deck-open-arena"]').click();
      await expect(page.locator('[data-testid="competitions-arena-host"]')).toBeVisible();
      await expect(page.locator('[data-testid="match-center-grid"]')).toBeVisible();
      // The card shows the live sides of the record, not necessarily its title.
      const side = matches[0].sides && matches[0].sides.a ? matches[0].sides.a.name : '';
      await expect(page.locator('body')).toContainText(String(side || matches[0].title));
    } else {
      await expect(page.locator('body')).toContainText('Arena feed is empty');
    }
    assertClean(problems);
  });

  test('the Level game loads Three.js, its art and its HUD', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/level/index.html');
    await expect(page).toHaveTitle('Claude Bandicoot 2.0 | Free 3D Browser Platformer');
    await expect(page.locator('canvas').first()).toBeVisible();
    await expect(page.locator('body')).toContainText('Wumpa');
    await expect(page.locator('body')).toContainText('PAUSE');
    const images = await page.locator('img').evaluateAll((nodes) =>
      nodes.map((node) => ({ src: node.getAttribute('src'), done: node.complete, w: node.naturalWidth }))
    );
    expect(images.length, 'the level art is in the page').toBeGreaterThan(0);
    for (const image of images) {
      expect(image.w, `${image.src} loaded as a real picture`).toBeGreaterThan(0);
    }
    assertClean(problems);
  });

  test('the social chat address resolves to the live social app', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/social/chat/');
    await expect(page.locator('#dock')).toBeVisible();
    await expect(page.locator('#view')).toContainText('The feed');
    await expect(page.locator('#feedCol')).toBeVisible();
    assertClean(problems);
  });
});
