// Shared helpers for the console suite: the catalog, the boot-and-enter
// journey, and the collectors that turn console errors, page errors, failed
// requests and broken images into test failures.

import { expect } from '@playwright/test';

export const WALL = '/console.html';

// Every console the wall can power on, read from the catalog itself so the
// suite can never drift from the product.
export async function readCatalog(page) {
  return page.evaluate(async () => {
    const response = await fetch('./console-catalog/catalog.json');
    return response.json();
  });
}

// Attach the collectors. Call before navigating.
export function watchForProblems(page) {
  const problems = { consoleErrors: [], pageErrors: [], failedRequests: [], badResponses: [] };

  page.on('console', (message) => {
    if (message.type() === 'error') problems.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => {
    problems.pageErrors.push(String(error && error.message ? error.message : error));
  });
  page.on('requestfailed', (request) => {
    const failure = request.failure();
    // A deliberate abort (the store's 7s timeout) is not a broken request.
    if (failure && /aborted/i.test(failure.errorText || '')) return;
    problems.failedRequests.push(`${request.method()} ${request.url()} — ${failure ? failure.errorText : 'failed'}`);
  });
  page.on('response', (response) => {
    const status = response.status();
    if (status >= 400) problems.badResponses.push(`${status} ${response.url()}`);
  });

  return problems;
}

// Every <img> on screen must have decoded, and an image with no src at all is
// not a broken image: the kit, the gallery and the launch card all hold empty
// <img> elements until they are opened, and counting those would fail every
// console for a placeholder that is not meant to load anything.
export async function brokenImages(page) {
  return page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => {
        const src = image.getAttribute('src');
        if (!src) return false;
        return image.complete && image.naturalWidth === 0;
      })
      .map((image) => image.currentSrc || image.getAttribute('src') || '(no src)')
  );
}

// The game elements a store renders, whatever its platform markup calls them.
// Each of the five stores uses its own prefix, confirmed from the source:
//   playstation-store.js data-psn-game · xbox-store.js data-xbs-game
//   nintendo-eshop.js  data-esh-game · steam-store.js data-sts-game
//   sega-legacy.js     data-slc-game
export const STORE_GAME_SELECTOR =
  '[data-psn-game], [data-xbs-game], [data-esh-game], [data-sts-game], [data-slc-game], [data-game]';

export async function storeGameIds(page) {
  return page.evaluate((selector) => {
    const shell = document.querySelector('.store-shell');
    if (!shell) return [];
    return Array.from(shell.querySelectorAll(selector))
      .map((node) => {
        const attributes = node.getAttributeNames().filter((name) => name.endsWith('-game') || name === 'data-game');
        for (const name of attributes) {
          const value = node.getAttribute(name);
          if (value) return value;
        }
        return null;
      })
      .filter(Boolean);
  }, STORE_GAME_SELECTOR);
}

// The page must never scroll sideways: a console that overflows is broken.
export async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    return {
      docScroll: doc.scrollWidth - doc.clientWidth,
      bodyScroll: body.scrollWidth - body.clientWidth,
      windowScrollX: window.scrollX,
    };
  });
}

export async function expectNoHorizontalOverflow(page, label) {
  const overflow = await horizontalOverflow(page);
  expect(overflow.docScroll, `${label}: the document scrolls sideways by ${overflow.docScroll}px`).toBeLessThanOrEqual(1);
  expect(overflow.bodyScroll, `${label}: the body scrolls sideways by ${overflow.bodyScroll}px`).toBeLessThanOrEqual(1);
  expect(overflow.windowScrollX, `${label}: the window is scrolled sideways`).toBe(0);
}

