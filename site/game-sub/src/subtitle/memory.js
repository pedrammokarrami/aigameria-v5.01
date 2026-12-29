/**
 * Translation memory and packs.
 *
 * Every line the backend answered is kept on this device by source, target and
 * game, so a repeated line answers at once and offline, without a request. The
 * lines kept for one game and language are one pack that can be exported,
 * imported, or downloaded from the AIGAMERIA backend when it holds one.
 */
const KEY = 'petrosub.memory.v1';
const LIMIT = 2000;
const TEXT_MAX = 500;

const clean = (value) => String(value ?? '').trim();

export function createMemory({ storage = globalThis.localStorage } = {}) {
  let data = { entries: {} };
  try {
    const saved = JSON.parse(storage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object' && saved.entries && typeof saved.entries === 'object') data = saved;
  } catch (error) {
    /* blocked storage: the memory lives for this visit */
  }

  const save = () => {
    try {
      storage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      /* blocked storage: the memory lives for this visit */
    }
  };

  const keyFor = (source, game, target) => `${target}|${game || ''}|${clean(source).toLowerCase()}`;

  const trim = () => {
    const keys = Object.keys(data.entries);
    if (keys.length <= LIMIT) return;
    keys.sort((a, b) => (data.entries[a].at || 0) - (data.entries[b].at || 0));
    for (const key of keys.slice(0, keys.length - LIMIT)) delete data.entries[key];
  };

  const put = (source, { game = '', target = 'fa', text = '', engine = '' } = {}) => {
    const from = clean(source).slice(0, TEXT_MAX);
    const into = clean(text).slice(0, TEXT_MAX);
    if (!from || !into) return;
    data.entries[keyFor(from, game, target)] = {
      source: from,
      text: into,
      target: String(target || 'fa'),
      game: String(game || ''),
      engine: String(engine || '').slice(0, 24),
      at: Date.now()
    };
    trim();
    save();
  };

  return {
    get(source, { game = '', target = 'fa' } = {}) {
      const found = data.entries[keyFor(source, game, target)];
      return found && found.text ? { text: found.text, engine: 'memory' } : null;
    },
    put,
    size() {
      return Object.keys(data.entries).length;
    },
    pack(game = '', target = 'fa') {
      const entries = [];
      for (const entry of Object.values(data.entries)) {
        if (!entry || entry.target !== target) continue;
        if (String(entry.game || '') !== String(game || '')) continue;
        entries.push({ source: entry.source, target: entry.text, engine: entry.engine });
      }
      return {
        format: 'aigameria.gamesub.pack',
        version: 1,
        game: String(game || ''),
        target,
        exportedAt: new Date().toISOString(),
        entries
      };
    },
    importPack(pack, { game = '', target = 'fa' } = {}) {
      if (!pack || typeof pack !== 'object' || !Array.isArray(pack.entries)) {
        return { ok: false, added: 0, skipped: 0 };
      }
      const gameName = typeof pack.game === 'string' && pack.game ? pack.game : game;
      const language = typeof pack.target === 'string' && pack.target ? pack.target : target;
      let added = 0;
      let skipped = 0;
      for (const one of pack.entries) {
        if (!one || typeof one.source !== 'string' || typeof one.target !== 'string' || !clean(one.source) || !clean(one.target)) {
          skipped += 1;
          continue;
        }
        put(one.source, { game: gameName, target: language, text: one.target, engine: one.engine || 'pack' });
        added += 1;
      }
      return { ok: true, added, skipped };
    },
    clear() {
      data = { entries: {} };
      save();
    }
  };
}
