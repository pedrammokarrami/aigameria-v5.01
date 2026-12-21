const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { FIXTURES, watch, stored, openPage, openLive, assertClean, evidence } = require('./helpers');

// Automated P1 wiring evidence in real browsers. These tests stub the browser
// APIs a phone provides (microphone recorder, audio element, speech synthesis,
// native screen bridge) and route the backend calls they exercise, so they prove
// the page's wiring and never claim physical-device or real-microphone evidence.

const PERSIAN = 'قبل از رسیدن موج، خشاب را عوض کن.';
const MACHINE = 'ترجمهٔ ماشینی';
const RECOVERED = 'به دشمن شلیک کن!';

const api = (name) => `**/aigameria-ai/api/v1/${name}*`;

function json(route, body) {
  return route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function installVoice(page) {
  await page.addInitScript(() => {
    const state = { streams: 0, stopped: 0, recorders: 0, deny: false };
    window.__voice = state;
    const devices = navigator.mediaDevices || {};
    devices.getUserMedia = async () => {
      if (state.deny) throw new DOMException('denied', 'NotAllowedError');
      state.streams += 1;
      return { getTracks: () => [{ stop() { state.stopped += 1; } }] };
    };
    try {
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: devices });
    } catch (error) {
      /* the existing mediaDevices object was already patched */
    }
    class FakeMediaRecorder extends EventTarget {
      constructor(stream, options) {
        super();
        this.stream = stream;
        this.mimeType = (options && options.mimeType) || 'audio/webm';
        this.state = 'inactive';
        state.recorders += 1;
      }
      static isTypeSupported(type) {
        return String(type).startsWith('audio/webm') || String(type).startsWith('audio/mp4');
      }
      start() {
        this.state = 'recording';
      }
      stop() {
        if (this.state === 'inactive') return;
        this.state = 'inactive';
        const data = new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], { type: this.mimeType });
        this.dispatchEvent(new MessageEvent('dataavailable', { data }));
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
  });
}

async function installOutput(page) {
  await page.addInitScript(() => {
    window.__audio = { created: 0, plays: 0, pauses: 0, autoEnd: false, last: null };
    class FakeAudio extends EventTarget {
      constructor(url) {
        super();
        this._src = url;
        this.paused = true;
        window.__audio.created += 1;
        window.__audio.last = this;
      }
      get src() {
        return this._src;
      }
      set src(value) {
        this._src = value;
        if (value === '') this.paused = true;
      }
      play() {
        this.paused = false;
        window.__audio.plays += 1;
        if (window.__audio.autoEnd) setTimeout(() => this.dispatchEvent(new Event('ended')), 40);
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
        window.__audio.pauses += 1;
      }
    }
    window.Audio = FakeAudio;

    window.__speech = { spoken: [], canceled: 0, paused: 0, resumed: 0 };
    class FakeUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
        this.voice = null;
      }
    }
    window.SpeechSynthesisUtterance = FakeUtterance;
    const synth = {
      speaking: false,
      paused: false,
      getVoices() {
        return [
          { lang: 'fa-IR', name: 'Fake Persian' },
          { lang: 'en-US', name: 'Fake English' },
        ];
      },
      speak(utterance) {
        synth.speaking = true;
        window.__speech.spoken.push({ text: utterance.text, lang: utterance.lang });
      },
      cancel() {
        synth.speaking = false;
        window.__speech.canceled += 1;
      },
      pause() {
        synth.paused = true;
        window.__speech.paused += 1;
      },
      resume() {
        synth.paused = false;
        window.__speech.resumed += 1;
      },
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
    } catch (error) {
      try {
        window.speechSynthesis = synth;
      } catch (inner) {
        /* this browser keeps its own speechSynthesis */
      }
    }
  });
}

async function installNative(page) {
  await page.addInitScript(() => {
    window.__native = { started: 0, stopped: 0 };
    window.PetrosubNative = {
      captureSupported: () => true,
      startCapture: () => {
        window.__native.started += 1;
      },
      stopCapture: () => {
        window.__native.stopped += 1;
      },
    };
  });
}

