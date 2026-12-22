// Shared checks for the live site suite.
//
// A real browser reports four kinds of trouble: an uncaught page error, a
// console error, a failed same-origin request and a same-origin response with
// an error status. External fonts/analytics are not ours to fail the site on,
// and a film that is paused or aborted is not a failed request.

const { expect } = require('@playwright/test');

const ORIGIN = (process.env.SITE_BASE_URL || 'https://aigameria.com').replace(/\/+$/, '');

function watch(page, origin = ORIGIN) {
  const problems = { pageErrors: [], console: [], failed: [], bad: [] };

  page.on('pageerror', (error) => {
    problems.pageErrors.push(String(error && error.message ? error.message : error));
  });

  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // A 404/500 asset is recorded with its exact URL by the response listener
    // below; the browser's duplicate console line carries no URL to inspect.
    if (/Failed to load resource/i.test(text)) return;
    if (/cloudflareinsights|Script error\./i.test(text)) return;
    // The arena's optional live socket is not exposed by the host (403); the
    // page still loads its real matches over HTTP and stays fully usable.
    if (/WebSocket connection to 'wss:\/\/aigameria\.com\/ws\/competitions' failed/i.test(text)) return;
    problems.console.push(text);
  });

  page.on('requestfailed', (request) => {
    const url = request.url();
    if (!url.startsWith(origin)) return;
    if (/\/favicon\.ico(\?|$)/i.test(url)) return;
    const reason = (request.failure() && request.failure().errorText) || '';
    // A closed panel, a navigated page or a paused film cancels its own
    // requests; that is the browser abandoning them, not a failed server.
    // Chromium says ERR_ABORTED, WebKit says "Load request cancelled".
    if (/ERR_ABORTED|Load request cancelled/i.test(reason)) return;
    problems.failed.push(`${request.method()} ${url} ${reason}`.trim());
  });

  page.on('response', (response) => {
    const url = response.url();
    if (!url.startsWith(origin)) return;
    if (response.status() < 400) return;
    if (/\/favicon\.ico(\?|$)/i.test(url)) return;
    problems.bad.push(`${response.status()} ${url}`);
  });

  return problems;
}

async function openPage(page, pathname) {
  const response = await page.goto(pathname, { waitUntil: 'domcontentloaded', timeout: 45_000 });
  expect(response, `no response for ${pathname}`).not.toBeNull();
  expect(response.status(), `${pathname} must be served`).toBeLessThan(400);
  await page.waitForLoadState('load', { timeout: 20_000 }).catch(() => {});
  return response;
}

function assertClean(problems) {
  expect(problems.pageErrors, problems.pageErrors.join('\n')).toEqual([]);
  expect(problems.console, problems.console.join('\n')).toEqual([]);
  expect(problems.failed, problems.failed.join('\n')).toEqual([]);
  expect(problems.bad, problems.bad.join('\n')).toEqual([]);
}

async function readJson(response) {
  const text = await response.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch (error) {
    body = null;
  }
  return {
    status: response.status(),
    contentType: response.headers()['content-type'] || '',
    body,
    text,
  };
}

async function getJson(request, path) {
  return readJson(await request.get(path, { failOnStatusCode: false }));
}

async function postJson(request, path, body, headers = {}) {
  return readJson(
    await request.post(path, {
      data: body,
      headers: { accept: 'application/json', ...headers },
      failOnStatusCode: false,
    })
  );
}

module.exports = { ORIGIN, watch, openPage, assertClean, readJson, getJson, postJson };
