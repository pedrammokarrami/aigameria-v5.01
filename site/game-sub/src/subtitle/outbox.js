/**
 * Offline outbox for translation requests.
 *
 * A request that cannot reach the backend is kept in localStorage under one
 * de-duplicated key (same text/source/target is never queued twice), so a reload
 * or a long outage does not lose the line. When the connection comes back,
 * `flush()` sends each queued line once, removes only what was accepted, and
 * leaves still-failing network requests for the next reconnect.
 */

const KEY = 'petrosub.outbox';

function read(storage, key) {
  try {
    const value = JSON.parse(storage?.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter((item) => item && item.text) : [];
  } catch (error) {
    return [];
  }
}

function write(storage, key, items) {
  try {
    storage?.setItem(key, JSON.stringify(items));
  } catch (error) {
    /* blocked storage: this visit still keeps the queue in memory */
  }
}

export function outboxKey(request = {}) {
  return `${request.target || 'fa'}|${request.source || 'en'}|${String(request.text || '').trim().toLowerCase()}`;
}

export function createOutbox({
  storage = globalThis.localStorage,
  key = KEY,
  max = 20,
  send,
  onChange = () => {}
} = {}) {
  let items = read(storage, key);
  let flushing = null;

  function save() {
    write(storage, key, items);
    onChange(items.slice());
  }

  function queue(request = {}) {
    const text = String(request.text || '').trim();
    if (!text) return false;
    const row = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      source: String(request.source || 'en'),
      target: String(request.target || 'fa'),
      game: String(request.game || ''),
      previous: String(request.previous || ''),
      next: String(request.next || ''),
      queuedAt: Date.now(),
      attempts: 0,
      error: null
    };
    const duplicate = items.find((item) => outboxKey(item) === outboxKey(row));
    if (duplicate) return false;
    items.push(row);
    while (items.length > max) items.shift();
    save();
    return true;
  }

  async function flush() {
    if (flushing) return flushing;
    if (!items.length) return [];
    flushing = (async () => {
      const results = [];
      for (const item of items.slice()) {
        item.attempts += 1;
        try {
          const answer = await send({ ...item });
          const index = items.findIndex((row) => row.id === item.id);
          if (index >= 0) items.splice(index, 1);
          results.push({ ...item, status: 'done', answer });
        } catch (error) {
          const reason = String(error?.message || 'service');
          item.error = reason;
          if (reason === 'quota' || reason === 'blocked') {
            const index = items.findIndex((row) => row.id === item.id);
            if (index >= 0) items.splice(index, 1);
            results.push({ ...item, status: 'failed', error: reason });
          } else if (reason === 'service' || reason === 'queued' || reason === 'offline') {
            save();
            break;
          }
        }
        save();
      }
      save();
      return results;
    })();
    try {
      return await flushing;
    } finally {
      flushing = null;
    }
  }

  return {
    queue,
    flush,
    pending: () => items.slice(),
    count: () => items.length,
    clear: () => {
      items = [];
      save();
    }
  };
}
