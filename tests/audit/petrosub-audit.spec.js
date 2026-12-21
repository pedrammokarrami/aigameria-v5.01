const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const {
  ORIGIN,
  PAGE,
  FIXTURES,
  watch,
  record,
  openPage,
  stored,
  openLive,
  assertClean,
  similarity,
  wordRecall,
  persian,
  evidence,
  screenshot,
} = require('./helpers');

const TRANSLATE_PREDICATE = (response) =>
  response.url().includes('/aigameria-ai/api/v1/translate') &&
  response.request().method() === 'POST';

const TRANSLATE_REQUEST = (request) =>
  request.url().includes('/aigameria-ai/api/v1/translate') &&
  request.method() === 'POST';

const TRANSLATION_CASES = [
  {
    text: 'The city never sleeps tonight.',
    reference: 'شهر امشب هرگز نمی‌خوابد.',
    groups: [['شهر'], ['امشب', 'خواب']],
  },
  {
    text: 'Where is the bridge?',
    reference: 'پل کجاست؟',
    groups: [['پل'], ['کجا']],
  },
  {
    text: 'Max Payne is waiting downtown.',
    reference: 'مکس پین در مرکز شهر منتظر است.',
    groups: [['مکس', 'Max'], ['پین', 'Payne'], ['منتظر', 'مرکز']],
  },
  {
    text: 'Do not open the door.',
    reference: 'در را باز نکن.',
    groups: [['در'], ['باز'], ['نکن']],
  },
  {
    text: 'Reload before the wave hits.',
    reference: 'قبل از رسیدن موج، خشاب را عوض کن.',
    groups: [['موج'], ['خشاب', 'پر', 'بار', 'عوض', 'دوباره']],
  },
];

const OCR_CASES = [
  {
    file: 'clean-large.png',
    source: 'controlled: large white text on a dark gradient',
    reference: 'THE CITY NEVER SLEEPS TONIGHT.',
    kind: 'controlled',
  },
  {
    file: 'multiline-small.png',
    source: 'controlled: two small lines on a noisy gradient',
    reference: 'Lieutenant, we have a situation on the bridge and need backup.',
    kind: 'controlled',
  },
  {
    file: 'complex-small.png',
    source: 'controlled: small low-contrast text on a fractal background',
    reference: 'Reload before the wave hits.',
    kind: 'controlled',
  },
  {
    file: 'walking-dead-dialogue.jpg',
    source: 'real game screenshot: Wikimedia, The Walking Dead (Telltale), 428x232',
    reference: 'a neighbor her babysitter just some guy',
    kind: 'real',
  },
];

const OCR_FINAL_NOTICE =
  /(new line translated in|same lines are still on screen|No text was found in that frame|OCR engine did not load|Translation failed for this line|That image could not be read)/i;

function groupHits(text, groups) {
  const haystack = String(text || '').toLowerCase();
  const hits = [];
  for (const group of groups) {
    const hit = group.find((word) => haystack.includes(String(word).toLowerCase()));
    hits.push({ group, hit: hit || null });
  }
  return { hits: hits.filter((row) => row.hit).length, total: groups.length, details: hits };
}

