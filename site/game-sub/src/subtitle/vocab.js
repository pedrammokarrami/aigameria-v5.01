/**
 * The vocabulary book: lines and words the player saved, with their translation.
 * Kept on the device, searchable, and exportable as one JSON file.
 */
const KEY = 'petrosub.vocab.v1';
const LIMIT = 1000;
const TEXT_MAX = 500;

const clean = (value) => String(value ?? '').trim();

export function createVocab({ storage = globalThis.localStorage } = {}) {
  let list = [];
  try {
    const saved = JSON.parse(storage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) list = saved;
  } catch (error) {
    /* blocked storage: the book lives for this visit */
  }
  const save = () => {
    try {
      storage.setItem(KEY, JSON.stringify(list));
    } catch (error) {
      /* blocked storage */
    }
  };

  const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();

  return {
    add(source, target, lang = 'fa') {
      const from = clean(source).slice(0, TEXT_MAX);
      const into = clean(target).slice(0, TEXT_MAX);
      if (!from || !into) return false;
      if (list.some((one) => same(one.source, from) && one.lang === lang)) return false;
      list.push({ source: from, target: into, lang: String(lang || 'fa'), at: Date.now() });
      if (list.length > LIMIT) list = list.slice(-LIMIT);
      save();
      return true;
    },
    list(query = '') {
      const needle = clean(query).toLowerCase();
      if (!needle) return list.slice().reverse();
      return list
        .filter((one) => String(one.source).toLowerCase().includes(needle) || String(one.target).includes(needle))
        .slice()
        .reverse();
    },
    remove(source, lang = 'fa') {
      const before = list.length;
      list = list.filter((one) => !(same(one.source, source) && one.lang === lang));
      if (list.length !== before) save();
      return list.length !== before;
    },
    clear() {
      list = [];
      save();
    },
    exportAll() {
      return { format: 'aigameria.gamesub.vocab', version: 1, exportedAt: new Date().toISOString(), entries: list.slice() };
    }
  };
}
