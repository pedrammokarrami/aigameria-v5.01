// Petros Download, the arm a page can run: one file is fetched in parts over
// several connections, every finished part is kept on this device, and a pause,
// a lost network or a closed tab does not begin again from zero. The desktop
// engine is the same behaviour in Rust; a page cannot run that engine, so this
// is its browser side — byte ranges, retries that back off, a check of the
// finished file, and nothing invented about how far it has got.

export const PARTS = 4;
// A small file is one connection: four ranges on a few kilobytes cost four
// requests and save nothing.
const PARTS_MIN_BYTES = 256 * 1024;
const RETRY_WAITS = [400, 1200, 3600];

// Where each connection begins and ends for a file of `total` bytes.
export function planParts(total, parts = PARTS) {
  const size = Math.max(0, Math.floor(Number(total) || 0));
  if (!size) return [];
  const count = size < PARTS_MIN_BYTES ? 1 : Math.max(1, Math.min(PARTS, Math.floor(parts) || 1));
  const step = Math.ceil(size / count);
  const out = [];
  for (let index = 0; index < count; index++) {
    const start = index * step;
    if (start >= size) break;
    out.push({ index, start, end: Math.min(size, start + step) - 1 });
  }
  return out;
}

export function percentOf(received, total) {
  const done = Math.max(0, Number(received) || 0);
  const all = Math.max(0, Number(total) || 0);
  if (!all) return 0;
  return Math.max(0, Math.min(100, Math.round((done / all) * 1000) / 10));
}

// Seconds left at the speed this download is really going, or null while it is
// not moving.
export function etaFor(received, total, bytesPerSecond) {
  const left = Math.max(0, (Number(total) || 0) - (Number(received) || 0));
  const speed = Number(bytesPerSecond) || 0;
  if (!left) return 0;
  if (speed <= 0) return null;
  return Math.round(left / speed);
}

const aborted = () => new DOMException('aborted', 'AbortError');

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(aborted());
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(aborted());
    }, { once: true });
  });
}

// The parts live in the browser's own store so the download survives a reload;
// a browser that refuses the store keeps them in memory for this tab only.
const MEMORY = new Map();
let dbPromise = null;

function openDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const request = indexedDB.open('petros-download', 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('parts')) db.createObjectStore('parts');
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

async function readPart(key) {
  if (MEMORY.has(key)) return MEMORY.get(key);
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const request = db.transaction('parts', 'readonly').objectStore('parts').get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writePart(key, buffer) {
  MEMORY.set(key, buffer);
  const db = await openDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const request = db.transaction('parts', 'readwrite').objectStore('parts').put(buffer, key);
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function clearParts(prefix) {
  for (const key of [...MEMORY.keys()]) if (key.startsWith(prefix)) MEMORY.delete(key);
  const db = await openDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const store = db.transaction('parts', 'readwrite').objectStore('parts');
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) {
          resolve();
          return;
        }
        if (String(cursor.key).startsWith(prefix)) cursor.delete();
        cursor.continue();
      };
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function readBody(response, onChunk, signal) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const bytes = new Uint8Array(await response.arrayBuffer());
    onChunk(bytes.byteLength);
    return bytes;
  }
  const reader = response.body.getReader();
  const pieces = [];
  let size = 0;
  for (;;) {
    if (signal?.aborted) throw aborted();
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength) {
      pieces.push(value);
      size += value.byteLength;
      onChunk(value.byteLength);
    }
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    out.set(piece, at);
    at += piece.byteLength;
  }
  return out;
}

async function digestOf(bytes) {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) return '';
    const hash = await subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(hash)].map((one) => one.toString(16).padStart(2, '0')).join('');
  } catch {
    return '';
  }
}