test('architecture, endpoints, external origins and the live page', async ({ page, request }) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  const log = record(page);
  await openPage(page, PAGE);

  const menu = await page.locator('.menu-item').allTextContents();
  const hrefs = await page.locator('.menu-item').evaluateAll((nodes) =>
    nodes.map((node) => ({ action: node.dataset.action, text: node.textContent.trim() }))
  );
  const liveButtons = await page.locator('#live button').evaluateAll((nodes) =>
    nodes.map((node) => ({ id: node.id || '', label: node.textContent.trim().slice(0, 40), disabled: node.disabled }))
  );
  const storageKeys = await page.evaluate(() => Object.keys(localStorage).sort());

  // A real gesture lets the page's own music load; then read every origin it calls.
  await page.locator('[data-action="options"]').click();
  await page.waitForTimeout(1200);
  const externalOrigins = Array.from(log.externalOrigins).sort();
  const endpoints = Array.from(log.endpoints).sort();

  const archive = await request.get('/api/v1/games');
  let archiveBody = null;
  try {
    archiveBody = await archive.json();
  } catch (error) {
    archiveBody = null;
  }
  const archiveCount = Number(
    archiveBody?.data?.count ?? archiveBody?.count ?? archiveBody?.data?.games?.length ?? 0
  ) || 0;
  const archiveFirst = String(
    archiveBody?.data?.games?.[0]?.name ??
      archiveBody?.data?.games?.[0]?.title ??
      archiveBody?.games?.[0]?.name ??
      ''
  );

  const stringsResponse = await request
    .post('/aigameria-ai/api/v1/translate/strings', {
      data: { target: 'de', source: 'en', strings: ['Start', 'Back', 'Settings'] },
      timeout: 90_000,
    })
    .catch((error) => ({ status: () => 0, json: async () => ({ error: String(error?.message || error) }) }));
  let stringsBody = null;
  try {
    stringsBody = await stringsResponse.json();
  } catch (error) {
    stringsBody = null;
  }

  const settingsSheet = await page.locator('#options-menu').isVisible().catch(() => false);
  const data = {
    menu,
    menuHrefs: hrefs,
    liveButtons,
    storageKeys,
    externalOrigins,
    endpoints,
    archive: { status: archive.status(), count: archiveCount, first: archiveFirst },
    interfaceStrings: {
      status: stringsResponse.status(),
      ok: Boolean(stringsBody?.ok),
      count: Array.isArray(stringsBody?.translations) ? stringsBody.translations.length : 0,
      sample: Array.isArray(stringsBody?.translations) ? stringsBody.translations : [],
    },
    optionsVisible: settingsSheet,
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  await screenshot(page, test, 'architecture');
  evidence(test, 'architecture', data);

  expect(menu.length).toBe(7);
  expect(hrefs.map((row) => row.action)).toEqual([
    'start',
    'share',
    'shot',
    'type',
    'history',
    'options',
    'exit',
  ]);
  expect(archive.status()).toBe(200);
  expect(archiveCount).toBeGreaterThan(0);
  assertClean(problems);
});

test('settings and data: real values persist across reload and clear removes them', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await openPage(page, PAGE);
  const webkit = testInfo.project.name === 'iphone-safari';
  const activate = async (locator) => {
    if (webkit) await locator.evaluate((node) => node.click());
    else await locator.click();
  };

  await activate(page.locator('[data-action="options"]'));
  await expect(page.locator('#options-menu')).toBeVisible({ timeout: 10_000 });
  console.log('AUDIT_STEP settings: options menu opened');
  await activate(page.locator('#options-menu [data-action="settings"]'));
  console.log('AUDIT_STEP settings: settings sheet clicked');
  await expect(page.locator('#sheet-title')).toHaveText('Settings');
  console.log('AUDIT_STEP settings: sheet title is Settings');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.v3') || '{}'));

  await page.locator('#sheet [data-set="ocr"]').selectOption('deu');
  await activate(page.locator('#sheet [data-size="l"]'));
  await page.locator('#sheet [data-set="target"]').selectOption('de');
  await activate(page.locator('#sheet [data-sound="off"]'));
  await page.locator('#sheet [data-set="volume"]').fill('0.35');

  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.v3') || '{}')))
    .toMatchObject({
      setup: { lang: 'en', target: 'de', voice: 'off' },
      prefs: { ocr: 'deu', size: 'l', sound: false, volume: 0.35 },
    });
  const changed = await page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.v3') || '{}'));

  await page.reload({ waitUntil: 'domcontentloaded' });
  await activate(page.locator('[data-action="options"]'));
  await expect(page.locator('#options-menu')).toBeVisible({ timeout: 10_000 });
  await activate(page.locator('#options-menu [data-action="settings"]'));
  await expect(page.locator('#sheet-title')).toHaveText('Settings');
  const afterReload = {
    ocr: await page.locator('#sheet [data-set="ocr"]').inputValue(),
    target: await page.locator('#sheet [data-set="target"]').inputValue(),
    size: await page.locator('#sheet [data-size="l"]').getAttribute('aria-pressed'),
    sound: await page.locator('#sheet [data-sound="off"]').getAttribute('aria-pressed'),
    volume: await page.locator('#sheet [data-set="volume"]').inputValue(),
  };
  await screenshot(page, test, 'settings-persisted');

  // WebKit's Playwright pointer click stalls on a button whose handler swaps
  // the whole stage in the same tick; focusing the real button and pressing
  // Enter activates the same handler from a real keyboard event.
  const clearTrigger = webkit ? 'keyboard-enter' : 'pointer';
  if (clearTrigger === 'keyboard-enter') {
    await page.locator('#set-clear').focus();
    await page.keyboard.press('Enter');
  } else {
    await page.locator('#set-clear').click();
  }
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('petrosub.v3')), { timeout: 5000 })
    .toBeNull();
  const afterClear = await page.evaluate(() => localStorage.getItem('petrosub.v3'));
  await expect(page.locator('.menu-item')).toHaveCount(7);
  const data = { before, changed, afterReload, afterClear, clearTrigger, navigationTrigger: webkit ? 'dom-click' : 'pointer' };
  evidence(test, 'settings-storage', data);

  expect(afterReload).toEqual({ ocr: 'deu', target: 'de', size: 'true', sound: 'true', volume: '0.35' });
  expect(afterClear).toBeNull();
  assertClean(problems);
});

