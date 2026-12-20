// The legal asset vault: the files a visitor imports for a game they own,
// kept in this browser only (IndexedDB), never uploaded, never bundled and
// never downloaded by AIGAMERIA.
//
// The validation is a pure function (validateImport) so the same rule runs in
// the Console TV and in the tests: a requirement is a list of items
// (the game's own files, a BIOS, ...), each item names the formats it accepts,
// and a file is matched to the item whose formats it carries. A BIOS image is
// recognised by its name (bios, scph, dc_boot, dc_flash, saturn) and never
// serves as the game disc.

const DB_NAME = 'aigameria-assets';
const DB_VERSION = 1;
const STORE_GAMES = 'games';
const STORE_FILES = 'files';

const memoryGames = new Map();
const memoryFiles = new Map();
let dbPromise = null;

function extOf(name) {
  const value = String(name === null || name === undefined ? '' : name);
  const at = value.lastIndexOf('.');
  return at >= 0 ? value.slice(at).toLowerCase() : '';
}
function isBiosName(name) {
  return /bios|scph|dc_boot|dc_flash|saturn/i.test(String(name || ''));
}
// The path inside the copy the visitor chose: a picked folder keeps its own
// tree (models/gta3.img, data/carcols.dat, ...) without the chosen folder's
// own name, so the runtime can match the game's real layout.
function relativePath(file) {
  const value = String((file && (file.webkitRelativePath || file.name)) || '');
  const parts = value.split('/').filter(Boolean);
  if (parts.length > 1 && file && file.webkitRelativePath) parts.shift();
  return parts.join('/') || value;
}
function accepts(item, ext) {
  const formats = Array.isArray(item && item.formats) ? item.formats.map((one) => String(one).toLowerCase()) : [];
  return formats.length === 0 || formats.includes(ext);
}

// Validates the chosen files against one game's requirement. Nothing is
// guessed: an item is satisfied only by a file whose extension (and name for a
// BIOS) matches it; the rest is reported as missing, with its label.
export function validateImport(requirement, files) {
  const items = Array.isArray(requirement && requirement.requires) ? requirement.requires : [];
  const chosen = Array.isArray(files) ? files.filter((file) => file && String(file.name || '').trim()) : [];
  const matched = new Map(items.map((item) => [item.id, []]));
  const unused = [];
  const biosItems = items.filter((item) => item.kind === 'bios');
  const gameItems = items.filter((item) => item.kind !== 'bios');
  for (const file of chosen) {
    const name = String(file.name);
    const ext = extOf(name);
    let item = null;
    if (biosItems.length && isBiosName(name)) item = biosItems.find((one) => accepts(one, ext)) || null;
    if (!item) item = gameItems.find((one) => accepts(one, ext)) || null;
    if (item) matched.get(item.id).push({ name, size: Number(file.size) || 0 });
    else unused.push({ name, size: Number(file.size) || 0 });
  }
  const satisfied = [];
  const missing = [];
  for (const item of items) {
    if ((matched.get(item.id) || []).length > 0) satisfied.push(item.id);
    else missing.push({ id: item.id, kind: item.kind || 'game', label: item.label || item.id, formats: item.formats || [] });
  }
  const list = chosen.map((file) => ({ name: String(file.name), size: Number(file.size) || 0 })).slice(0, 200);
  return {
    ok: missing.length === 0 && chosen.length > 0,
    satisfied,
    missing,
    unused,
    files: list,
    totalBytes: chosen.reduce((sum, file) => sum + (Number(file.size) || 0), 0),
    items: items.length,
  };
}

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_GAMES)) db.createObjectStore(STORE_GAMES, { keyPath: 'gameId' });
      if (!db.objectStoreNames.contains(STORE_FILES)) db.createObjectStore(STORE_FILES);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('the asset vault could not be opened'));
  });
  return dbPromise;
}

function wait(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('the asset vault request failed'));
  });
}
function done(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('the asset vault transaction failed'));
    transaction.onabort = () => reject(transaction.error || new Error('the asset vault transaction stopped'));
  });
}

function announce(gameId) {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('aigameria:assets', { detail: { gameId } }));
    }
  } catch (error) {
    /* a page without events still keeps the vault */
  }
}

