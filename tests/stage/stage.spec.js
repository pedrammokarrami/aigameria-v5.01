// The AIGAMERIA homepage, accepted in a real browser.
//
// site/hub is the working platform: the nine real rooms, packed like
// tetrominoes into one modular spatial UI, the account's own lock state, the
// usage ranking, the global search, the three widths, the phone's touch
// targets and the reduced-motion path.
//
// Nothing is mocked to look better than it is: the suite's server answers the
// API with 503, and the page is expected to say so instead of inventing games.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const DESTINATIONS = ['games', 'petros', 'console', 'game-sub', 'social', 'arena', 'coach', 'search', 'profile'];

/* The suite serves the page, not the API: every /api/ request answers 503 on
   purpose, so the page is asked to be honest about a server that is not there.
   That is the one expected failure, and it is named rather than ignored. */
const EXPECTED = [/\/api\/v1\//];

function watched(url) {
  return EXPECTED.some((pattern) => pattern.test(url));
}

/* Every request the page makes that the browser reports as failed, and every
   console error, is collected from the first byte. */
function watch(page) {
  const problems = { console: [], failed: [], thrown: [] };
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (/Failed to load resource.*503/.test(text)) return;
    problems.console.push(text);
  });
  page.on('pageerror', (error) => problems.thrown.push(String(error && error.message)));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (watched(url)) return;
    const failure = request.failure() || {};
    if (/\/media\//.test(url) && /ERR_ABORTED/.test(failure.errorText || '')) return;
    problems.failed.push(url + ' — ' + failure.errorText);
  });
  page.on('response', (response) => {
    const url = response.url();
    if (watched(url)) return;
    if (response.status() >= 400) problems.failed.push(url + ' — HTTP ' + response.status());
  });
  return problems;
}

/* The page's fonts are not part of what is being accepted, and a runner must
   not wait on a third-party host to see the layout. */
async function localFonts(page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
}