test('type a line: real translations, order, names, latency and session history', async ({ page }) => {
  test.setTimeout(240_000);
  const problems = watch(page);
  const log = record(page);
  await openLive(page, {}, { sound: false, voice: 'off' });
  await screenshot(page, test, 'live-ready');

  const results = [];
  for (const item of TRANSLATION_CASES) {
    await page.locator('#live-type').click();
    await expect(page.locator('#type-input')).toBeVisible();
    await page.locator('#type-input').fill(item.text);
    const requestPromise = page.waitForRequest(TRANSLATE_REQUEST, { timeout: 120_000 });
    const responsePromise = page.waitForResponse(TRANSLATE_PREDICATE, { timeout: 120_000 });
    const started = Date.now();
    await page.locator('#type-run').click();
    const request = await requestPromise;
    const response = await responsePromise;
    const elapsed = Date.now() - started;
    let body = null;
    try {
      body = await response.json();
    } catch (error) {
      body = null;
    }
    const sent = request.postDataJSON();
    const rawTarget = String(body?.text || '');
    await expect(page.locator('#type-line')).toBeVisible();
    const target = (await page.locator('#type-line').innerText()).trim();
    const hits = groupHits(target, item.groups);
    results.push({
      source: item.text,
      sent: sent.text,
      reference: item.reference,
      rawTarget,
      target,
      referenceSimilarity: Math.round(similarity(item.reference, target) * 100),
      persian: persian(target),
      status: response.status(),
      engine: body?.engine || '',
      targetLanguage: body?.target || '',
      sourceLanguage: body?.source || '',
      groupHits: hits.hits,
      groupTotal: hits.total,
      groups: hits.details,
      ms: elapsed,
    });
    await page.keyboard.press('Escape');
    await expect(page.locator('#live')).toBeVisible();
  }

  const outputs = results.map((row) => row.target);
  const hardcoded = {
    distinctInputs: new Set(results.map((row) => row.source)).size,
    distinctOutputs: new Set(outputs).size,
    everyOutputHasPersian: results.every((row) => row.persian),
    everyRequestIsTheTypedLine: results.every((row) => row.sent === row.source),
    requestsSeen: log.translateRequests.length,
    responsesSeen: log.translateResponses.length,
  };

  await page.locator('#live-history').click();
  await expect(page.locator('#hist')).toBeVisible();
  const historyCount = await page.locator('#hist .hist').count();
  const firstSource = historyCount ? (await page.locator('#hist .hist__src').first().innerText()).trim() : '';
  const firstTarget = historyCount ? (await page.locator('#hist .hist__line').first().innerText()).trim() : '';
  await screenshot(page, test, 'history');
  await page.locator('#hist-clear').click();
  await expect(page.locator('#live')).toBeVisible();
  const afterClear = await page.locator('#live-history').click().then(async () => {
    await expect(page.locator('#hist')).toBeVisible();
    return page.locator('#hist .hist').count();
  });
  await page.keyboard.press('Escape');

  // Leaving live discards the session history; a new live screen starts empty.
  await page.locator('#live-exit').click();
  await expect(page.locator('.menu-item')).toHaveCount(7);
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await page.locator('#live-history').click();
  const afterReopen = await page.locator('#hist .hist').count();
  await page.keyboard.press('Escape');

  const data = {
    results,
    hardcoded,
    history: { count: historyCount, firstSource, firstTarget, afterClear, afterReopen },
    engineValues: Array.from(new Set(results.map((row) => row.engine))),
    latenciesMs: results.map((row) => row.ms),
  };
  evidence(test, 'type-line-translation', data);

  expect(results.every((row) => row.status === 200), 'every backend translation answers 200').toBe(true);
  expect(results.every((row) => row.engine === 'aigameria'), 'the engine names the Aigameria backend').toBe(true);
  expect(results.every((row) => row.targetLanguage === 'fa'), 'the target is Persian').toBe(true);
  expect(results.every((row) => row.persian), 'every output is in Persian script').toBe(true);
  expect(hardcoded.everyRequestIsTheTypedLine).toBe(true);
  expect(hardcoded.distinctInputs).toBe(TRANSLATION_CASES.length);
  expect(hardcoded.distinctOutputs).toBeGreaterThan(1);
  expect(historyCount).toBe(TRANSLATION_CASES.length);
  expect(firstSource).toBe(TRANSLATION_CASES[TRANSLATION_CASES.length - 1].text);
  expect(firstTarget).toBe(results[results.length - 1].target);
  expect(afterClear).toBe(0);
  expect(afterReopen).toBe(0);
  assertClean(problems);
});

