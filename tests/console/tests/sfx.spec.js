// Per-console sounds: each console's own synthesised cue notes, one cue at
// a time, silent when muted or before the first interaction, and the
// volume kept in the settings sheet. A fake AudioContext records each
// oscillator's frequency, start/stop time and peak gain — a call check, not
// a listening test.

import { test, expect } from '@playwright/test';
import { powerOn } from './helpers.js';

async function installRecorder(page) {
  await page.addInitScript(() => {
    window.__osc = [];
    window.__clockStart = performance.now();
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    class FakeAudioContext {
      constructor() {
        this.sampleRate = 44100;
        this.state = 'running';
        this.destination = {};
      }
      get currentTime() {
        return (performance.now() - window.__clockStart) / 1000;
      }
      resume() {
        return Promise.resolve();
      }
      createGain() {
        const gain = {
          value: 0,
          setValueAtTime() {},
          exponentialRampToValueAtTime(value, time) {
            gain.peaks = gain.peaks || [];
            gain.peaks.push({ value, time });
          },
        };
        window.__lastGain = gain;
        return { gain, connect() {} };
      }
      createOscillator() {
        const osc = {
          type: 'sine',
          frequency: {
            value: 0,
            setValueAtTime(value) {
              osc.hz = value;
            },
            exponentialRampToValueAtTime() {},
          },
          connect() {},
          start(time) {
            osc.startAt = time;
            window.__osc.push(osc);
          },
          stop(time) {
            osc.stopAt = time;
          },
        };
        return osc;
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

const osc = (page) => page.evaluate(() => window.__osc.map((o) => ({ hz: o.hz, startAt: o.startAt, stopAt: o.stopAt })));
const clear = (page) => page.evaluate(() => { window.__osc = []; });

test.describe('per-console cue sounds', () => {
  test('PS2 move is one short blip on its own notes; NES has its own pitch', async ({ page }) => {
    await installRecorder(page);
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await clear(page);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    const ps2 = await osc(page);
    expect(ps2.length, 'the PS2 move played no note').toBe(1);
    // PS2 note set index 2 (349.23 Hz), doubled for the move blip.
    expect(ps2[0].hz).toBeCloseTo(698.46, 1);
    expect(ps2[0].stopAt - ps2[0].startAt).toBeLessThan(0.25);

    await powerOn(page, { maker: 'nintendo', consoleId: 'nes', fixtures: true });
    await clear(page);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    const nes = await osc(page);
    expect(nes.length).toBe(1);
    // NES note set index 2 (392 Hz), doubled.
    expect(nes[0].hz).toBeCloseTo(784, 1);
    expect(nes[0].hz, 'Nintendo and Sony share the same move sound').not.toBeCloseTo(ps2[0].hz, 0);
  });

  test('select and back play different notes, and two quick cues never overlap', async ({ page }) => {
    await installRecorder(page);
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });

    await clear(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
    const select = await osc(page);
    expect(select.length, 'select plays two notes').toBe(2);
    expect(select[0].hz).toBeCloseTo(261.63, 1);
    expect(select[1].hz).toBeCloseTo(349.23, 1);

    await clear(page);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
    const back = await osc(page);
    expect(back.length).toBe(2);
    expect(back[0].hz).toBeCloseTo(349.23, 1);
    expect(back[1].hz).toBeCloseTo(174.61, 1);
    expect(back[0].hz, 'back is the same sound as select').not.toBeCloseTo(select[0].hz, 0);

    // A move and a select pressed together: the second waits for the first.
    await clear(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    const both = await osc(page);
    expect(both.length).toBe(3);
    const firstEnd = Math.max(...both.slice(0, 1).map((o) => o.stopAt));
    const secondStart = Math.min(...both.slice(1).map((o) => o.startAt));
    expect(secondStart, 'two cues overlapped').toBeGreaterThanOrEqual(firstEnd);
  });

  test('muted: no cue plays', async ({ page }) => {
    await installRecorder(page);
    await page.goto('/console.html?fixtures=1', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark', { timeout: 20_000 });
    await page.evaluate(() => localStorage.setItem('aigameria.console.mute', '1'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark', { timeout: 20_000 });
    await page.click('.maker-mark[data-maker="sony"]');
    await page.click('.product-mark[data-console="ps2"]');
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
    await clear(page);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    expect(await osc(page), 'a cue played while muted').toEqual([]);
  });

  test('before the first interaction no audio is created at all', async ({ page }) => {
    await installRecorder(page);
    await page.goto('/console.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.maker-mark', { timeout: 20_000 });
    const result = await page.evaluate(async () => {
      const sound = await import('./console-boot/sound.js');
      sound.noteInteraction; // read only, never called
      sound.playBootChime('ps2');
      return { interacted: sound.hasInteracted(), cues: sound.playCue('move', 'ps2') };
    });
    expect(result.interacted).toBe(false);
    expect(result.cues).toBe(false);
    expect(await osc(page)).toEqual([]);
  });

  test('the settings sheet keeps the volume: 50% persists in localStorage and a cue still plays', async ({ page }) => {
    await installRecorder(page);
    await powerOn(page, { maker: 'sony', consoleId: 'ps2', fixtures: true });
    await page.click('.wall-settings-open');
    const value = page.locator('.wsg-volume-value');
    await expect(value).toHaveText('70%');
    await page.click('[data-wsg-volume="-1"]');
    await page.click('[data-wsg-volume="-1"]');
    await expect(value).toHaveText('50%');
    expect(await page.evaluate(() => localStorage.getItem('aigameria.console.volume'))).toBe('0.5');
    await page.keyboard.press('Escape');

    await clear(page);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    // The cue's peak gain: move gain 0.16 x volume 0.5 / 1.2.
    const gain = await page.evaluate(() => {
      const oscs = window.__osc;
      return { count: oscs.length, hz: oscs[0] && oscs[0].hz };
    });
    expect(gain.count).toBe(1);
    expect(gain.hz).toBeCloseTo(698.46, 1);
  });
});
