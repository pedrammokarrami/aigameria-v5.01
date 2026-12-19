// Regressions found by the AIGAMERIA acceptance audit (docs/qa/AIGAMERIA-FULL-QA-REPORT.md).
//
// Each test pins one confirmed defect against the live site so a fix cannot slip
// back. Written to fail on the page as it is served today: a red test here is the
// bug, not a mistake in the test.

const { test, expect } = require('@playwright/test');
const { watch, openPage, assertClean, getJson } = require('./helpers.live');

// QA-01 — a global search result must be visible and its cards reachable.
test('every suggestion card in the header search is actually visible', async ({ page }) => {
  const problems = watch(page);
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA);
  await page.locator('#q').fill('station');
  await page.locator('#searchForm').dispatchEvent('submit');
  const sheet = page.locator('#agc-sheet');
  await expect(sheet).toBeVisible({ timeout: 20_000 });
  await expect(sheet.locator('.agc-type-petros .agc-card')).toHaveCount(1);

  // The console and Game Sub cards are rendered with opacity 0 in the served
  // stylesheet: .agc-card starts hidden and only a type-specific animation
  // clears it, and /css/agc.css has no rule for those two types.
  const hidden = await sheet.evaluate((node) =>
    Array.from(node.querySelectorAll('.agc-card'))
      .filter((card) => Number(getComputedStyle(card).opacity) < 0.9)
      .map((card) => (card.textContent || '').trim().slice(0, 40))
  );
  expect(hidden, 'no suggestion card stays transparent').toEqual([]);

  // The sheet scrolls to its last group: Game Sub is reachable, never cut off.
  const reach = await sheet.evaluate((node) => {
    const scroller = node.querySelector('.agc-scroll');
    if (!scroller) return { scrollable: false, lastBottom: 0, listBottom: 0 };
    scroller.scrollTop = scroller.scrollHeight;
    const last = node.querySelector('.agc-section:last-of-type');
    return {
      scrollable: scroller.scrollHeight > scroller.clientHeight,
      opensAt: 0,
      lastBottom: last ? Math.round(last.getBoundingClientRect().bottom) : 0,
      listBottom: Math.round(scroller.getBoundingClientRect().bottom),
    };
  });
  expect(reach.scrollable, 'the sheet scrolls through every group').toBe(true);
  expect(reach.lastBottom, 'the last group is reachable').toBeLessThanOrEqual(reach.listBottom + 1);
  assertClean(problems);
});

// QA-02 — the boot splash must not outlive the boot timer.
test('the homepage boot line is gone once the page has loaded', async ({ page }) => {
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA, null, { timeout: 20_000 });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const boot = document.getElementById('boot');
          if (!boot) return 'gone';
          return getComputedStyle(boot).visibility;
        }),
      { timeout: 15_000 }
    )
    .toBe('hidden');
});

// QA-03 — the game archive holds each game once.
test('the game archive holds no duplicate game titles', async ({ request }) => {
  const answer = await getJson(request, '/api/v1/games');
  expect(answer.status, 'the game list is served').toBe(200);
  const games = answer.body && answer.body.data && answer.body.data.games;
  expect(Array.isArray(games), 'the answer holds a game list').toBe(true);
  const seen = new Map();
  const repeats = [];
  for (const game of games) {
    const key = String(game.name || game.title || game.game_id || '').trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) repeats.push(`${seen.get(key)} / ${game.game_id}`);
    else seen.set(key, game.game_id);
  }
  expect(repeats, 'no title appears twice').toEqual([]);
});

// QA-04 — the header bell must land on the notifications.
test('the header bell opens the alerts view, not the lounge list', async ({ page }) => {
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA);
  await page.locator('a.hdr-icon[aria-label="Notifications"]').click();
  await page.waitForLoadState('domcontentloaded');
  expect(new URL(page.url()).pathname).toBe('/social/');
  // The Alerts view is the one with the tab selected and the title "Alerts".
  await expect(page.locator('[aria-current="true"], [aria-selected="true"]')).toContainText(/alerts/i);
  await expect(page.getByRole('heading', { name: /^alerts$/i })).toBeVisible();
});

// QA-05 — every console's product mark reads its own name in full.
test('no console product mark is cut with an ellipsis', async ({ page }) => {
  await openPage(page, '/ai/console.html');
  await page.waitForFunction(() => !!document.querySelector('.maker-mark'));
  for (const maker of ['xbox', 'sony', 'sega', 'nintendo', 'atari', 'steam', 'nec', 'snk', 'commodore']) {
    const option = page.locator(`.maker-mark[data-maker="${maker}"]`);
    if (!(await option.count())) continue;
    await option.first().click();
    await page.waitForTimeout(700);
    const cut = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.product-mark .logo-word'))
        .filter((word) => word.scrollWidth > word.clientWidth + 1)
        .map((word) => (word.textContent || '').trim())
    );
    expect(cut, `no mark is cut under ${maker}`).toEqual([]);
  }
});

