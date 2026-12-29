// Game Sub at https://aigameria.com/game-sub/, in a real browser.
//
// The page is Aigameria's own (the same petrosub UI, built in site/game-sub and
// served at /game-sub/ on aigameria.com). Every line is translated by the
// independent Aigameria backend at /aigameria-ai/api/v1/translate and spoken by
// its own voice at /aigameria-ai/api/v1/say, and the game list is the site's
// own archive at /api/v1/games. These tests talk to the deployed site and its
// real backend: nothing is mocked, no public translation site is called, and no
// game title is hard-coded in the page.

const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const { watch, openPage, assertClean } = require('./helpers.live');

// A real QR reader, run inside the page on the code the page drew: the only
// proof that a code scans is another reader reading it back.
const jsQRSource = fs.readFileSync(require.resolve('jsqr/dist/jsQR.js'), 'utf8');

/** The address the QR code in the open sheet really stands for, or null. */
async function readQr(page) {
  if (!(await page.evaluate(() => typeof window.jsQR === 'function'))) {
    await page.addScriptTag({ content: jsQRSource });
  }
  return page.evaluate(() => {
    const svg = document.querySelector('#sheet .qr');
    if (!svg || typeof window.jsQR !== 'function') return null;
    const edge = Number((svg.getAttribute('viewBox') || '').split(' ')[2]);
    const scale = 4;
    const pixels = edge * scale;
    const canvas = document.createElement('canvas');
    canvas.width = pixels;
    canvas.height = pixels;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, pixels, pixels);
    ctx.fillStyle = '#000';
    for (const match of svg.querySelector('path').getAttribute('d').matchAll(/M(\d+),(\d+)h1v1/g)) {
      ctx.fillRect(Number(match[1]) * scale, Number(match[2]) * scale, scale, scale);
    }
    const image = ctx.getImageData(0, 0, pixels, pixels);
    const found = window.jsQR(image.data, pixels, pixels, { inversionAttempts: 'dontInvert' });
    return found ? found.data : null;
  });
}

const PAGE = '/game-sub/';
const PERSIAN = /[\u0600-\u06FF]/;
const PUBLIC_TRANSLATORS = /(lingva\.|libretranslate\.|translate\.argosopentech\.com|mymemory\.translated\.net)/i;

const SETUP = {
  lang: 'en',
  platform: 'ps5',
  connection: 'shot',
  target: 'fa',
  subtitle: 'screen',
  voice: 'off',
};
const PREFS = { ocr: 'eng', size: 'm', game: '', volume: 0.5, sound: false };

/** Keeps the answers the page really receives from the backend and the site. */
function record(page) {
  const log = { games: [], translate: [], say: [], publicTranslators: [] };
  page.on('request', (request) => {
    if (PUBLIC_TRANSLATORS.test(request.url())) log.publicTranslators.push(request.url());
  });
  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('/api/v1/games') && !url.includes('/game-sub/')) {
      response
        .json()
        .then((body) => log.games.push({ status: response.status(), body }))
        .catch(() => {});
      return;
    }
    if (url.includes('/aigameria-ai/api/v1/translate')) {
      const request = response.request();
      let sent = null;
      try {
        sent = request.postDataJSON();
      } catch (error) {
        sent = null;
      }
      response
        .json()
        .then((body) => log.translate.push({ status: response.status(), sent, body }))
        .catch(() => {});
      return;
    }
    if (url.includes('/aigameria-ai/api/v1/say')) {
      log.say.push({
        status: response.status(),
        type: response.headers()['content-type'] || '',
        voice: response.headers()['x-aigameria-voice'] || '',
      });
    }
  });
  return log;
}

/** The setup a returning visitor already made, in the page's own storage. */
async function stored(page, setup = {}, prefs = {}) {
  await page.addInitScript((value) => {
    try {
      localStorage.setItem('petrosub.v3', JSON.stringify(value));
    } catch (error) {
      /* storage off: the page asks the questions again */
    }
  }, { setup: { ...SETUP, ...setup }, prefs: { ...PREFS, ...prefs } });
}

/** The full menu stays one quiet link below the start screen. */
async function openMenu(page) {
  const link = page.locator('#start-menu');
  if (await link.isVisible().catch(() => false)) {
    await link.click();
    await expect(page.locator('.menu-item')).toHaveCount(7);
  }
}

async function openLive(page, setup, prefs) {
  const problems = watch(page);
  const log = record(page);
  await stored(page, setup, prefs);
  await openPage(page, PAGE);
  await expect(page.locator('.wordmark')).toHaveText('AIGAMERIA');
  await openMenu(page);
  await expect(page.locator('.menu-item')).toHaveCount(7);
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('READY');
  return { problems, log };
}