async function installOnline(page) {
  await page.addInitScript(() => {
    window.__online = localStorage.getItem('audit.online') !== '0';
    try {
      Object.defineProperty(navigator, 'onLine', {
        configurable: true,
        get() {
          return window.__online !== false;
        },
      });
    } catch (error) {
      /* onLine stays the browser's own value */
    }
  });
}

test('voice input: recorded microphone audio reaches the voice route and translates', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await installVoice(page);
  const voiceRequests = [];
  const translateRequests = [];
  let voiceDelay = 0;
  await page.route(api('voice'), async (route) => {
    const request = route.request();
    const body = request.postDataBuffer();
    voiceRequests.push({
      at: Date.now(),
      method: request.method(),
      url: request.url(),
      type: request.headers()['content-type'] || '',
      bytes: body ? body.length : 0,
    });
    if (voiceDelay) await new Promise((resolve) => setTimeout(resolve, voiceDelay));
    await json(route, { ok: true, text: 'Reload before the wave hits.', language: 'en' }).catch(() => {});
  });
  await page.route(api('translate'), async (route) => {
    const sent = route.request().postDataJSON();
    translateRequests.push(sent);
    await json(route, { ok: true, text: PERSIAN, engine: 'aigameria' });
  });
  await stored(page, { target: 'fa', voice: 'off' }, { ocr: 'eng', sound: false, voiceInput: 'en' });
  await openPage(page);
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('READY');

  // 1. The whole recording path: permission, MediaRecorder, voice route, translate.
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'recording');
  await expect(page.locator('#live-meter')).toContainText('Recording your voice');
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-line')).toHaveText(PERSIAN);
  await expect(page.locator('#live-source')).toHaveText('Reload before the wave hits.');
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'idle');
  const first = voiceRequests[0];
  expect(first.method).toBe('POST');
  expect(first.url).toContain('lang=en');
  expect(first.type).toContain('audio/');
  expect(first.bytes).toBeGreaterThan(0);
  expect(translateRequests.length).toBe(1);
  expect(translateRequests[0].text).toBe('Reload before the wave hits.');
  expect(translateRequests[0].source).toBe('en');
  expect(translateRequests[0].target).toBe('fa');
  const streaming = await page.evaluate(() => ({
    streams: window.__voice.streams,
    stopped: window.__voice.stopped,
    recorders: window.__voice.recorders,
  }));
  expect(streaming.recorders).toBeGreaterThan(0);
  expect(streaming.streams).toBe(1);
  expect(streaming.stopped).toBe(1);

  // 2. Cancel while the voice route is still answering: the request is aborted
  // and the voice control returns to idle with the cancel notice.
  voiceDelay = 900;
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'recording');
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'sending');
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'idle');
  await expect(page.locator('#live-meter')).toContainText('Voice cancelled');
  await page.waitForTimeout(1100);
  voiceDelay = 0;

  // 3. Microphone permission refused: the honest reason is shown, not a fake line.
  await page.evaluate(() => {
    window.__voice.deny = true;
  });
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'idle');
  await expect(page.locator('#live-meter')).toContainText('Microphone permission was denied');

  // 4. Persian voice input: the transcription is already the target line.
  await page.evaluate(() => {
    window.__voice.deny = false;
  });
  await stored(page, { target: 'fa', voice: 'off' }, { ocr: 'eng', sound: false, voiceInput: 'fa' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('READY');
  const beforePersian = translateRequests.length;
  const faVoice = [];
  await page.unroute(api('voice'));
  await page.route(api('voice'), async (route) => {
    const request = route.request();
    faVoice.push({ url: request.url(), bytes: (request.postDataBuffer() || Buffer.alloc(0)).length });
    await json(route, { ok: true, text: PERSIAN, language: 'fa' });
  });
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'recording');
  await page.locator('#live-voice').click();
  await expect(page.locator('#live-line')).toHaveText(PERSIAN);
  await expect(page.locator('#live-voice')).toHaveAttribute('data-voice-state', 'idle');
  expect(faVoice.length).toBe(1);
  expect(faVoice[0].url).toContain('lang=fa');
  expect(faVoice[0].bytes).toBeGreaterThan(0);
  expect(translateRequests.length).toBe(beforePersian);

  const data = {
    kind: 'automated-browser-wiring',
    physical: false,
    microphone: 'browser API stub (fake getUserMedia/MediaRecorder); real backend route was routed in the test',
    voiceRequests,
    translateRequests,
    streaming,
    faVoice,
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  evidence(testInfo, 'voice-input', data);
  assertClean(problems);
});

