// A deeper probe for the games the first run could not decide: does the game
// itself start and react to real input inside the frame (not just render), and
// does hextris load top-level at all? Evidence only: nothing is mocked.
//
// Run with: npx playwright test deep.local.spec.js (in tests/inner-runtime)

const { test } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const GAMES = [
  { id: 'a-dark-room', url: 'https://adarkroom.doublespeakgames.com/' },
  { id: 'astray', url: 'https://wwwtyro.github.io/Astray/' },
  { id: 'hextris', url: 'https://hextris.io/' },
  { id: 'tomb-raider', url: 'http://xproger.info/projects/OpenLara/' },
];

function sha(buffer) {
  return crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 12);
}

async function shot(page) {
  return sha(await page.screenshot({ type: 'png' }));
}

async function framePage(page, url) {
  await page.setContent(
    '<!doctype html><html><body style="margin:0;background:#05070b">' +
      `<iframe id="game" src="${url}" style="position:fixed;inset:0;width:100vw;height:100vh;border:0" ` +
      'allow="fullscreen; gamepad; autoplay" allowfullscreen referrerpolicy="no-referrer"></iframe>' +
      '</body></html>',
    { waitUntil: 'domcontentloaded' }
  );
  return page.frames().find((one) => one !== page.mainFrame());
}

test('deep probe of the undecided games', async ({ browser }) => {
  test.setTimeout(420_000);
  const rows = [];
  for (const game of GAMES) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 700 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error).slice(0, 140)));
    const row = { id: game.id };
    try {
      const frame = await framePage(page, game.url);
      await page.waitForTimeout(9000);
      const state1 = await shot(page);
      const info1 = frame
        ? await frame
            .evaluate(() => ({
              text: String(document.body ? document.body.innerText : '').slice(0, 220),
              links: [...document.querySelectorAll('a,button,[role="button"],input[type=file]')]
                .slice(0, 6)
                .map((one) => String(one.textContent || one.type || '').trim().slice(0, 30)),
              canvases: document.querySelectorAll('canvas').length,
            }))
            .catch(() => null)
        : null;
      // Real input: click the game's own first control if it has one, then keys.
      let clicked = null;
      if (frame) {
        try {
          const target = await frame.evaluate(() => {
            const one = document.querySelector('a,button,[role="button"]');
            if (!one) return null;
            one.click();
            return String(one.textContent || 'control').trim().slice(0, 30);
          });
          clicked = target;
        } catch (error) {
          clicked = 'click failed';
        }
      }
      await page.mouse.click(512, 350).catch(() => {});
      for (const key of ['i', 'w', 'ArrowRight', 'ArrowUp', ' ', 'Enter', 'a', 'd']) {
        await page.keyboard.press(key === ' ' ? 'Space' : key).catch(() => {});
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(1200);
      const state2 = await shot(page);
      const info2 = frame
        ? await frame
            .evaluate(() => ({
              text: String(document.body ? document.body.innerText : '').slice(0, 220),
              canvases: document.querySelectorAll('canvas').length,
              files: document.querySelectorAll('input[type=file]').length,
            }))
            .catch(() => null)
        : null;
      row.frame = {
        frameUrl: frame ? frame.url() : '',
        blocked: !frame || /chrome-error:|about:blank/i.test(frame.url()),
        clicked,
        before: info1,
        after: info2,
        changed: state2 !== state1,
        errors: errors.slice(0, 4),
      };
    } catch (error) {
      row.frame = { error: String(error).slice(0, 200), errors: errors.slice(0, 4) };
    }
    // Top-level load of the same game (the control).
    const ctx2 = await browser.newContext({ viewport: { width: 1024, height: 700 } });
    const p2 = await ctx2.newPage();
    const errors2 = [];
    p2.on('pageerror', (error) => errors2.push(String(error).slice(0, 140)));
    try {
      const response = await p2.goto(game.url, { waitUntil: 'domcontentloaded', timeout: 90_000 });
      await p2.waitForTimeout(6000);
      row.top = { status: response ? response.status() : 0, url: p2.url(), errors: errors2.slice(0, 4) };
    } catch (error) {
      row.top = { error: String(error).slice(0, 200), errors: errors2.slice(0, 4) };
    }
    await ctx2.close();
    await context.close();
    rows.push(row);
    console.log(`DEEP ${row.id} ${JSON.stringify(row.frame).slice(0, 700)} TOP ${JSON.stringify(row.top).slice(0, 200)}`);
  }
  const dir = path.join(__dirname, 'report');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'inner-runtime-deep.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
});
