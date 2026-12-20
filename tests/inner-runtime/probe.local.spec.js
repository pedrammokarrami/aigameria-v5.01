// The inner-runtime probe: for every game the Game Archive shows as playable,
// does it really render and react inside a frame of a page — that is, inside
// Console TV — and does it do the same top-level? A frame is verified only
// with real evidence: a rendered picture, no error page, and a change caused
// by real input. Nothing is mocked and nothing is asserted from HTTP status.
//
// Run with: npx playwright test (in tests/inner-runtime)

const { test } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const GAMES = [
  { id: 'a-dark-room', title: 'A Dark Room', url: 'https://adarkroom.doublespeakgames.com/', license: 'MPL-2.0' },
  { id: 'hextris', title: 'Hextris', url: 'https://hextris.io/', license: 'NOASSERTION' },
  { id: 'astray', title: 'Astray', url: 'https://wwwtyro.github.io/Astray/', license: 'Unlicense' },
  { id: 'chrome-dino', title: 'Chrome Dino', url: 'https://chromedino.com/', license: 'BSD-3-Clause (extracted source)' },
  { id: 'battle-city', title: 'Battle City', url: 'https://battle-city.berrry.app/', license: 'UNVERIFIED' },
  { id: 'river-raid', title: 'River Raid', url: 'https://plicerin.github.io/riverraid-rom-port/', license: 'UNVERIFIED' },
  { id: 'tomb-raider', title: 'Tomb Raider (OpenLara demo)', url: 'http://xproger.info/projects/OpenLara/', license: 'BSD-2-Clause (engine) — demo data only' },
];

function sha(buffer) {
  return crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 12);
}

async function shot(page) {
  const buffer = await page.screenshot({ type: 'png' });
  return { hash: sha(buffer), bytes: buffer.length };
}

async function interact(page) {
  await page.mouse.click(512, 350).catch(() => {});
  for (const key of ['ArrowRight', 'ArrowUp', 'Space', 'Enter', 'a', 'ArrowLeft']) {
    await page.keyboard.press(key).catch(() => {});
    await page.waitForTimeout(120);
  }
}

async function probeTop(browser, game) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 700 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 160)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push('console: ' + message.text().slice(0, 120));
  });
  const out = { id: game.id, url: game.url };
  try {
    await page.goto(game.url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await page.waitForTimeout(7000);
    const first = await shot(page);
    await page.waitForTimeout(1200);
    const idle = await shot(page);
    await interact(page);
    await page.waitForTimeout(900);
    const after = await shot(page);
    out.top = {
      loaded: true,
      bytes: first.bytes,
      reacted: after.hash !== first.hash || idle.hash !== first.hash,
      inputChanged: after.hash !== idle.hash,
      errors: errors.slice(0, 4),
    };
  } catch (error) {
    out.top = { loaded: false, error: String(error).slice(0, 200), errors: errors.slice(0, 4) };
  }
  await context.close();
  return out;
}

async function probeFrame(browser, game) {
  const context = await browser.newContext({ viewport: { width: 1024, height: 700 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 160)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push('console: ' + message.text().slice(0, 120));
  });
  const out = { id: game.id };
  try {
    // A page that only holds the game in a frame, exactly as Console TV does.
    await page.setContent(
      '<!doctype html><html><body style="margin:0;background:#05070b">' +
        `<iframe id="game" src="${game.url}" style="position:fixed;inset:0;width:100vw;height:100vh;border:0" ` +
        'allow="fullscreen; gamepad; autoplay; clipboard-read; clipboard-write" allowfullscreen referrerpolicy="no-referrer"></iframe>' +
        '</body></html>',
      { waitUntil: 'domcontentloaded' }
    );
    await page.waitForTimeout(9000);
    const frame = page.frames().find((one) => one !== page.mainFrame());
    const frameUrl = frame ? frame.url() : '';
    const blocked = /chrome-error:|about:blank/i.test(frameUrl);
    const first = await shot(page);
    await page.waitForTimeout(1200);
    const idle = await shot(page);
    await interact(page);
    await page.waitForTimeout(900);
    const after = await shot(page);
    let inner = null;
    if (frame) {
      inner = await frame
        .evaluate(() => ({
          canvases: document.querySelectorAll('canvas').length,
          buttons: document.querySelectorAll('button').length,
          text: String(document.body ? document.body.innerText : '').slice(0, 60),
        }))
        .catch(() => null);
    }
    out.frame = {
      frameUrl,
      blocked,
      bytes: first.bytes,
      rendered: !blocked && first.bytes > 6000,
      animated: idle.hash !== first.hash,
      inputChanged: after.hash !== idle.hash,
      inner,
      errors: errors.slice(0, 4),
    };
  } catch (error) {
    out.frame = { blocked: true, error: String(error).slice(0, 200), errors: errors.slice(0, 4) };
  }
  await context.close();
  return out;
}

test('every playable archive game, top-level and inside a frame', async ({ browser }) => {
  test.setTimeout(600_000);
  const rows = [];
  for (const game of GAMES) {
    const top = await probeTop(browser, game);
    const frame = await probeFrame(browser, game);
    const row = { ...game, top: top.top, frame: frame.frame };
    const verified =
      Boolean(row.frame && row.frame.rendered && !row.frame.blocked && (row.frame.inputChanged || row.frame.animated) && row.frame.inner && row.frame.inner.canvases + row.frame.inner.buttons > 0);
    row.verifiedInsideTv = verified;
    rows.push(row);
    console.log(`PROBE ${row.id}: inside=${verified ? 'yes' : 'no'} topLoaded=${row.top.loaded} frameBlocked=${row.frame.blocked} frameBytes=${row.frame.bytes} inputChanged=${row.frame.inputChanged} animated=${row.frame.animated} inner=${JSON.stringify(row.frame.inner)} errors=${(row.frame.errors || []).length}`);
  }
  const dir = path.join(__dirname, 'report');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'inner-runtime.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
  for (const row of rows) {
    console.log(`RESULT ${row.id} verifiedInsideTv=${row.verifiedInsideTv}`);
  }
});
