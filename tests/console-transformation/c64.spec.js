'use strict';

// The Commodore 64 interaction and layout gate: real clicks, keyboard
// commands, the kit search overlay, the reduced-motion path, the 44px mobile
// targets, no clipped text and no console/network errors. It runs at both
// 1280x800 and 390x844 and writes its measured result under
// docs/console-aaa-transformation/c64/test-results for the evidence runner.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs/promises');
const path = require('node:path');

const BASE_URL = String(process.env.CONSOLE_TRANSFORMATION_SERVER_URL || 'http://127.0.0.1:4183').replace(/\/+$/, '');
const RESULTS_DIR = process.env.CONSOLE_TRANSFORMATION_RESULTS_DIR
  ? path.resolve(process.env.CONSOLE_TRANSFORMATION_RESULTS_DIR)
  : path.resolve(__dirname, '..', '..', 'docs', 'console-aaa-transformation', 'c64', 'test-results');

async function waitForHome(page) {
  await page.goto('/console-tv.html', { waitUntil: 'domcontentloaded' });
  await page.locator('.tv-card[data-maker="commodore"]').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('.tv-card[data-maker="commodore"]').click();
  await page.locator('.tv-card[data-console="c64"]').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('.tv-card[data-console="c64"]').click();
  await page.waitForFunction(() => {
    const tv = window.__consoleTV;
    return Boolean(tv && tv.consoleId === 'c64' && (tv.view === 'os' || tv.view === 'collection'));
  }, { timeout: 30000 });
  await page.locator('.env-c64').waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(300);
}

