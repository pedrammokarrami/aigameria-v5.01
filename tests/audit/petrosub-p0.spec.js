const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const {
  FIXTURES,
  watch,
  record,
  stored,
  openPage,
  assertClean,
  similarity,
  evidence,
  screenshot,
} = require('./helpers');

const FINAL_NOTICE =
  /(new line translated in|same lines are still on screen|No text was found in that frame|OCR engine did not load|Translation failed for this line|That image could not be read)/i;

async function waitDone(page, log, before, startRequests) {
  await expect
    .poll(
      async () => {
        const text = (await page.locator('#live-meter').innerText()).trim();
        return FINAL_NOTICE.test(text) && text !== before ? 'done' : 'waiting';
      },
      { timeout: 150_000, intervals: [250, 500, 1000] }
    )
    .toBe('done');
  await expect
    .poll(() => log.translateResponses.length, { timeout: 10_000, intervals: [100, 250] })
    .toBe(log.translateRequests.length)
    .catch(() => {});
  return log.translateRequests.length - startRequests;
}

test('repeat screenshot: the shot button stays visible and every image is processed', async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const problems = watch(page);
  const log = record(page);
  await stored(page, { target: 'fa' }, { ocr: 'eng', sound: false, voice: 'off' });
  await openPage(page);

  const cases = ['clean-large.png', 'multiline-small.png', 'complex-small.png'];
  const rows = [];
  let first = true;
  for (let index = 0; index < cases.length; index += 1) {
    const name = cases[index];
    const file = path.join(FIXTURES, name);
    if (!fs.existsSync(file)) {
      rows.push({ file: name, step: index + 1, status: 'BLOCKED', reason: 'fixture missing' });
      continue;
    }
    if (!first) await expect(page.locator('#live')).toBeVisible();
    const before = (await page.locator('#live-meter').innerText()).trim();
    const startRequests = log.translateRequests.length;
    const chooserPromise = page.waitForEvent('filechooser', { timeout: 20_000 });
    if (first) await page.locator('[data-action="shot"]').click();
    else await page.locator('#live-shot').click();
    const chooser = await chooserPromise;
    const shotVisible = await page.locator('#live-shot').isVisible();
    await chooser.setFiles(file);
    const requests = await waitDone(page, log, before, startRequests);
    rows.push({
      file: name,
      step: index + 1,
      status: 'PASS',
      shotVisible,
      picker: 'filechooser',
      requests,
      picture: await page.locator('#live-frame').getAttribute('data-picture'),
      line: (await page.locator('#live-line').innerText()).trim(),
      notice: (await page.locator('#live-meter').innerText()).trim(),
    });
    first = false;
  }

  let history = 0;
  if (rows.some((row) => row.status === 'PASS')) {
    await page.mouse.move(40, 40);
    await page.waitForTimeout(250);
    await page.locator('#live-history').click();
    await expect(page.locator('#hist')).toBeVisible();
    history = await page.locator('#hist .hist').count();
    await page.keyboard.press('Escape');
  }
  await screenshot(page, testInfo, 'repeat-screenshot');
  const data = { rows, history, pageErrors: problems.pageErrors, consoleErrors: problems.console, badSameOrigin: problems.bad };
  evidence(testInfo, 'repeat-screenshot', data);

  expect(rows.length).toBe(cases.length);
  for (const row of rows) {
    expect(row.status, `${row.file} blocked`).toBe('PASS');
    expect(row.shotVisible, `${row.file} shot button must stay visible`).toBe(true);
    expect(row.requests, `${row.file} must be translated`).toBeGreaterThan(0);
    expect(row.picture).toBe('true');
  }
  expect(history).toBeGreaterThanOrEqual(rows.filter((row) => row.status === 'PASS').length);
  assertClean(problems);
});

