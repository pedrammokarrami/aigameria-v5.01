// The AIGAMERIA homepage, accepted in a real browser.
//
// Every test here exercises site/hub as it is published: the floating stage,
// the six modules the engine packs, the account's own lock state, the usage
// ranking, the global search, the two layouts and the reduced-motion path.
//
// Nothing is mocked to look better than it is: the suite's server answers the
// API with 503, and the page is expected to say so instead of inventing games.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const DESTINATIONS = ['games', 'petros', 'social', 'arena', 'console', 'game-sub'];

/* The suite serves the page, not the API: every /api/ request answers 503 on
   purpose, so the page is asked to be honest about a server that is not there.
   That is the one expected failure, and it is named rather than ignored. */
const EXPECTED = [/\/api\/v1\//];

function watched(url) {
  return EXPECTED.some((pattern) => pattern.test(url));
}

/* Every request the page makes that the browser reports as failed, and every
   console error, is collected from the first byte. The API's own 503 is the
   suite's server answering "no API", so its log line is named, not counted. */
function watch(page) {
  const problems = { console: [], failed: [], thrown: [] };
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (/Failed to load resource.*503/.test(text)) return; // the API is off by design
    problems.console.push(text);
  });
  page.on('pageerror', (error) => problems.thrown.push(String(error && error.message)));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (watched(url)) return;
    const failure = request.failure() || {};
    // a film the page lets go of when its pane leaves the viewport is aborted
    // by the browser itself, not a missing file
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

