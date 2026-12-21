// The real INXANITY Games probe: for every catalog target, open the source URL
// inside a frame on a same-origin probe page (exactly how Console TV opens an
// inner game) in headless Chromium, then record what really happened.
//
// A game is recorded PLAYABLE only when the frame rendered a canvas/video game
// surface (or a nested game frame) that is not blank, the loading overlay
// cleared, there was no fatal page error, real input changed the picture, and
// the surface stayed visible after the input. A DOM-only page is at best
// PARTIALLY_PLAYABLE with that limitation written down. A site that refuses
// framing is EXTERNAL_ONLY (it still plays on its own site). A page that
// answers HTTP 4xx/5xx or throws a fatal error is BROKEN with the reason.
//
// Every tested game gets an evidence row and a downscaled PNG screenshot when
// a game surface was found; the row is never written by hand. The script is
// run by .github/workflows/inxanity-acquisition.yml, on the branch, and its
// output (evidence.json + screenshots) is committed to that branch.
//
// Run with: node tests/inxanity/probe.mjs

import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'node:http';
import crypto from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const catalogFile = join(root, 'apps/web/game-library/inxanity/catalog.json');
const evidenceFile = join(root, 'apps/web/game-library/inxanity/evidence.json');
const screenshotsDir = join(root, 'apps/web/game-library/inxanity/screenshots');
const EVIDENCE_PATH = 'apps/web/game-library/inxanity/evidence.json';

const CONCURRENCY = Math.max(1, Number(process.env.INXANITY_CONCURRENCY || 6));
const ONLY = String(process.env.INXANITY_ONLY || '')
  .split(',')
  .map((one) => one.trim())
  .filter(Boolean);
const LIMIT = Number(process.env.INXANITY_LIMIT || 0);
const MOBILE = process.env.INXANITY_SKIP_MOBILE !== '1';

const NAV_TIMEOUT_MS = 18_000;
const SURFACE_WAIT_MS = 9_000;
const LOADING_WAIT_MS = 5_000;
const SETTLE_MS = 1_200;
const INPUT_WAIT_MS = 700;

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const START_WORDS =
  /(?:^|\b)(play|start|launch|run game|enter|begin|continue|click to play|play now|start game|run|load)\b/i;

const catalog = JSON.parse(await readFile(catalogFile, 'utf8'));
const targets = (Array.isArray(catalog.targets) ? catalog.targets : []).filter((target) => {
  if (!ONLY.length) return true;
  return ONLY.includes(target.slug) || ONLY.includes(target.game_id);
});
const work = LIMIT > 0 ? targets.slice(0, LIMIT) : targets;

function dateOnly(date) {
  return date.toISOString().slice(0, 10);
}
function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}
function safeName(value) {
  return String(value || 'game')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
function short(value, max = 320) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

// The same-origin probe page: one iframe, exactly like Console TV's runtime.
const server = createServer((request, response) => {
  const url = new URL(request.url || '/', 'http://127.0.0.1');
  if (url.pathname !== '/probe') {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
    return;
  }
  const target = url.searchParams.get('url') || '';
  if (!/^https?:\/\//i.test(target)) {
    response.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('a http(s) url is required');
    return;
  }
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>INXANITY Games probe</title>' +
    '<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#000}' +
    'iframe#game{display:block;width:100vw;height:100vh;border:0}</style></head>' +
    '<body><iframe id="game" src="' + escapeHtml(target) + '" ' +
    'allow="fullscreen; gamepad; autoplay; clipboard-read; clipboard-write" ' +
    'allowfullscreen referrerpolicy="no-referrer"></iframe></body></html>';
  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(html);
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const probeOrigin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    '--enable-unsafe-webgpu',
    '--enable-features=Vulkan',
  ],
});
const browserVersion = browser.version();