test('voice output: backend audio plays, pauses, resumes, cancels and falls back to the device voice', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  await installOutput(page);
  await installNative(page);
  const translateRequests = [];
  const sayRequests = [];
  let sayMode = 'audio';
  await page.route(api('translate'), async (route) => {
    translateRequests.push(route.request().postDataJSON());
    await json(route, { ok: true, text: PERSIAN, engine: 'aigameria' });
  });
  await page.route(api('say'), async (route) => {
    sayRequests.push(route.request().postDataJSON());
    if (sayMode === 'audio') {
      await route.fulfill({
        status: 200,
        contentType: 'audio/mpeg',
        body: Buffer.from([0xff, 0xfb, 0x90, 0x64, 0x00]),
      });
    } else {
      await route.fulfill({ status: 200, contentType: 'text/plain', body: 'no audio here' });
    }
  });
  await openLive(page, { target: 'fa', voice: 'on' }, { ocr: 'eng', sound: false, voiceInput: 'en' });

  // 1. Backend audio: /say answers audio/mpeg and the Audio element plays it.
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill('Reload before the wave hits.');
  await page.locator('#type-run').click();
  await expect(page.locator('#type-line')).toHaveText(PERSIAN);
  await expect(page.locator('#type-speak')).toBeVisible();
  await page.locator('#type-speak').click();
  await expect.poll(() => page.evaluate(() => window.__audio.plays)).toBe(1);
  expect(sayRequests.length).toBe(1);
  expect(sayRequests[0].text).toBe(PERSIAN);
  expect(sayRequests[0].language).toBe('fa');
  const afterPlay = await page.evaluate(() => ({
    created: window.__audio.created,
    plays: window.__audio.plays,
    paused: window.__audio.last ? window.__audio.last.paused : null,
  }));
  expect(afterPlay.created).toBe(1);
  expect(afterPlay.paused).toBe(false);
  await page.locator('#sheet-close').click();

  // 2. Pause/resume speech through the live controls while a capture session is
  // active (the app's own native screen bridge is stubbed, no screen is shared).
  await page.locator('#live-share').click();
  await expect(page.locator('#live-status')).toHaveText('LISTENING');
  await page.locator('#live-pause').click();
  await expect(page.locator('#live-status')).toHaveText('PAUSED');
  await expect
    .poll(() =>
      page.evaluate(() => ({
        paused: window.__audio.last ? window.__audio.last.paused : null,
        pauses: window.__audio.pauses,
      }))
    )
    .toEqual({ paused: true, pauses: 1 });
  await page.locator('#live-pause').click();
  await expect(page.locator('#live-status')).toHaveText('LISTENING');
  await expect.poll(() => page.evaluate(() => window.__audio.plays)).toBe(2);
  const afterResume = await page.evaluate(() => ({
    paused: window.__audio.last ? window.__audio.last.paused : null,
    plays: window.__audio.plays,
    native: window.__native.started,
  }));
  expect(afterResume.paused).toBe(false);
  expect(afterResume.native).toBe(1);

  // 3. Leaving the live screen cancels playback and releases the audio URL.
  await page.locator('#live-exit').click();
  await expect(page.locator('#live')).toBeHidden();
  const afterExit = await page.evaluate(() => ({
    src: window.__audio.last ? window.__audio.last.src : null,
    paused: window.__audio.last ? window.__audio.last.paused : null,
    pauses: window.__audio.pauses,
    nativeStopped: window.__native.stopped,
  }));
  expect(afterExit.src).toBe('');
  expect(afterExit.paused).toBe(true);
  expect(afterExit.pauses).toBeGreaterThanOrEqual(2);
  expect(afterExit.nativeStopped).toBe(1);

  // 4. Backend voice unavailable (a non-audio answer): the device's Persian
  // speechSynthesis voice takes over, with no claim of a Persian backend voice.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  sayMode = 'text';
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('READY');
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill('Reload before the wave hits.');
  await page.locator('#type-run').click();
  await expect(page.locator('#type-line')).toHaveText(PERSIAN);
  await page.locator('#type-speak').click();
  await expect.poll(() => page.evaluate(() => window.__speech.spoken.length)).toBe(1);
  const fallback = await page.evaluate(() => ({
    spoken: window.__speech.spoken,
    canceled: window.__speech.canceled,
    audioCreated: window.__audio.created,
  }));
  expect(fallback.spoken[0].text).toBe(PERSIAN);
  expect(fallback.spoken[0].lang).toMatch(/^fa/i);
  expect(fallback.audioCreated).toBe(0);

  const data = {
    kind: 'automated-browser-wiring',
    physical: false,
    audio: 'browser Audio element stub; backend /say answer was routed in the test',
    speechSynthesis: 'browser speechSynthesis stub; no real speech engine was heard',
    sayMode: 'audio then non-audio fallback',
    translateRequests,
    sayRequests,
    afterPlay,
    afterResume,
    afterExit,
    fallback,
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  evidence(testInfo, 'voice-output', data);
  assertClean(problems);
});