test('OCR of real and controlled images, translation and duplicate prevention', async ({ page }, testInfo) => {
  test.setTimeout(360_000);
  const problems = watch(page);
  const log = record(page);
  await stored(page, { target: 'fa' }, { ocr: 'eng', sound: false, voice: 'off' });
  await openPage(page);

  const results = [];
  let first = true;
  for (const item of OCR_CASES) {
    const file = path.join(FIXTURES, item.file);
    if (!fs.existsSync(file)) {
      results.push({ ...item, status: 'BLOCKED', reason: 'fixture missing' });
      continue;
    }
    if (!first) await expect(page.locator('#live')).toBeVisible();
    // The first image uses the visible menu/file-chooser door; after a picture is
    // drawn the placeholder (and its shot button) is hidden, so later images in
    // the same live session go through the same hidden input the button opens.
    let chooser = null;
    if (first) {
      const chooserPromise = page.waitForEvent('filechooser', { timeout: 20_000 });
      await page.locator('[data-action="shot"]').click();
      chooser = await chooserPromise;
    }
    const shotVisible = await page.locator('#live-shot').isVisible();
    const beforeNotice = (await page.locator('#live-meter').innerText()).trim();
    const requestStart = log.translateRequests.length;
    const responseStart = log.translateResponses.length;
    const started = Date.now();
    if (chooser) await chooser.setFiles(file);
    else await page.locator('#live-file').setInputFiles(file);
    await expect
      .poll(
        async () => {
          const text = (await page.locator('#live-meter').innerText()).trim();
          return OCR_FINAL_NOTICE.test(text) && text !== beforeNotice ? 'done' : 'waiting';
        },
        { timeout: 150_000, intervals: [250, 500, 1000] }
      )
      .toBe('done');
    await expect
      .poll(() => log.translateResponses.length, { timeout: 10_000, intervals: [100, 250] })
      .toBe(log.translateRequests.length)
      .catch(() => {});
    const frameMs = Date.now() - started;
    const notice = (await page.locator('#live-meter').innerText()).trim();
    const diagnostics = await page.evaluate(() => {
      const live = document.querySelector('#live');
      let lines = [];
      try {
        lines = JSON.parse(live?.dataset.ocrDiagnostics || '{}').lines || [];
      } catch (error) {
        lines = [];
      }
      return {
        confidence: Number(live?.dataset.ocrConfidence || 0),
        kept: Number(live?.dataset.ocrKept || 0),
        dropped: Number(live?.dataset.ocrDropped || 0),
        lines: lines.map((line) => ({
          text: line.text,
          confidence: line.confidence,
          words: line.words,
          goodWords: line.goodWords,
          kept: line.kept,
          reason: line.reason,
        })),
      };
    });
    first = false;
    const frameRequests = log.translateRequests.slice(requestStart);
    const frameResponses = log.translateResponses.slice(responseStart);
    const sentTexts = frameRequests.map((row) => String(row.sent?.text ?? '')).filter(Boolean);
    const targets = frameResponses.map((row) => String(row.body?.text ?? '')).filter(Boolean);
    const ocrText = sentTexts.join(' ');
    const target = targets.join(' ');
    const recall = wordRecall(item.reference, ocrText);
    const status = frameResponses.length
      ? frameResponses.every((row) => row.status === 200)
        ? 200
        : frameResponses.find((row) => row.status !== 200)?.status ?? null
      : null;
    const engines = Array.from(new Set(frameResponses.map((row) => row.body?.engine).filter(Boolean))).join(',');
    const cueLatenciesMs = frameRequests.map((row, index) =>
      frameResponses[index] ? frameResponses[index].at - row.at : null
    );
    results.push({
      ...item,
      shotVisible,
      picker: chooser ? 'filechooser' : 'hidden-input',
      ocrText,
      ocrCues: sentTexts.length,
      ocrCharAccuracy: Math.round(similarity(item.reference, ocrText) * 100),
      ocrWordRecall: Math.round(recall.ratio * 100),
      ocrWordsFound: recall.found,
      ocrWordsTotal: recall.total,
      ocrWordsMissing: recall.missing,
      target,
      translationStatus: status,
      translationEngine: engines,
      translationPersian: targets.length > 0 && persian(target),
      notice,
      ms: frameMs,
      cueLatenciesMs,
      ocrConfidence: diagnostics.confidence,
      ocrKept: diagnostics.kept,
      ocrDropped: diagnostics.dropped,
      ocrLines: diagnostics.lines,
    });
  }

  // The same still image again must not be translated a second time.
  let duplicate = { prevented: null, notice: '' };
  const clean = path.join(FIXTURES, 'clean-large.png');
  if (fs.existsSync(clean)) {
    const beforeNotice = (await page.locator('#live-meter').innerText()).trim();
    const requestStart = log.translateRequests.length;
    const responseStart = log.translateResponses.length;
    const shotVisibleAtRepeat = await page.locator('#live-shot').isVisible();
    const started = Date.now();
    await page.locator('#live-file').setInputFiles(clean);
    await expect
      .poll(
        async () => {
          if (log.translateRequests.length > requestStart) return 'request';
          const text = (await page.locator('#live-meter').innerText()).trim();
          return OCR_FINAL_NOTICE.test(text) && text !== beforeNotice ? 'notice' : 'waiting';
        },
        { timeout: 60_000, intervals: [250, 500, 1000] }
      )
      .not.toBe('waiting')
      .catch(() => {});
    await page.waitForTimeout(1000);
    const againRequests = log.translateRequests.slice(requestStart);
    const againResponses = log.translateResponses.slice(responseStart);
    const notice = (await page.locator('#live-meter').innerText()).trim();
    duplicate = {
      prevented: againRequests.length === 0,
      requests: againRequests.length,
      sent: againRequests.map((row) => String(row.sent?.text ?? '')),
      responses: againResponses.map((row) => ({ status: row.status, text: String(row.body?.text ?? '') })),
      notice,
      shotVisibleAtRepeat,
      picker: 'hidden-input',
      ms: Date.now() - started,
    };
  }

  await screenshot(page, test, 'ocr-last-frame');
  const data = {
    images: results,
    duplicate,
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
  };
  evidence(test, 'ocr-images', data);

  const controlled = results.filter((row) => row.kind === 'controlled');
  expect(controlled.length).toBe(3);
  for (const row of controlled) {
    expect(row.status, `${row.file} was not blocked`).not.toBe('BLOCKED');
    expect(row.translationStatus, `${row.file} translation answers 200`).toBe(200);
    expect(row.translationEngine).toBe('aigameria');
    expect(row.translationPersian, `${row.file} translation is Persian`).toBe(true);
  }
  const real = results.find((row) => row.kind === 'real');
  expect(real, 'the real game screenshot must be present in the evidence').toBeTruthy();
  expect(real.status, 'the real game screenshot was not blocked').not.toBe('BLOCKED');
  expect(real.ocrWordRecall, 'real screenshot word recall improves over the 14% baseline').toBeGreaterThanOrEqual(35);
  expect(real.ocrCharAccuracy, 'real screenshot char accuracy improves over the 23% baseline').toBeGreaterThanOrEqual(30);
  expect(duplicate.prevented, 'the same still image was not translated twice').toBe(true);
  assertClean(problems);
});