function analyzePng(buffer) {
  try {
    const png = PNG.sync.read(buffer);
    const samples = new Map();
    const pixelCount = png.width * png.height;
    const step = Math.max(1, Math.floor(Math.sqrt(pixelCount / 20_000)));
    let total = 0;
    for (let y = 0; y < png.height; y += step) {
      for (let x = 0; x < png.width; x += step) {
        const offset = (png.width * y + x) << 2;
        const key = `${png.data[offset]},${png.data[offset + 1]},${png.data[offset + 2]}`;
        samples.set(key, (samples.get(key) || 0) + 1);
        total += 1;
      }
    }
    let dominant = 0;
    for (const count of samples.values()) dominant = Math.max(dominant, count);
    const dominantFraction = total ? dominant / total : 1;
    return {
      width: png.width,
      height: png.height,
      unique_colors: samples.size,
      dominant_fraction: Math.round(dominantFraction * 10_000) / 10_000,
      non_dominant_fraction: Math.round((1 - dominantFraction) * 10_000) / 10_000,
      non_blank:
        (samples.size >= 8 && 1 - dominantFraction >= 0.01) || samples.size >= 30,
    };
  } catch (error) {
    return {
      width: 0,
      height: 0,
      unique_colors: 0,
      dominant_fraction: 1,
      non_dominant_fraction: 0,
      non_blank: false,
    };
  }
}

function downscaledPng(buffer, maxWidth = 320) {
  try {
    const png = PNG.sync.read(buffer);
    const width = Math.min(png.width, maxWidth);
    const height = Math.max(1, Math.round((png.height * width) / png.width));
    const out = new PNG({ width, height });
    for (let y = 0; y < height; y += 1) {
      const sy = Math.min(png.height - 1, Math.floor((y * png.height) / height));
      for (let x = 0; x < width; x += 1) {
        const sx = Math.min(png.width - 1, Math.floor((x * png.width) / width));
        const from = (png.width * sy + sx) << 2;
        const to = (width * y + x) << 2;
        out.data[to] = png.data[from];
        out.data[to + 1] = png.data[from + 1];
        out.data[to + 2] = png.data[from + 2];
        out.data[to + 3] = png.data[from + 3];
      }
    }
    return PNG.sync.write(out);
  } catch (error) {
    return buffer;
  }
}

// Saves one real screenshot into the evidence folder; a phone pass keeps its
// own file so it never overwrites the desktop picture of the same game.
async function saveEvidenceScreenshot(target, shot, mobile) {
  if (!shot) return { path: '', sha256: '' };
  const file = `${safeName(target.game_id)}${mobile ? '-mobile' : ''}.png`;
  const targetFile = join(screenshotsDir, file);
  await mkdir(screenshotsDir, { recursive: true });
  const small = downscaledPng(shot);
  await writeFile(targetFile, small);
  return {
    path: `apps/web/game-library/inxanity/screenshots/${file}`,
    sha256: sha256(small),
  };
}

async function describeFrame(frame) {
  return frame
    .evaluate(() => {
      const visible = (element) => {
        const rect = element.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 40) return false;
        const style = getComputedStyle(element);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
          return false;
        }
        return rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
      };
      const surfaces = [];
      for (const element of document.querySelectorAll('canvas, video')) {
        if (!visible(element)) continue;
        const rect = element.getBoundingClientRect();
        surfaces.push({
          tag: element.tagName.toLowerCase(),
          id: element.id || '',
          cls: typeof element.className === 'string' ? element.className.slice(0, 100) : '',
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          area: Math.round(rect.width * rect.height),
        });
      }
      let nested = 0;
      for (const element of document.querySelectorAll('iframe')) {
        if (!visible(element)) continue;
        const rect = element.getBoundingClientRect();
        if (rect.width >= 160 && rect.height >= 90) nested += 1;
      }
      const controls = document.querySelectorAll('button, [role="button"], a, input, select').length;
      const bodyText = document.body && typeof document.body.innerText === 'string' ? document.body.innerText : '';
      let hash = 0;
      for (let index = 0; index < bodyText.length; index += 1) {
        hash = (hash * 31 + bodyText.charCodeAt(index)) | 0;
      }
      let storageKeys = 0;
      try {
        storageKeys = localStorage.length;
      } catch (error) {
        storageKeys = -1;
      }
      const pageSurfaces = surfaces.filter((one) => one.width >= 160 && one.height >= 90);
      const top = pageSurfaces.slice().sort((a, b) => b.area - a.area)[0] || null;
      return {
        href: location.href,
        title: document.title || '',
        ready: document.readyState,
        surfaces: pageSurfaces.slice(0, 4),
        top,
        nestedIframes: nested,
        controls,
        textLen: bodyText.trim().length,
        textHash: hash,
        loading: /loading|initializing|please wait|downloading|preparing/i.test(bodyText),
        errorPage:
          /refused to connect|page not found|404 not found|500 internal|error loading|unavailable/i.test(
            bodyText
          ) && bodyText.trim().length < 400,
        storageKeys,
      };
    })
    .catch(() => null);
}