test('offline outbox: queued lines survive a reload, de-duplicate and recover once', async ({ page }, testInfo) => {
  test.setTimeout(150_000);
  const problems = watch(page);
  await installOnline(page);
  await installNative(page);
  const translateRequests = [];
  let mode = 'ok';
  await page.route(api('translate'), async (route) => {
    const sent = route.request().postDataJSON();
    translateRequests.push(sent);
    if (mode === 'fail') {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'service unavailable' }),
      });
      return;
    }
    const text = String(sent.text || '').startsWith('Fire') ? RECOVERED : MACHINE;
    await json(route, { ok: true, text, engine: 'aigameria' });
  });
  await openLive(page, { target: 'fa', voice: 'off' }, { ocr: 'eng', sound: false, voiceInput: 'en' });
  const queued = () => page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.outbox') || '[]'));

  // 1. Offline: the line is queued locally, not sent, and said to be queued.
  await page.evaluate(() => {
    localStorage.setItem('audit.online', '0');
    window.__online = false;
    window.dispatchEvent(new Event('offline'));
  });
  await expect(page.locator('#live-status')).toHaveText('OFFLINE');
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill('Reload before the wave hits.');
  await page.locator('#type-run').click();
  await expect(page.locator('#type-note')).toContainText('1 line(s) queued');
  expect((await queued()).length).toBe(1);
  expect(await page.locator('#type-input').inputValue()).toBe('Reload before the wave hits.');
  expect(translateRequests.length).toBe(0);
  await expect(page.locator('#live-status')).toHaveText('OFFLINE');

  // 2. The same line queued twice is stored once.
  await page.locator('#type-run').click();
  await expect(page.locator('#type-note')).toContainText('1 line(s) queued');
  expect((await queued()).length).toBe(1);
  expect(translateRequests.length).toBe(0);

  // 3. A reload keeps the queue and the screen still says OFFLINE.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('OFFLINE');
  expect((await queued()).length).toBe(1);
  expect((await queued())[0].text).toBe('Reload before the wave hits.');

  // 4. Reconnect: the queued line is sent once, removed and recovered on screen.
  mode = 'ok';
  await page.evaluate(() => {
    localStorage.setItem('audit.online', '1');
    window.__online = true;
    window.dispatchEvent(new Event('online'));
  });
  await expect(page.locator('#live-line')).toHaveText(MACHINE, { timeout: 20_000 });
  await expect(page.locator('#live-meter')).toContainText('1 queued line(s) recovered');
  await expect(page.locator('#live-status')).toHaveText('READY');
  await expect.poll(async () => (await queued()).length).toBe(0);
  expect(translateRequests.length).toBe(1);
  expect(translateRequests[0].text).toBe('Reload before the wave hits.');

  // 5. A failed flush keeps the item for the next reconnect, without losing it.
  await page.evaluate(() => {
    localStorage.setItem('audit.online', '0');
    window.__online = false;
    window.dispatchEvent(new Event('offline'));
  });
  await expect(page.locator('#live-status')).toHaveText('OFFLINE');
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill('Fire at the enemy!');
  await page.locator('#type-run').click();
  await expect(page.locator('#type-note')).toContainText('1 line(s) queued');
  expect((await queued()).length).toBe(1);
  await page.locator('#sheet-close').click();
  mode = 'fail';
  await page.evaluate(() => {
    localStorage.setItem('audit.online', '1');
    window.__online = true;
    window.dispatchEvent(new Event('online'));
  });
  await expect.poll(() => translateRequests.length, { timeout: 15_000 }).toBe(2);
  await page.waitForTimeout(400);
  expect((await queued()).length).toBe(1);
  expect((await queued())[0].text).toBe('Fire at the enemy!');

  // 6. The next reconnect sends it once and shows the recovered line.
  mode = 'ok';
  await page.evaluate(() => {
    window.dispatchEvent(new Event('online'));
  });
  await expect(page.locator('#live-line')).toHaveText(RECOVERED, { timeout: 20_000 });
  await expect(page.locator('#live-meter')).toContainText('1 queued line(s) recovered');
  await expect.poll(async () => (await queued()).length).toBe(0);
  expect(translateRequests.length).toBe(3);
  expect(translateRequests[2].text).toBe('Fire at the enemy!');

  const rawBadSameOrigin = problems.bad.slice();
  problems.bad = problems.bad.filter((line) => !/^503 /.test(line));
  const data = {
    kind: 'automated-browser-wiring',
    physical: false,
    network: 'navigator.onLine driven by the test; backend translate route was routed in the test',
    translateRequests,
    queuedAfterRecovery: 0,
    intentional503: rawBadSameOrigin.filter((line) => /^503 /.test(line)),
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  evidence(testInfo, 'outbox-recovery', data);
  assertClean(problems);
});