// Saves the files the visitor owns for one game. The bytes stay in this
// browser's IndexedDB; the record keeps only the names, the sizes and the time.
export async function saveImportedFiles(gameId, files, requirement) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  if (!id) throw new Error('a game id is needed to import files');
  const chosen = (Array.isArray(files) ? files : [])
    .filter((file) => file && String(file.name || '').trim())
    .map((file) => ({
      name: relativePath(file),
      size: Number(file.size) || 0,
      type: String(file.type || ''),
      source: file,
    }));
  const validation = validateImport(requirement || { requires: [] }, chosen);
  if (!validation.ok) throw new Error('the chosen files do not satisfy the game requirement');
  const record = {
    gameId: id,
    at: Date.now(),
    files: validation.files,
    totalBytes: validation.totalBytes,
    requirement: requirement ? { engine: requirement.engine || '', platform: requirement.platform || '' } : null,
  };
  const packed = [];
  for (const file of chosen) {
    let bytes = null;
    try {
      const source = file.source;
      bytes = typeof source.arrayBuffer === 'function' ? await source.arrayBuffer() : null;
    } catch (error) {
      bytes = null;
    }
    packed.push({ name: String(file.name), size: Number(file.size) || 0, type: String(file.type || ''), bytes });
  }
  try {
    const db = await openDb();
    const oldKeys = await wait(db.transaction([STORE_FILES], 'readonly').objectStore(STORE_FILES).getAllKeys());
    const transaction = db.transaction([STORE_GAMES, STORE_FILES], 'readwrite');
    const games = transaction.objectStore(STORE_GAMES);
    const store = transaction.objectStore(STORE_FILES);
    for (const key of oldKeys || []) {
      if (String(key).startsWith(id + '/')) store.delete(key);
    }
    games.put(record);
    for (const file of packed) {
      store.put({ gameId: id, name: file.name, size: file.size, type: file.type, bytes: file.bytes, at: record.at }, id + '/' + file.name);
    }
    await done(transaction);
  } catch (error) {
    memoryGames.set(id, record);
    memoryFiles.set(id, validation.files);
  }
  announce(id);
  return record;
}

export async function importedSummary(gameId) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  try {
    const db = await openDb();
    const transaction = db.transaction([STORE_GAMES], 'readonly');
    const record = await wait(transaction.objectStore(STORE_GAMES).get(id));
    return record || null;
  } catch (error) {
    return memoryGames.get(id) || null;
  }
}

export async function importedSummaries() {
  try {
    const db = await openDb();
    const transaction = db.transaction([STORE_GAMES], 'readonly');
    const records = await wait(transaction.objectStore(STORE_GAMES).getAll());
    return { games: Array.isArray(records) ? records : [], memory: false };
  } catch (error) {
    return { games: Array.from(memoryGames.values()), memory: true };
  }
}

// Every stored file of one game, with its bytes, for the game runtime.
export async function importedFiles(gameId) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  try {
    const db = await openDb();
    const keys = await wait(db.transaction([STORE_FILES], 'readonly').objectStore(STORE_FILES).getAllKeys());
    const prefix = id + '/';
    const wanted = (keys || []).map(String).filter((key) => key.startsWith(prefix)).sort();
    const out = [];
    for (const key of wanted) {
      const record = await wait(db.transaction([STORE_FILES], 'readonly').objectStore(STORE_FILES).get(key));
      if (!record) continue;
      out.push({
        name: String(record.name || key.slice(prefix.length)),
        size: Number(record.size) || 0,
        type: String(record.type || ''),
        bytes: record.bytes || null,
      });
    }
    return out;
  } catch (error) {
    return Array.from(memoryFiles.entries())
      .filter(([key]) => String(key).startsWith(id + '/'))
      .map(([key, file]) => ({ name: String(file && file.name || String(key).slice(id.length + 1)), size: Number(file && file.size) || 0, type: '', bytes: null }));
  }
}


// The bytes of one imported file, for a runtime that boots it.
export async function importedFile(gameId, name) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  try {
    const db = await openDb();
    const transaction = db.transaction([STORE_FILES], 'readonly');
    const record = await wait(transaction.objectStore(STORE_FILES).get(id + '/' + String(name)));
    return record || null;
  } catch (error) {
    return null;
  }
}

export async function removeImported(gameId) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  try {
    const db = await openDb();
    const keys = await wait(db.transaction([STORE_FILES], 'readonly').objectStore(STORE_FILES).getAllKeys());
    const transaction = db.transaction([STORE_GAMES, STORE_FILES], 'readwrite');
    const games = transaction.objectStore(STORE_GAMES);
    const store = transaction.objectStore(STORE_FILES);
    games.delete(id);
    for (const key of keys || []) {
      if (String(key).startsWith(id + '/')) store.delete(key);
    }
    await done(transaction);
  } catch (error) {
    memoryGames.delete(id);
    memoryFiles.delete(id);
  }
  announce(id);
  return true;
}

export async function clearImported() {
  try {
    const db = await openDb();
    const transaction = db.transaction([STORE_GAMES, STORE_FILES], 'readwrite');
    transaction.objectStore(STORE_GAMES).clear();
    transaction.objectStore(STORE_FILES).clear();
    await done(transaction);
  } catch (error) {
    memoryGames.clear();
    memoryFiles.clear();
  }
  announce('');
  return true;
}