// Choose a manufacturer, open a console's chooser with one click, choose a
// model, and wait for the environment to mount.
//
// One click on a product mark opens the generation and model chooser popup
// and never boots the console by itself (wall-maker-line.js wires onPick to
// `wall.select(consoleId); wall.openChooser(consoleId)`). Choosing a model
// in the chooser boots it at once — one step, no second confirmation.
export async function powerOn(page, { maker, consoleId, fixtures = false }) {
  // The local mock games are development fixtures: only ?fixtures=1 asks for
  // them, so a test that wants them must say so. Every other test runs the
  // production path — the recorded server answer — like a real visitor.
  const address = fixtures ? `${WALL}?fixtures=1` : WALL;
  await page.goto(address, { waitUntil: 'domcontentloaded' });

  // Attract mode drifts the selection after 45s idle; in a test that would
  // move focus under us, so it is switched off for the run.
  await page.evaluate(() => {
    try {
      localStorage.setItem('aigameria.console.attract', '0');
    } catch (error) {
      /* private mode: it starts off anyway on a fresh profile */
    }
  });
  await page.reload({ waitUntil: 'domcontentloaded' });

  await page.waitForSelector('.maker-mark', { timeout: 20_000 });
  await page.click(`.maker-mark[data-maker="${maker}"]`);
  await page.waitForSelector(`.product-mark[data-console="${consoleId}"]`, { timeout: 20_000 });

  // One click opens the chooser popup; it must not boot anything yet.
  await page.click(`.product-mark[data-console="${consoleId}"]`);
  await page.waitForSelector('.chooser-panel', { timeout: 20_000 });

  // Choosing the model boots the console straight away.
  await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');

  // The startup runs, then the environment mounts.
  //
  // Forty-one consoles carry the shared .console-env class; the ten bespoke
  // ones — PS1 to PS5, PSP, PS Vita, Wii, Dreamcast and Xbox 360 — mount a
  // root class of their own (ps1, ps5, wii, dreamcast…). Waiting on
  // .console-env therefore timed out for those ten, which is what the first
  // desktop run reported. The wait is now on the os layer holding a mounted
  // root with the view up.
  await page.waitForFunction(
    () => {
      const layer = document.getElementById('osLayer');
      return Boolean(layer && !layer.hidden && layer.firstElementChild && document.body.dataset.view === 'os');
    },
    null,
    { timeout: 60_000, polling: 100 }
  );
}

// The generation/model chooser after one click on a product mark: the panel
// is visible and its controls are hit by the pointer. Opening it must not
// have booted anything.
export async function chooserIsReachable(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.chooser-panel');
    if (!panel) return false;
    const chip = panel.querySelector('.chooser-chips--model .chooser-chip[data-model]');
    const button = panel.querySelector('.chooser-power');
    if (!chip || !button) return false;
    const hit = (element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return Boolean(top && (top === element || element.contains(top)));
    };
    return hit(chip) && hit(button);
  });
}

// Did the wall boot a console? True once the os layer holds a mounted root.
export async function consoleIsMounted(page) {
  return page.evaluate(() => {
    const layer = document.getElementById('osLayer');
    return Boolean(layer && !layer.hidden && layer.firstElementChild);
  });
}

// Open the store from the console's own top bar.
export async function openStore(page) {
  await page.click('button.env-store');
  await page.waitForSelector('.store-shell:not([hidden])', { timeout: 20_000 });
}

// The four direction keys are pressed on every home to prove navigation does
// not throw. On the PS4 home one of them — ArrowDown — opens the selected
// game's details card, which by design covers the whole screen including the
// top bar. The Store item is behind it, so the click in openStore was
// retried until the test timed out; the store was never broken. Close the
// card if the keys opened one, and only then, because Escape on a bare home
// leaves the console.
export async function closeGameOverlay(page) {
  const back = page.locator('[data-act="back"]:visible, [data-ck="back"]:visible').first();
  if ((await back.count()) > 0) {
    await back.click();
    await page.waitForTimeout(200);
  }
}

// The store's first game element, whatever the platform's markup calls it.
export async function firstStoreTile(page) {
  return page.locator(`.store-shell ${STORE_GAME_SELECTOR}`).first();
}