/** Types one line and waits for the Aigameria backend's own answer. */
async function typeLine(page, text = 'Reload before the wave hits.') {
  await page.locator('#live-type').click();
  await expect(page.locator('#type-input')).toBeVisible();
  await page.locator('#type-input').fill(text);
  const answered = page.waitForResponse(
    (response) =>
      response.url().includes('/aigameria-ai/api/v1/translate') &&
      response.request().method() === 'POST',
    { timeout: 60_000 }
  );
  await page.locator('#type-run').click();
  const response = await answered;
  const body = await response.json();
  await expect(page.locator('#type-line')).toBeVisible();
  return { response, body };
}

test.describe('the Game Sub page, live', () => {
  test('the start screen offers three ways in and the TV app, and the full menu is one link away', async ({
    page,
  }) => {
    const problems = watch(page);
    await openPage(page, PAGE);
    await expect(page.locator('#start-title')).toHaveText('How do you play?');
    const goals = page.locator('[data-intent]');
    await expect(goals).toHaveCount(3);
    await expect(goals.nth(0)).toContainText('On the TV');
    await expect(goals.nth(1)).toContainText('On this device');
    await expect(goals.nth(2)).toContainText('Just trying it out');

    // The TV app is its own errand, outside the three ways in.
    await expect(page.locator('#tv-card')).toContainText('Put the subtitles on the TV');
    const plats = page.locator('[data-tv-app]');
    await expect(plats).toHaveCount(3);
    await expect(plats.nth(0)).toHaveText('Google TV');
    await expect(plats.nth(1)).toHaveText('Samsung TV');
    await expect(plats.nth(2)).toHaveText('LG TV');

    // Google TV offers the real APK; Samsung and LG open the TV page.
    await plats.nth(0).click();
    await expect(page.locator('#sheet-title')).toHaveText('Game Sub TV · Google TV');
    await expect(page.locator('#tv-apk-download')).toHaveAttribute(
      'href',
      /github\.com\/pedrammokarrami\/game-sub-tv\/releases\/download\/tv-latest\/aigameria-gamesub-tv\.apk/
    );
    await expect(page.locator('#tv-apk-url')).toContainText('aigameria-gamesub-tv.apk');
    await page.keyboard.press('Escape');
    await page.locator('[data-tv-app="samsung"]').click();
    await expect(page.locator('#sheet-title')).toHaveText('Game Sub TV · Samsung TV');
    await expect(page.locator('#tv-page-open')).toHaveAttribute('href', /\/game-sub\/tv\//);
    await page.keyboard.press('Escape');
    await page.locator('[data-tv-app="lg"]').click();
    await expect(page.locator('#sheet-title')).toHaveText('Game Sub TV · LG TV');
    await page.keyboard.press('Escape');

    // The full menu, with every door, is one quiet link away.
    await page.locator('#start-menu').click();
    await expect(page.locator('.menu-item')).toHaveCount(7);
    assertClean(problems);
  });

  test('playing on this device asks only how we see the game, then goes to ready', async ({
    page,
  }) => {
    const problems = watch(page);
    await openPage(page, PAGE);
    await page.evaluate(() => {
      try {
        localStorage.clear();
      } catch (error) {
        /* storage off: this visit keeps its own setup */
      }
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('[data-intent="device"]').click();
    await expect(page.locator('#stage-title')).toHaveText('How do we see the game?');
    await page.locator('[data-choice="connection:shot"]').click();
    await expect(page.locator('#stage-title')).toHaveText('You’re ready.');
    await expect(page.locator('#stage-summary')).toContainText('This device');
    await page.locator('#stage-start').click();
    await expect(page.locator('#live')).toBeVisible();
    await page.locator('#live-exit').click();
    await expect(page.locator('#start-title')).toBeVisible();
    assertClean(problems);
  });

  test('just trying it out opens the guided demo with no setup at all', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, PAGE);
    await page.locator('[data-intent="try"]').click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#sheet-title')).toHaveText('Guided demo');
    await expect(page.locator('#demo-run')).toBeVisible();
    assertClean(problems);
  });

  test('the Max Payne menu offers seven real doors with a note, mouse, arrow keys and touch', async ({
    page,
  }, testInfo) => {
    const problems = watch(page);
    await openPage(page, PAGE);
    await expect(page.locator('.wordmark')).toHaveText('AIGAMERIA');
    await openMenu(page);
    const items = page.locator('.menu-item');
    await expect(items).toHaveCount(7);
    for (const [index, label] of [
      [0, 'START SESSION'],
      [1, 'SHARE SCREEN'],
      [2, 'READ SCREENSHOT'],
      [3, 'TYPE A LINE'],
      [4, 'HISTORY'],
      [5, 'DISPLAY & OPTIONS'],
      [6, 'EXIT'],
    ]) {
      await expect(items.nth(index)).toHaveText(label);
    }
    await expect(items.nth(0)).toHaveClass(/is-selected/);
    await expect(page.locator('#menu-note')).toHaveText(/Continue where you left off/);
    const red = await items.nth(0).evaluate((node) => getComputedStyle(node).color);
    expect(red, 'the selected item is red').toBe('rgb(217, 35, 45)');

    // Hover selects the item and says what it does, in the same red.
    await items.nth(3).hover();
    await expect(items.nth(3)).toHaveClass(/is-selected/);
    await expect(items.nth(0)).not.toHaveClass(/is-selected/);
    await expect(page.locator('#menu-note')).toHaveText(/Type one line from the game/);

    // Arrow keys move the selection without a pointer; Enter opens the door.
    await page.keyboard.press('ArrowDown');
    await expect(items.nth(4)).toHaveClass(/is-selected/);
    await expect(page.locator('#menu-note')).toHaveText(/Every line translated in this session/);
    await page.keyboard.press('ArrowUp');
    await expect(items.nth(3)).toHaveClass(/is-selected/);
    await page.keyboard.press('Enter');
    // TYPE A LINE needs no capture setup: the live screen opens with its typing
    // panel at once. The other doors wait for the questions they depend on.
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#sheet-title')).toHaveText('One line from the game');
    await page.keyboard.press('Escape');
    await expect(page.locator('#live')).toBeVisible();
    await page.locator('#live-exit').click();
    await expect(page.locator('.menu-item')).toHaveCount(7);
    // The menu opens on START SESSION; point at it again in case the pointer
    // still rests where the old menu item was.
    await page.locator('.menu-item').nth(0).hover();
    await expect(page.locator('.menu-item').nth(0)).toHaveClass(/is-selected/);

    // Touch opens a door too on a touch screen: SHARE SCREEN asks for the setup it still needs.
    if (testInfo.project.use.hasTouch) await page.locator('.menu-item').nth(1).tap();
    else await page.locator('.menu-item').nth(1).click();
    await expect(page.locator('#stage-title')).toHaveText('Choose your language');
    assertClean(problems);
  });

  test('DISPLAY & OPTIONS keeps the identity and opens the real settings', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, PAGE);
    await openMenu(page);
    await page.locator('[data-action="options"]').click();
    await expect(page.locator('#options-menu')).toBeVisible();
    const rows = page.locator('#options-menu .menu-item');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toHaveText('DISPLAY WINDOW');
    await expect(rows.nth(1)).toHaveText('SETTINGS');
    await expect(rows.nth(2)).toHaveText('BACK TO MENU');
    await expect(page.locator('#menu-note')).toHaveText(/Return to the main menu/);
    await rows.nth(1).hover();
    await expect(page.locator('#menu-note')).toHaveText(/Language, voice, game and music/);
    await rows.nth(1).click();
    await expect(page.locator('#sheet-title')).toHaveText('Settings');
    await expect(page.locator('#sheet [data-set="ocr"]')).toBeVisible();
    await expect(page.locator('#sheet [data-sound="off"]')).toHaveText('Music off');
    await page.keyboard.press('Escape');
    await expect(page.locator('#options-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.menu-item')).toHaveCount(7);
    assertClean(problems);
  });

  test('the DISPLAY WINDOW door opens the pairing code on the live screen', async ({ page }) => {
    const problems = watch(page);
    await stored(page);
    await openPage(page, PAGE);
    await openMenu(page);
    await page.locator('[data-action="options"]').click();
    await page.locator('#options-menu .menu-item').nth(0).click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#sheet-code')).toBeVisible();
    await expect(page.locator('#sheet-address')).toContainText('?sub=');
    assertClean(problems);
  });

  test('SHARE SCREEN and READ SCREENSHOT open the live screen from the menu', async ({
    page,
  }) => {
    const problems = watch(page);
    await stored(page);
    await openPage(page, PAGE);
    await openMenu(page);
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 10_000 }),
      page.locator('[data-action="shot"]').click(),
    ]);
    expect(chooser, 'READ SCREENSHOT opens the picture picker').toBeTruthy();
    await chooser.setFiles([]);
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#live-shot')).toBeVisible();

    await page.locator('#live-exit').click();
    await expect(page.locator('.menu-item')).toHaveCount(7);
    await page.locator('[data-action="share"]').click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#live-share')).toBeEnabled();
    // The browser's own capture either starts (the frame shows the picture) or
    // is refused, and the page says so; both are the real capture, never faked.
    await expect
      .poll(
        async () => {
          const picture = await page.locator('#live-frame').getAttribute('data-picture');
          if (picture === 'true') return 'picture';
          const notice = (await page.locator('#live-meter').innerText()).trim();
          if (/refused|closed/i.test(notice)) return 'refused';
          return 'waiting';
        },
        { timeout: 20_000 }
      )
      .toMatch(/^(picture|refused)$/);
    assertClean(problems);
  });

  test('TYPE A LINE and HISTORY open their own sheets from the menu', async ({ page }) => {
    const problems = watch(page);
    await stored(page);
    await openPage(page, PAGE);
    await openMenu(page);
    await page.locator('[data-action="type"]').click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#type-input')).toBeVisible();
    await expect(page.locator('#type-run')).toHaveText('Translate');
    await page.keyboard.press('Escape');
    await expect(page.locator('#live')).toBeVisible();
    await page.locator('#live-exit').click();
    await expect(page.locator('.menu-item')).toHaveCount(7);

    await page.locator('[data-action="history"]').click();
    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#hist')).toBeVisible();
    await expect(page.locator('#hist .hist')).toHaveCount(0);
    await expect(page.locator('#hist')).toContainText('Nothing translated yet.');
    assertClean(problems);
  });

  test('music starts only after a person\'s own gesture and its switch and volume are remembered', async ({
    page,
  }) => {
    const problems = watch(page);
    await page.addInitScript(() => {
      window.__tracks = [];
      const OriginalAudio = window.Audio;
      if (typeof OriginalAudio === 'function') {
        const WrappedAudio = function (...args) {
          const track = new OriginalAudio(...args);
          window.__tracks.push(track);
          return track;
        };
        WrappedAudio.prototype = OriginalAudio.prototype;
        window.Audio = WrappedAudio;
      }
      const Original = window.AudioContext || window.webkitAudioContext;
      if (!Original) return;
      window.__audio = { contexts: 0, closed: 0 };
      const Wrapped = function (...args) {
        const context = new Original(...args);
        window.__audio.contexts += 1;
        const close = context.close.bind(context);
        context.close = () => {
          window.__audio.closed += 1;
          return close();
        };
        return context;
      };
      Wrapped.prototype = Original.prototype;
      window.AudioContext = Wrapped;
      window.webkitAudioContext = Wrapped;
    });
    await openPage(page, PAGE);
    // No sound is started before a person has touched the page.
    expect(await page.evaluate(() => window.__audio.contexts), 'no score before a gesture').toBe(0);
    expect(await page.evaluate(() => window.__tracks.length), 'no track before a gesture').toBe(0);
    await page.locator('[data-intent="tv"]').hover();
    expect(
      await page.evaluate(() => window.__audio.contexts),
      'hovering alone does not start the browser\'s audio'
    ).toBe(0);
    expect(
      await page.evaluate(() => window.__tracks.length),
      'hovering alone does not load the track'
    ).toBe(0);
    await page.locator('[data-intent="tv"]').click();

    // The first real gesture starts the score, and the switch says it is on.
    await expect
      .poll(() => page.evaluate(() => window.__audio.contexts), { timeout: 10_000 })
      .toBeGreaterThan(0);
    const sound = page.locator('#sound');
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await expect(sound.locator('.music-name')).toHaveText('Music on');

    // The score is the Max Payne theme, looped from its soundtrack page.
    await expect
      .poll(() => page.evaluate(() => window.__tracks.length), { timeout: 10_000 })
      .toBe(1);
    const theme = await page.evaluate(() => {
      const audio = window.__tracks[0];
      const url = new URL(audio.src);
      return {
        host: url.hostname,
        path: decodeURIComponent(url.pathname),
        loop: audio.loop
      };
    });
    expect(theme.host, 'the theme comes from its soundtrack page').toBe('nu.vgmtreasurechest.com');
    expect(theme.path, 'the score is Max Payne\'s Max Theme Short').toContain('Max Theme Short.mp3');
    expect(theme.loop, 'the theme loops').toBe(true);
    await expect
      .poll(() => page.evaluate(() => !window.__tracks[0].paused), { timeout: 10_000 })
      .toBe(true);

    // The switch turns it off, and the choice is kept in the page's storage.
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await expect(sound.locator('.music-name')).toHaveText('Music off');
    await page.locator('#volume').fill('0.2');
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.v3') || '{}').prefs || {})
      )
      .toMatchObject({ sound: false, volume: 0.2 });

    await stored(page, {}, { sound: false, volume: 0.2 });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#sound .music-name')).toHaveText('Music off');
    await expect(page.locator('#volume')).toHaveValue('0.2');

    // The score never stops for a live session: it stays on across the door.
    await page.locator('#sound').click();
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
    const beforeLive = await page.evaluate(() => window.__audio.closed);
    // A returning player's Continue card opens the live screen one press from the start.
    await page.locator('#start-continue').click();
    await expect(page.locator('#live')).toBeVisible();
    await page.locator('#live-exit').click();
    await expect(page.locator('#start-title')).toBeVisible();
    expect(
      await page.evaluate(() => window.__audio.closed),
      'the music was not stopped for the live session'
    ).toBe(beforeLive);
    assertClean(problems);
  });

  test('EXIT leaves Game Sub and returns to Aigameria', async ({ page }) => {
    await openPage(page, PAGE);
    await openMenu(page);
    await page.locator('[data-action="exit"]').click();
    await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/');
  });

  test('the first question lists every language of the world and translates its words', async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const problems = watch(page);
    const log = record(page);
    await openPage(page, PAGE);
    await openMenu(page);
    await page.locator('[data-action="start"]').click();
    await expect(page.locator('#stage-title')).toHaveText('Choose your language');

    const options = page.locator('[data-choice^="language:"]');
    expect(await options.count(), 'every language of the world is listed').toBeGreaterThanOrEqual(
      180
    );

    await page.locator('#stage-search').fill('日本語');
    await expect(page.locator('[data-choice^="language:"]')).toHaveCount(1);
    await expect(page.locator('[data-choice="language:ja"] .name')).toHaveText('日本語');

    // The page asks for the interface words in batches, so the whole table never
    // sits past the gateway's wait. Every batch's answer is kept and joined here.
    const batches = [];
    page.on('response', async (response) => {
      if (!response.url().includes('/aigameria-ai/api/v1/translate/strings')) return;
      if (response.request().method() !== 'POST') return;
      let body = null;
      let sent = null;
      try {
        body = await response.json();
      } catch (error) {
        body = null;
      }
      try {
        sent = response.request().postDataJSON();
      } catch (error) {
        sent = null;
      }
      batches.push({ status: response.status(), sent, body });
    });
    const total = await page.evaluate(async () => {
      const i18n = await import('/game-sub/src/i18n.js');
      return i18n.englishKeys().length;
    });
    await page.locator('[data-choice="language:ja"]').click();
    await expect
      .poll(() => batches.reduce((sum, one) => sum + ((one.body && one.body.translations) || []).length, 0), {
        timeout: 240_000,
        intervals: [1000]
      })
      .toBe(total);
    for (const batch of batches) {
      expect(batch.status, 'every batch of interface words is answered').toBe(200);
      expect(batch.body.ok).toBe(true);
      expect(batch.sent.target).toBe('ja');
      expect(batch.body.translations.length, 'one word for every word sent').toBe(
        batch.sent.strings.length
      );
    }
    const strings = batches.flatMap((batch) => batch.sent.strings);
    const words = batches.flatMap((batch) => batch.body.translations);
    expect(strings.length, 'every interface string was asked for once').toBe(total);

    // The next question's title is the backend's own Japanese word for it.
    const index = strings.indexOf('Where do you play?');
    expect(index, 'the English table holds the next question').toBeGreaterThan(-1);
    await expect(page.locator('#stage-title')).toHaveText(words[index]);
    await expect(page.locator('#stage-hint')).not.toHaveText(
      'Translating the application words…'
    );
    assertClean(problems);
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
  });

  test('the first page Game Sub card opens Aigameria\'s own page at /game-sub/', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, '/');
    const card = page.locator('.hud-card.card-gamesub');
    await expect(card).toHaveAttribute('href', '/game-sub/');
    // The page is this site's own: the card leaves no tab and calls no github.io.
    await expect(card).not.toHaveAttribute('target', '_blank');

    await card.click();
    await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/game-sub/');
    await expect(page.locator('.wordmark')).toHaveText('AIGAMERIA');
    // The wordmark is in the page's own markup; the start screen is the script's,
    // so the menu is only there once the start screen is.
    await expect(page.locator('#start-title')).toBeVisible();
    await openMenu(page);
    await expect(page.locator('.menu-item')).toHaveCount(7);
    assertClean(problems);
  });

  test('the six questions walk to "You\'re ready" and start the live screen', async ({ page }) => {
    const problems = watch(page);
    const log = record(page);
    await openPage(page, PAGE);
    await page.evaluate(() => {
      try {
        localStorage.clear();
      } catch (error) {
        /* storage off: this visit keeps its own setup */
      }
    });
    await page.reload({ waitUntil: 'domcontentloaded' });

    // The start screen comes first; the full menu holds the six-question session.
    await openMenu(page);
    await page.locator('[data-action="start"]').click();
    // Step 1: the interface language, English already chosen.
    await expect(page.locator('#stage-title')).toHaveText('Choose your language');
    await expect(page.locator('.eyebrow')).toHaveText('Step 1 of 6');
    await page.locator('#stage-continue').click();

    // Step 2: the platform. Choosing PlayStation 5 moves on by itself.
    await expect(page.locator('#stage-title')).toHaveText('Where do you play?');
    await page.locator('[data-choice="platform:ps5"]').click();

    // Step 3: how the picture reaches this device. "Read a screenshot" works
    // in every browser, so it is the selectable choice.
    await expect(page.locator('#stage-title')).toHaveText('How do we see the game?');
    await expect(page.locator('[data-choice="connection:shot"]')).toHaveAttribute(
      'data-status',
      'works'
    );
    await page.locator('[data-choice="connection:shot"]').click();

    // Step 4: Persian is the default target and is already checked.
    await expect(page.locator('#stage-title')).toHaveText('What language should we translate into?');
    await expect(page.locator('[data-choice="target:fa"]')).toHaveAttribute('aria-checked', 'true');
    await page.locator('#stage-continue').click();

    // Step 5: the subtitle on this screen.
    await expect(page.locator('#stage-title')).toHaveText('Where do you want to see the translation?');
    await page.locator('[data-choice="subtitle:screen"]').click();

    // Step 6: no voice, so the "Subtitles only" choice is already checked.
    await expect(page.locator('#stage-title')).toHaveText('Where do you want to hear it?');
    await expect(page.locator('[data-choice="voice:off"]')).toHaveAttribute('aria-checked', 'true');
    await page.locator('#stage-continue').click();

    // Ready: every answer is the person's own, and the backend is reachable.
    await expect(page.locator('#stage-title')).toHaveText('You’re ready.');
    const summary = page.locator('#stage-summary');
    await expect(summary).toContainText('PlayStation 5');
    await expect(summary).toContainText('Read a screenshot');
    await expect(summary).toContainText('فارسی');
    await expect(summary).toContainText('This screen');
    await expect(page.locator('#stage-start')).toHaveText('START TRANSLATING');
    await page.locator('#stage-start').click();

    await expect(page.locator('#live')).toBeVisible();
    await expect(page.locator('#live-status')).toHaveText('READY');
    await expect(page.locator('#live-placeholder')).toBeVisible();
    assertClean(problems);
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
  });

  test('a typed line is translated by the Aigameria backend and shown', async ({ page }) => {
    const { problems, log } = await openLive(page);

    const line = 'Reload before the wave hits.';
    const { response, body } = await typeLine(page, line);
    expect(response.status(), 'the backend answers the line').toBe(200);
    expect(body.ok, 'the backend translated it').toBe(true);
    expect(body.engine, 'the answer names the Aigameria backend').toBe('aigameria');
    expect(body.source, 'the source is the English OCR language').toBe('en');
    expect(body.target, 'the target is Persian').toBe('fa');
    expect(body.text, 'the line is in Persian').toMatch(PERSIAN);

    // The sheet's own line, then the live screen behind it.
    await expect(page.locator('#type-line')).toHaveText(body.text);
    await expect(page.locator('#type-line')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('#type-via')).toHaveText('Translated by the Aigameria backend.');

    await page.keyboard.press('Escape');
    await expect(page.locator('#live-line')).toBeVisible();
    await expect(page.locator('#live-line')).toHaveText(body.text);
    await expect(page.locator('#live-line')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('#live-source')).toHaveText(line);

    // History keeps the same line, with the same backend note.
    await page.locator('#live-history').click();
    await expect(page.locator('#hist .hist')).toHaveCount(1);
    await expect(page.locator('#hist .hist__src')).toHaveText(line);
    await expect(page.locator('#hist .hist__line')).toHaveText(body.text);
    await expect(page.locator('#hist .hist__note')).toHaveText('Translated by the Aigameria backend.');
    await page.keyboard.press('Escape');

    // The backend was asked once, and no public translation site at all.
    await expect.poll(() => log.translate.length, { timeout: 10_000 }).toBe(1);
    expect(log.translate[0].status).toBe(200);
    expect(log.translate[0].sent).toMatchObject({ text: line, source: 'en', target: 'fa' });
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
    assertClean(problems);
  });

  test('the settings sheet reads the games from the Aigameria archive, not a hard-coded list', async ({
    page,
    request,
  }) => {
    const { problems, log } = await openLive(page);

    // The page reads its game list from the site's own archive on load.
    await expect.poll(() => log.games.length, { timeout: 25_000 }).toBeGreaterThan(0);
    const archive = log.games[log.games.length - 1];
    expect(archive.status, 'the game archive answers').toBe(200);
    const games = (archive.body && archive.body.data && archive.body.data.games) || [];
    expect(games.length, 'the archive holds games').toBeGreaterThan(0);
    const total = Number(archive.body?.data?.count ?? archive.body?.count ?? games.length) || games.length;

    await page.locator('#live-settings').click();
    await expect(page.locator('[data-set="ocr"]')).toBeVisible();
    await expect(page.locator('[data-set="target"] option')).toHaveCount(50);
    await expect(page.locator('[data-set="ocr"] option')).toHaveCount(10);
    // The old manually typed server addresses are gone: the backend is the one
    // service the page calls, and nothing is typed into settings for it.
    await expect(page.locator('[data-set="trServer"]')).toHaveCount(0);
    await expect(page.locator('[data-set="ttsServer"]')).toHaveCount(0);

    // The list is the archive's own: its count and its own first title.
    const list = page.locator('#set-games');
    await expect(list.locator('.option[data-game]').first()).toBeVisible();
    const firstShown = (await list.locator('.option .name').first().innerText()).trim();
    const archiveNames = games.map((game) => String(game.name || game.game_id || '').trim());
    expect(archiveNames, 'the shown title is the archive\'s own').toContain(firstShown);
    await expect(list.locator('.note').first()).toContainText(
      new RegExp(`of ${total} games$`)
    );

    // A search narrows the same list and finds a real archive game.
    await page.locator('[data-set="gameQuery"]').fill('Minecraft');
    await expect(list).toContainText('Minecraft');
    const filtered = await list.locator('.option[data-game]').count();
    expect(filtered, 'the search returns the archive matches').toBeGreaterThan(0);

    // The data module itself holds no title: the list is read, never written.
    const source = await request.get('/game-sub/src/data.js');
    expect(source.status(), 'the game list module is served').toBe(200);
    const script = await source.text();
    expect(script, 'the list is read from the archive').toContain('/api/v1/games');
    expect(script, 'no game title is hard-coded in the list').not.toContain('Alan Wake 2');
    await expect(page.locator('.mod[data-app="game-sub"]')).toHaveCount(0);
    assertClean(problems);
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
  });

  test('a picked screenshot is read by OCR and translated by the Aigameria backend', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const { problems, log } = await openLive(page);
    await expect(page.locator('#live-shot')).toBeVisible();
    await expect(page.locator('#live-shot')).toBeEnabled();

    // A real screenshot of a game line, drawn in this browser and handed to the
    // page's own file input: the OCR engine reads the words off the picture.
    await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 220;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 60px sans-serif';
      ctx.fillText('RELOAD BEFORE', 30, 90);
      ctx.fillText('THE WAVE HITS', 30, 170);
      const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
      const file = new File([blob], 'screen.png', { type: 'image/png' });
      const transfer = new DataTransfer();
      transfer.items.add(file);
      const input = document.getElementById('live-file');
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // The OCR line is translated by the Aigameria backend, never by a public site.
    await expect
      .poll(() => log.translate.length, { timeout: 180_000 })
      .toBeGreaterThan(0);
    const answered = log.translate[log.translate.length - 1];
    expect(answered.status, 'the backend translates the OCR line').toBe(200);
    expect(answered.body.ok).toBe(true);
    expect(answered.body.engine).toBe('aigameria');
    expect(answered.body.text, 'the OCR line is in Persian').toMatch(PERSIAN);
    expect(String(answered.sent.text), 'the OCR engine read the picture').toMatch(
      /RELOAD|WAVE/i
    );

    await expect(page.locator('#live-line')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#live-line')).toHaveText(answered.body.text);
    await expect(page.locator('#live-line')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('#live-frame')).toHaveAttribute('data-picture', 'true');
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
    assertClean(problems);
  });

  test('the display window shows the same line in a second window', async ({ page }) => {
    const { problems } = await openLive(page);

    await page.locator('#live-display').click();
    await expect(page.locator('#sheet-code')).not.toBeEmpty();
    await expect(page.locator('#sheet-address')).toContainText('?sub=');
    const [display] = await Promise.all([
      page.waitForEvent('popup', { timeout: 20_000 }),
      page.locator('#sheet-display-open').click(),
    ]);
    await display.waitForLoadState('domcontentloaded');
    await expect(display.locator('#display-lines')).toBeVisible();
    const code = (await page.locator('#sheet-code').innerText()).trim();
    expect(display.url(), 'the display window is this page with the pair code').toContain(
      `sub=${encodeURIComponent(code)}`
    );
    await page.keyboard.press('Escape');

    const body = await typeLine(page, 'Reload before the wave hits.').then((answer) => answer.body);
    await expect(display.locator('#display-lines .sub-line').first()).toHaveText(body.text, {
      timeout: 20_000,
    });
    await expect(display.locator('#display-lines .sub-src').first()).toHaveText(
      'Reload before the wave hits.'
    );
    await display.close();
    assertClean(problems);
  });

  test('the QR codes read back as the addresses they stand for', async ({ page }) => {
    const problems = watch(page);
    await openPage(page, PAGE);

    // Google TV: the APK address, byte for byte.
    await page.locator('[data-tv-app="google"]').click();
    await expect(page.locator('#sheet .qr')).toBeVisible();
    const apk = (await page.locator('#tv-apk-url').innerText()).trim();
    expect(await readQr(page), 'the Google TV code carries the APK address').toBe(apk);
    await page.keyboard.press('Escape');

    // Samsung and LG: the TV page.
    await page.locator('[data-tv-app="samsung"]').click();
    await expect(page.locator('#sheet .qr')).toBeVisible();
    expect(await readQr(page), 'the Samsung code carries the TV page').toBe(
      'https://aigameria.com/game-sub/tv/'
    );
    await page.keyboard.press('Escape');

    // The second display: a second phone scans it and joins the relay already
    // pointed at this session's code.
    await openLive(page);
    await page.locator('#live-display').click();
    await expect(page.locator('#sheet-code')).not.toBeEmpty();
    const code = (await page.locator('#sheet-code').innerText()).trim();
    const decoded = await readQr(page);
    expect(decoded, 'the display code carries the session code, over the relay').toContain(
      `?sub=${encodeURIComponent(code)}&relay=1&ui=`
    );
    expect(decoded.startsWith(`${new URL(page.url()).origin}/game-sub/`)).toBe(true);
    assertClean(problems);
  });

  test('the TV page gets the very first line of a session over the relay', async ({
    page,
    context,
  }) => {
    const { problems } = await openLive(page, { subtitle: 'relay' });
    await page.locator('#live-display').click();
    await expect(page.locator('#sheet-code')).not.toBeEmpty();
    const code = (await page.locator('#sheet-code').innerText()).trim();

    // The TV opens the page it is meant to open: the same address, in its own
    // browser, with no channel shared with the phone.
    const tv = await context.newPage();
    const tvProblems = watch(tv);
    await openPage(tv, `/game-sub/tv/?code=${encodeURIComponent(code)}`);
    await expect(tv.locator('#status')).toHaveAttribute('data-state', 'on', { timeout: 20_000 });
    await page.keyboard.press('Escape');

    // The first line is the one that was lost before: the link was still opening.
    const body = await typeLine(page, 'Reload before the wave hits.').then((answer) => answer.body);
    await expect(tv.locator('#lines .line').first()).toHaveText(body.text, { timeout: 20_000 });
    await expect(tv.locator('#lines .src').first()).toHaveText('Reload before the wave hits.');
    await tv.close();
    assertClean(problems);
    assertClean(tvProblems);
  });

  test('the Share screen button is the browser\'s own screen and stops cleanly', async ({
    page,
  }) => {
    const { problems } = await openLive(page);
    await expect(page.locator('#live-share')).toBeEnabled();
    await page.locator('#live-share').click();

    // With a fake display in the test browser the page gets a real stream; a
    // browser that refuses says so instead, and the test accepts only those two.
    await expect
      .poll(
        async () => {
          const picture = await page.locator('#live-frame').getAttribute('data-picture');
          if (picture === 'true') return 'picture';
          const notice = (await page.locator('#live-meter').innerText()).trim();
          if (/refused|closed/i.test(notice)) return 'refused';
          return 'waiting';
        },
        { timeout: 30_000 }
      )
      .toMatch(/^(picture|refused)$/);
    if ((await page.locator('#live-frame').getAttribute('data-picture')) === 'true') {
      await expect(page.locator('#live-video')).toBeVisible();
      await expect(page.locator('#live-share')).toHaveText('Stop reading');
      await page.locator('#live-share').click();
      await expect(page.locator('#live-frame')).toHaveAttribute('data-picture', 'false');
      await expect(page.locator('#live-share')).toHaveText('Share screen');
    }
    assertClean(problems);
  });

  test('the backend\'s own voice speaks a translated line', async ({ page }) => {
    const { problems, log } = await openLive(page, { voice: 'device' });
    const { body } = await typeLine(page, 'Reload before the wave hits.');
    await expect(page.locator('#type-speak')).toBeVisible();

    const said = page.waitForResponse(
      (response) =>
        response.url().includes('/aigameria-ai/api/v1/say') &&
        response.request().method() === 'POST',
      { timeout: 90_000 }
    );
    await page.locator('#type-speak').click();
    const answer = await said;
    expect(answer.status(), 'the backend answers with its voice').toBe(200);
    expect(answer.headers()['content-type'] || '', 'the answer is audio').toContain('audio/');
    expect(answer.headers()['x-aigameria-voice'] || '', 'the backend names its own voice').not.toBe('');

    const sent = answer.request().postDataJSON();
    expect(sent.text).toBe(body.text);
    expect(sent.language).toBe('fa');

    // No refusal is shown: the note stays clear while the voice is played, or
    // the device's own voice takes over quietly.
    await page.waitForTimeout(1500);
    await expect(page.locator('#type-note')).not.toHaveClass(/\berror\b/);
    await expect.poll(() => log.say.length, { timeout: 10_000 }).toBe(1);
    assertClean(problems);
    expect(log.publicTranslators, 'no public translation site is called').toEqual([]);
  });
});
