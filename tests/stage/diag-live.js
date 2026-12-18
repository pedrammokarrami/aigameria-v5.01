const { chromium } = require('playwright');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  page.on('console', (m) => console.log('console', m.type(), m.text().slice(0, 300)));
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  try {
    await page.goto('https://aigameria.com/?diag=' + Date.now(), { waitUntil: 'commit', timeout: 30000 });
  } catch (e) {
    console.log('goto error', e.message);
  }
  await page.waitForTimeout(5000).catch(() => {});
  console.log('url', page.url());
  const data = await Promise.race([
    page.evaluate(() => ({
      ready: document.readyState,
      title: document.title,
      mods: [...document.querySelectorAll('.mod')].map((n) => ({ app: n.dataset.app, span: n.dataset.span, lock: n.dataset.locked, h: Math.round(n.getBoundingClientRect().height), w: Math.round(n.getBoundingClientRect().width) })),
      games: document.querySelectorAll('.game-tile').length,
      count: (document.getElementById('gameCount') || {}).textContent,
      note: (document.getElementById('gameNote') || {}).textContent,
      archive: (document.getElementById('worldServer') || {}).textContent,
      rooms: (document.getElementById('worldDoors') || {}).textContent,
    })),
    new Promise((_, rej) => setTimeout(() => rej(new Error('evaluate timeout')), 15000)),
  ]);
  console.log('data', JSON.stringify(data));

  const pieces = page.locator('.mod');
  const count = await pieces.count();
  for (let i = 0; i < count; i += 1) {
    await pieces.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(180);
  }
  await page.locator('.foot').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(350);
  const shot = path.join(__dirname, '../../docs/homepage/live-iphone-15-pro-max-full.png');
  await page.screenshot({ path: shot, fullPage: true });
  console.log('shot', shot);

  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
  process.exit(0);
})();
