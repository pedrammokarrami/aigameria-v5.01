// The before/after screenshots: the deployed page as it is now, and this
// checkout's page served locally. A real Chromium draws both, on a desktop and
// on a phone viewport, and nothing is edited afterwards.
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const local = (process.env.SITE_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const out = path.resolve(process.cwd(), '..', 'game-sub', 'evidence');
await mkdir(out, { recursive: true });

const views = [
  { name: 'desktop', options: { viewport: { width: 1440, height: 900 } } },
  {
    name: 'mobile',
    options: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  },
];

const browser = await chromium.launch();

async function shot(url, name, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(out, name) });
    console.log(`saved ${name}`);
  } catch (error) {
    console.log(`could not capture ${name}: ${error.message}`);
  } finally {
    await context.close();
  }
}

for (const view of views) {
  await shot('https://aigameria.com/game-sub/', `before-${view.name}.png`, view.options);
  await shot(`${local}/game-sub/`, `after-${view.name}.png`, view.options);
}

await browser.close();