test('translation correction: a saved correction is used before the backend and can be removed', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const problems = watch(page);
  const translateRequests = [];
  await page.route(api('translate'), async (route) => {
    translateRequests.push(route.request().postDataJSON());
    await json(route, { ok: true, text: MACHINE, engine: 'aigameria' });
  });
  await openLive(page, { target: 'fa', voice: 'off' }, { ocr: 'eng', sound: false, voiceInput: 'en' });
  const source = 'Reload before the wave hits.';
  const storedCorrections = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('petrosub.corrections') || '{}'));

  // 1. The backend translation is shown first.
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill(source);
  await page.locator('#type-run').click();
  await expect(page.locator('#type-line')).toHaveText(MACHINE);
  expect(translateRequests.length).toBe(1);
  await page.locator('#sheet-close').click();

  // 2. Correcting the latest line stores the visitor's wording and shows it.
  await page.locator('#live-correct').click();
  await expect(page.locator('#sheet-title')).toHaveText('Correct the translation');
  await expect(page.locator('#correct-input')).toHaveValue(MACHINE);
  await expect(page.locator('#sheet-body .live__src')).toHaveText(source);
  await page.locator('#correct-input').fill(PERSIAN);
  await page.locator('#correct-save').click();
  await expect(page.locator('#correct-note')).toContainText('Correction saved for this line');
  await expect(page.locator('#live-line')).toHaveText(PERSIAN);
  const saved = await storedCorrections();
  expect(Object.keys(saved).length).toBe(1);
  expect(Object.values(saved)[0].text).toBe(PERSIAN);
  expect(Object.values(saved)[0].source).toBe(source);
  await page.locator('#sheet-close').click();

  // 3. The same source line now uses the correction without calling the backend.
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill(source);
  await page.locator('#type-run').click();
  await expect(page.locator('#type-line')).toHaveText(PERSIAN);
  expect(translateRequests.length).toBe(1);
  await page.locator('#sheet-close').click();

  // 4. Removing the correction makes the next translation use the backend again.
  await page.locator('#live-correct').click();
  await page.locator('#correct-reset').click();
  await expect(page.locator('#correct-note')).toContainText('Correction removed');
  expect(Object.keys(await storedCorrections()).length).toBe(0);
  await page.locator('#sheet-close').click();
  await page.locator('#live-type').click();
  await page.locator('#type-input').fill(source);
  await page.locator('#type-run').click();
  await expect(page.locator('#type-line')).toHaveText(MACHINE);
  expect(translateRequests.length).toBe(2);
  await page.locator('#sheet-close').click();

  // 5. The key includes source, source language and target, so another language
  // never borrows this correction.
  const keyed = await page.evaluate(async () => {
    const module = await import('/game-sub/src/subtitle/corrections.js');
    const data = new Map();
    const storage = {
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem: (key, value) => data.set(key, value),
    };
    const store = module.createCorrections({ storage });
    const source = 'Reload before the wave hits.';
    const saved = store.remember(source, 'درست', { sourceLang: 'en', target: 'fa' });
    const same = store.get(source, { sourceLang: 'en', target: 'fa' });
    const otherLang = store.get(source, { sourceLang: 'fa', target: 'fa' });
    const otherTarget = store.get(source, { sourceLang: 'en', target: 'en' });
    const forgotten = store.forget(source, { sourceLang: 'en', target: 'fa' });
    const after = store.get(source, { sourceLang: 'en', target: 'fa' });
    return {
      saved,
      same: same ? same.text : null,
      otherLang,
      otherTarget,
      forgotten,
      after,
      count: store.all().length,
    };
  });
  expect(keyed.saved).toBe(true);
  expect(keyed.same).toBe('درست');
  expect(keyed.otherLang).toBe(null);
  expect(keyed.otherTarget).toBe(null);
  expect(keyed.forgotten).toBe(true);
  expect(keyed.after).toBe(null);
  expect(keyed.count).toBe(0);

  const data = {
    kind: 'automated-browser-wiring',
    physical: false,
    backend: 'translate route was routed in the test; correction precedence is the page code under test',
    translateRequests,
    savedCorrections: Object.keys(saved).length,
    keyed,
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  evidence(testInfo, 'translation-correction', data);
  assertClean(problems);
});