// One download of one file, with the progress it is really making.
export class VoicePackDownload {
  constructor(url, { parts = PARTS, expectedBytes = 0, sha256 = '', onEvent = () => {} } = {}) {
    this.url = url;
    this.parts = parts;
    this.expectedBytes = Number(expectedBytes) || 0;
    this.sha256 = String(sha256 || '');
    this.onEvent = onEvent;
    this.state = 'idle';
    this.received = 0;
    this.total = this.expectedBytes;
    this.resumed = false;
    this.resumable = true;
    this.verified = '';
    this.message = '';
    this._abort = null;
    this._paused = false;
    this._cancelled = false;
    this._done = null;
    this._wake = null;
    this._samples = [];
  }

  get progress() {
    const speed = this._speed();
    return {
      state: this.state,
      received: this.received,
      total: this.total,
      percent: percentOf(this.received, this.total),
      speed,
      eta: etaFor(this.received, this.total, speed),
      connections: this.resumable ? Math.max(1, planParts(this.total, this.parts).length) : 1,
      resumed: this.resumed,
      verified: this.verified,
      message: this.message,
    };
  }

  _emit() {
    try {
      this.onEvent(this.progress);
    } catch {
      /* the view is gone; the download carries on */
    }
  }

  _speed() {
    const samples = this._samples;
    if (samples.length < 2) return 0;
    const first = samples[0];
    const last = samples[samples.length - 1];
    const seconds = (last.at - first.at) / 1000;
    if (seconds < 0.3) return 0;
    return Math.max(0, (last.received - first.received) / seconds);
  }

  _mark() {
    const now = performance.now();
    this._samples.push({ at: now, received: this.received });
    while (this._samples.length > 2 && now - this._samples[0].at > 2000) this._samples.shift();
  }

  pause() {
    if (this.state !== 'working') return;
    this._paused = true;
    this.state = 'paused';
    this.message = 'Paused; what arrived is kept.';
    this._abort?.abort();
    this._emit();
  }

  async cancel() {
    this._cancelled = true;
    this._paused = false;
    this.state = 'cancelled';
    this.message = 'Cancelled.';
    this._abort?.abort();
    this._wake?.();
    this._emit();
    await clearParts(this._prefix());
  }

  start() {
    if (this._done) {
      if (this._paused) {
        this._paused = false;
        this.state = 'working';
        this.message = 'Carrying on.';
        this._emit();
        this._wake?.();
      }
      return this._done;
    }
    this._done = this._loop();
    return this._done;
  }

  _prefix() {
    return `petros:${this.url}:`;
  }

  async _loop() {
    this.state = 'working';
    this._emit();
    try {
      for (;;) {
        if (this._cancelled) throw new DOMException('cancelled', 'AbortError');
        if (this._paused) {
          await new Promise((resolve) => { this._wake = resolve; });
          this._wake = null;
          continue;
        }
        const result = await this._attempt();
        if (result === 'paused') continue;
        return result;
      }
    } catch (error) {
      if (this._cancelled) {
        this.state = 'cancelled';
      } else {
        this.state = 'failed';
        this.message = String((error && error.message) || error);
      }
      this._emit();
      throw error;
    }
  }

  async _attempt() {
    this._abort = new AbortController();
    try {
      const probe = await this._probe();
      const total = probe.total || this.expectedBytes || 0;
      this.total = total;
      this.resumable = probe.ranged;
      this._emit();

      if (!probe.ranged) {
        const bytes = await readBody(probe.response, (size) => this._tick(size), this._abort.signal);
        return this._finish(bytes, { resumable: false });
      }

      const plan = planParts(total, this.parts);
      if (!plan.length) {
        const response = await this._fetch({ headers: {}, signal: this._abort.signal });
        const bytes = await readBody(response, (size) => this._tick(size), this._abort.signal);
        return this._finish(bytes, { resumable: false });
      }

      const prefix = this._prefix();
      const buffers = new Array(plan.length).fill(null);
      let carried = 0;
      for (const part of plan) {
        const stored = await readPart(`${prefix}${part.index}`);
        if (stored && stored.byteLength === part.end - part.start + 1) {
          buffers[part.index] = new Uint8Array(stored);
          carried += buffers[part.index].byteLength;
        }
      }
      if (carried && !this.received) {
        this.received = carried;
        this.resumed = true;
        this.message = 'Continuing what this device already holds.';
        this._mark();
        this._emit();
      }

      const missing = plan.filter((part) => !buffers[part.index]);
      await Promise.all(missing.map((part) => this._part(part, buffers, `${prefix}${part.index}`)));

      const bytes = new Uint8Array(total);
      let at = 0;
      for (const part of plan) {
        const piece = buffers[part.index];
        if (!piece) throw new Error('A part of the file did not arrive.');
        bytes.set(piece, at);
        at += piece.byteLength;
      }
      return this._finish(bytes, { resumable: true });
    } catch (error) {
      if (this._paused && error?.name === 'AbortError') return 'paused';
      throw error;
    }
  }

