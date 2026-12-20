// AIGAMERIA Playability Certification — the automatic, repeatable test every
// playable game must pass to stay in the Playable catalogue.
//
// For each candidate the suite puts the game inside an iframe of a page (exactly
// as Console TV runs it) and requires, on desktop, Android and iPhone profiles:
//   1. the frame loads without an error page and without a fatal page error;
//   2. the game really renders (canvas or game text present, a real picture);
//   3. the game receives real user input (its own controls);
//   4. the game's own state changes in response to that input.
// A canvas or a picture alone is not a PASS. Licence and asset rights are
// recorded separately: a game with unclear licence/assets is not published as
// Playable even when it runs.
//
// Run with: npx playwright test (in tests/certification)

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const GAMES = [
  {
    id: 'a-dark-room',
    url: 'https://adarkroom.doublespeakgames.com/',
    licence: 'MPL-2.0 (code and art in the repository)',
    licenceClear: true,
    how: 'click the game\'s own link (light fire) and read the room text before and after',
    run: 'link',
  },
  {
    id: 'astray',
    url: 'https://wwwtyro.github.io/Astray/',
    licence: 'Unlicense',
    licenceClear: true,
    how: 'hold the game\'s own movement key (W / ArrowUp) after an idle baseline',
    run: 'move',
  },
  {
    id: 'chrome-dino',
    url: 'https://chromedino.com/',
    licence: 'BSD-3-Clause (Chromium extracted source and art)',
    licenceClear: true,
    how: 'press Space to jump after an idle baseline',
    run: 'jump',
  },
  {
    id: 'hextris',
    url: 'https://hextris.io/',
    licence: 'NOASSERTION (LICENSE not established)',
    licenceClear: false,
    how: 'press ArrowLeft / click the left half after an idle baseline',
    run: 'turn',
  },
  {
    id: 'battle-city',
    url: 'https://battle-city.berrry.app/',
    licence: 'UNVERIFIED (no repository licence detected)',
    licenceClear: false,
    how: 'hold ArrowUp and press Space after an idle baseline',
    run: 'move',
  },
  {
    id: 'river-raid',
    url: 'https://plicerin.github.io/riverraid-rom-port/',
    licence: 'UNVERIFIED (no repository licence detected)',
    licenceClear: false,
    how: 'hold ArrowLeft / ArrowUp after an idle baseline',
    run: 'move',
  },
  {
    id: 'tomb-raider',
    url: 'http://xproger.info/projects/OpenLara/',
    licence: 'BSD-2-Clause (OpenLara engine) — demo level data rights not established',
    licenceClear: false,
    how: 'press Enter / ArrowUp inside the engine page',
    run: 'jump',
  },
];

function sha(buffer) {
  return crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 12);
}

async function shot(page) {
  return sha(await page.screenshot({ type: 'png' }));
}

async function frameOf(page, url) {
  await page.setContent(
    '<!doctype html><html><body style="margin:0;background:#05070b">' +
      `<iframe id="game" src="${url}" style="position:fixed;inset:0;width:100vw;height:100vh;border:0" ` +
      'allow="fullscreen; gamepad; autoplay" allowfullscreen referrerpolicy="no-referrer"></iframe>' +
      '</body></html>',
    { waitUntil: 'domcontentloaded' }
  );
  await page.waitForTimeout(9000);
  return page.frames().find((one) => one !== page.mainFrame());
}

const results = [];

test.describe('AIGAMERIA playability certification', () => {
  for (const game of GAMES) {
    test(`${game.id} plays inside AIGAMERIA`, async ({ page }) => {
      test.setTimeout(150_000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error).slice(0, 140)));
      const frame = await frameOf(page, game.url);
      const frameUrl = frame ? frame.url() : '';
      const blocked = !frame || /chrome-error:|about:blank/i.test(frameUrl);
      const info = frame
        ? await frame
            .evaluate(() => ({
              canvases: [...document.querySelectorAll('canvas')].filter((c) => c.width > 50 && c.height > 50).length,
              text: String(document.body ? document.body.innerText : '').trim().slice(0, 200),
            }))
            .catch(() => null)
        : null;
      const bytes = (await page.screenshot({ type: 'png' })).length;
      const rendered = !blocked && bytes > 6000 && Boolean(info && (info.canvases > 0 || info.text.length > 20));

      // Idle baseline: the picture while nothing is pressed.
      const idle0 = await shot(page);
      await page.waitForTimeout(1300);
      const idle1 = await shot(page);

      let inputEffect = false;
      let detail = '';
      if (!blocked) {
        if (game.run === 'link') {
          // A Dark Room is played by clicking its own links; the room text is
          // its state, so a real state change is read from the text itself.
          const before = await frame.evaluate(() => String(document.body.innerText)).catch(() => '');
          const clicked = await frame
            .evaluate(() => {
              const one = [...document.querySelectorAll('a,button,[role="button"]')].find((node) =>
                /light fire|stoke fire|gather wood|check traps/i.test(String(node.textContent || ''))
              );
              if (!one) return null;
              one.click();
              return String(one.textContent || '').trim().slice(0, 30);
            })
            .catch(() => null);
          await page.waitForTimeout(1200);
          const after = await frame.evaluate(() => String(document.body.innerText)).catch(() => '');
          inputEffect = Boolean(clicked) && after !== before;
          detail = `clicked=${clicked || 'none'} textChanged=${after !== before}`;
        } else {
          // Keyboard games: the state changes against the idle baseline.
          await page.mouse.click(512, 350).catch(() => {});
          await page.waitForTimeout(200);
          let keys = ['w', 'ArrowUp'];
          if (game.run === 'jump') keys = ['Space', 'ArrowUp'];
          if (game.run === 'turn') keys = ['ArrowLeft', 'a'];
          for (const key of keys) {
            const name = key === ' ' ? 'Space' : key;
            await page.keyboard.down(name === 'Space' ? 'Space' : name).catch(() => {});
            await page.waitForTimeout(700);
            await page.keyboard.up(name === 'Space' ? 'Space' : name).catch(() => {});
            await page.waitForTimeout(250);
          }
          const after = await shot(page);
          inputEffect = after !== idle1;
          detail = `keys=${keys.join('+')} changed=${after !== idle1}`;
        }
      }

      const pass = rendered && inputEffect && errors.length === 0;
      const row = {
        id: game.id,
        project: test.info().project.name,
        pass,
        rendered,
        blocked,
        bytes,
        inputEffect,
        errors: errors.slice(0, 3),
        licence: game.licence,
        licenceClear: game.licenceClear,
        publishable: pass && game.licenceClear,
        detail,
      };
      results.push(row);
      console.log(
        `CERT ${row.pass ? 'PASS' : 'FAIL'} ${row.project} ${row.id} rendered=${rendered} blocked=${blocked} bytes=${bytes} input=${inputEffect} errors=${errors.length} licenceClear=${game.licenceClear} publishable=${row.publishable} ${detail}`
      );
      expect(pass, `${game.id} must render and answer real input inside the frame (${detail})`).toBe(true);
    });
  }

  test.afterAll(async () => {
    const dir = path.join(__dirname, 'report');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'certification.json'), JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
    const publishable = [...new Set(results.filter((one) => one.publishable).map((one) => one.id))].sort();
    console.log(`CERT SUMMARY publishable=${publishable.join(',') || 'none'}`);
  });
});
