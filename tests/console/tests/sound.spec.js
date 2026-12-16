// Sound checks: the startup chime is synthesised with the Web Audio API and
// no audio file. These tests prove that the chime is requested, starts its
// oscillators, stays silent when muted, and that a browser without Web Audio
// still boots the console. None of this is a listening test: how a chime
// sounds to a person is NOT TESTED and stays noted as such.

import { test, expect } from '@playwright/test';
import { WALL, watchForProblems } from './helpers.js';

// A fake AudioContext that counts oscillators started. It is installed on
// every navigation and is only a counter, never audio.
async function installFakeAudio(page) {
  await page.addInitScript(() => {
    window.__chimeOscillators = 0;
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    class FakeAudioContext {
      constructor() {
        this.currentTime = 0;
        this.sampleRate = 44100;
        this.state = 'running';
        this.destination = {};
      }
      resume() {
        return Promise.resolve();
      }
      createGain() {
        return { gain: param(), connect() {} };
      }
      createOscillator() {
        return {
          type: 'sine',
          frequency: param(),
          connect() {},
          start() {
            window.__chimeOscillators += 1;
          },
          stop() {},
        };
      }
      createBiquadFilter() {
        return { type: 'lowpass', frequency: { value: 0 }, connect() {} };
      }
      createBuffer(channels, length) {
        return { getChannelData: () => new Float32Array(length) };
      }
      createBufferSource() {
        return { buffer: null, connect() {}, start() {}, stop() {} };
      }
    }
    window.AudioContext = FakeAudioContext;
    window.webkitAudioContext = FakeAudioContext;
  });
}

async function bootWith(page, { consoleId, mute }) {
  await page.goto(`${WALL}?fixtures=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.maker-mark', { timeout: 20_000 });
  await page.evaluate(
    ({ muted }) => {
      try {
        localStorage.setItem('aigameria.console.attract', '0');
        localStorage.setItem('aigameria.console.mute', muted ? '1' : '0');
      } catch (error) {
        /* private mode */
      }
    },
    { muted: mute }
  );
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.maker-mark', { timeout: 20_000 });
  await page.click('.maker-mark[data-maker="sony"]');
  await page.waitForSelector(`.product-mark[data-console="${consoleId}"]`, { timeout: 20_000 });
  await page.click(`.product-mark[data-console="${consoleId}"]`);
  // One click opens the chooser without booting; choosing a model boots.
  await page.waitForSelector('.chooser-panel', { timeout: 20_000 });
  await page.click('.chooser-panel .chooser-chips--model .chooser-chip[data-model]');
  await page.waitForFunction(
    () => {
      const layer = document.getElementById('osLayer');
      return Boolean(layer && !layer.hidden && layer.firstElementChild && document.body.dataset.view === 'os');
    },
    null,
    { timeout: 60_000, polling: 100 }
  );
}

test.describe('the startup chime', () => {
  test('an unmuted boot starts the synthesised chime’s oscillators', async ({ page }) => {
    await installFakeAudio(page);
    await bootWith(page, { consoleId: 'ps2', mute: false });
    const started = await page.evaluate(() => window.__chimeOscillators);
    expect(started, 'the boot played no synthesis at all').toBeGreaterThan(0);
  });

  test('a muted boot starts no oscillator', async ({ page }) => {
    await installFakeAudio(page);
    await bootWith(page, { consoleId: 'ps2', mute: true });
    expect(await page.evaluate(() => window.__chimeOscillators)).toBe(0);
  });

  test('without Web Audio the console still boots and no error is raised', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        Object.defineProperty(window, 'AudioContext', { value: undefined, configurable: true });
        Object.defineProperty(window, 'webkitAudioContext', { value: undefined, configurable: true });
      } catch (error) {
        /* nothing else to do */
      }
    });
    const problems = watchForProblems(page);
    await bootWith(page, { consoleId: 'ps2', mute: false });
    expect(await page.evaluate(() => document.body.dataset.view)).toBe('os');
    await expect(page.locator('.ps2')).toBeVisible();
    expect(problems.pageErrors, 'page errors without Web Audio').toEqual([]);
    expect(problems.consoleErrors, 'console errors without Web Audio').toEqual([]);
  });
});

// What CI cannot prove: whether the chime sounds right to a person. No
// audio is heard by an automated test, so this is NOT TESTED, not a pass.
test.describe('human listening', () => {
  test.skip(true, 'NOT TESTED: no audio is heard in CI; this is not a listening test');
  test('the chime sounds right on a device with speakers', async () => {});
});
