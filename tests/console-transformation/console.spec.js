'use strict';

// Phase 6 interaction gate for the nine consoles. The test reads the
// console's own module, checks its authentic rendered state, exercises every
// visible system command by pointer, keyboard and confirmation, opens and
// closes the shared search overlay, checks reduced motion, mobile 44px targets,
// no overflow/clipping and no console/network errors, at desktop and mobile.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

const BASE_URL = String(process.env.CONSOLE_TRANSFORMATION_SERVER_URL || 'http://127.0.0.1:4183').replace(/\/+$/, '');
const TARGET = process.env.CONSOLE_TARGET || 'genesis';
const CONSOLES = require('./consoles.js');
const CONSOLE = CONSOLES[TARGET];

const RESULTS_DIR = process.env.CONSOLE_TRANSFORMATION_RESULTS_DIR
  ? path.resolve(process.env.CONSOLE_TRANSFORMATION_RESULTS_DIR)
  : path.resolve(__dirname, '..', '..', 'docs', 'console-aaa-transformation', TARGET, 'test-results');

async function waitForHome(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await page.locator(`.tv-card[data-maker="${CONSOLE.makerId}"]`).waitFor({ state: 'visible', timeout: 30000 });
  await page.locator(`.tv-card[data-maker="${CONSOLE.makerId}"]`).click();
  await page.locator(`.tv-card[data-console="${TARGET}"]`).waitFor({ state: 'visible', timeout: 30000 });
  await page.locator(`.tv-card[data-console="${TARGET}"]`).click();
  await page.waitForFunction(
    (wanted) => {
      const tv = window.__consoleTV;
      return Boolean(tv && tv.consoleId === wanted && (tv.view === 'os' || tv.view === 'collection'));
    },
    TARGET,
    { timeout: 30000 }
  );
  await page.locator(CONSOLE.selector).waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(300);
}