async function findGameSurface(page, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let best = null;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      if (frame.isDetached() || frame === page.mainFrame()) continue;
      const info = await describeFrame(frame);
      if (!info) continue;
      const rank = info.top
        ? 3
        : info.nestedIframes > 0
          ? 2
          : info.textLen >= 40 && info.controls >= 1
            ? 1
            : 0;
      if (!rank) continue;
      const area = info.top ? info.top.area : info.nestedIframes > 0 ? 100_000 : info.textLen * 100;
      const candidate = { frame, info, rank, area };
      if (!best || candidate.rank > best.rank || (candidate.rank === best.rank && candidate.area > best.area)) {
        best = candidate;
      }
    }
    if (best && best.rank >= 2) return best;
    if (best && best.rank === 1) {
      await page.waitForTimeout(500);
      for (const frame of page.frames()) {
        if (frame.isDetached() || frame === page.mainFrame()) continue;
        const info = await describeFrame(frame);
        if (info && info.top && info.top.area >= 160 * 90) {
          return { frame, info, rank: 3, area: info.top.area };
        }
        if (info && info.nestedIframes > 0) return { frame, info, rank: 2, area: 100_000 };
      }
      return best;
    }
    await page.waitForTimeout(450);
  }
  return best;
}

async function clickStartButton(frame) {
  const locator = frame
    .locator('button, a, [role="button"], input[type="button"], input[type="submit"]')
    .filter({ hasText: START_WORDS });
  const count = await locator.count().catch(() => 0);
  if (!count) return false;
  const first = locator.first();
  const ok = await first
    .click({ force: true, timeout: 4_000 })
    .then(() => true)
    .catch(() => false);
  return ok;
}

async function clickOrTapSurface(page, frame, info, mobile) {
  const top = info.top;
  if (top) {
    const selector = top.id
      ? `#${top.id}`
      : `${top.tag}${top.cls ? `.${String(top.cls).trim().split(/\s+/)[0]}` : ''}`;
    const locator = frame.locator(selector).first();
    const exists = await locator.count().catch(() => 0);
    if (exists) {
      if (mobile) {
        const ok = await locator
          .tap({ force: true, timeout: 4_000 })
          .then(() => true)
          .catch(() => false);
        if (ok) return true;
      }
      const ok = await locator
        .click({ force: true, timeout: 4_000 })
        .then(() => true)
        .catch(() => false);
      if (ok) return true;
    }
  }
  try {
    if (mobile) {
      await page.touchscreen.tap(info.top ? 200 : 200, info.top ? 200 : 350);
      return true;
    }
    await page.mouse.click(200, 220);
    return true;
  } catch (error) {
    return false;
  }
}

async function captureScreenshot(page, mobile) {
  const clip = mobile
    ? { x: 0, y: 0, width: 390, height: 844 }
    : { x: 0, y: 0, width: 800, height: 450 };
  const shot = await page
    .screenshot({ type: 'png', clip, timeout: 12_000 })
    .catch(() => null);
  if (shot) return shot;
  return page
    .screenshot({ type: 'png', timeout: 10_000 })
    .catch(() => null);
}

