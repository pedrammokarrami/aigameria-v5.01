// The local server in this browser.
//
// The same idea as the AI Petros API's /get-ai page: a service worker on this
// site answers an OpenAI-compatible API on this origin, with a key made on this
// device, and every request goes from this device to the AI Petros API and —
// when that one is at a limit — to the next free backend. The site's own
// backend is never in the path, so its limit can never be what stops an answer.
//
// This module starts it, and starts it again whenever it is missing: a reload,
// a worker the browser stopped, a config the worker lost, a pool that rested
// every upstream. Nothing here blocks the page: the chat calls it quietly on
// boot, and the local server page calls it to show the URL and the key.

const INSTANCE_KEY = 'aigameria.local.instance';
const RELOAD_FLAG = 'aigameria.local.reloaded';
const CHECK_EVERY_MS = 25000;
const RETRY_AFTER_FAILURE_MS = 5000;
const RETRY_LONGEST_MS = 60000;
const CONTROLLER_WAIT_MS = 1600;

let statusListener = null;
let watching = false;
let checkTimer = 0;
let retryTimer = 0;
let failedRuns = 0;
let currentUrl = '';
let currentKey = '';
let starting = null;

export function localPaths() {
  const script = new URL('./petros-local/sw.js', document.baseURI);
  const scope = new URL('./petros-local/', document.baseURI);
  const page = new URL('./local-server.html', document.baseURI);
  return { script: script.href, scope: scope.pathname, page: page.href };
}

function randomHex(bytes) {
  const buffer = new Uint8Array(bytes);
  const source = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto : null;
  if (source) source.getRandomValues(buffer);
  else for (let i = 0; i < bytes; i += 1) buffer[i] = Math.floor(Math.random() * 256);
  return Array.from(buffer, (one) => one.toString(16).padStart(2, '0')).join('');
}

function instanceOf() {
  try {
    const saved = JSON.parse(localStorage.getItem(INSTANCE_KEY) || 'null');
    if (saved && /^[a-z0-9]{8,64}$/.test(String(saved.id)) && typeof saved.key === 'string' && saved.key) {
      return saved;
    }
  } catch {
    /* a private page keeps the instance for this visit only */
  }
  const instance = { id: randomHex(16), key: `pk_local_${randomHex(24)}` };
  try {
    localStorage.setItem(INSTANCE_KEY, JSON.stringify(instance));
  } catch {
    /* nothing to store: the instance still works for this page */
  }
  return instance;
}

function say(status) {
  if (statusListener) statusListener(status);
}

function sendConfig(worker, instance) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(false), 2500);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(Boolean(event.data && event.data.ok));
    };
    try {
      worker.postMessage(
        { type: 'petros-local-config', instanceId: instance.id, apiKey: instance.key },
        [channel.port2],
      );
    } catch {
      clearTimeout(timer);
      resolve(false);
    }
  });
}

function askRestart(worker, instanceId) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(false), 1500);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(Boolean(event.data && event.data.ok));
    };
    try {
      worker.postMessage({ type: 'petros-local-restart', instanceId }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      resolve(false);
    }
  });
}

function waitForController() {
  if (navigator.serviceWorker.controller) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => finish(true), { once: true });
    setTimeout(() => finish(Boolean(navigator.serviceWorker.controller)), CONTROLLER_WAIT_MS);
  });
}

// The answer of the local server's own /models: whether the worker is there,
// holds this instance's config, and can be reached with this key. `resting`
// means it answers, but every upstream has rested on a limit, so the pool is
// started again from the top.
async function check(apiUrl, key) {
  if (!apiUrl || !key) return 'down';
  try {
    const response = await fetch(`${apiUrl}/models`, {
      headers: { authorization: `Bearer ${key}` },
      cache: 'no-store',
    });
    if (response.ok) {
      const body = await response.json().catch(() => null);
      if (body && body.all_resting === true) return 'resting';
      return 'ok';
    }
    if (response.status === 401) {
      const body = await response.json().catch(() => ({}));
      const code = body && body.error ? body.error.code : '';
      return code === 'local_server_not_initialized' ? 'uninitialized' : 'down';
    }
    return 'down';
  } catch {
    return 'down';
  }
}

async function callWorker(instance, { allowReload = false } = {}) {
  const paths = localPaths();
  const apiUrl = `${window.location.origin}${paths.scope}u/${instance.id}/v1`;
  currentUrl = apiUrl;
  currentKey = instance.key;
  let registration;
  try {
    registration = await navigator.serviceWorker.register(paths.script, { scope: paths.scope });
    await navigator.serviceWorker.ready;
  } catch {
    return { ok: false, status: 'failed' };
  }
  await waitForController();
  let worker = navigator.serviceWorker.controller || registration.active || registration.waiting;
  if (!worker) return { ok: false, status: 'failed', reloadable: allowReload };
  const saved = await sendConfig(worker, instance);
  if (saved) {
    const state = await check(apiUrl, instance.key);
    if (state === 'ok' || state === 'resting') return { ok: true, apiUrl };
  }
  // Start the local server again: register afresh, hand the config over once
  // more and let the pool run from the top.
  try {
    registration = await navigator.serviceWorker.register(paths.script, {
      scope: paths.scope,
      updateViaCache: 'none',
    });
  } catch {
    /* the old registration is still the one that answers */
  }
  worker = navigator.serviceWorker.controller || (registration && registration.active) || worker;
  if (worker) {
    await sendConfig(worker, instance);
    await askRestart(worker, instance.id);
  }
  const state = await check(apiUrl, instance.key);
  if (state === 'ok' || state === 'resting') return { ok: true, apiUrl };
  return { ok: false, status: 'failed', reloadable: allowReload };
}