test(`the ${CONSOLE.name} home interacts cleanly at desktop and mobile sizes`, async ({ page }, testInfo) => {
  test.skip(!CONSOLE, `no Phase 6 console configuration for ${TARGET}`);
  const projectName = testInfo.project.name;
  const viewport = page.viewportSize();
  const desktop = viewport.width > 700;
  const errors = [];
  const failures = [];
  const checks = {
    homeMounted: false,
    honestState: false,
    buttonsLabelled: false,
    minTarget44: true,
    noOverflow: false,
    noOffscreen: false,
    noClippedText: false,
    pointerCommands: false,
    keyboardNavigation: false,
    confirmAction: false,
    searchOverlay: false,
    searchShowsEmpty: false,
    reducedMotion: false,
    noErrors: false,
  };
  let buttonSummary = [];
  let layout = null;
  let commandStatuses = [];
  let activeSequence = [];

  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const location = message.location();
    if (location && location.url && location.url.includes('/favicon.ico')) return;
    errors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (!url.startsWith(BASE_URL) && !url.startsWith('data:') && !url.startsWith('blob:')) return;
    const failure = request.failure();
    errors.push(`network: ${url} (${failure ? failure.errorText : 'failed'})`);
  });

  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(BASE_URL) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    if (url.startsWith('https://fonts.googleapis.com') || url.startsWith('https://fonts.gstatic.com')) {
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    }
    return route.continue();
  });

  async function check(name, action) {
    try {
      await action();
      checks[name] = true;
    } catch (error) {
      checks[name] = false;
      failures.push(`${name}: ${String((error && error.message) || error)}`);
    }
  }

  async function activeIndex() {
    return page.evaluate((selector) => {
      const host = document.querySelector(selector);
      if (!host) return -1;
      const buttons = [...host.querySelectorAll('[data-menu]')].filter((button) => {
        const rect = button.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return false;
        const style = getComputedStyle(button);
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0;
      });
      return buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
    }, CONSOLE.selector);
  }

  await fs.mkdir(RESULTS_DIR, { recursive: true });
  try {
    await check('homeMounted', async () => {
      await waitForHome(page);
      await expect(page.locator(CONSOLE.selector)).toBeVisible();
    });

    await check('honestState', async () => {
      const text = (await page.locator(CONSOLE.selector).innerText()).toLowerCase();
      for (const expected of CONSOLE.expectedTexts) {
        expect(text, `expected ${expected} in the rendered home`).toContain(expected.toLowerCase());
      }
    });

    await check('buttonsLabelled', async () => {
      buttonSummary = await page.evaluate((selector) => {
        const host = document.querySelector(selector);
        if (!host) return [];
        return [...host.querySelectorAll('button')]
          .filter((button) => {
            if (button.hidden) return false;
            const rect = button.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1) return false;
            const style = getComputedStyle(button);
            return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0;
          })
          .map((button) => {
            const rect = button.getBoundingClientRect();
            const label = String(button.getAttribute('aria-label') || button.innerText || button.getAttribute('title') || '').trim();
            return {
              label,
              width: Math.round(rect.width * 10) / 10,
              height: Math.round(rect.height * 10) / 10,
              left: Math.round(rect.left * 10) / 10,
              right: Math.round(rect.right * 10) / 10,
            };
          });
      }, CONSOLE.selector);
      expect(buttonSummary.length).toBeGreaterThan(0);
      expect(buttonSummary.every((button) => button.label.length > 0)).toBe(true);
      if (desktop) expect(buttonSummary.every((button) => button.height >= 32)).toBe(true);
    });

    await check('minTarget44', async () => {
      if (desktop) return;
      const sizes = buttonSummary.map((button) => `${button.label}:${button.width}x${button.height}`);
      expect(buttonSummary.length).toBeGreaterThan(0);
      expect(buttonSummary.every((button) => button.width >= 44 && button.height >= 44), sizes.join(', ')).toBe(true);
    });

    await check('noOffscreen', async () => {
      expect(buttonSummary.every((button) => button.left >= -1 && button.right <= viewport.width + 1), JSON.stringify(buttonSummary)).toBe(true);
    });

    await check('noOverflow', async () => {
      layout = await page.evaluate((selector) => {
        const host = document.querySelector(selector);
        if (!host) return null;
        const visible = [...host.querySelectorAll('*')].filter((element) => {
          if (element.hidden) return false;
          const rect = element.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) return false;
          const style = getComputedStyle(element);
          return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) !== 0;
        });
        const clipped = [];
        for (const element of [host, ...visible]) {
          const hasOwnText = [...element.childNodes].some((node) => node.nodeType === 3 && String(node.textContent || '').trim().length > 0);
          if (!hasOwnText) continue;
          const style = getComputedStyle(element);
          if (element.scrollWidth > element.clientWidth + 4 && /(hidden|clip|ellipsis)/.test(`${style.overflow} ${style.overflowX} ${style.textOverflow}`)) {
            clipped.push({ tag: element.tagName.toLowerCase(), cls: String(element.className || ''), text: String(element.textContent || '').trim().slice(0, 60) });
          }
        }
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          clipped,
        };
      }, CONSOLE.selector);
      expect(Boolean(layout && !layout.horizontalOverflow), JSON.stringify(layout)).toBe(true);
    });

    await check('noClippedText', async () => {
      expect(Boolean(layout && layout.clipped.length === 0), JSON.stringify(layout && layout.clipped)).toBe(true);
    });

    await check('pointerCommands', async () => {
      const buttons = page.locator(`${CONSOLE.selector} ${CONSOLE.buttonSelector}:not([data-kit="search"])`);
      const count = await buttons.count();
      expect(count).toBeGreaterThanOrEqual(2);
      commandStatuses = [];
      for (let i = 0; i < count; i += 1) {
        const button = buttons.nth(i);
        await button.click();
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        const status = await page.locator(`${CONSOLE.selector} ${CONSOLE.statusSelector}`).first().textContent();
        commandStatuses.push(String(status || '').trim());
      }
      expect(new Set(commandStatuses).size).toBeGreaterThanOrEqual(2);
      await buttons.nth(0).click();
      await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true');
    });

    await check('keyboardNavigation', async () => {
      activeSequence = [];
      await page.keyboard.press('F1');
      activeSequence.push(await activeIndex());
      await page.keyboard.press('ArrowDown');
      activeSequence.push(await activeIndex());
      await page.keyboard.press('ArrowUp');
      activeSequence.push(await activeIndex());
      expect(activeSequence[0]).toBe(0);
      expect(activeSequence[1]).toBe(1);
      expect(activeSequence[2]).toBe(0);
      await page.keyboard.press('F1');
    });

    await check('confirmAction', async () => {
      await page.keyboard.press('F1');
      expect(await activeIndex()).toBe(0);
      await page.keyboard.press('Enter');
      await expect(page.locator('.ck-toast')).toBeVisible();
      const toast = String((await page.locator('.ck-toast').textContent()) || '').trim();
      expect(toast.length).toBeGreaterThan(0);
    });

    await check('searchOverlay', async () => {
      await page.locator(`${CONSOLE.selector} ${CONSOLE.buttonSelector}[data-kit="search"]`).click();
      await expect(page.locator('.ck-search')).toBeVisible();
      const input = page.locator('.ck-search-input');
      await expect(input).toBeVisible();
      await input.fill('zzzz-no-match');
      await expect(input).toHaveValue('zzzz-no-match');
    });

    await check('searchShowsEmpty', async () => {
      await expect(page.locator('.ck-empty')).toBeVisible();
    });

    await check('reducedMotion', async () => {
      await page.locator('.ck-search .ck-search-box [data-ck="back"]').click();
      await expect(page.locator('.ck-search')).toBeHidden();
      await expect(page.locator(CONSOLE.selector)).toBeVisible();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const before = await page.evaluate((selector) => {
        const cursor = document.querySelector(selector);
        return cursor ? { name: getComputedStyle(cursor).animationName, duration: getComputedStyle(cursor).animationDuration } : { name: '', duration: '' };
      }, CONSOLE.cursorSelector);
      expect(before.name).not.toBe('');
      expect(before.name).not.toBe('none');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const after = await page.evaluate((selector) => {
        const cursor = document.querySelector(selector);
        if (!cursor) return { iterations: '', duration: '' };
        const style = getComputedStyle(cursor);
        return { iterations: style.animationIterationCount, duration: style.animationDuration };
      }, CONSOLE.cursorSelector);
      expect(after.iterations).toBe('1');
      expect(after.duration).not.toBe(before.duration);
    });
  } finally {
    checks.noErrors = errors.length === 0;
    const ok = failures.length === 0 && errors.length === 0 && Object.values(checks).every(Boolean);
    const result = {
      console: TARGET,
      name: CONSOLE.name,
      viewport: projectName,
      width: viewport.width,
      height: viewport.height,
      ok,
      checks,
      buttons: buttonSummary,
      layout,
      statuses: commandStatuses,
      activeSequence,
      errors,
      failures,
      interactions: {
        commands: checks.pointerCommands,
        keyboardNavigation: checks.keyboardNavigation,
        confirmAction: checks.confirmAction,
        searchOverlay: checks.searchOverlay,
        searchShowsEmpty: checks.searchShowsEmpty,
        reducedMotion: checks.reducedMotion,
      },
      checked_at: new Date().toISOString(),
    };
    await fs.writeFile(path.join(RESULTS_DIR, `${projectName}.json`), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  }

  expect(failures, failures.join('\n')).toEqual([]);
  expect(errors, errors.join('\n')).toEqual([]);
});