  async _probe() {
    const response = await this._fetch({
      headers: { Range: 'bytes=0-0' },
      signal: this._abort.signal,
    });
    if (response.status === 206) {
      const range = response.headers.get('content-range') || '';
      const match = /\/(\d+)/.exec(range);
      try {
        await response.body?.cancel?.();
      } catch {
        /* nothing is read from the probe */
      }
      return { ranged: true, total: match ? Number(match[1]) : 0 };
    }
    const length = Number(response.headers.get('content-length') || 0);
    return { ranged: false, total: length, response };
  }

  async _fetch(options) {
    let lastError = null;
    for (let attempt = 0; attempt <= RETRY_WAITS.length; attempt++) {
      if (this._cancelled) throw new DOMException('cancelled', 'AbortError');
      if (attempt) {
        this.message = `Trying again (${attempt + 1})…`;
        this._emit();
        await wait(RETRY_WAITS[attempt - 1], options.signal);
      }
      try {
        const response = await fetch(this.url, { cache: 'no-store', ...options });
        if (response.ok || response.status === 206) return response;
        // A server that answers 4xx will not answer yes on the next try.
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new Error(`the file answered ${response.status}`);
        }
        lastError = new Error(`the file answered ${response.status}`);
      } catch (error) {
        if (error?.name === 'AbortError') throw error;
        if (error && /answered 4/.test(String(error.message))) throw error;
        lastError = error;
      }
    }
    throw lastError || new Error('the file could not be reached');
  }

  async _part(part, buffers, key) {
    const response = await this._fetch({
      headers: { Range: `bytes=${part.start}-${part.end}` },
      signal: this._abort.signal,
    });
    if (response.status !== 206) {
      throw new Error('the file does not answer byte ranges');
    }
    const bytes = await readBody(response, (size) => this._tick(size), this._abort.signal);
    if (bytes.byteLength !== part.end - part.start + 1) {
      throw new Error('a part of the file was cut short');
    }
    buffers[part.index] = bytes;
    await writePart(key, bytes.buffer);
  }

  _tick(size) {
    this.received += size;
    this._mark();
    this._emit();
  }

  async _finish(bytes, { resumable }) {
    this.state = 'verifying';
    this._emit();
    this.resumable = resumable;
    if (!this.total) this.total = bytes.byteLength;
    this.received = bytes.byteLength;
    this._mark();
    if (this.sha256) {
      const hash = await digestOf(bytes);
      if (hash && hash !== this.sha256.toLowerCase()) {
        await clearParts(this._prefix());
        throw new Error('The file arrived damaged; it was dropped.');
      }
      this.verified = hash ? 'checked' : 'unchecked';
    } else {
      this.verified = 'unchecked';
    }
    await clearParts(this._prefix());
    this.state = 'done';
    this.message = this.verified === 'checked' ? 'Checked and saved.' : 'Saved on this device.';
    this._emit();
    return {
      blob: new Blob([bytes], { type: 'application/json' }),
      bytes: bytes.byteLength,
      verified: this.verified,
      resumable,
    };
  }
}