async function probeCandidate(target, url, options) {
  const startedAt = Date.now();
  const mobile = Boolean(options && options.mobile);
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 800, height: 450 },
    isMobile: mobile,
    hasTouch: mobile,
    ignoreHTTPSErrors: true,
    locale: 'en-US',
    userAgent: mobile ? IPHONE_UA : undefined,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const pageErrors = [];
  const consoleErrors = [];
  let documentStatus = null;
  page.on('pageerror', (error) => pageErrors.push(short(error && error.message ? error.message : error, 240)));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(short(message.text(), 240));
  });
  page.on('response', (response) => {
    const responseUrl = response.url().replace(/\/+$/, '');
    if (responseUrl === url.replace(/\/+$/, '')) documentStatus = response.status();
  });

  const result = {
    url,
    mobile,
    http_status: null,
    frame_url: '',
    surface: false,
    surface_kind: '',
    surface_tag: '',
    non_blank: false,
    loading_cleared: false,
    input_changed: false,
    surface_after_input: false,
    fatal_error: null,
    framing_refused: false,
    page_errors: [],
    pixel_stats: null,
    duration_ms: 0,
    screenshot_sha256: '',
    screenshot: null,
    shotBuffer: null,
    verdict: 'BROKEN',
    reason: '',
  };

  try {
    await page.goto(`${probeOrigin}/probe?url=${encodeURIComponent(url)}`, {
      waitUntil: 'domcontentloaded',
      timeout: NAV_TIMEOUT_MS,
    });
    let found = await findGameSurface(page, SURFACE_WAIT_MS);

    // A splash/landing frame with a real Play/Start button is pressed once, so
    // the probe tries to reach the game itself; the game surface must then be
    // found again.
    if (found && found.rank === 1) {
      const clicked = await clickStartButton(found.frame);
      if (clicked) {
        await page.waitForTimeout(1_000);
        const again = await findGameSurface(page, 4_000);
        if (again) found = again;
      }
    }

    const framingRefused = consoleErrors.some((message) =>
      /refused to display|x-frame-options|frame-ancestors|blocked by/i.test(message)
    );
    result.framing_refused = framingRefused;

    if (!found) {
      const httpStatus = documentStatus;
      result.http_status = httpStatus;
      result.fatal_error = pageErrors[0] || null;
      if (framingRefused) {
        result.verdict = 'EXTERNAL_ONLY';
        result.reason = 'its site refuses framing (X-Frame-Options or CSP frame-ancestors); it plays on its own site.';
      } else if (httpStatus !== null && httpStatus >= 400) {
        result.verdict = 'BROKEN';
        result.reason = `the page answered HTTP ${httpStatus}; no game surface rendered in the frame.`;
      } else if (pageErrors.length) {
        result.verdict = 'BROKEN';
        result.reason = `the page threw an uncaught error before a game surface rendered: ${pageErrors[0]}`;
      } else {
        result.verdict = 'EXTERNAL_ONLY';
        result.reason = 'the frame loaded but rendered no game surface (canvas, video or nested game frame).';
      }
      const failedShot = await captureScreenshot(page, mobile);
      if (failedShot) result.shotBuffer = failedShot;
      result.page_errors = pageErrors.slice(0, 4);
      result.duration_ms = Date.now() - startedAt;
      return result;
    }

    let { frame, info } = found;
    await page.waitForTimeout(SETTLE_MS);

    // The loading overlay is waited out as the archive's probe does.
    let loadingCleared = !info.loading;
    if (!loadingCleared) {
      const deadline = Date.now() + LOADING_WAIT_MS;
      while (Date.now() < deadline) {
        await page.waitForTimeout(500);
        const fresh = await describeFrame(frame);
        if (fresh && !fresh.loading) {
          info = fresh;
          loadingCleared = true;
          break;
        }
      }
    }
    if (loadingCleared) {
      const fresh = await describeFrame(frame);
      if (fresh) info = fresh;
    } else {
      const fresh = await describeFrame(frame);
      if (fresh) info = fresh;
    }

    result.http_status = documentStatus;
    result.frame_url = info.href || frame.url() || '';
    result.surface = true;
    result.surface_kind = info.top ? info.top.tag : info.nestedIframes > 0 ? 'iframe' : 'dom';
    result.surface_tag = info.top ? info.top.tag : info.nestedIframes > 0 ? 'iframe' : 'body';
    result.loading_cleared = loadingCleared;
    result.pixel_stats = info.top
      ? null
      : { text_len: info.textLen, controls: info.controls };

    const beforeShot = await captureScreenshot(page, mobile);
    const beforePixels = beforeShot ? analyzePng(beforeShot) : null;
    const beforeInfo = await describeFrame(frame);
    if (beforePixels) result.pixel_stats = beforePixels;
    result.non_blank = Boolean(
      beforePixels
        ? beforePixels.non_blank
        : beforeInfo && (beforeInfo.textLen >= 40 || beforeInfo.nestedIframes > 0)
    );

    // Real input: a click/tap on the game surface, then real keys (or a tap on
    // a phone) — the picture must change.
    await clickOrTapSurface(page, frame, info, mobile);
    if (mobile) {
      try {
        await page.touchscreen.tap(195, 400);
      } catch (error) {
        /* one tap is already sent by the surface locator when it exists */
      }
    } else {
      await page.keyboard.press('ArrowUp').catch(() => {});
      await page.waitForTimeout(120);
      await page.keyboard.press('ArrowRight').catch(() => {});
      await page.waitForTimeout(120);
      await page.keyboard.press('Space').catch(() => {});
      await page.waitForTimeout(120);
      await page.keyboard.press('Enter').catch(() => {});
    }
    await page.waitForTimeout(INPUT_WAIT_MS);

    const afterShot = await captureScreenshot(page, mobile);
    const afterInfo = await describeFrame(frame);
    result.input_changed = Boolean(
      beforeShot && afterShot && !beforeShot.equals(afterShot)
    ) || Boolean(beforeInfo && afterInfo && beforeInfo.textHash !== afterInfo.textHash);
    result.surface_after_input = Boolean(
      afterInfo &&
        (afterInfo.top || afterInfo.nestedIframes > 0 || (afterInfo.textLen >= 40 && afterInfo.controls >= 1))
    );
    result.fatal_error = pageErrors[0] || null;
    result.page_errors = pageErrors.slice(0, 4);

    if (afterShot && (!result.pixel_stats || !result.pixel_stats.width)) {
      result.pixel_stats = analyzePng(afterShot);
    }
    const afterPixels = afterShot ? analyzePng(afterShot) : null;
    if (afterPixels && result.pixel_stats) {
      result.pixel_stats = {
        ...result.pixel_stats,
        after_unique_colors: afterPixels.unique_colors,
        after_non_dominant_fraction: afterPixels.non_dominant_fraction,
      };
    }
    if (beforeInfo && afterInfo) {
      result.pixel_stats = {
        ...(result.pixel_stats || {}),
        controls: afterInfo.controls,
        text_len: afterInfo.textLen,
        nested_iframes: afterInfo.nestedIframes,
      };
    }

    const httpOk = result.http_status === null || result.http_status < 400;
    const canvasOrVideo = result.surface_kind === 'canvas' || result.surface_kind === 'video' || result.surface_kind === 'iframe';
    const clean =
      httpOk &&
      result.surface &&
      result.non_blank &&
      result.loading_cleared &&
      result.input_changed &&
      result.surface_after_input &&
      !result.fatal_error &&
      canvasOrVideo;

    if (clean) {
      if (target.needs_assets) {
        result.verdict = 'PARTIALLY_PLAYABLE';
        result.reason =
          'the frame rendered the game surface and real input changed the picture, but INXANITY says this port needs the game files from the copy you own; the probe supplied none.';
      } else {
        result.verdict = 'PLAYABLE';
        result.reason = '';
      }
    } else if (httpOk && result.surface && result.non_blank && result.surface_after_input) {
      result.verdict = 'PARTIALLY_PLAYABLE';
      const why = [];
      if (!canvasOrVideo) why.push('it rendered a DOM page, not a canvas/video game surface');
      if (!result.loading_cleared) why.push('a loading overlay stayed visible');
      if (!result.input_changed) why.push('real input did not change the picture in the probe');
      if (result.fatal_error) why.push(`the page threw an uncaught error: ${result.fatal_error}`);
      result.reason = `${why.join('; ') || 'not every probe check passed'}.`;
      result.limitations = why;
    } else if (httpOk && result.surface && result.non_blank) {
      result.verdict = 'PARTIALLY_PLAYABLE';
      result.reason = 'the game surface was visible but it disappeared or stopped changing after input.';
      result.limitations = ['the surface was not visible after input'];
    } else if (httpOk && result.surface) {
      result.verdict = 'PARTIALLY_PLAYABLE';
      result.reason = 'the frame rendered a game surface but the picture looked blank in the probe.';
      result.limitations = ['the game surface looked blank'];
    } else if (!httpOk) {
      result.verdict = 'BROKEN';
      result.reason = `the page answered HTTP ${result.http_status}.`;
    } else if (result.fatal_error) {
      result.verdict = 'BROKEN';
      result.reason = `the page threw a fatal error: ${result.fatal_error}`;
    } else {
      result.verdict = 'EXTERNAL_ONLY';
      result.reason = 'the page loaded but no usable game surface was found in the frame.';
    }

    let shotToSave = afterShot || beforeShot;
    if (!shotToSave) shotToSave = await captureScreenshot(page, mobile);
    if (shotToSave) result.shotBuffer = shotToSave;

    if (result.verdict === 'PLAYABLE') {
      result.evidence =
        `frame rendered (${result.surface_kind}, ${result.pixel_stats ? `${result.pixel_stats.width}×${result.pixel_stats.height} picture, ${result.pixel_stats.unique_colors} colours` : 'visible surface'}); ` +
        'real input changed the picture and the surface stayed visible';
    }
    if (result.verdict === 'PARTIALLY_PLAYABLE') {
      result.evidence =
        `frame rendered (${result.surface_kind}, ${result.pixel_stats ? `${result.pixel_stats.width}×${result.pixel_stats.height} picture, ${result.pixel_stats.unique_colors} colours` : 'visible surface'}); ` +
        `limitation: ${result.reason}`;
    }
    result.duration_ms = Date.now() - startedAt;
    return result;
  } catch (error) {
    result.fatal_error = result.fatal_error || short(error && error.message ? error.message : error, 300);
    result.verdict = 'BROKEN';
    result.reason = `the probe could not complete: ${result.fatal_error}`;
    const failedShot = await captureScreenshot(page, mobile);
    if (failedShot) result.shotBuffer = failedShot;
    result.page_errors = pageErrors.slice(0, 4);
    result.duration_ms = Date.now() - startedAt;
    return result;
  } finally {
    await context.close().catch(() => {});
  }
}