test('screen capture: real getDisplayMedia, frames, pause and resume', async ({ page }) => {
  test.setTimeout(150_000);
  const problems = watch(page);
  const log = record(page);
  await openLive(page, {}, { sound: false, voice: 'off' });
  const enabled = await page.locator('#live-share').isEnabled();
  if (!enabled) {
    const notice = (await page.locator('#live-meter').innerText()).trim();
    const data = { status: 'BLOCKED', reason: 'screen capture API not offered in this browser', notice };
    await screenshot(page, test, 'capture-blocked');
    evidence(test, 'screen-capture', data);
    return;
  }

  const started = Date.now();
  await page.locator('#live-share').click();
  const outcome = await expect
    .poll(
      async () => {
        const picture = await page.locator('#live-frame').getAttribute('data-picture');
        if (picture === 'true') return 'picture';
        const notice = (await page.locator('#live-meter').innerText()).trim();
        if (/refused|closed|needs https|Screen sharing was|اشتراک/i.test(notice)) return 'refused';
        return 'waiting';
      },
      { timeout: 25_000 }
    )
    .toMatch(/^(picture|refused)$/)
    .then(async () => {
      const picture = await page.locator('#live-frame').getAttribute('data-picture');
      return picture === 'true' ? 'picture' : 'refused';
    });
  const startMs = Date.now() - started;
  if (outcome === 'refused') {
    const notice = (await page.locator('#live-meter').innerText()).trim();
    const data = {
      status: 'BLOCKED',
      reason: 'the browser refused or closed the screen capture',
      notice,
      startMs,
    };
    await screenshot(page, test, 'capture-refused');
    evidence(test, 'screen-capture', data);
    return;
  }

  await page.waitForTimeout(1200);
  const picture = {
    dataPicture: await page.locator('#live-frame').getAttribute('data-picture'),
    videoVisible: await page.locator('#live-video').isVisible(),
    videoSize: await page.locator('#live-video').evaluate((video) => ({
      width: video.videoWidth,
      height: video.videoHeight,
    })),
    status: await page.locator('#live-status').getAttribute('data-state'),
    shareLabel: (await page.locator('#live-share').innerText()).trim(),
  };
  const pause = { enabled: await page.locator('#live-pause').isEnabled() };
  if (pause.enabled) {
    await page.locator('#live-pause').click();
    await expect(page.locator('#live-status')).toHaveAttribute('data-state', 'paused');
    pause.state = await page.locator('#live-status').getAttribute('data-state');
    pause.label = (await page.locator('#live-pause').innerText()).trim();
    await page.waitForTimeout(600);
    await page.locator('#live-pause').click();
    await expect(page.locator('#live-status')).not.toHaveAttribute('data-state', 'paused');
    pause.resumedState = await page.locator('#live-status').getAttribute('data-state');
    pause.resumedLabel = (await page.locator('#live-pause').innerText()).trim();
  }
  const translationsDuringCapture = log.translateRequests.length;
  await page.waitForTimeout(1200);
  await page.locator('#live-share').click();
  await expect(page.locator('#live-frame')).toHaveAttribute('data-picture', 'false');
  const afterStop = {
    status: await page.locator('#live-status').getAttribute('data-state'),
    shareLabel: (await page.locator('#live-share').innerText()).trim(),
    notice: (await page.locator('#live-meter').innerText()).trim(),
  };
  await screenshot(page, test, 'screen-capture');

  const data = {
    status: 'PASS',
    outcome: 'getDisplayMedia returned a stream; frames arrived',
    startMs,
    picture,
    pause,
    translationsDuringCapture,
    afterStop,
    fakeSource: 'CI Chromium --use-fake-device-for-media-stream; not a real game screen',
    note: 'The browser capture API is real; the source screen is Chromium\'s fake display in CI.',
  };
  evidence(test, 'screen-capture', data);

  expect(picture.dataPicture).toBe('true');
  expect(picture.videoVisible).toBe(true);
  expect(pause.enabled, 'pause is available during a live capture').toBe(true);
  expect(pause.state).toBe('paused');
  expect(pause.resumedState).not.toBe('paused');
  expect(afterStop.status).not.toBe('reading');
  assertClean(problems);
});