function startWatching(instance) {
  if (watching) return;
  watching = true;
  const tick = async () => {
    clearTimeout(retryTimer);
    if (starting) return;
    const state = await check(currentUrl, currentKey);
    if (state === 'ok') {
      say({ status: 'running', apiUrl: currentUrl, key: currentKey });
      return;
    }
    if (state === 'resting') {
      // Every upstream rested on a limit: the local server runs again from the
      // top and asks them once more.
      say({ status: 'restarting', apiUrl: currentUrl, key: currentKey });
      const worker = navigator.serviceWorker.controller;
      if (worker) await askRestart(worker, instance.id);
      const after = await check(currentUrl, currentKey);
      if (after === 'ok' || after === 'resting') {
        say({ status: 'running', apiUrl: currentUrl, key: currentKey });
        return;
      }
      ensureLocalServer({ onStatus: statusListener, instance });
      return;
    }
    say({ status: 'restarting', apiUrl: currentUrl, key: currentKey });
    ensureLocalServer({ onStatus: statusListener, instance });
  };
  checkTimer = window.setInterval(() => {
    if (document.visibilityState === 'visible') tick();
  }, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tick();
  });
  window.addEventListener('online', () => tick());
  window.addEventListener('pageshow', () => tick());
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // A new worker took over (an update, or the browser stopped the old one):
    // it is handed the config it needs to answer again.
    const worker = navigator.serviceWorker.controller;
    if (worker && instance) sendConfig(worker, instance);
  });
  window.addEventListener('pagehide', () => clearInterval(checkTimer));
}

// Starts the local server, or starts it again when it is not answering. Safe
// to call on every page of the site and as often as needed: it runs once at a
// time and never throws at the page.
export async function ensureLocalServer({ onStatus = statusListener, instance = null, allowReload = false } = {}) {
  if (onStatus) statusListener = onStatus;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    say({ status: 'unsupported' });
    return null;
  }
  if (starting) return starting;
  const mine = instance || instanceOf();
  starting = (async () => {
    say({ status: 'starting', apiUrl: currentUrl, key: currentKey });
    let result = await callWorker(mine, { allowReload: false });
    if (result.ok) {
      failedRuns = 0;
      startWatching(mine);
      const ready = { status: 'running', apiUrl: result.apiUrl, key: mine.key, instance: mine };
      say(ready);
      return ready;
    }
    say({ status: 'restarting', apiUrl: currentUrl, key: currentKey });
    result = await callWorker(mine, { allowReload });
    if (result.ok) {
      failedRuns = 0;
      startWatching(mine);
      const ready = { status: 'running', apiUrl: result.apiUrl, key: mine.key, instance: mine };
      say(ready);
      return ready;
    }
    if (allowReload) {
      let reloaded = false;
      try {
        reloaded = sessionStorage.getItem(RELOAD_FLAG) === '1';
        if (!reloaded) sessionStorage.setItem(RELOAD_FLAG, '1');
      } catch {
        reloaded = true;
      }
      if (!reloaded) {
        say({ status: 'restarting', apiUrl: currentUrl, key: mine.key });
        window.location.reload();
        return null;
      }
    }
    say({ status: 'failed', apiUrl: currentUrl, key: mine.key });
    clearTimeout(retryTimer);
    // A browser that will not start it is tried less and less often, so a page
    // left open is not asking every few seconds forever.
    failedRuns += 1;
    const wait = Math.min(RETRY_LONGEST_MS, RETRY_AFTER_FAILURE_MS * 2 ** Math.min(failedRuns, 4));
    retryTimer = window.setTimeout(() => {
      starting = null;
      ensureLocalServer({ onStatus: statusListener, instance: mine });
    }, wait);
    return null;
  })();
  try {
    return await starting;
  } finally {
    // The next call after this one has to be able to start again.
    setTimeout(() => {
      starting = null;
    }, 0);
  }
}

// The pool runs again from the top: an upstream that was resting on a limit is
// asked again at once. Used by the local server page's own button.
export async function restartLocalServer({ instance = null } = {}) {
  const mine = instance || instanceOf();
  const worker = typeof navigator !== 'undefined' && navigator.serviceWorker ? navigator.serviceWorker.controller : null;
  if (worker) await askRestart(worker, mine.id);
  starting = null;
  return ensureLocalServer({ instance: mine });
}

export function localServerAddress() {
  return { apiUrl: currentUrl, key: currentKey };
}