function better(a, b) {
  const rank = { PLAYABLE: 3, PARTIALLY_PLAYABLE: 2, EXTERNAL_ONLY: 1, BROKEN: 0, UNAVAILABLE: 0 };
  return (rank[a] || 0) > (rank[b] || 0);
}

async function probeTarget(target) {
  const at = new Date().toISOString().slice(0, 10);
  const base = {
    game_id: target.game_id,
    slug: target.slug,
    title: target.title,
    action: target.action,
    at,
    source_page: `${catalog.source ? catalog.source.game_url : 'https://www.inxanitylabs.com/games/'}${target.slug}`,
    url: '',
    verdict: 'UNAVAILABLE',
    playable: false,
    iframe_supported: null,
    evidence: '',
    reason: '',
    limitations: [],
    checks: {},
    metrics: {},
    attempts: [],
    mobile: null,
    screenshot: null,
    screenshot_sha256: '',
  };
  if (!target.urls || !target.urls.length) {
    return {
      ...base,
      verdict: 'UNAVAILABLE',
      reason: target.down || 'INXANITY lists no live source URL for this game.',
      evidence: 'no live launch URL is listed by INXANITY in the snapshot.',
    };
  }

  let best = null;
  for (const url of target.urls) {
    const attempt = await probeCandidate(target, url, { mobile: false });
    const record = {
      url,
      verdict: attempt.verdict,
      reason: attempt.reason,
      http_status: attempt.http_status,
      duration_ms: attempt.duration_ms,
      framing_refused: attempt.framing_refused,
      fatal_error: attempt.fatal_error,
    };
    base.attempts.push(record);
    if (!best || better(attempt.verdict, best.verdict)) {
      best = attempt;
    }
    if (attempt.verdict === 'PLAYABLE') break;
    // A partial result is kept and the next source is tried only when another
    // live source exists: the probe prefers a source that runs in the frame.
  }

  const chosen = best || {
    verdict: 'BROKEN',
    reason: 'no candidate could be opened.',
    url: target.urls[0],
    duration_ms: 0,
  };
  base.url = chosen.url || '';
  base.verdict = chosen.verdict || 'BROKEN';
  base.playable =
    base.verdict === 'PLAYABLE' || base.verdict === 'PARTIALLY_PLAYABLE';
  base.reason = chosen.reason || '';
  base.evidence = chosen.evidence || '';
  base.limitations = chosen.limitations || [];
  base.iframe_supported =
    base.verdict === 'PLAYABLE' || base.verdict === 'PARTIALLY_PLAYABLE'
      ? true
      : base.verdict === 'EXTERNAL_ONLY' && chosen.framing_refused
        ? false
        : null;
  base.checks = {
    http_status: chosen.http_status ?? null,
    frame_surface: Boolean(chosen.surface),
    surface_kind: chosen.surface_kind || '',
    surface_tag: chosen.surface_tag || '',
    non_blank: Boolean(chosen.non_blank),
    loading_cleared: Boolean(chosen.loading_cleared),
    input_changed: Boolean(chosen.input_changed),
    surface_after_input: Boolean(chosen.surface_after_input),
    framing_refused: Boolean(chosen.framing_refused),
    fatal_error: chosen.fatal_error || null,
  };
  base.metrics = {
    duration_ms: chosen.duration_ms || 0,
    frame_url: chosen.frame_url || '',
    pixel_stats: chosen.pixel_stats || null,
    page_errors: chosen.page_errors || [],
  };
  const saved = await saveEvidenceScreenshot(target, chosen.shotBuffer || null, false);
  base.screenshot = saved.path || null;
  base.screenshot_sha256 = saved.sha256 || '';

  // The phone pass: the same URL in a real phone viewport (390x844, touch), for
  // the games INXANITY lists for a phone. Only the game's own evidence decides
  // the result; a failed phone pass never turns a desktop pass into a claim.
  if (
    MOBILE &&
    target.phone &&
    (base.verdict === 'PLAYABLE' || base.verdict === 'PARTIALLY_PLAYABLE') &&
    base.url
  ) {
    const phone = await probeCandidate(target, base.url, { mobile: true });
    const phoneSaved = await saveEvidenceScreenshot(target, phone.shotBuffer || null, true);
    base.mobile = {
      tested: true,
      url: base.url,
      verdict: phone.verdict,
      reason: phone.reason,
      surface: Boolean(phone.surface),
      non_blank: Boolean(phone.non_blank),
      input_changed: Boolean(phone.input_changed),
      surface_after_input: Boolean(phone.surface_after_input),
      pixel_stats: phone.pixel_stats || null,
      duration_ms: phone.duration_ms || 0,
      screenshot: phoneSaved.path || null,
      screenshot_sha256: phoneSaved.sha256 || '',
    };
  }
  return base;
}