test('display window mirrors a real translated line over BroadcastChannel', async ({ page }) => {
  test.setTimeout(150_000);
  const problems = watch(page);
  await openLive(page, {}, { sound: false, voice: 'off' });
  await page.locator('#live-display').click();
  await expect(page.locator('#sheet-code')).toBeVisible();
  const code = (await page.locator('#sheet-code').innerText()).trim();
  const address = (await page.locator('#sheet-address').innerText()).trim();

  let popup = null;
  const popupPromise = page.waitForEvent('popup', { timeout: 20_000 });
  await page.locator('#sheet-display-open').click();
  popup = await popupPromise;
  await popup.waitForLoadState('domcontentloaded').catch(() => {});
  await expect(popup.locator('#display-lines')).toBeVisible();
  await page.keyboard.press('Escape');

  const line = 'The city never sleeps tonight.';
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill(line);
  const responsePromise = page.waitForResponse(TRANSLATE_PREDICATE, { timeout: 120_000 });
  await page.locator('#type-run').click();
  const response = await responsePromise;
  const body = await response.json();
  const rawTarget = String(body.text || '');
  await expect(popup.locator('#display-lines .sub-line').first()).toBeVisible({ timeout: 20_000 });
  const target = (await popup.locator('#display-lines .sub-line').first().innerText()).trim();
  const shown = {
    source: (await popup.locator('#display-lines .sub-src').first().innerText()).trim(),
    target: (await popup.locator('#display-lines .sub-line').first().innerText()).trim(),
    count: await popup.locator('#display-lines .display__item').count(),
    url: popup.url(),
  };
  await popup.screenshot({ path: path.join(__dirname, 'evidence', `${process.env.AUDIT_PROJECT || test.info().project.name}-display-window.png`) }).catch(() => {});
  await popup.close();
  await page.keyboard.press('Escape');

  const data = {
    status: response.status(),
    code,
    address,
    shown,
    expected: { source: line, target },
    sameLine: shown.target === target && shown.source === line,
    codeInAddress: address.includes(`?sub=${encodeURIComponent(code)}`),
  };
  evidence(test, 'display-window', data);

  expect(response.status()).toBe(200);
  expect(data.codeInAddress).toBe(true);
  expect(data.sameLine).toBe(true);
  expect(shown.count).toBeGreaterThan(0);
  assertClean(problems);
});

