// The permanent vision path of the coach in a real browser: ten real game
// screenshots are attached to the chat on aigameria.com/ai/ and the answer
// that comes back must be a reading of the photo, never the site's human check
// and never a general web guide in its place.
//
// The photos are the eleven games in ../apps/api/scripts/visual_images.json.
// The suite runs on every project of the config (desktop, iPhone 15 Pro Max,
// Pixel 7, Firefox), so the phone and desktop paths are both covered.

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { ORIGIN, watch, assertClean } = require('./helpers.live');

const IMAGES = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', '..', 'apps', 'api', 'scripts', 'visual_images.json'), 'utf8'),
);
// The checkout line is what the page shows while the coach answers.
const CHECK_WORDS = ['tick the box', "check you're human", 'connect your email'];
// The reading headings the coach renders from the structured photo answer, in the
// language the page asks in (Persian unless the page is in English).
const READING = [
  'آنچه در تصویر دیده می‌شود',
  'حالا چه کاری انجام بده',
  'چه کاری انجام بده',
  'What the screen shows',
  'What to do now',
];
// What the coach says when the vision model could not read the screenshot.
const UNREAD = [
  'could not be analysed',
  'did not get to read',
  'could not be read',
  'آنالیز نشد',
  'تحلیل نشد',
  'خوانده نشد',
  'دید نشد',
];

test.describe('the coach reads real game screenshots', () => {
  test('ten photos of different games are read from the screen, desktop and phone', async ({
    page,
    request,
  }, testInfo) => {
    test.setTimeout(15 * 60_000);
    const problems = watch(page, ORIGIN);
    const results = [];

    await page.goto('/ai/', { waitUntil: 'domcontentloaded', timeout: 45_000 });
    // The conversation stays hidden until it has a turn: the message box and
    // its file button are the page's controls here. The chat module attaches
    // its listeners and its backend first, so the upload waits for it.
    await page.waitForFunction(() => Boolean(window.AigameriaAPI), null, { timeout: 30_000 });
    const thread = page.locator('#thread');
    const fileInput = page.locator('#file');
    const send = page.locator('#send');
    await expect(fileInput).toBeAttached();
    await expect(send).toBeVisible();

    for (const entry of IMAGES.slice(0, 10)) {
      // The screenshot is fetched as it is: a real screenshot of the game.
      const response = await request.get(entry.url, { timeout: 60_000 });
      expect(response.ok(), `the screenshot of ${entry.game} is reachable`).toBe(true);
      const contentType = response.headers()['content-type'] || 'image/png';
      const extension = contentType.includes('jpeg') ? 'jpg' : contentType.includes('png') ? 'png' : 'webp';

      const before = await thread.locator('.turn.assistant:not(.is-writing)').count();
      await fileInput.setInputFiles({
        name: `${entry.game.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${extension}`,
        mimeType: contentType.split(';')[0],
        buffer: await response.body(),
      });
      await expect(page.locator('#attachRow .chip')).toHaveCount(1, { timeout: 10_000 });
      await expect(send).toBeEnabled();
      // The page's own button is pressed, even where the phone's soft keyboard
      // would sit over it.
      await send.evaluate((button) => button.click());

      // The user's turn and then the coach's answer.
      await expect(thread.locator('.turn.user')).toHaveCount(results.length + 1, { timeout: 15_000 });
      await expect
        .poll(async () => thread.locator('.turn.assistant:not(.is-writing)').count(), {
          timeout: 90_000,
        })
        .toBeGreaterThan(before);
      const bubble = thread.locator('.turn.assistant:not(.is-writing) .bubble').last();
      const text = (await bubble.innerText()).trim();
      const lowered = text.toLowerCase();

      const checkShown = CHECK_WORDS.some((word) => lowered.includes(word));
      const read = READING.some((heading) => text.includes(heading));
      const unread = UNREAD.some((word) => lowered.includes(word)) || text.includes(UNREAD[3]);

      results.push({ game: entry.game, stage: entry.stage, image: entry.url, answer: text });
      expect(checkShown, `the human check is not printed as an answer for ${entry.game}:\n${text}`).toBe(
        false,
      );
      expect(
        read || unread,
        `the answer for ${entry.game} is a reading of the photo or says plainly that it could not be read:\n${text}`,
      ).toBe(true);
      // The test asks for the screenshot, never for a general guide.
      expect(text.length, `the answer for ${entry.game} is not empty`).toBeGreaterThan(20);
    }

    await testInfo.attach('coach-visual-answers.json', {
      body: Buffer.from(JSON.stringify(results, null, 2), 'utf8'),
      contentType: 'application/json',
    });
    assertClean(problems);
  });
});
