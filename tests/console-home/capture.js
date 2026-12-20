'use strict';

// Captures every console home of Console TV at the fixed viewport, in a real
// Chromium through Playwright, with everything that could make a capture differ
// between two runs pinned: the clock and Date, the locale and time zone, a fresh
// localStorage per console, reduced motion, no hover, no scrollbars, no intro
// film and no external network (the Google font falls back to the same system
// font every run).
//
// The captures are original screenshots of this project's own Console TV page,
// never images from a console's firmware.

const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const PROJECT = path.resolve(__dirname, '..', '..');

async function loadMakers() {
  const file = path.join(PROJECT, 'apps/web/console-catalog/makers.js');
  const source = await fs.readFile(file, 'utf8');
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source, 'utf8').toString('base64')}`;
  const loaded = await import(moduleUrl);
  return loaded.MAKERS || [];
}

async function loadConsoles() {
  const file = path.join(PROJECT, 'apps/web/console-catalog/catalog.json');
  const catalog = JSON.parse(await fs.readFile(file, 'utf8'));
  return (catalog.consoles || []).map((entry) => ({
    id: entry.id,
    name: entry.name,
    family: entry.family,
  }));
}

async function waitForHome(page, id) {
  await page.waitForFunction(
    (wanted) => {
      const tv = window.__consoleTV;
      if (!tv || tv.consoleId !== wanted) return false;
      return tv.view === 'os' || tv.view === 'collection';
    },
    id,
    { timeout: 30_000 }
  );
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const pending = [...document.images].filter((image) => !image.complete);
    await Promise.all(
      pending.map(
        (image) =>
          new Promise((resolve) => {
            const done = () => resolve();
            image.addEventListener('load', done, { once: true });
            image.addEventListener('error', done, { once: true });
            setTimeout(done, 2500);
          })
      )
    );
  });
  await page.waitForTimeout(250);
}

async function captureOne(page, serverUrl, entry, makerId) {
  const errors = [];
  const onError = (error) => errors.push(String((error && error.message) || error));
  page.on('pageerror', onError);
  try {
    await page.goto(`${serverUrl}/console-tv.html`, { waitUntil: 'domcontentloaded', timeout: 25_000 });
    await page.locator(`.tv-card[data-maker="${makerId}"]`).waitFor({ state: 'visible', timeout: 25_000 });
    await page.locator(`.tv-card[data-maker="${makerId}"]`).click();
    await page.locator(`.tv-card[data-console="${entry.id}"]`).waitFor({ state: 'visible', timeout: 15_000 });
    await page.locator(`.tv-card[data-console="${entry.id}"]`).click();
    await waitForHome(page, entry.id);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(200);
    const view = await page.evaluate(() => {
      const tv = window.__consoleTV;
      return tv ? `${tv.view}|${window.__consoleTV.games}` : 'missing';
    });
    const buffer = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
    return { id: entry.id, name: entry.name, maker: makerId, view, buffer, errors };
  } finally {
    page.off('pageerror', onError);
  }
}

async function captureAll(options = {}) {
  const serverUrl = String(options.serverUrl || '').replace(/\/+$/, '');
  if (!serverUrl) throw new Error('captureAll needs the local server URL');
  const config = options.config || {};
  const onProgress = options.onProgress || (() => {});
  const consoles = await loadConsoles();
  const makers = await loadMakers();
  const makerOf = new Map();
  for (const maker of makers) {
    for (const id of maker.consoles || []) makerOf.set(id, maker.id);
  }
  const viewport = config.viewport || { width: 1280, height: 800 };
  const browser = await chromium.launch({
    args: [
      '--font-render-hinting=none',
      '--disable-lcd-text',
      '--force-color-profile=srgb',
      '--hide-scrollbars',
    ],
  });
  const results = [];
  try {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: Number(config.deviceScaleFactor || 1),
      locale: String(config.locale || 'en-US'),
      timezoneId: String(config.timezone || 'UTC'),
      colorScheme: 'dark',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await context.addInitScript(
      ({ fixedTime }) => {
        const fixed = Date.parse(fixedTime);
        const RealDate = Date;
        class FrozenDate extends RealDate {
          constructor(...args) {
            if (args.length === 0) super(fixed);
            else super(...args);
          }
          static now() {
            return fixed;
          }
        }
        window.Date = FrozenDate;
        try {
          localStorage.clear();
        } catch (error) {
          /* storage can be blocked; the capture still runs */
        }
        const realPlay = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          if (this && this.id === 'tvVideo') {
            return Promise.reject(new Error('intro film skipped for the console home reference'));
          }
          return realPlay.apply(this, arguments);
        };
      },
      { fixedTime: String(config.fixedTime || '2026-01-15T12:00:00.000Z') }
    );
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(serverUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
        return route.continue();
      }
      return route.abort();
    });
    const page = await context.newPage();
    for (let index = 0; index < consoles.length; index += 1) {
      const entry = consoles[index];
      const makerId = makerOf.get(entry.id) || '';
      onProgress(`capture ${index + 1}/${consoles.length} ${entry.id}`);
      if (!makerId) {
        results.push({
          id: entry.id,
          name: entry.name,
          maker: '',
          view: 'missing',
          buffer: null,
          errors: [`no manufacturer lists ${entry.id}`],
        });
        continue;
      }
      try {
        results.push(await captureOne(page, serverUrl, entry, makerId));
      } catch (error) {
        let buffer = null;
        try {
          buffer = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
        } catch (shotError) {
          buffer = null;
        }
        results.push({
          id: entry.id,
          name: entry.name,
          maker: makerId,
          view: 'failed',
          buffer,
          errors: [String((error && error.message) || error)],
        });
      }
    }
    await context.close();
  } finally {
    await browser.close();
  }
  return results;
}

module.exports = { PROJECT, captureAll, loadConsoles, loadMakers };
