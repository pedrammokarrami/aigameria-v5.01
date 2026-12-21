/**
 * User corrections for translated dialogue lines.
 *
 * A correction is stored locally under the exact source line, source language and
 * target language, so the same line is shown with the visitor's own wording next
 * time instead of being re-translated differently. This is real user input, never
 * a hidden substitute translation.
 */

const KEY = 'petrosub.corrections';

export function correctionKey(source, { sourceLang = 'en', target = 'fa' } = {}) {
  return `${String(target || 'fa').toLowerCase()}|${String(sourceLang || 'en').toLowerCase()}|${String(
    source || ''
  )
    .trim()
    .toLowerCase()}`;
}

function read(storage, key) {
  try {
    const value = JSON.parse(storage?.getItem(key) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch (error) {
    return {};
  }
}

function write(storage, key, value) {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* blocked storage: the correction still applies to this visit */
  }
}

export function createCorrections({ storage = globalThis.localStorage, key = KEY, max = 80 } = {}) {
  const rows = read(storage, key);

  const save = () => {
    const keys = Object.keys(rows);
    while (keys.length > max) {
      const oldest = keys.shift();
      delete rows[oldest];
    }
    write(storage, key, rows);
  };

  return {
    get(source, context = {}) {
      const row = rows[correctionKey(source, context)];
      return row && row.text ? row : null;
    },
    remember(source, text, context = {}) {
      const sourceText = String(source || '').trim();
      const targetText = String(text || '').trim();
      if (!sourceText || !targetText) return false;
      const id = correctionKey(sourceText, context);
      rows[id] = {
        source: sourceText,
        text: targetText,
        sourceLang: String(context.sourceLang || 'en'),
        target: String(context.target || 'fa'),
        at: Date.now()
      };
      save();
      return true;
    },
    forget(source, context = {}) {
      const id = correctionKey(source, context);
      if (!(id in rows)) return false;
      delete rows[id];
      write(storage, key, rows);
      return true;
    },
    all: () => Object.values(rows).map((row) => ({ ...row }))
  };
}