async function open(page) {
  const problems = watch(page);
  await localFonts(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  try {
    await page.waitForFunction(
      () => !!window.AIGAMERIA && !!window.AIGAMERIA.stage && !!window.AigameriaGameSub,
      null,
      { timeout: 15_000 }
    );
  } catch (error) {
    const state = await page.evaluate(() => ({
      ready: document.readyState,
      scripts: Array.from(document.scripts).map((s) => s.src || '(inline)'),
      mods: document.querySelectorAll('.mod').length,
    })).catch(() => null);
    throw new Error(
      'the stage engine never started.\n' +
        'thrown: ' + (problems.thrown.join(' | ') || 'none') + '\n' +
        'console: ' + (problems.console.join(' | ') || 'none') + '\n' +
        'page: ' + JSON.stringify(state)
    );
  }
  return problems;
}

/* A member's own two keys, the same ones site/account/account.js writes. */
async function signIn(page) {
  await page.evaluate(() => {
    localStorage.setItem('aigameria.token', 'test-token');
    localStorage.setItem('aigameria.user', JSON.stringify({ username: 'tester.one', display_name: 'Tester' }));
    window.dispatchEvent(new Event('focus'));
  });
}

async function signOut(page) {
  await page.evaluate(() => {
    localStorage.removeItem('aigameria.token');
    localStorage.removeItem('aigameria.user');
    window.dispatchEvent(new Event('focus'));
  });
}

function leadSpan(breakpoint) {
  /* Console's leading shape: wide 8×3, mid 6×2, phone 2×3. */
  return { wide: '8x3', mid: '6x2', phone: '2x3' }[breakpoint];
}

/* -------------------------------------------------------------- the world -- */

test.describe('the rooms', () => {
  test('the nine rooms are real modules, each with its own real destination', async ({ page }) => {
    await open(page);
    const mods = page.locator('.mod');
    await expect(mods).toHaveCount(9);

    for (const id of DESTINATIONS) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} is on the stage`).toHaveCount(1);
      await expect(mod.locator('.mod-title')).not.toBeEmpty();
      await expect(mod.locator('.cta')).toBeVisible();
      await expect(mod.locator('.mod-glyph svg')).toHaveCount(1);
    }

    // the real destinations, never a placeholder
    await expect(page.locator('.mod[data-app="petros"]')).toHaveAttribute('href', '/ai/');
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('href', '/social/');
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('href', '/arena/');
    await expect(page.locator('.mod[data-app="console"]')).toHaveAttribute('href', '/ai/console-tv.html');
    await expect(page.locator('.mod[data-app="coach"]')).toHaveAttribute('href', '/coach/');
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveAttribute(
      'href',
      'https://pedrammokarrami.github.io/petrosub-web/'
    );
    await expect(page.locator('.mod[data-app="search"]')).toHaveAttribute('data-world-search', '');
    await expect(page.locator('.mod[data-app="profile"]')).toHaveAttribute('data-ag-profile', '');
    // Games carries the live archive's own search and list
    await expect(page.locator('.mod[data-app="games"] #gameQuery')).toBeVisible();
    await expect(page.locator('.mod[data-app="games"] #gameRail')).toHaveCount(1);
  });

  test('the pieces pack like tetrominoes, never one repeated card, never overlapping', async ({ page }) => {
    await open(page);
    const pieces = await page.locator('.mod').evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          id: node.dataset.app,
          span: node.dataset.span,
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      })
    );
    expect(pieces.length).toBe(9);

    for (let i = 0; i < pieces.length; i += 1) {
      for (let j = i + 1; j < pieces.length; j += 1) {
        const a = pieces[i];
        const b = pieces[j];
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        expect(overlapX > 1 && overlapY > 1, `${a.id} and ${b.id} overlap`).toBe(false);
      }
    }

    for (const piece of pieces) {
      expect(piece.right - piece.left, piece.id + ' has width').toBeGreaterThan(80);
      expect(piece.bottom - piece.top, piece.id + ' has height').toBeGreaterThan(80);
      expect(piece.left, piece.id + ' starts inside the page').toBeGreaterThanOrEqual(-1);
    }

    const breakpoint = await page.evaluate(() => window.AIGAMERIA.stage.breakpoint());
    // the pieces are different rectangles: many shapes, more than one height
    expect(new Set(pieces.map((one) => one.span)).size, 'varied pieces').toBeGreaterThan(4);
    expect(new Set(pieces.map((one) => one.height)).size, 'varied heights').toBeGreaterThan(1);
    expect(new Set(pieces.map((one) => one.width)).size, 'varied widths').toBeGreaterThan(1);
    if (breakpoint !== 'phone') {
      expect(new Set(pieces.map((one) => one.width)).size, 'many widths on a wide page').toBeGreaterThan(3);
    }
  });

  test('the primary control is one height and a thumb wide, and none leaves its piece', async ({ page }) => {
    await open(page);
    // let the arrival motion settle, so what is measured is the resting glass
    await page.waitForTimeout(900);
    const bad = await page.locator('.mod .cta').evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        const mod = node.closest('.mod').getBoundingClientRect();
        return {
          label: (node.textContent || '').trim(),
          height: Math.round(rect.height),
          font: parseFloat(style.fontSize),
          fits: rect.right <= mod.right + 1 && rect.left >= mod.left - 1,
        };
      }).filter((row) => row.height < 56 || row.font < 16 || !row.fits)
    );
    expect(bad).toEqual([]);
  });

  test('there is one heading, no tab bar and no generic entrance button', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('Your world.');
    const bars = page.locator('[role="tablist"], .tabbar, .bottom-bar');
    await expect(bars).toHaveCount(0);
    // direct rooms replace one generic "Enter the world" poster button
    await expect(page.getByText('Enter the world')).toHaveCount(0);
    await expect(page.locator('.hero, .manifesto, .depths, .doors')).toHaveCount(0);
  });

  test('the facts strip reads the device clock, the account, the rooms and the archive', async ({ page }) => {
    await open(page);
    await signOut(page);
    await expect(page.locator('#worldClock')).toHaveText(/^\d{2}:\d{2}$/);
    await expect(page.locator('#worldAccess')).toHaveText('Guest');
    await expect(page.locator('#worldDoors')).toHaveText('09');
    await expect(page.locator('#worldServer')).toContainText('Server unavailable');

    await signIn(page);
    await expect(page.locator('#worldAccess')).toHaveText('Tester');
  });
});

/* ------------------------------------------------------------- account ----- */

test.describe('the account', () => {
  test('a guest sees every room, with Social and Arena locked', async ({ page }) => {
    await open(page);
    await signOut(page);

    await expect(page.locator('.mod')).toHaveCount(9);
    for (const id of ['social', 'arena']) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} is locked for a guest`).toHaveAttribute('data-locked', '1');
      await expect(mod.locator('.mod-lock')).toBeVisible();
      await expect(mod.locator('.cta-label')).toHaveText('Sign in to open');
    }
    for (const id of ['games', 'petros', 'console', 'game-sub', 'coach', 'search', 'profile']) {
      await expect(page.locator(`.mod[data-app="${id}"]`)).toHaveAttribute('data-locked', '0');
    }
    const profile = page.locator('.mod[data-app="profile"]');
    await expect(profile.locator('.mod-face')).toHaveText('?');
    await expect(profile.locator('.mod-state')).toHaveText('Not signed in');
    await expect(profile.locator('.cta-label')).toHaveText('Sign in');
  });

  test('a signed-in visitor has all rooms open, and signing out locks them again', async ({ page }) => {
    await open(page);
    await signIn(page);

    for (const id of ['social', 'arena']) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} opens for a member`).toHaveAttribute('data-locked', '0');
      await expect(mod.locator('.mod-lock')).toBeHidden();
    }
    await expect(page.locator('.mod[data-app="social"] .cta-label')).toHaveText('Open Social');
    await expect(page.locator('.mod[data-app="arena"] .cta-label')).toHaveText('Enter Arena');
    const profile = page.locator('.mod[data-app="profile"]');
    await expect(profile.locator('.mod-face')).toHaveText('T');
    await expect(profile.locator('.mod-state')).toHaveText('Tester');
    await expect(profile.locator('.cta-label')).toHaveText('Your profile');

    await signOut(page);
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('data-locked', '1');
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('data-locked', '1');
    await expect(profile.locator('.mod-face')).toHaveText('?');
  });

  test('a locked room still opens the sign-in, never a dead end', async ({ page }) => {
    await open(page);
    await signOut(page);
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('data-locked', '1');
    await page.locator('.mod[data-app="social"] .cta').click();
    await page.waitForTimeout(300);
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('#ag-wrap')).toBeVisible();
  });

  test('the profile room opens the account, and Game Sub links to its own app', async ({ page }) => {
    await open(page);
    await signOut(page);
    await page.locator('.mod[data-app="profile"] .cta').click();
    await page.waitForTimeout(300);
    await expect(page.locator('#ag-wrap')).toBeVisible();

    await open(page);
    // Game Sub is its own page in its own repository: the room is a real link
    // to it, never a panel redrawn in this site.
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveAttribute(
      'href',
      'https://pedrammokarrami.github.io/petrosub-web/'
    );
    await expect(page.locator('.mod[data-app="game-sub"]')).not.toHaveAttribute(
      'data-open-game-sub',
      ''
    );
  });

  test('the search room opens the world search in the header', async ({ page }) => {
    await open(page);
    await page.locator('.mod[data-app="search"] .cta').click();
    await page.waitForTimeout(400);
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    expect(focused, 'the header search answers the room').toBe('q');
    expect(new URL(page.url()).pathname).toBe('/');
  });
});

/* --------------------------------------------------------------- usage ----- */

test.describe('the layout learns', () => {
  test('the room a visitor opens last leads, with a bigger piece, and reset returns', async ({ page }) => {
    await open(page);
    const before = await page.locator('.mod').evaluateAll((nodes) => {
      const map = {};
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        map[node.dataset.app] = { width: rect.width, height: rect.height, span: node.dataset.span };
      }
      return map;
    });
    const orderBefore = await page.locator('.mod').evaluateAll((nodes) => nodes.map((n) => n.dataset.app));
    expect(orderBefore[0]).toBe('games');

    // use the arena six times and the console five: the engine weighs both
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem(
        'aigameria.stage.usage.v1',
        JSON.stringify({
          arena: { count: 6, last: now },
          console: { count: 5, last: now - 1000 },
        })
      );
    });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage);

    const orderAfter = await page.locator('.mod').evaluateAll((nodes) => nodes.map((n) => n.dataset.app));
    expect(orderAfter[0], 'the most used room leads').toBe('arena');
    expect(orderAfter[1]).toBe('console');
    const arena = await page.locator('.mod[data-app="arena"]').evaluate((node) => {
      const rect = node.getBoundingClientRect();
      return { width: rect.width, height: rect.height, span: node.dataset.span, rank: node.dataset.rank };
    });
    expect(arena.rank).toBe('0');
    expect(arena.width * arena.height, 'the leading piece is bigger').toBeGreaterThan(
      before.arena.width * before.arena.height
    );
    expect(arena.span).not.toBe(before.arena.span);

    // the history really survived the reload
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria.stage.usage.v1') || '{}'));
    expect(stored.arena.count).toBe(6);

    await page.locator('#resetStage').click();
    await expect(page.locator('.mod').first()).toHaveAttribute('data-app', 'games');
    const cleared = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria.stage.usage.v1') || '{}'));
    expect(cleared).toEqual({});
    const resetArena = await page.locator('.mod[data-app="arena"]').evaluate((node) => node.dataset.span);
    expect(resetArena, 'the declared piece returns').toBe(before.arena.span);
  });

  test('opening a room changes its size and place smoothly, and says why', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      window.__moves = 0;
      const native = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        window.__moves += 1;
        return native.apply(this, args);
      };
      // the room is a real link: keep the page so the re-flow is watched
      document.addEventListener('click', (event) => {
        if (event.target.closest && event.target.closest('.mod[data-app="console"]')) event.preventDefault();
      });
    });
    await page.locator('.mod[data-app="console"] .mod-title').click();
    await page.waitForTimeout(900);
    const state = await page.evaluate(() => ({
      first: document.querySelector('.mod').dataset.app,
      span: document.querySelector('.mod').dataset.span,
      rank: document.querySelector('.mod').dataset.rank,
      moves: window.__moves,
      note: document.getElementById('stageNote').textContent,
    }));
    expect(state.first, 'the used room leads').toBe('console');
    expect(state.rank).toBe('0');
    expect(state.moves, 'the pieces move with a real animation').toBeGreaterThan(0);
    expect(state.note).toContain('own use');
    const breakpoint = await page.evaluate(() => window.AIGAMERIA.stage.breakpoint());
    expect(state.span, 'the leading piece wears the leading shape').toBe(leadSpan(breakpoint));
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('clicking the leading room changes nothing under the pointer', async ({ page }) => {
    await open(page);
    await page.waitForTimeout(800);
    const box = page.locator('.mod[data-app="games"]');
    const before = await box.boundingBox();
    await box.evaluate((node) => node.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await page.waitForTimeout(250);
    const usage = await page.evaluate(() => window.AIGAMERIA.stage.usage());
    expect(usage.games && usage.games.count).toBe(1);
    const after = await box.boundingBox();
    expect(Math.abs(after.x - before.x)).toBeLessThan(2);
    expect(Math.abs(after.y - before.y)).toBeLessThan(2);
  });

  test('the weighting is stored on the device and read back', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      localStorage.setItem(
        'aigameria.stage.usage.v1',
        JSON.stringify({ arena: { count: 4, last: Date.now() } })
      );
    });
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria.stage.usage.v1')));
    expect(stored.arena.count).toBe(4);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage);
    const read = await page.evaluate(() => window.AIGAMERIA.stage.usage());
    expect(read.arena.count).toBe(4);
  });

  test('an app can register and remove its own room', async ({ page }) => {
    await open(page);
    const added = await page.evaluate(() => {
      return window.AIGAMERIA.stage.register({
        id: 'test-app',
        title: 'Test app',
        href: '/ai/',
        accent: '255, 189, 114',
        shapes: { wide: [[3, 1, 0]], mid: [[2, 1, 0]], phone: [[2, 1, 0]] },
      });
    });
    expect(added).toBe(true);
    await expect(page.locator('.mod')).toHaveCount(10);
    await expect(page.locator('.mod[data-app="test-app"] .mod-title')).toHaveText('Test app');

    const removed = await page.evaluate(() => window.AIGAMERIA.stage.unregister('test-app'));
    expect(removed).toBe(true);
    await expect(page.locator('.mod')).toHaveCount(9);
  });

  test('a declared room in the page is picked up by the engine', async ({ page }) => {
    await page.route('/', async (route) => {
      const response = await route.fetch();
      let body = await response.text();
      body = body.replace(
        '<div class="stage" id="stage"',
        `<script type="application/json" data-stage-modules>[{"id":"declared","title":"Declared app","href":"/arena/","shapes":{"wide":[[3,1,0]],"mid":[[2,1,0]],"phone":[[2,1,0]]}}]</script><div class="stage" id="stage"`
      );
      await route.fulfill({ response, body });
    });
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage);
    await expect(page.locator('.mod[data-app="declared"]')).toHaveCount(1);
    await expect(page.locator('.mod')).toHaveCount(10);
  });
});

/* -------------------------------------------------------------- search ----- */

test.describe('the search', () => {
  /* agc.js writes one section per card language in this order: intro (games),
     tutorial (Petros AI), console, social, arena, gamesub. */
  const TYPES = ['agc-type-intro', 'agc-type-tutorial', 'agc-type-console', 'agc-type-social', 'agc-type-arena', 'agc-type-gamesub'];

  test('the header search reaches every room, not only games', async ({ page }) => {
    await open(page);
    await page.locator('#q').fill('station');
    await page.locator('#searchForm').dispatchEvent('submit');
    await page.waitForTimeout(900);

    const sheet = page.locator('#agc-sheet');
    await expect(sheet).toBeVisible();

    const sections = await sheet.evaluate((node, types) => {
      const found = [];
      for (const type of types) {
        if (node.querySelector('.' + type)) found.push(type);
      }
      return found;
    }, TYPES);

    expect(sections.length, 'sections found: ' + sections.join(', ')).toBeGreaterThanOrEqual(3);
    expect(sections).toContain('agc-type-tutorial');
    expect(sections).toContain('agc-type-console');
    expect(sections).toContain('agc-type-gamesub');
  });

  test('a search result opens its own real destination', async ({ page }) => {
    await open(page);
    await page.locator('#q').fill('station');
    await page.locator('#searchForm').dispatchEvent('submit');
    await page.waitForTimeout(900);
    const card = page.locator('#agc-sheet .agc-type-console .agc-card').first();
    await expect(card).toBeVisible();
    await page.evaluate(() => {
      window.__opened = null;
      window.onAigameriaCardClick = (item) => { window.__opened = item.href || item.action || 'room'; };
    });
    await card.click();
    const opened = await page.evaluate(() => window.__opened);
    expect(opened).toBeTruthy();
    expect(opened.startsWith('#')).toBe(false);
  });

  test('the archive room search is the world search too', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const input = document.getElementById('gameQuery');
      input.value = 'station';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('.games-search').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await page.waitForTimeout(900);
    await expect(page.locator('#agc-sheet')).toBeVisible();
    const sections = await page.locator('#agc-sheet [class*="agc-section"]').count();
    expect(sections).toBeGreaterThanOrEqual(2);
  });
});

/* ------------------------------------------------------------- layouts ----- */

test.describe('the layouts', () => {
  test('the phone packs two columns and never scrolls sideways', async ({ page }, testInfo) => {
    await open(page);
    const cols = await page.locator('#stage').evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
    if (testInfo.project.name !== 'desktop') {
      expect(cols, 'a phone is a two-column stage').toBe(2);
    } else {
      expect(cols).toBe(12);
    }

    const overflow = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      widest: Math.max(...Array.from(document.querySelectorAll('.mod')).map((n) => n.getBoundingClientRect().right)),
      viewport: window.innerWidth,
      boxes: ['stage', 'stageWrap', 'world'].map((id) => {
        const rect = document.getElementById(id).getBoundingClientRect();
        return { id, left: Math.round(rect.left), right: Math.round(rect.right) };
      }),
    }));
    expect(overflow.doc, 'no horizontal page scroll').toBeLessThanOrEqual(1);
    expect(overflow.widest).toBeLessThanOrEqual(overflow.viewport + 1);
    for (const box of overflow.boxes) {
      expect(box.left, box.id + ' starts inside the page').toBeGreaterThanOrEqual(-1);
      expect(box.right, box.id + ' ends inside the page').toBeLessThanOrEqual(overflow.viewport + 1);
    }
  });

  test('the tablet width re-packs into six columns', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1000 });
    await open(page);
    await page.waitForTimeout(200);
    const cols = await page.locator('#stage').evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
    expect(cols).toBe(6);
    await expect(page.locator('.mod')).toHaveCount(9);
  });

  test('every control is at least a thumb wide on a phone', async ({ page }) => {
    await open(page);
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
    expect(small).toEqual([]);
  });
});

/* --------------------------------------------------------------- motion ---- */

test.describe('the motion', () => {
  test('reduced motion leaves everything visible and still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const state = await page.locator('.mod').evaluateAll((nodes) =>
      nodes.map((node) => {
        const style = getComputedStyle(node);
        return {
          opacity: Number(style.opacity),
          animation: style.animationName,
        };
      })
    );
    for (const row of state) {
      expect(row.opacity).toBe(1);
      expect(row.animation).toBe('none');
    }
    const running = await page.evaluate(() =>
      document.getAnimations().filter((animation) => animation.playState === 'running').length
    );
    expect(running).toBe(0);
  });

  test('a room comes into view, it is visible and interactive', async ({ page }) => {
    await open(page);
    await page.locator('.mod[data-app="profile"]').scrollIntoViewIfNeeded();
    await expect(page.locator('.mod[data-app="profile"]')).toHaveCSS('opacity', '1');
    await expect(page.locator('.mod[data-app="profile"] .cta')).toBeVisible();
  });
});

/* ---------------------------------------------------------------- films ----- */

test.describe('the films', () => {
  test('a film that is off screen is never fetched', async ({ page }) => {
    await open(page);
    const offenders = await page.evaluate(() => {
      const out = [];
      for (const video of document.querySelectorAll('video[data-lazy-video]')) {
        const rect = video.getBoundingClientRect();
        const near = rect.top < window.innerHeight + 260 && rect.bottom > -260;
        if (near) continue;
        const source = video.querySelector('source');
        if (source && source.getAttribute('src')) out.push(video.className);
      }
      return out;
    });
    expect(offenders).toEqual([]);
  });

  test('a film that cannot play is hidden, never a broken box', async ({ page }) => {
    await open(page);
    await expect(page.locator('.mod-veil')).toBeVisible();
    const broken = await page.locator('video:not(.is-hidden)').evaluateAll((nodes) =>
      nodes.filter((node) => node.error).length
    );
    expect(broken).toBe(0);
  });
});

/* -------------------------------------------------------------- honesty ---- */

test.describe('the page is honest', () => {
  test('with the API offline it says so instead of inventing games', async ({ page }) => {
    await open(page);
    const note = page.locator('#gameNote');
    await expect(note).toBeVisible();
    await expect(note).toContainText('did not answer');
    await expect(page.locator('#gameCount')).toHaveText('Server unavailable');
    await expect(page.locator('.game-tile')).toHaveCount(0);
    await expect(page.locator('#worldServer')).toContainText('Server unavailable');
  });

  test('nothing failed and nothing errored over the whole page', async ({ page }) => {
    const problems = await open(page);
    await page.waitForTimeout(1500);
    expect(problems.console, problems.console.join('\n')).toEqual([]);
    expect(problems.failed, problems.failed.join('\n')).toEqual([]);
    expect(problems.thrown, problems.thrown.join('\n')).toEqual([]);
  });
});

/* ----------------------------------------------------------- screenshots ----- */

/* The pictures are taken by the same harness that accepts the page, so they
   show the page that was really served, at each project's own viewport. */
test.describe('the finished page, pictured', () => {
  test('captures itself in its own viewport', async ({ page }, testInfo) => {
    const dir = path.join(__dirname, 'shots');
    fs.mkdirSync(dir, { recursive: true });
    await open(page);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-entrance.png`) });
    await page.locator('.mod[data-app="games"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-stage.png`) });
    await page.locator('.mod[data-app="coach"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-modules.png`) });
    await page.locator('.mod[data-app="profile"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-profile.png`) });
    // walk the whole world once, as a visitor does, so every piece has arrived
    const pieces = page.locator('.mod');
    const count = await pieces.count();
    for (let i = 0; i < count; i += 1) {
      await pieces.nth(i).scrollIntoViewIfNeeded();
      await page.waitForTimeout(140);
    }
    await page.locator('.foot').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    // the fixed header stays at the top of the full-page picture
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-full.png`), fullPage: true });
  });
});