const CONTEXT_CASES = [
  {
    id: 'reload-weapon',
    source: 'Reload before the wave hits.',
    reference: 'قبل از رسیدن موج، خشاب را عوض کن.',
    expected: ['خشاب'],
    forbidden: ['بارگذاری', 'بارگیری'],
    context: {},
  },
  {
    id: 'fire-weapon',
    source: 'Fire at the enemy!',
    reference: 'به دشمن شلیک کن!',
    expected: ['شلیک'],
    forbidden: ['آتش'],
    previous: 'Take aim with your rifle.',
    context: {},
  },
  {
    id: 'shoot-weapon',
    source: 'Shoot the target!',
    reference: 'به هدف شلیک کن!',
    expected: ['شلیک'],
    forbidden: ['عکس'],
    previous: 'Your gun is loaded.',
    context: {},
  },
  {
    id: 'cover-combat',
    source: 'Take cover!',
    reference: 'سنگر بگیر!',
    expected: ['سنگر'],
    forbidden: ['پوشش', 'جلد', 'کاور'],
    next: 'They are shooting at us.',
    context: {},
  },
  {
    id: 'down-combat',
    source: 'Enemy is down.',
    reference: 'دشمن از پا درآمده است.',
    expected: ['از پا', 'افتاده'],
    forbidden: ['پایین'],
    previous: 'You shot the enemy with your rifle.',
    context: {},
  },
  {
    id: 'charge-combat',
    source: 'Charge the enemy!',
    reference: 'به دشمن حمله کن!',
    expected: ['حمله', 'یورش'],
    forbidden: ['شارژ'],
    previous: 'Your sword is ready.',
    context: {},
  },
  {
    id: 'save-game',
    source: 'Save your game.',
    reference: 'بازی خود را ذخیره کن.',
    expected: ['ذخیره'],
    forbidden: ['نجات'],
    context: {},
  },
  {
    id: 'save-rescue',
    source: 'Save the girl!',
    reference: 'دختر را نجات بده!',
    expected: ['نجات'],
    forbidden: ['ذخیره'],
    context: {},
  },
  {
    id: 'kill-combat',
    source: 'Kill the boss.',
    reference: 'رئیس را بکش.',
    expected: ['بکش', 'کشتن', 'کشته'],
    forbidden: ['قتل', 'کشتار'],
    previous: 'Your weapon is ready.',
    context: {},
  },
  {
    id: 'target-combat',
    source: 'Target the enemy.',
    reference: 'دشمن را هدف بگیر.',
    expected: ['هدف'],
    forbidden: ['مقصد'],
    previous: 'Aim your rifle.',
    context: {},
  },
  {
    id: 'switch-weapon',
    source: 'Switch weapons!',
    reference: 'سلاح را عوض کن!',
    expected: ['عوض', 'تعویض'],
    forbidden: ['کلید', 'سوئیچ'],
    previous: 'Your pistol is empty.',
    context: {},
  },
];

test('translation context: real backend answers corrected with gaming glossary', async ({ page, request }, testInfo) => {
  test.setTimeout(240_000);
  await openPage(page);
  const rows = [];
  for (const item of CONTEXT_CASES) {
    const started = Date.now();
    const response = await request
      .post('/aigameria-ai/api/v1/translate', {
        data: { text: item.source, source: 'en', target: 'fa' },
        headers: { accept: 'application/json' },
        timeout: 60_000,
      })
      .catch((error) => ({ status: () => 0, json: async () => ({ error: String(error?.message || error) }) }));
    let before = '';
    try {
      const body = await response.json();
      before = String(body?.text ?? '');
    } catch (error) {
      before = '';
    }
    const after = await page.evaluate(
      async ({ source, translated, context }) => {
        const module = await import('/game-sub/src/subtitle/translation.js');
        return module.contextualizeTranslation(source, translated, context);
      },
      {
        source: item.source,
        translated: before,
        context: {
          target: 'fa',
          game: 'Generic action game',
          previous: item.previous || '',
          next: item.next || '',
        },
      }
    );
    const beforeSim = Math.round(similarity(item.reference, before) * 100);
    const afterSim = Math.round(similarity(item.reference, after) * 100);
    const expectedFound = item.expected.filter((word) => after.includes(word));
    const forbiddenFound = (item.forbidden || []).filter((word) => after.includes(word));
    rows.push({
      ...item,
      status: response.status(),
      before,
      after,
      beforeSim,
      afterSim,
      beforeSimAfter: afterSim - beforeSim,
      expectedFound,
      forbiddenFound,
      expectedOk: expectedFound.length > 0,
      ms: Date.now() - started,
    });
  }
  const summary = {
    cases: rows.length,
    status200: rows.filter((row) => row.status === 200).length,
    expectedOk: rows.filter((row) => row.expectedOk).length,
    forbiddenClean: rows.filter((row) => row.forbiddenFound.length === 0).length,
    averageBefore: Math.round((rows.reduce((sum, row) => sum + row.beforeSim, 0) / rows.length) * 10) / 10,
    averageAfter: Math.round((rows.reduce((sum, row) => sum + row.afterSim, 0) / rows.length) * 10) / 10,
  };
  evidence(testInfo, 'translation-context', { rows, summary });
  for (const row of rows) {
    expect(row.status, `${row.id} backend status`).toBe(200);
    expect(row.expectedOk, `${row.id} expected glossary word in ${row.after}`).toBe(true);
    expect(row.forbiddenFound, `${row.id} forbidden wrong sense in ${row.after}`).toEqual([]);
  }
  expect(summary.averageAfter, 'context rules do not lower the average reference similarity').toBeGreaterThanOrEqual(
    summary.averageBefore
  );
});
