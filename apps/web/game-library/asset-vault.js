// The Asset Vault: the game files a visitor imported from the copy they own,
// kept in this browser's IndexedDB by the VFS bridge. Nothing here uploads
// a file; importedFiles only lists what the vault already holds for a game.

const DB_NAME = 'aigameria-gta-vault-bridge';
const DB_VERSION = 1;
const STORE = 'files';

function hasIndexedDb() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openVaultDb() {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error('IndexedDB is not available in this browser'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('the vault could not be opened'));
  });
}

export async function importedFiles(gameId) {
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  const db = await openVaultDb();
  try {
    const names = Array.from(db.objectStoreNames || []);
    if (!names.includes(STORE)) return [];
    const records = await new Promise((resolve, reject) => {
      const request = db.transaction([STORE], 'readonly').objectStore(STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('the vault could not be read'));
    });
    return records
      .filter((record) => record && String(record.gameId) === id && record.path)
      .map((record) => ({
        name: String(record.path),
        size: Number(record.size) || 0,
        sparse: Boolean(record.sparse),
      }));
  } finally {
    try { db.close(); } catch (error) { /* already closed */ }
  }
}

export default { importedFiles };
