const { expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const ORIGIN = (process.env.AUDIT_ORIGIN || 'https://aigameria.com').replace(/\/+$/, '');
const PAGE = process.env.AUDIT_PAGE || '/game-sub/';
const SETUP = {
  lang: 'en',
  platform: 'ps5',
  connection: 'shot',
  target: 'fa',
  subtitle: 'screen',
  voice: 'off',
};
const PREFS = { ocr: 'eng', size: 'm', game: '', volume: 0.5, sound: false };
const ROOT = __dirname;
const EVIDENCE = path.join(ROOT, 'evidence');
const FIXTURES = path.join(ROOT, 'fixtures');

function watch(page) {
  const problems = { pageErrors: [], console: [], failed: [], bad: [] };
  page.on('pageerror', (error) => problems.pageErrors.push(String(error?.message || error)));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    if (/Failed to load resource/i.test(text)) return;
    if (/cloudflareinsights|Script error\./i.test(text)) return;
    problems.console.push(text);
  });
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (!url.startsWith(ORIGIN)) return;
    if (/\/favicon\.ico(\?|$)/i.test(url)) return;
    const reason = (request.failure() && request.failure().errorText) || '';
    if (/ERR_ABORTED|Load request cancelled/i.test(reason)) return;
    problems.failed.push(`${request.method()} ${url} ${reason}`.trim());
  });
  page.on('response', (response) => {
    const url = response.url();
    if (!url.startsWith(ORIGIN) || response.status() < 400) return;
    if (/\/favicon\.ico(\?|$)/i.test(url)) return;
    problems.bad.push(`${response.status()} ${url}`);
  });
  return problems;
}

function record(page) {
  const log = {
    endpoints: new Set(),
    externalOrigins: new Set(),
    requests: [],
    translateRequests: [],
    translateResponses: [],
    sayResponses: [],
  };
  page.on('request', (request) => {
    const url = request.url();
    log.requests.push({ method: request.method(), url });
    if (!url.startsWith('http')) return;
    const parsed = new URL(url);
    if (parsed.origin === ORIGIN) log.endpoints.add(parsed.pathname);
    else log.externalOrigins.add(parsed.origin);
    if (url.includes('/aigameria-ai/api/v1/translate') && request.method() === 'POST') {
      let sent = null;
      try {
        sent = request.postDataJSON();
      } catch (error) {
        sent = null;
      }
      log.translateRequests.push({ at: Date.now(), sent });
    }
  });
  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('/aigameria-ai/api/v1/translate') && response.request().method() === 'POST') {
      response
        .json()
        .then((body) => log.translateResponses.push({ at: Date.now(), status: response.status(), body }))
        .catch(() => log.translateResponses.push({ at: Date.now(), status: response.status(), body: null }));
    }
    if (url.includes('/aigameria-ai/api/v1/say') && response.request().method() === 'POST') {
      log.sayResponses.push({
        at: Date.now(),
        status: response.status(),
        type: response.headers()['content-type'] || '',
        voice: response.headers()['x-aigameria-voice'] || '',
      });
    }
  });
  return log;
}

async function openPage(page, pathname = PAGE) {
  if (process.env.AUDIT_LOCAL === '1') {
    await page.addInitScript(() => {
      window.AIGAMERIA_BACKEND = window.location.origin;
    });
  }
  const response = await page.goto(pathname, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  expect(response, `no response for ${pathname}`).not.toBeNull();
  expect(response.status(), `${pathname} must be served`).toBeLessThan(400);
  await page.waitForLoadState('load', { timeout: 25_000 }).catch(() => {});
  await page.waitForTimeout(600);
  return response;
}

async function stored(page, setup = {}, prefs = {}) {
  await page.addInitScript(
    (value) => {
      try {
        localStorage.setItem('petrosub.v3', JSON.stringify(value));
      } catch (error) {
        /* storage off: this test still exercises the live page */
      }
    },
    { setup: { ...SETUP, ...setup }, prefs: { ...PREFS, ...prefs } }
  );
}

async function openLive(page, setup = {}, prefs = {}) {
  await stored(page, setup, prefs);
  await openPage(page);
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('#live')).toBeVisible();
  await expect(page.locator('#live-status')).toHaveText('READY');
}

function assertClean(problems) {
  expect(problems.pageErrors, problems.pageErrors.join('\n')).toEqual([]);
  expect(problems.console, problems.console.join('\n')).toEqual([]);
  expect(problems.bad, problems.bad.join('\n')).toEqual([]);
}

function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function similarity(a, b) {
  const left = normalize(a);
  const right = normalize(b);
  if (!left || !right) return left === right ? 1 : 0;
  if (left === right) return 1;
  const cols = right.length + 1;
  let previous = Array.from({ length: cols }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    for (let j = 1; j < cols; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return 1 - previous[cols - 1] / Math.max(left.length, right.length);
}

function wordRecall(reference, actual) {
  const words = normalize(reference).split(' ').filter(Boolean);
  const text = normalize(actual);
  const found = words.filter((word) => text.includes(word));
  return { found: found.length, total: words.length, ratio: words.length ? found.length / words.length : 0, missing: words.filter((word) => !text.includes(word)) };
}

function persian(value) {
  return /[\u0600-\u06FF]/.test(String(value || ''));
}

function projectName(testInfo) {
  return process.env.AUDIT_PROJECT || testInfo?.project?.name || 'unknown';
}

function evidence(testInfo, name, data) {
  fs.mkdirSync(EVIDENCE, { recursive: true });
  const project = projectName(testInfo);
  const record = { at: new Date().toISOString(), project, name, ...data };
  fs.writeFileSync(path.join(EVIDENCE, `${project}-${name}.json`), `${JSON.stringify(record, null, 2)}\n`, 'utf8');
  console.log(`AUDIT_RESULT ${JSON.stringify(record)}`);
  return record;
}

async function screenshot(page, testInfo, name) {
  fs.mkdirSync(EVIDENCE, { recursive: true });
  const file = path.join(EVIDENCE, `${projectName(testInfo)}-${name}.png`);
  await page.screenshot({ path: file }).catch(() => {});
  return file;
}

module.exports = {
  ORIGIN,
  PAGE,
  SETUP,
  PREFS,
  EVIDENCE,
  FIXTURES,
  watch,
  record,
  openPage,
  stored,
  openLive,
  assertClean,
  normalize,
  similarity,
  wordRecall,
  persian,
  evidence,
  screenshot,
};