test('backend voice: /say answers with real audio', async ({ page, request }) => {
  test.setTimeout(120_000);
  const text = 'Where is the bridge?';
  const started = Date.now();
  const response = await request
    .post('/aigameria-ai/api/v1/say', {
      data: { text, language: 'fa', voice: 'fa-IR-FaridNeural' },
      timeout: 60_000,
    })
    .catch((error) => ({ status: () => 0, headers: () => ({}), body: async () => Buffer.from(String(error?.message || error)) }));
  const elapsed = Date.now() - started;
  const contentType = response.headers()['content-type'] || '';
  const voice = response.headers()['x-aigameria-voice'] || '';
  const bytes = response.body ? (await response.body()).length : 0;
  const data = {
    status: response.status(),
    contentType,
    voice,
    bytes,
    ms: elapsed,
    active: response.status() === 200 && contentType.includes('audio/') && bytes > 1000,
  };
  evidence(test, 'backend-voice', data);
  expect(response.status(), 'the backend voice answers').toBe(200);
  expect(contentType, 'the answer is audio').toContain('audio/');
  expect(bytes).toBeGreaterThan(1000);
});

test('EXIT returns to the Aigameria home page', async ({ page }) => {
  test.setTimeout(60_000);
  await openPage(page, PAGE);
  await page.locator('[data-action="exit"]').click();
  await expect.poll(() => new URL(page.url()).pathname, { timeout: 20_000 }).toBe('/');
  const data = { url: page.url(), pathname: new URL(page.url()).pathname };
  evidence(test, 'exit', data);
  expect(new URL(page.url()).origin).toBe(ORIGIN);
});