test('the Commodore 64 home interacts cleanly at desktop and mobile sizes', async ({ page }, testInfo) => {
  const projectName = testInfo.project.name;
  const viewport = page.viewportSize();
  const desktop = viewport.width > 700;
  const errors = [];
  const failures = [];
  const checks = {
    homeMounted: false,
    brandAndScreen: false,
    sideMenu: false,
    buttonsLabelled: false,
    directoryCommand: false,
    loadFlow: false,
    keyboardFKeys: false,
    searchOverlay: false,
    reducedMotion: false,
    minTarget44: true,
    noOverflow: false,
    noOffscreen: false,
    noClippedText: false,
    noErrors: false,
  };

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

  await fs.mkdir(RESULTS_DIR, { recursive: true });
  let buttonSummary = [];
  let layout = null;
  try {
    await check('homeMounted', async () => {
      await waitForHome(page);
      await expect(page.locator('.env-c64')).toBeVisible();
      await expect(page.locator('.c64-menu')).toBeVisible();
      await expect(page.locator('.c64-screen')).toBeVisible();
      await expect(page.locator('.c64-screen')).toContainText('COMMODORE 64 BASIC V2');
      await expect(page.locator('.c64-screen')).toContainText('READY.');
      await expect(page.locator('.c64-screen')).toContainText('0 FILES ON THIS DISK');
      await expect(page.locator('.c64-menu')).toContainText('DIRECTORY');
      await expect(page.locator('.c64-menu')).toContainText('LOAD');
      await expect(page.locator('.c64-menu')).toContainText('SEARCH');
    });
    checks.brandAndScreen = checks.homeMounted;

    if (desktop) {
      await check('sideMenu', async () => {
        const menu = await page.evaluate(() => {
          const element = document.querySelector('.c64-menu');
          if (!element) return null;
          const rect = element.getBoundingClientRect();
          return {
            left: rect.left,
            height: rect.height,
            className: String(element.className || ''),
            innerWidth: window.innerWidth,
            innerHeight: window.innerHeight,
          };
        });
        expect(Boolean(menu && /menu/.test(menu.className))).toBe(true);
        expect(menu.left).toBeLessThan(menu.innerWidth * 0.45);
        expect(menu.height).toBeGreaterThan(menu.innerHeight * 0.25);
      });
    } else {
      checks.sideMenu = true;
    }

    await check('buttonsLabelled', async () => {
      buttonSummary = await page.evaluate(() => {
        const host = document.querySelector('.env-c64');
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
      });
      expect(buttonSummary.length).toBeGreaterThan(0);
      expect(buttonSummary.every((button) => button.label.length > 0)).toBe(true);
      if (desktop) {
        expect(buttonSummary.every((button) => button.height >= 32)).toBe(true);
      }
    });

    await check('minTarget44', async () => {
      if (desktop) return;
      expect(buttonSummary.length).toBeGreaterThan(0);
      const sizes = buttonSummary.map((button) => `${button.label}:${button.width}x${button.height}`);
      expect(buttonSummary.every((button) => button.width >= 44 && button.height >= 44), sizes.join(', ')).toBe(true);
    });

    await check('noOffscreen', async () => {
      const inside = buttonSummary.every((button) => button.left >= -1 && button.right <= viewport.width + 1);
      expect(inside, JSON.stringify(buttonSummary)).toBe(true);
    });

    await check('noOverflow', async () => {
      layout = await page.evaluate(() => {
        const host = document.querySelector('.env-c64');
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
          const hasOwnText = [...element.childNodes].some(
            (node) => node.nodeType === 3 && String(node.textContent || '').trim().length > 0
          );
          if (!hasOwnText) continue;
          const style = getComputedStyle(element);
          if (
            element.scrollWidth > element.clientWidth + 4 &&
            /(hidden|clip|ellipsis)/.test(`${style.overflow} ${style.overflowX} ${style.textOverflow}`)
          ) {
            clipped.push({
              tag: element.tagName.toLowerCase(),
              cls: String(element.className || ''),
              text: String(element.textContent || '').trim().slice(0, 60),
            });
          }
        }
        return {
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          clipped,
        };
      });
      expect(Boolean(layout && !layout.horizontalOverflow), JSON.stringify(layout)).toBe(true);
    });

    await check('noClippedText', async () => {
      expect(Boolean(layout && layout.clipped.length === 0), JSON.stringify(layout && layout.clipped)).toBe(true);
    });

    await check('directoryCommand', async () => {
      await page.locator('.c64-menu-btn[data-menu="0"]').click();
      await expect(page.locator('.c64-menu-btn[data-menu="0"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#c64DriveFiles')).toHaveText('0 FILES ON THIS DISK');
      await expect(page.locator('.ck-toast')).toContainText('0 FILES ON THIS DISK');
    });

    await check('loadFlow', async () => {
      await page.locator('.c64-menu-btn[data-menu="1"]').click();
      await expect(page.locator('#c64LoadLine')).toHaveText('LOADING');
      await expect(page.locator('#c64DriveStatus')).toContainText('SEARCHING');
      await expect(page.locator('#c64DriveStatus')).toHaveText('DEVICE 8 \u00b7 READY.', { timeout: 3000 });
      await expect(page.locator('#c64LoadLine')).toHaveText('SEARCHING FOR $');
      await expect(page.locator('#c64DriveFiles')).toHaveText('0 FILES ON THIS DISK');
    });

    await check('keyboardFKeys', async () => {
      await page.keyboard.press('F1');
      await expect(page.locator('.c64-menu-btn[data-menu="0"]')).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('F3');
      await expect(page.locator('#c64DriveStatus')).toHaveText('DEVICE 8 \u00b7 READY.', { timeout: 3000 });
      await expect(page.locator('#c64LoadLine')).toHaveText('SEARCHING FOR $');
    });

    await check('searchOverlay', async () => {
      await page.locator('.c64-menu-search').click();
      await expect(page.locator('.ck-search')).toBeVisible();
      const input = page.locator('.ck-search-input');
      await expect(input).toBeVisible();
      await input.fill('wizard');
      await expect(input).toHaveValue('wizard');
      await page.locator('.ck-search .ck-search-box [data-ck="back"]').click();
      await expect(page.locator('.ck-search')).toBeHidden();
    });

    await check('reducedMotion', async () => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const before = await page.evaluate(() => {
        const cursor = document.querySelector('.c64-cursor');
        const scanline = document.querySelector('.c64-scanline');
        return {
          cursorName: cursor ? getComputedStyle(cursor).animationName : '',
          cursorDuration: cursor ? getComputedStyle(cursor).animationDuration : '',
          scanName: scanline ? getComputedStyle(scanline).animationName : '',
        };
      });
      expect(before.cursorName).toContain('c64-cursor-blink');
      expect(before.scanName).toContain('c64-scan-drift');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const after = await page.evaluate(() => {
        const cursor = document.querySelector('.c64-cursor');
        const style = cursor ? getComputedStyle(cursor) : null;
        return {
          iterations: style ? style.animationIterationCount : '',
          duration: style ? style.animationDuration : '',
        };
      });
      expect(after.iterations).toBe('1');
      expect(after.duration).not.toBe(before.cursorDuration);
    });
  } finally {
    checks.noErrors = errors.length === 0;
    const ok = failures.length === 0 && errors.length === 0 && Object.values(checks).every(Boolean);
    const result = {
      console: 'c64',
      viewport: projectName,
      width: viewport.width,
      height: viewport.height,
      ok,
      checks,
      buttons: buttonSummary,
      layout,
      errors,
      failures,
      interactions: {
        directory: checks.directoryCommand,
        load: checks.loadFlow,
        keyboardFKeys: checks.keyboardFKeys,
        searchOverlay: checks.searchOverlay,
        reducedMotion: checks.reducedMotion,
      },
      checked_at: new Date().toISOString(),
    };
    await fs.writeFile(path.join(RESULTS_DIR, `${projectName}.json`), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  }

  expect(failures, failures.join('\n')).toEqual([]);
  expect(errors, errors.join('\n')).toEqual([]);
});
