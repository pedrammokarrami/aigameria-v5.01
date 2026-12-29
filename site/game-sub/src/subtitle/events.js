/**
 * What this device's live screen did, and what it spent.
 *
 * Events keep the last two days of sessions, reconnects, errors and pauses on
 * the device only (never sent anywhere). Usage counts the lines answered, the
 * lines answered from memory and the minutes spent translating.
 */
const EVENTS_KEY = 'petrosub.events.v1';
const USAGE_KEY = 'petrosub.usage.v1';
const MAX_EVENTS = 300;
const KEEP_MS = 48 * 3600 * 1000;

export function createEvents({ storage = globalThis.localStorage, now = () => Date.now() } = {}) {
  let list = [];
  try {
    const saved = JSON.parse(storage.getItem(EVENTS_KEY) || '[]');
    if (Array.isArray(saved)) list = saved;
  } catch (error) {
    /* blocked storage: the log lives for this visit */
  }
  const save = () => {
    try {
      storage.setItem(EVENTS_KEY, JSON.stringify(list));
    } catch (error) {
      /* blocked storage */
    }
  };
  const prune = () => {
    const cutoff = now() - KEEP_MS;
    list = list.filter((event) => event && Number(event.at) >= cutoff).slice(-MAX_EVENTS);
  };
  prune();

  return {
    add(kind, detail = '') {
      list.push({ kind: String(kind).slice(0, 24), detail: String(detail).slice(0, 120), at: now() });
      prune();
      save();
    },
    recent() {
      prune();
      return list.slice();
    },
    clear() {
      list = [];
      save();
    }
  };
}

export function createUsage({ storage = globalThis.localStorage, now = () => Date.now() } = {}) {
  let data = { lines: 0, memoryHits: 0, sessions: 0, sessionMs: 0, sessionStart: 0 };
  try {
    const saved = JSON.parse(storage.getItem(USAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') data = { ...data, ...saved };
  } catch (error) {
    /* blocked storage: the counts live for this visit */
  }
  const save = () => {
    try {
      storage.setItem(USAGE_KEY, JSON.stringify(data));
    } catch (error) {
      /* blocked storage */
    }
  };

  return {
    addLine() {
      data.lines += 1;
      save();
    },
    addMemoryHit() {
      data.memoryHits += 1;
      save();
    },
    startSession() {
      data.sessions += 1;
      data.sessionStart = now();
      save();
    },
    endSession() {
      if (!data.sessionStart) return;
      data.sessionMs += Math.max(0, now() - data.sessionStart);
      data.sessionStart = 0;
      save();
    },
    summary() {
      const live = data.sessionStart ? Math.max(0, now() - data.sessionStart) : 0;
      return {
        lines: data.lines,
        memoryHits: data.memoryHits,
        sessions: data.sessions,
        minutes: Math.round((data.sessionMs + live) / 60000)
      };
    },
    reset() {
      data = { lines: 0, memoryHits: 0, sessions: 0, sessionMs: 0, sessionStart: 0 };
      save();
    }
  };
}