/* The page's two fonts are not part of what is being accepted, and a runner must
   not wait on a third-party host to see the layout: they are answered empty and
   the system font the page already falls back to is used. */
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
    await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage, null, { timeout: 15_000 });
  } catch (error) {
    // a page that never answers says why, rather than only timing out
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

/* --------------------------------------------------------------- the stage -- */

test.describe('the stage', () => {
  test('the six destinations are registered modules, each with its real destination', async ({ page }) => {
    await open(page);
    const mods = page.locator('.mod');
    await expect(mods).toHaveCount(6);

    for (const id of DESTINATIONS) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} is on the stage`).toHaveCount(1);
      await expect(mod.locator('.mod-title')).not.toBeEmpty();
      await expect(mod.locator('.cta')).toBeVisible();
    }

    // the real destinations, never a placeholder
    await expect(page.locator('.mod[data-app="petros"]')).toHaveAttribute('href', '/ai/');
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('href', '/social/');
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('href', '/arena/');
    await expect(page.locator('.mod[data-app="console"]')).toHaveAttribute('href', '/ai/console.html');
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveAttribute('data-open-game-sub', '');
  });

  test('no two modules overlap and none leaves the grid', async ({ page }) => {
    await open(page);
    const boxes = await page.locator('.mod').evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { id: node.dataset.app, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      })
    );
    expect(boxes.length).toBe(6);

    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        const overlap = overlapX > 1 && overlapY > 1;
        expect(overlap, `${a.id} and ${b.id} overlap by ${overlapX}×${overlapY}`).toBe(false);
      }
    }

    // every module has a real, non-zero pane inside the viewport's width
    for (const box of boxes) {
      expect(box.right - box.left, box.id + ' has width').toBeGreaterThan(80);
      expect(box.bottom - box.top, box.id + ' has height').toBeGreaterThan(80);
      expect(box.left, box.id + ' starts inside the page').toBeGreaterThanOrEqual(-1);
    }
  });

  test('the modules are all one size and one shape', async ({ page }) => {
    await open(page);
    const panes = await page.locator('.mod').evaluateAll((nodes) =>
      nodes.map((node) => ({
        app: node.dataset.app,
        size: node.dataset.size,
        span: parseInt((node.style.gridColumn || '').replace(/[^0-9]/g, ''), 10),
        rows: parseInt((node.style.gridRow || '').replace(/[^0-9]/g, ''), 10),
      }))
    );
    expect(panes.length).toBe(6);
    const breakpoint = await page.evaluate(() => window.AIGAMERIA.stage.breakpoint());
    // every destination wears the same pane: no card is bigger than its neighbour
    const pane = { wide: '6×2', mid: '3×2', phone: '2×2' }[breakpoint];
    expect(new Set(panes.map((one) => one.size)), 'one size').toEqual(new Set(['2']));
    expect(new Set(panes.map((one) => one.span + '×' + one.rows)), 'one shape').toEqual(new Set([pane]));
  });

  test('the primary control is one size across the whole page', async ({ page }) => {
    await open(page);
    const rows = await page.locator('.cta').evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return {
          label: (node.textContent || '').trim(),
          height: Math.round(rect.height),
          width: Math.round(rect.width),
          font: parseFloat(style.fontSize),
        };
      })
    );
    expect(rows.length).toBeGreaterThanOrEqual(7); // the hero + six modules
    for (const row of rows) {
      expect(row.height, row.label + ' height').toBeGreaterThanOrEqual(56);
      expect(row.font, row.label + ' type').toBeGreaterThanOrEqual(16);
    }
    // the six modules share one height exactly
    const moduleHeights = await page.locator('.mod .cta').evaluateAll((nodes) =>
      nodes.map((node) => Math.round(node.getBoundingClientRect().height))
    );
    expect(new Set(moduleHeights).size, 'modules share one control height').toBe(1);
  });

  test('the hero does not wrap a tab bar and has one h1', async ({ page }) => {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    // a destination tab bar is specifically what the design forbids
    const bars = page.locator('[role="tablist"], .tabbar, .bottom-bar');
    await expect(bars).toHaveCount(0);
  });
});

/* ------------------------------------------------------------- account ---- */

test.describe('the account', () => {
  test('a guest sees every destination, with Social and Arena locked', async ({ page }) => {
    await open(page);
    await signOut(page);

    await expect(page.locator('.mod')).toHaveCount(6);
    for (const id of ['social', 'arena']) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} is locked for a guest`).toHaveAttribute('data-locked', '1');
      await expect(mod.locator('.mod-lock')).toBeVisible();
      await expect(mod.locator('.cta-label')).toHaveText('Sign in to open');
    }
    for (const id of ['games', 'petros', 'console', 'game-sub']) {
      await expect(page.locator(`.mod[data-app="${id}"]`)).toHaveAttribute('data-locked', '0');
    }
  });

  test('a signed-in visitor has all six open, and signing out locks them again', async ({ page }) => {
    await open(page);
    await signIn(page);

    for (const id of ['social', 'arena']) {
      const mod = page.locator(`.mod[data-app="${id}"]`);
      await expect(mod, `${id} opens for a member`).toHaveAttribute('data-locked', '0');
      await expect(mod.locator('.mod-lock')).toBeHidden();
    }
    await expect(page.locator('.mod[data-app="social"] .cta-label')).toHaveText('Open Social');

    await signOut(page);
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('data-locked', '1');
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('data-locked', '1');
  });

  test('a locked module still opens the sign-in, never a dead end', async ({ page }) => {
    await open(page);
    await signOut(page);
    await expect(page.locator('.mod[data-app="social"]')).toHaveAttribute('data-locked', '1');
    // account.js gates the click; the page must not navigate away
    await page.locator('.mod[data-app="social"] .cta').click();
    await page.waitForTimeout(300);
    expect(new URL(page.url()).pathname).toBe('/');
  });
});

/* --------------------------------------------------------------- usage ---- */