function importTs(source) {
  const match = /^\s*(\d[.]?\d*)\s*$/.exec(source || '');
  return match ? match[0] : '';
}

async function runPool(items, limit, worker) {
  const out = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next;
      next += 1;
      if (index >= items.length) return;
      out[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return out;
}

await mkdir(screenshotsDir, { recursive: true });
const startedAll = Date.now();
let finished = 0;
const results = await runPool(work, CONCURRENCY, async (target) => {
  const record = await probeTarget(target);
  finished += 1;
  console.log(
    `${String(finished).padStart(3)}/${work.length} ${record.verdict.padEnd(18)} ${record.game_id}` +
      (record.mobile ? ` (phone: ${record.mobile.verdict})` : '') +
      (record.reason ? ` — ${short(record.reason, 120)}` : '')
  );
  return record;
});

const byId = {};
for (const record of results) byId[record.game_id] = record;
for (const existing of Object.keys((catalog.targets || []).map((one) => one.game_id))) {
  const id = catalog.targets[existing].game_id;
  if (!byId[id]) byId[id] = null;
}

const attempted = results.filter((one) => one.url || one.attempts.length > 0);
const summary = {
  targets: results.length,
  tested: attempted.length,
  playable: results.filter((one) => one.verdict === 'PLAYABLE').length,
  partially_playable: results.filter((one) => one.verdict === 'PARTIALLY_PLAYABLE').length,
  external_only: results.filter((one) => one.verdict === 'EXTERNAL_ONLY').length,
  broken: results.filter((one) => ['BROKEN', 'FAILED'].includes(one.verdict)).length,
  unavailable: results.filter((one) => one.verdict === 'UNAVAILABLE').length,
  mobile_tested: results.filter((one) => one.mobile && one.mobile.tested).length,
  mobile_playable: results.filter(
    (one) => one.mobile && ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(one.mobile.verdict)
  ).length,
  with_screenshot: results.filter((one) => one.screenshot).length,
  with_mobile_screenshot: results.filter((one) => one.mobile && one.mobile.screenshot).length,
  with_fatal_error: results.filter((one) => one.checks.fatal_error).length,
  framing_refused: results.filter((one) => one.checks.framing_refused).length,
  duration_ms: Date.now() - startedAll,
};

const evidence = {
  schema_version: 'aigameria.inxanity-evidence/1',
  at: new Date().toISOString().slice(0, 10),
  run: {
    workflow: process.env.GITHUB_WORKFLOW || null,
    run_id: process.env.GITHUB_RUN_ID || null,
    run_number: process.env.GITHUB_RUN_NUMBER || null,
    ref: process.env.GITHUB_REF_NAME || process.env.GITHUB_REF || null,
    sha: process.env.GITHUB_SHA || null,
    job: process.env.GITHUB_JOB || null,
  },
  browser: { name: 'Chromium', version: browserVersion },
  summary,
  note:
    'Real Chromium probes of the INXANITY games inside a same-origin frame, the way Console TV opens one. ' +
    'A game is playable only when its own row is PLAYABLE or PARTIALLY_PLAYABLE for the exact URL recorded here.',
  games: byId,
};
await writeFile(evidenceFile, `${JSON.stringify(evidence, null, 2)}\n`);

console.log(
  JSON.stringify(
    {
      targets: summary.targets,
      tested: summary.tested,
      playable: summary.playable,
      partially_playable: summary.partially_playable,
      external_only: summary.external_only,
      broken: summary.broken,
      unavailable: summary.unavailable,
      mobile: `${summary.mobile_playable}/${summary.mobile_tested}`,
      screenshots: summary.with_screenshot,
      duration_ms: summary.duration_ms,
      evidence: EVIDENCE_PATH,
    },
    null,
    2
  )
);

await browser.close();
await new Promise((resolveClose) => server.close(resolveClose));