// QA-06 — the arena's Modules header must not advertise a filter that is not there.
test('the arena modules section has the filter its label promises', async ({ page }) => {
  await openPage(page, '/arena/');
  const section = page.locator('section', { hasText: 'Command modules' });
  await expect(section).toBeVisible({ timeout: 20_000 });
  await expect(section.getByText('Type to filter')).toBeVisible();
  await expect(
    section.locator('input, select, [contenteditable="true"]'),
    'a control exists to type into'
  ).not.toHaveCount(0);
});


// QA-02 — a failed app.js must not leave the visitor behind the boot line.
test('the homepage comes out from behind the boot line when its own script fails', async ({ page }) => {
  await page.route('**/js/app.js*', (route) => route.abort());
  await openPage(page, '/');
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const boot = document.getElementById('boot');
          if (!boot) return 'gone';
          return getComputedStyle(boot).display;
        }),
      { timeout: 8_000 }
    )
    .toBe('none');
  await expect(page.locator('#stage')).toBeVisible();
});

// QA-03 / QA-04 — the merged catalog, its platforms, and the stores that filter them.
test('one game is one game and a console store only holds its own platform', async ({ page }) => {
  await openPage(page, '/ai/console.html');
  await page.waitForFunction(() => !!document.querySelector('.maker-mark'), null, { timeout: 20_000 });
  const merged = await page.evaluate(async () => {
    const integrity = await import('./game-library/catalog-integrity.js');
    const platforms = await import('./game-library/platforms.js');
    const answer = await fetch('/api/v1/games');
    const body = await answer.json();
    const list = body.data.games;
    const one = integrity.canonicalGames(list);
    const names = one.games.map((game) => game.name.toLowerCase());
    const problems = integrity.catalogProblems(one.games);
    const duplicates = names.filter((name, at) => names.indexOf(name) !== at);
    const dota = one.games.filter((game) => game.name === 'Dota 2');
    return {
      before: list.length,
      after: one.games.length,
      duplicates,
      problems,
      dota: dota.length,
      aliases: dota.length ? dota[0].aliases : [],
      bloodborne: platforms.platformsForGame('bloodborne', null),
      xbox360: platforms.platformsOf({ id: 'xbox360' }),
      n64: platforms.platformsOf({ id: 'n64' }),
      merged: platforms.platformsForGame('dota-2', ['pc', 'ps5', 'xbox']),
    };
  });
  expect(merged.duplicates, 'no title is listed twice').toEqual([]);
  expect(merged.problems, 'the merged catalog holds no problem').toEqual([]);
  expect(merged.dota, 'Dota 2 is one game').toBe(1);
  expect(merged.aliases, 'every id the server kept it under still finds it').toContain('dota2');
  expect(merged.bloodborne, 'Bloodborne is a PlayStation game').not.toContain('xbox360');
  expect(merged.merged, 'a game is on its own platforms, never all of them').toEqual(['pc']);
  expect(merged.xbox360, 'the Xbox 360 is its own platform').toEqual(['xbox360']);
  expect(merged.n64, 'a console with no games on the server says so').toEqual(['n64']);

  const store = await page.evaluate(async () => {
    const adapter = await import('./game-library/store-adapter.js');
    const catalog = await fetch('./console-catalog/catalog.json').then((answer) => answer.json());
    const consoles = catalog.consoles || [];
    const entry = consoles.find((one) => (one.id || one) === 'xbox360') || { id: 'xbox360', name: 'Xbox 360', brand: 'xbox' };
    const kept = await adapter.loadStore(entry);
    return {
      count: kept.games.length,
      bloodborne: kept.games.some((game) => /bloodborne/i.test(game.title)),
      empty: kept.empty,
    };
  });
  expect(store.count, 'the Xbox 360 store has games of its own').toBeGreaterThan(0);
  expect(store.bloodborne, 'Bloodborne is not in the Xbox 360 store').toBe(false);
});