test.describe('the layout learns', () => {
  test('the module a visitor opens last leads the stage, and the order is restored on reset', async ({ page }) => {
    await open(page);

    const before = await page.locator('.mod').evaluateAll((nodes) => nodes.map((n) => n.dataset.app));
    expect(before[0]).toBe('games');

    // use the console twice, the arena three times: the engine must weigh both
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

    const after = await page.locator('.mod').evaluateAll((nodes) => nodes.map((n) => n.dataset.app));
    expect(after[0], 'the most used destination leads').toBe('arena');
    expect(after[1]).toBe('console');
    // the first module wears the one shape every module wears
    await expect(page.locator('.mod[data-app="arena"]')).toHaveAttribute('data-size', '2');

    // the history really survived the reload
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria.stage.usage.v1') || '{}'));
    expect(stored.arena.count).toBe(6);

    await page.locator('#resetStage').click();
    await expect(page.locator('.mod').first()).toHaveAttribute('data-app', 'games');
    const cleared = await page.evaluate(() => JSON.parse(localStorage.getItem('aigameria.stage.usage.v1') || '{}'));
    expect(cleared).toEqual({});
  });

  test('using a module brings it to the lead, and it keeps the one shape', async ({ page }) => {
    await open(page);
    // the module is a link to its own destination, so a click navigates away;
    // its recorded use is what the engine reads on the next visit
    await page.evaluate(() => {
      localStorage.setItem(
        'aigameria.stage.usage.v1',
        JSON.stringify({ console: { count: 1, last: Date.now() } })
      );
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.AIGAMERIA && !!window.AIGAMERIA.stage);
    await page.waitForTimeout(900);
    const order = await page.locator('.mod').evaluateAll((nodes) => nodes.map((n) => n.dataset.app));
    expect(order[0], 'the used module leads').toBe('console');
    // the leading pane wears the same one shape at this width:
    // wide 6 columns, mid 3, phone 2, at size 2
    const shown = await page.evaluate(() => {
      const node = document.querySelector('.mod[data-app="console"]');
      return {
        breakpoint: window.AIGAMERIA.stage.breakpoint(),
        size: node.dataset.size,
        span: parseInt((node.style.gridColumn || '').replace(/[^0-9]/g, ''), 10),
      };
    });
    const one = { wide: { size: '2', span: 6 }, mid: { size: '2', span: 3 }, phone: { size: '2', span: 2 } }[shown.breakpoint];
    expect(shown.size, 'the leading pane keeps the one size').toBe(one.size);
    expect(shown.span, 'the leading pane keeps the one shape').toBe(one.span);
  });

  test('clicking the leading module changes nothing under the pointer', async ({ page }) => {
    await open(page);
    // let the arrival motion settle, so what is measured is a resting pane
    await page.waitForTimeout(800);
    // a click that cannot change the order must leave the pane exactly where
    // it was: no jump under the finger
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

  test('an app can register and remove its own module', async ({ page }) => {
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
    await expect(page.locator('.mod')).toHaveCount(7);
    await expect(page.locator('.mod[data-app="test-app"] .mod-title')).toHaveText('Test app');

    const removed = await page.evaluate(() => window.AIGAMERIA.stage.unregister('test-app'));
    expect(removed).toBe(true);
    await expect(page.locator('.mod')).toHaveCount(6);
  });

  test('a declared module in the page is picked up by the engine', async ({ page }) => {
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
    await expect(page.locator('.mod')).toHaveCount(7);
  });
});

/* -------------------------------------------------------------- search ---- */

test.describe('the global search', () => {
  /* agc.js writes one section per card language in this order: intro (games),
     tutorial (Petros AI), console, social, arena, gamesub. Four of the six
     therefore are not games, and a search must reach them. */
  const TYPES = ['agc-type-intro', 'agc-type-tutorial', 'agc-type-console', 'agc-type-social', 'agc-type-arena', 'agc-type-gamesub'];

  test('the header search reaches every destination, not only games', async ({ page }) => {
    await open(page);
    // "station" is part of real machine names in the console catalog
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

    // with the API offline the sheet still offers Petros AI, the console wall
    // and Game Sub: three destinations that are not games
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
    // the console card carries the wall's own address, and it is not a hash
    await page.evaluate(() => {
      window.__opened = null;
      window.onAigameriaCardClick = (item) => { window.__opened = item.href || item.action || 'room'; };
    });
    await card.click();
    const opened = await page.evaluate(() => window.__opened);
    expect(opened).toBeTruthy();
    expect(opened.startsWith('#')).toBe(false);
  });

  test('the games module search is the world search too', async ({ page }) => {
    await open(page);
    // the module's own search: type in its field and submit its form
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

/* ------------------------------------------------------------- layouts ---- */

test.describe('the layouts', () => {
  test('the phone packs two columns, keeps its order and never scrolls sideways', async ({ page }, testInfo) => {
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
    }));
    expect(overflow.doc, 'no horizontal page scroll').toBeLessThanOrEqual(1);
    expect(overflow.widest).toBeLessThanOrEqual(overflow.viewport + 1);
  });

  test('the tablet width re-packs into six columns', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1000 });
    await open(page);
    await page.waitForTimeout(200);
    const cols = await page.locator('#stage').evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
    expect(cols).toBe(6);
    await expect(page.locator('.mod')).toHaveCount(6);
  });

  test('every control is at least a thumb wide on a phone', async ({ page }) => {
    await open(page);
    const small = await page.locator('.mod .cta, #resetStage, .search-submit, .avatar').evaluateAll((nodes) =>
      nodes
        .map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            // a round icon control is judged on its diameter, a pill on its height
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

/* ------------------------------------------------------------ motion ------ */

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
          transition: style.transitionDuration,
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

  test('a module comes into view, it is visible and interactive', async ({ page }) => {
    await open(page);
    await page.locator('.mod[data-app="game-sub"]').scrollIntoViewIfNeeded();
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveCSS('opacity', '1');
    await expect(page.locator('.mod[data-app="game-sub"] .cta')).toBeVisible();
  });
});

/* -------------------------------------------------------- the film/video --- */

test.describe('the films', () => {
  test('a film that is off screen is never fetched', async ({ page }) => {
    await open(page);
    // the engine loads a film only when it is within its own 240px margin, so
    // no film farther off than that may have a source yet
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
    // the hero keeps its veil whether or not the film plays
    await expect(page.locator('.hero-veil')).toBeVisible();
    const broken = await page.locator('video:not(.is-hidden)').evaluateAll((nodes) =>
      nodes.filter((node) => node.error).length
    );
    expect(broken).toBe(0);
  });
});

/* --------------------------------------------------------------- honesty --- */

test.describe('the page is honest', () => {
  test('with the API offline it says so instead of inventing games', async ({ page }) => {
    await open(page);
    const note = page.locator('#gameNote');
    await expect(note).toBeVisible();
    await expect(note).toContainText('did not answer');
    await expect(page.locator('#gameCount')).toHaveText('Server unavailable');
    await expect(page.locator('.game-tile')).toHaveCount(0);
  });

  test('nothing failed and nothing errored over the whole page', async ({ page }) => {
    const problems = await open(page);
    await page.waitForTimeout(1500);
    expect(problems.console, problems.console.join('\n')).toEqual([]);
    expect(problems.failed, problems.failed.join('\n')).toEqual([]);
  });
});

/* ---------------------------------------------------------- the living world -- */

test.describe('the living world', () => {
  test('the seven doors hold the seven capabilities and their real destinations', async ({ page }) => {
    await open(page);
    const doors = page.locator('.door');
    await expect(doors).toHaveCount(7);
    for (const door of ['social', 'coach', 'arena', 'consoles', 'subtitles', 'profile', 'search']) {
      const one = page.locator(`.door[data-door="${door}"]`);
      await expect(one, `${door} is one of the doors`).toHaveCount(1);
      await expect(one.locator('.door-link')).toHaveCount(1);
      await expect(one.locator('.door-title')).not.toBeEmpty();
      await expect(one.locator('.cta')).toBeVisible();
    }
    await expect(page.locator('.door[data-door="social"] .door-link')).toHaveAttribute('href', '/social/');
    await expect(page.locator('.door[data-door="coach"] .door-link')).toHaveAttribute('href', '/coach/');
    await expect(page.locator('.door[data-door="arena"] .door-link')).toHaveAttribute('href', '/arena/');
    await expect(page.locator('.door[data-door="consoles"] .door-link')).toHaveAttribute('href', '/ai/console.html');
    await expect(page.locator('.door[data-door="subtitles"] .door-link')).toHaveAttribute('data-open-game-sub', '');
    await expect(page.locator('.door[data-door="profile"] .door-link')).toHaveAttribute('data-ag-profile', '');
    await expect(page.locator('.door[data-door="search"] .door-link')).toHaveAttribute('data-world-search', '');
    // the doors are packed like tetrominoes: not seven equal boxes
    const widths = await doors.evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
    expect(new Set(widths).size, 'the doors are not one repeated box').toBeGreaterThan(1);
  });

  test('the world reads its own account, its doors and the archive it is given', async ({ page }) => {
    await open(page);
    await signOut(page);
    await expect(page.locator('#worldAccess')).toHaveText('Guest');
    await expect(page.locator('#worldDoors')).toHaveText('07');
    await expect(page.locator('.door[data-door="social"] .door-state')).toHaveText('Sign in to open');
    await expect(page.locator('.door[data-door="social"] .door-link')).toHaveAttribute('data-locked', '1');
    await expect(page.locator('.door[data-door="profile"] .door-face')).toHaveText('?');
    await expect(page.locator('#worldServer')).toContainText('Server unavailable');
    await expect(page.locator('.door[data-door="search"] .door-state')).toContainText('Server unavailable');

    await signIn(page);
    await expect(page.locator('#worldAccess')).toHaveText('Tester');
    await expect(page.locator('.door[data-door="social"] .door-link')).toHaveAttribute('data-locked', '0');
    await expect(page.locator('.door[data-door="social"] .door-state')).toHaveText('Rooms, players and clubs');
    await expect(page.locator('.door[data-door="social"] .door-cta-label')).toHaveText('Open Social');
    await expect(page.locator('.door[data-door="profile"] .door-face')).toHaveText('T');
    await expect(page.locator('.door[data-door="profile"] .door-cta-label')).toHaveText('Open your profile');

    // a guest's social door still asks for the sign-in, never a dead end
    await signOut(page);
    await expect(page.locator('.door[data-door="social"] .door-link')).toHaveAttribute('data-locked', '1');
    await page.locator('.door[data-door="social"] .door-link').click();
    await page.waitForTimeout(300);
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('the search door opens the world search in the header', async ({ page }) => {
    await open(page);
    await page.locator('.door[data-door="search"] .door-link').click();
    await page.waitForTimeout(400);
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    expect(focused, 'the header search answers the door').toBe('q');
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('the profile door opens the account, and the subtitles door opens Game Sub', async ({ page }) => {
    await open(page);
    await signOut(page);
    await page.locator('.door[data-door="profile"] .door-link').click();
    await page.waitForTimeout(300);
    await expect(page.locator('#ag-wrap')).toBeVisible();

    await open(page);
    await page.locator('.door[data-door="subtitles"] .door-link').click();
    await page.waitForTimeout(300);
    await expect(page.locator('#ag-sub')).toBeVisible();
  });

  test('the three depths turn with the scroll, and the rule fills as it is read', async ({ page }) => {
    await open(page);
    await page.waitForTimeout(160);
    const firstFill = await page.locator('.fill-line').first().evaluate((node) => node.style.getPropertyValue('--fill'));
    expect(firstFill, 'the rule is not dim before the scroll is read').not.toBe('0%');

    await page.evaluate(() => {
      const rule = document.getElementById('manifesto');
      window.scrollTo({ top: rule.offsetTop + rule.offsetHeight, behavior: 'instant' });
    });
    await page.waitForTimeout(300);
    const lastFill = await page.locator('.fill-line').first().evaluate((node) => node.style.getPropertyValue('--fill'));
    expect(lastFill, 'the rule fills when it has been read').toBe('0%');

    await page.evaluate(() => {
      const depths = document.getElementById('depths');
      window.scrollTo({ top: depths.offsetTop + (depths.offsetHeight - window.innerHeight) * 0.95, behavior: 'instant' });
    });
    await page.waitForTimeout(300);
    await expect(page.locator('.depth.is-on')).toHaveAttribute('data-depth', '2');
    await expect(page.locator('#depthNum')).toHaveText('03');

    await page.evaluate(() => {
      const depths = document.getElementById('depths');
      window.scrollTo({ top: depths.offsetTop + (depths.offsetHeight - window.innerHeight) * 0.5, behavior: 'instant' });
    });
    await page.waitForTimeout(300);
    await expect(page.locator('.depth.is-on')).toHaveAttribute('data-depth', '1');
    await expect(page.locator('#depthNum')).toHaveText('02');
  });

  test('the line of the world is the real modules, and nothing in it is a second link', async ({ page }) => {
    await open(page);
    const data = await page.evaluate(() => {
      const titles = Array.from(document.querySelectorAll('.mod .mod-title')).map((node) => node.textContent.trim());
      const words = Array.from(document.querySelectorAll('#worldline .worldline-word')).map((node) => node.textContent.trim());
      return {
        titles,
        words,
        groups: document.querySelectorAll('#worldline .worldline-group').length,
        links: document.querySelectorAll('#worldline a, #worldline button').length,
        hidden: document.getElementById('worldlineBox').hidden,
      };
    });
    expect(data.hidden).toBe(false);
    expect(data.titles.length).toBe(6);
    expect(data.words.length).toBe(12); // the real titles, read twice to loop
    expect(data.groups).toBe(2);
    expect(data.links, 'the line is decoration, not another set of controls').toBe(0);
    expect(data.words.slice(0, 6)).toEqual(data.titles);
  });

  test('none of the new rooms reaches outside the width of the page', async ({ page }) => {
    await open(page);
    const overflow = await page.evaluate(() => {
      const width = window.innerWidth;
      const doc = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const boxes = ['worldlineBox', 'manifesto', 'depths', 'doors'].map((id) => {
        const rect = document.getElementById(id).getBoundingClientRect();
        return { id, left: Math.round(rect.left), right: Math.round(rect.right) };
      });
      return { width, doc, boxes };
    });
    expect(overflow.doc, 'the page itself never scrolls sideways').toBeLessThanOrEqual(1);
    for (const box of overflow.boxes) {
      expect(box.left, `${box.id} starts inside the page`).toBeGreaterThanOrEqual(-1);
      expect(box.right, `${box.id} ends inside the page`).toBeLessThanOrEqual(overflow.width + 1);
    }
  });
});

/* ------------------------------------------------------------ screenshots --- */

/* The pictures are taken by the same harness that accepts the page, so they
   show the page that was really served, at each project's own viewport. */
test.describe('the finished page, pictured', () => {
  test('captures itself in its own viewport', async ({ page }, testInfo) => {
    const dir = path.join(__dirname, 'shots');
    fs.mkdirSync(dir, { recursive: true });
    await open(page);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-entrance.png`) });
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-stage.png`) });
    await page.locator('#manifesto').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-manifesto.png`) });
    await page.evaluate(() => {
      const depths = document.getElementById('depths');
      window.scrollTo({ top: depths.offsetTop + depths.offsetHeight * 0.45, behavior: 'instant' });
    });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-depths.png`) });
    await page.locator('#doors').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-doors.png`) });
    await page.locator('.foot').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(dir, `${testInfo.project.name}-full.png`), fullPage: true });
  });
});
