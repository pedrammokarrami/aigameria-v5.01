// The live page in WebKit: the paint only writes what changed, so WebKit's
// textContent never starts a mutation loop against the stage's observer.
// Run again against the deployed guarded readings.
const { webkit, devices } = require('playwright');

(async () => {
  const browser = await webkit.launch();
  const page = await browser.newPage({ ...devices['iPhone 15 Pro Max'] });
  page.on('console', (m) => console.log('console', m.type(), m.text().slice(0, 300)));
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  try {
    await page.goto('https://aigameria.com/?webkit=' + Date.now(), { waitUntil: 'commit', timeout: 30000 });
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
      archive: (document.getElementById('worldServer') || {}).textContent,
      rooms: (document.getElementById('worldDoors') || {}).textContent,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    })),
    new Promise((_, rej) => setTimeout(() => rej(new Error('evaluate timeout')), 15000)),
  ]);
  console.log('data', JSON.stringify(data));
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 5000))]);
  process.exit(0);
})();