test('OCR frame metadata: real fixture lines keep their position and a still frame is not re-translated', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const problems = watch(page);
  const fixture = path.join(FIXTURES, 'clean-large.png');
  if (!fs.existsSync(fixture)) {
    evidence(testInfo, 'p1-automated', {
      kind: 'automated-browser-wiring',
      physical: false,
      ocr: 'fixture missing, nothing was read',
      status: 'BLOCKED',
      fixture,
    });
    test.skip(true, 'OCR fixture clean-large.png is missing');
    return;
  }
  await stored(page, { target: 'fa', voice: 'off' }, { ocr: 'eng', sound: false, voiceInput: 'en' });
  await openPage(page);
  const base64 = fs.readFileSync(fixture).toString('base64');
  const result = await page.evaluate(async ({ data }) => {
    const ocr = await import('/game-sub/src/subtitle/ocr.js');
    const text = await import('/game-sub/src/subtitle/text.js');
    const pipeline = await import('/game-sub/src/subtitle/pipeline.js');
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'image/png' });
    const engine = await ocr.createOcrEngine({ lang: 'eng' });
    try {
      const raw = await engine.recognize(blob);
      const frame = text.readFrame(raw);
      const reads = [];
      const pipe = pipeline.createPipeline({
        read: async () => raw,
        translate: async (line) => {
          reads.push(line);
          return { text: `خط ${reads.length}`, engine: 'aigameria', source: 'en', target: 'fa' };
        },
      });
      const first = await pipe.runFrame(blob);
      const items = pipe.getItems();
      const second = await pipe.runFrame(blob);
      return {
        rawLines: Array.isArray(raw.lines) ? raw.lines.length : 0,
        rawText: String(raw.text || '').slice(0, 200),
        lines: frame.lines.map((text) => ({ text })),
        cues: frame.cues.map((cue) => ({
          text: cue.text,
          bbox: cue.bbox || null,
          confidence: cue.confidence,
          uncertain: cue.uncertain,
        })),
        dropped: frame.dropped,
        total: frame.total,
        diagnostics: frame.diagnostics
          ? {
              totalLines: frame.diagnostics.totalLines,
              kept: frame.diagnostics.kept,
              lowConfidence: frame.diagnostics.lowConfidence,
              noise: frame.diagnostics.noise,
              relaxed: frame.diagnostics.relaxed,
              lines: (frame.diagnostics.lines || []).map((line) => ({
                text: line.text,
                bbox: line.bbox || null,
                confidence: line.confidence,
                kept: line.kept,
                reason: line.reason,
              })),
            }
          : null,
        first: {
          status: first.status,
          added: first.added.map((item) => ({
            source: item.source,
            bbox: item.bbox || null,
            confidence: item.confidence,
            uncertain: item.uncertain,
          })),
          cues: first.cues.length,
        },
        items: items.map((item) => ({ source: item.source, bbox: item.bbox || null })),
        second: { status: second.status, added: second.added.length },
        reads: reads.length,
      };
    } finally {
      await engine.terminate();
    }
  }, { data: base64 });

  const boxOk = (box) =>
    Boolean(
      box &&
        Number.isFinite(box.x0) &&
        Number.isFinite(box.y0) &&
        Number.isFinite(box.x1) &&
        Number.isFinite(box.y1) &&
        box.x1 > box.x0 &&
        box.y1 > box.y0 &&
        box.x0 >= 0 &&
        box.y0 >= 0
    );
  const cueBoxes = result.cues.filter((cue) => boxOk(cue.bbox));
  const lineBoxes = (result.diagnostics && result.diagnostics.lines ? result.diagnostics.lines : []).filter(
    (line) => boxOk(line.bbox)
  );
  const itemBoxes = result.items.filter((item) => boxOk(item.bbox));
  const positionKept = result.cues.some(
    (cue, index) =>
      boxOk(cue.bbox) &&
      result.first.added[index] &&
      result.first.added[index].bbox &&
      result.first.added[index].bbox.x0 === cue.bbox.x0 &&
      result.first.added[index].bbox.y0 === cue.bbox.y0 &&
      result.first.added[index].bbox.x1 === cue.bbox.x1 &&
      result.first.added[index].bbox.y1 === cue.bbox.y1
  );

  const data = {
    kind: 'automated-browser-wiring',
    physical: false,
    fixture: path.basename(fixture),
    ocr: 'real Tesseract engine from the served branch page, reading the CI fixture image',
    result,
    checks: {
      rawLines: result.rawLines,
      cues: result.cues.length,
      cueBoxes: cueBoxes.length,
      lineBoxes: lineBoxes.length,
      itemBoxes: itemBoxes.length,
      positionKept,
      firstStatus: result.first.status,
      firstAdded: result.first.added.length,
      secondStatus: result.second.status,
      secondAdded: result.second.added.length,
      translations: result.reads,
    },
    pageErrors: problems.pageErrors,
    consoleErrors: problems.console,
    badSameOrigin: problems.bad,
    failedSameOrigin: problems.failed,
  };
  evidence(testInfo, 'p1-automated', data);

  expect(result.rawLines, 'the fixture image returned no OCR lines').toBeGreaterThan(0);
  expect(result.cues.length, 'the fixture image produced no subtitle cue').toBeGreaterThan(0);
  expect(cueBoxes.length, 'kept cues must carry their position in the frame').toBe(result.cues.length);
  expect(lineBoxes.length, 'kept OCR lines must keep their bounding box').toBeGreaterThan(0);
  expect(itemBoxes.length, 'pipeline items must keep the cue position').toBe(result.items.length);
  expect(positionKept, 'the cue position must survive into the pipeline item').toBe(true);
  expect(result.first.status).toBe('ok');
  expect(result.first.added.length).toBe(result.cues.length);
  expect(result.second.status).toBe('seen');
  expect(result.second.added).toBe(0);
  expect(result.reads, 'a still frame must not be translated twice').toBe(result.first.added.length);
  assertClean(problems);
});