// QA-07 — the notification centre: one record per event, kept, counted, read, dismissed.
test('the notification centre keeps one record per event and the bell counts it', async ({ page }) => {
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  await page.evaluate(() => {
    localStorage.setItem('aigameria.token', 'qa.centre.token');
    localStorage.setItem('aigameria.user', JSON.stringify({ user_id: 'usr_qa_centre', username: 'qa.centre' }));
  });
  await page.reload();
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });

  const once = await page.evaluate(() => {
    const centre = window.AIGAMERIA_NOTIFY;
    const event = { kind: 'follow', key: 'usr_qa_actor', title: 'QA Actor', text: 'started following you', href: '/social/' };
    return [centre.record([event, event]), centre.list().length, centre.unread()];
  });
  expect(once[0], 'the same event is recorded once').toBe(1);
  expect(once[1], 'one record exists').toBe(1);
  expect(once[2], 'it is unread').toBe(1);
  await expect(page.locator('#notifBadge')).toHaveText('1');

  // A reload keeps the record: it is history, not a notice on the screen.
  await page.reload();
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  await expect(page.locator('#notifBadge')).toHaveText('1');

  // The bell opens the Alerts view, and the view lists the record.
  await page.locator('a.hdr-icon').click();
  await page.waitForURL(/tab=alerts|#alerts/, { timeout: 20_000 });
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  await expect(page.locator('[data-notification]')).toHaveCount(1, { timeout: 20_000 });
  await expect(page.locator('[data-notification]')).toContainText('QA Actor');
  await expect(page.locator('.dock [data-tab="alerts"]')).toHaveAttribute('aria-current', 'true');

  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect.poll(() => page.evaluate(() => window.AIGAMERIA_NOTIFY.unread())).toBe(0);

  await page.getByRole('button', { name: 'Dismiss: QA Actor' }).click();
  await expect(page.locator('[data-notification]')).toHaveCount(0);
  await page.reload();
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  expect(await page.evaluate(() => window.AIGAMERIA_NOTIFY.list().length), 'a dismissed record stays gone').toBe(0);

  await page.evaluate(() => {
    localStorage.removeItem('aigameria.token');
    localStorage.removeItem('aigameria.user');
    localStorage.removeItem('aigameria.notifications.v1.usr_qa_centre');
  });
});

// QA-07 — another player's records are their own.
test('one player never reads another player notifications', async ({ page }) => {
  await openPage(page, '/');
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  const out = await page.evaluate(() => {
    const centre = window.AIGAMERIA_NOTIFY;
    localStorage.setItem('aigameria.token', 'qa.a');
    localStorage.setItem('aigameria.user', JSON.stringify({ user_id: 'usr_qa_a', username: 'qa.a' }));
    centre.record({ kind: 'club', key: 'club_qa', title: 'QA Club', text: 'has unread messages', href: '/social/' });
    const mine = centre.list().length;
    localStorage.setItem('aigameria.token', 'qa.b');
    localStorage.setItem('aigameria.user', JSON.stringify({ user_id: 'usr_qa_b', username: 'qa.b' }));
    const theirs = centre.list().length;
    localStorage.setItem('aigameria.token', 'qa.a');
    localStorage.setItem('aigameria.user', JSON.stringify({ user_id: 'usr_qa_a', username: 'qa.a' }));
    const backToA = centre.list().length;
    localStorage.removeItem('aigameria.token');
    localStorage.removeItem('aigameria.user');
    localStorage.removeItem('aigameria.notifications.v1.usr_qa_a');
    localStorage.removeItem('aigameria.notifications.v1.usr_qa_b');
    return { mine, theirs, backToA };
  });
  expect(out.mine, 'the first player has their own record').toBe(1);
  expect(out.theirs, 'the second player does not see it').toBe(0);
  expect(out.backToA, 'the first player still has it').toBe(1);
});

// QA-12 — the account address opens the account, and a lounge keeps local time.
test('the account address opens the account sheet and a stamp is in local time', async ({ page }) => {
  await openPage(page, '/account/');
  await page.waitForURL(/account=1|\/$/, { timeout: 20_000 });
  await expect(page.locator('#world')).toBeVisible();

  await openPage(page, '/social/');
  await page.waitForFunction(() => !!window.AIGAMERIA_NOTIFY, null, { timeout: 20_000 });
  const local = await page.evaluate(() => {
    const centre = window.AIGAMERIA_NOTIFY;
    const moment = new Date(Date.UTC(2026, 0, 2, 8, 30, 0));
    return {
      shown: centre.when('2026-01-02T08:30:00'),
      mine: centre.when(moment.toISOString()),
    };
  });
  // A stamp without a zone is read as UTC, so the visitor sees their own hour.
  expect(local.shown, 'a zone-less stamp is the same moment as its UTC one').toBe(local.mine);
});
