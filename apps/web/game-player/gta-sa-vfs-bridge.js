// The Asset Vault Bridge — GTA San Andreas Phase 3.
//
// An independent JavaScript module that sits between the Asset Vault (the files
// a visitor imported from the copy they own, kept in IndexedDB) and any game
// runtime that needs random access to them, a Unity WebGL build included.
//
// Nothing here is a game file and nothing here is uploaded: the module reads
// synthetic or visitor-owned files from IndexedDB and from OPFS (Origin Private
// File System) in fixed-size chunks, so a file larger than the browser's memory
// can be seeked and read without ever copying it whole into RAM.
//
// Two sources, one contract:
//
//   idb    IndexedDB, store 'files' (the metadata record) and store 'chunks'
//          (one record per chunk). A sparse file (a test file whose missing
//          chunks are zeros) is allowed; a non-sparse file whose chunk is
//          missing is reported as E_INCOMPLETE.
//   opfs   the origin's private file system, read through Blob.slice, so a
//          browser without a synchronous access handle still reads any range.
//
// Every failure is a VfsError with a code:
//   E_NOT_FOUND   no such file
//   E_RANGE       an offset/length outside the file
//   E_INCOMPLETE  the file is shorter than its declared size
//   E_ACCESS      the browser refused the storage (quota, permission, closed db)
//   E_UNAVAILABLE this browser has no IndexedDB or no OPFS
//   E_CLOSED      the reader was closed
//   E_USAGE       a bad argument

export const VFS = {
  dbName: 'aigameria-gta-vault-bridge',
  dbVersion: 1,
  storeFiles: 'files',
  storeChunks: 'chunks',
  chunkSize: 4 * 1024 * 1024,
  defaultGameId: 'grand-theft-auto-san-andreas',
};

export class VfsError extends Error {
  constructor(code, message, detail) {
    super(message);
    this.name = 'VfsError';
    this.code = code;
    this.detail = detail || null;
  }
}
export function vfsError(code, message, detail) {
  return new VfsError(code, message, detail);
}
export function codeOf(error) {
  if (error && typeof error.code === 'string' && /^E_/.test(error.code)) return error.code;
  return 'E_ACCESS';
}

function textOf(value) {
  return String(value === null || value === undefined ? '' : value);
}
function keyOf(gameId, path, index) {
  return textOf(gameId) + '\u0000' + textOf(path) + '\u0000' + String(index);
}
function metaKey(gameId, path) {
  return textOf(gameId) + '\u0000' + textOf(path);
}
function toBytes(value) {
  if (!value) return null;
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (typeof value === 'object' && value.buffer instanceof ArrayBuffer) {
    return new Uint8Array(value.buffer, value.byteOffset || 0, value.byteLength || value.buffer.byteLength);
  }
  return null;
}

// IndexedDB, opened once per page.
let dbPromise = null;
export function hasIndexedDb() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}
export function openBridgeDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(vfsError('E_UNAVAILABLE', 'IndexedDB is not available in this browser'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(VFS.dbName, VFS.dbVersion);
    } catch (error) {
      reject(vfsError('E_ACCESS', 'IndexedDB refused to open: ' + textOf(error && error.message)));
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(VFS.storeFiles)) db.createObjectStore(VFS.storeFiles);
      if (!db.objectStoreNames.contains(VFS.storeChunks)) db.createObjectStore(VFS.storeChunks);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(vfsError('E_ACCESS', 'IndexedDB could not be opened', request.error));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}
function wait(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('the bridge request failed'));
  });
}
function done(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('the bridge transaction failed'));
    transaction.onabort = () => reject(transaction.error || new Error('the bridge transaction stopped'));
  });
}

// Stores one file's metadata and only the chunks it is given, one chunk at a
// time. `chunks` is a list of { index, bytes } (bytes a Uint8Array/ArrayBuffer)
// or { index, fill, length } for a synthetic run of one byte. Nothing is
// copied whole: each chunk is written as its own record.
export async function putVaultFile({ gameId, path, size, sparse = false, chunks = [], chunkSize = VFS.chunkSize }) {
  const id = gameId || VFS.defaultGameId;
  const name = textOf(path);
  if (!name) throw vfsError('E_USAGE', 'a file path is needed to store a vault file');
  const bytesTotal = Number(size);
  if (!Number.isFinite(bytesTotal) || bytesTotal < 0) throw vfsError('E_USAGE', 'a file size is needed to store a vault file');
  const step = Number(chunkSize) > 0 ? Number(chunkSize) : VFS.chunkSize;
  const count = Math.max(1, Math.ceil(bytesTotal / step));
  const meta = { gameId: id, path: name, size: bytesTotal, chunkSize: step, chunkCount: count, sparse: Boolean(sparse), at: Date.now() };
  const packed = [];
  for (const chunk of chunks || []) {
    const index = Number(chunk && chunk.index);
    if (!Number.isInteger(index) || index < 0) throw vfsError('E_USAGE', 'a chunk index must be a non-negative integer');
    const at = index * step;
    const limit = Math.max(0, Math.min(step, bytesTotal - at));
    let bytes = toBytes(chunk.bytes);
    if (!bytes && Number(chunk.length) > 0) {
      const fill = Number(chunk.fill) || 0;
      bytes = new Uint8Array(Math.min(Number(chunk.length), limit || step)).fill(fill & 0xff);
    }
    if (!bytes) throw vfsError('E_USAGE', 'a chunk needs bytes or a fill length');
    if (bytes.byteLength > step) throw vfsError('E_USAGE', 'a chunk is larger than the chunk size', { index, bytes: bytes.byteLength, chunkSize: step });
    packed.push({ index, bytes });
  }
  try {
    const db = await openBridgeDb();
    const old = await wait(db.transaction([VFS.storeChunks], 'readonly').objectStore(VFS.storeChunks).getAllKeys());
    const transaction = db.transaction([VFS.storeFiles, VFS.storeChunks], 'readwrite');
    transaction.objectStore(VFS.storeFiles).put(meta, metaKey(id, name));
    const store = transaction.objectStore(VFS.storeChunks);
    const prefix = keyOf(id, name, '');
    for (const key of old || []) {
      if (String(key).startsWith(prefix)) store.delete(key);
    }
    for (const one of packed) store.put({ index: one.index, bytes: one.bytes, length: one.bytes.byteLength }, keyOf(id, name, one.index));
    await done(transaction);
  } catch (error) {
    throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'the vault could not store the file', error);
  }
  return meta;
}

export async function statVaultFile(gameId, path) {
  const id = gameId || VFS.defaultGameId;
  try {
    const db = await openBridgeDb();
    const store = db.transaction([VFS.storeFiles], 'readonly').objectStore(VFS.storeFiles);
    const meta = await wait(store.get(metaKey(id, textOf(path))));
    return meta || null;
  } catch (error) {
    throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'the vault could not read the file record', error);
  }
}
export async function deleteVaultFile(gameId, path) {
  const id = gameId || VFS.defaultGameId;
  const name = textOf(path);
  try {
    const db = await openBridgeDb();
    const keys = await wait(db.transaction([VFS.storeChunks], 'readonly').objectStore(VFS.storeChunks).getAllKeys());
    const transaction = db.transaction([VFS.storeFiles, VFS.storeChunks], 'readwrite');
    transaction.objectStore(VFS.storeFiles).delete(metaKey(id, name));
    const store = transaction.objectStore(VFS.storeChunks);
    const prefix = keyOf(id, name, '');
    for (const key of keys || []) {
      if (String(key).startsWith(prefix)) store.delete(key);
    }
    await done(transaction);
  } catch (error) {
    throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'the vault could not remove the file', error);
  }
  return true;
}
export async function clearBridgeVault() {
  try {
    const db = await openBridgeDb();
    const transaction = db.transaction([VFS.storeFiles, VFS.storeChunks], 'readwrite');
    transaction.objectStore(VFS.storeFiles).clear();
    transaction.objectStore(VFS.storeChunks).clear();
    await done(transaction);
  } catch (error) {
    throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'the vault could not be cleared', error);
  }
  return true;
}

// The IndexedDB reader: it holds the metadata and fetches one chunk record at
// a time, so its own memory never grows with the file.
const idbSource = {
  name: 'idb',
  async getMeta(gameId, path) {
    const meta = await statVaultFile(gameId, path);
    if (!meta) throw vfsError('E_NOT_FOUND', 'the vault has no file at ' + textOf(path));
    return meta;
  },
  async getChunk(gameId, path, index) {
    let db;
    try {
      db = await openBridgeDb();
    } catch (error) {
      throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'the vault could not be opened', error);
    }
    try {
      const store = db.transaction([VFS.storeChunks], 'readonly').objectStore(VFS.storeChunks);
      const record = await wait(store.get(keyOf(gameId, path, index)));
      if (!record) return null;
      const bytes = toBytes(record.bytes);
      if (!bytes && record.error) throw vfsError('E_ACCESS', 'the chunk could not be read: ' + textOf(record.error));
      if (!bytes) return { missingBytes: true };
      return { bytes, length: Number(record.length) || bytes.byteLength };
    } catch (error) {
      if (error instanceof VfsError) throw error;
      throw vfsError('E_ACCESS', 'the vault could not read a chunk', error);
    }
  },
};

// The OPFS reader: same contract, read through Blob.slice so a single range is
// loaded and the whole file never is.
export function hasOpfs() {
  return typeof navigator !== 'undefined' && Boolean(navigator && navigator.storage && typeof navigator.storage.getDirectory === 'function');
}
async function opfsDir(gameId) {
  if (!hasOpfs()) throw vfsError('E_UNAVAILABLE', 'OPFS is not available in this browser');
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle(textOf(gameId || VFS.defaultGameId), { create: true });
  } catch (error) {
    throw vfsError('E_ACCESS', 'OPFS refused its directory: ' + textOf(error && error.message), error);
  }
}
export async function writeOpfsTestFile({ gameId, path, size, sparse = false, chunks = [], chunkSize = VFS.chunkSize }) {
  const id = gameId || VFS.defaultGameId;
  const name = textOf(path);
  if (!name) throw vfsError('E_USAGE', 'a file path is needed to write an OPFS file');
  const bytesTotal = Number(size);
  if (!Number.isFinite(bytesTotal) || bytesTotal < 0) throw vfsError('E_USAGE', 'a file size is needed to write an OPFS file');
  const step = Number(chunkSize) > 0 ? Number(chunkSize) : VFS.chunkSize;
  try {
    const dir = await opfsDir(id);
    const slash = name.lastIndexOf('/');
    const folder = slash > 0 ? await dir.getDirectoryHandle(name.slice(0, slash), { create: true }) : dir;
    const handle = await folder.getFileHandle(slash > 0 ? name.slice(slash + 1) : name, { create: true });
    const writable = await handle.createWritable();
    // Write chunk by chunk, in order, zero-filling the gaps a sparse test file
    // leaves out; a 4 MiB zero chunk is reused rather than rebuilt.
    const zeros = new Uint8Array(step);
    const wanted = new Map();
    for (const chunk of chunks || []) {
      const index = Number(chunk && chunk.index);
      if (!Number.isInteger(index) || index < 0) throw vfsError('E_USAGE', 'a chunk index must be a non-negative integer');
      const at = index * step;
      const limit = Math.max(0, Math.min(step, bytesTotal - at));
      let bytes = toBytes(chunk.bytes);
      if (!bytes && Number(chunk.length) > 0) {
        const fill = Number(chunk.fill) || 0;
        bytes = new Uint8Array(Math.min(Number(chunk.length), limit || step)).fill(fill & 0xff);
      }
      if (!bytes) throw vfsError('E_USAGE', 'a chunk needs bytes or a fill length');
      wanted.set(index, { at, bytes });
    }
    const sparseIndexes = sparse
      ? [0, Math.floor((bytesTotal - 1) / step)]
      : Array.from({ length: Math.ceil(bytesTotal / step) }, (_, index) => index);
    for (const index of Array.from(new Set([...sparseIndexes, ...wanted.keys()])).sort((a, b) => a - b)) {
      const at = index * step;
      const limit = Math.max(0, Math.min(step, bytesTotal - at));
      const one = wanted.get(index);
      if (!one) {
        await writable.write({ type: 'write', position: at, data: zeros.subarray(0, limit) });
      } else {
        const piece = one.bytes;
        await writable.write({ type: 'write', position: at, data: piece });
        if (piece.byteLength < limit) await writable.write({ type: 'write', position: at + piece.byteLength, data: zeros.subarray(0, limit - piece.byteLength) });
      }
    }
    await writable.truncate(bytesTotal);
    await writable.close();
  } catch (error) {
    throw error instanceof VfsError ? error : vfsError('E_ACCESS', 'OPFS could not write the test file', error);
  }
  return { gameId: id, path: name, size: bytesTotal, sparse: Boolean(sparse), chunkSize: step };
}
const opfsSource = {
  name: 'opfs',
  async locate(gameId, path) {
    const id = gameId || VFS.defaultGameId;
    const name = textOf(path);
    try {
      let folder = await opfsDir(id);
      const parts = name.split('/').filter(Boolean);
      for (let i = 0; i < parts.length - 1; i += 1) folder = await folder.getDirectoryHandle(parts[i]);
      const handle = await folder.getFileHandle(parts[parts.length - 1]);
      return { id, name, handle, file: await handle.getFile() };
    } catch (error) {
      if (error instanceof VfsError) throw error;
      if (error && (error.name === 'NotFoundError' || error.name === 'TypeMismatchError')) {
        throw vfsError('E_NOT_FOUND', 'OPFS has no file at ' + name);
      }
      throw vfsError('E_ACCESS', 'OPFS could not open the file: ' + textOf(error && error.message), error);
    }
  },
  async getMeta(gameId, path) {
    const located = await this.locate(gameId, path);
    return { gameId: located.id, path: located.name, size: located.file.size, chunkSize: VFS.chunkSize, chunkCount: Math.max(1, Math.ceil(located.file.size / VFS.chunkSize)), sparse: false, source: 'opfs' };
  },
  async getChunk(gameId, path, index) {
    const located = await this.locate(gameId, path);
    const at = index * VFS.chunkSize;
    if (at >= located.file.size) return null;
    try {
      const bytes = new Uint8Array(await located.file.slice(at, Math.min(at + VFS.chunkSize, located.file.size)).arrayBuffer());
      return { bytes, length: bytes.byteLength };
    } catch (error) {
      throw vfsError('E_ACCESS', 'OPFS could not read a range: ' + textOf(error && error.message), error);
    }
  },
};

function sourceOf(name) {
  if (name === 'idb') return idbSource;
  if (name === 'opfs') return opfsSource;
  throw vfsError('E_USAGE', 'unknown vault source: ' + textOf(name));
}

// Opens a file for random-access reading. The returned reader keeps no whole
// file: every readAt(offset, length) fetches just the chunks it covers, and
// readRange(offset, length, chunkBytes) yields them one at a time as an async
// generator. `source` may replace the default (IndexedDB) with 'opfs' or with
// a source object that has getMeta and getChunk, which is how a read failure
// is proven to become E_ACCESS.
export async function openVaultRead(gameId, path, options = {}) {
  const id = gameId || VFS.defaultGameId;
  const name = textOf(path);
  const source = options.source && typeof options.source === 'object' ? options.source : sourceOf(options.vault || 'idb');
  const meta = await source.getMeta(id, name);
  const size = Number(meta && meta.size);
  if (!Number.isFinite(size) || size < 0) throw vfsError('E_USAGE', 'the file record has no valid size');
  const chunkSize = Number(meta && meta.chunkSize) > 0 ? Number(meta.chunkSize) : VFS.chunkSize;
  const sparse = Boolean(meta && meta.sparse);
  const state = { closed: false, chunksFetched: 0, bytesRead: 0, largestFetch: 0 };
  const failed = (error) => {
    if (error instanceof VfsError) return error;
    return vfsError('E_ACCESS', 'the vault read failed: ' + textOf(error && error.message), error);
  };
  const fetchChunk = async (index) => {
    state.chunksFetched += 1;
    let record;
    try {
      record = await source.getChunk(id, name, index);
    } catch (error) {
      throw failed(error);
    }
    if (record && record.missingBytes) {
      throw vfsError('E_INCOMPLETE', 'chunk ' + String(index) + ' of ' + name + ' has no bytes stored');
    }
    if (!record) {
      if (sparse) return new Uint8Array(chunkSize);
      throw vfsError('E_INCOMPLETE', 'chunk ' + String(index) + ' of ' + name + ' is missing');
    }
    const bytes = toBytes(record.bytes);
    if (!bytes) throw vfsError('E_ACCESS', 'chunk ' + String(index) + ' of ' + name + ' could not be read');
    state.largestFetch = Math.max(state.largestFetch, bytes.byteLength);
    return bytes;
  };
  const reader = {
    gameId: id,
    path: name,
    source: meta && meta.source ? meta.source : source.name || 'idb',
    size,
    chunkSize,
    sparse,
    stats: state,
    stat() {
      return { size, chunkSize, sparse, chunks: Math.max(1, Math.ceil(size / chunkSize)) };
    },
    async readAt(offset, length) {
      if (state.closed) throw vfsError('E_CLOSED', 'the reader for ' + name + ' is closed');
      const at = Number(offset);
      const want = length === undefined ? Math.max(0, size - at) : Number(length);
      if (!Number.isFinite(at) || !Number.isInteger(at) || at < 0 || at > size) throw vfsError('E_RANGE', 'offset ' + String(offset) + ' is outside the file of ' + String(size) + ' bytes');
      if (!Number.isFinite(want) || !Number.isInteger(want) || want < 0) throw vfsError('E_RANGE', 'the read length ' + String(length) + ' is invalid');
      const end = Math.min(size, at + want);
      const total = end - at;
      if (total <= 0) return new Uint8Array(0);
      const out = new Uint8Array(total);
      let filled = 0;
      while (filled < total) {
        const position = at + filled;
        const index = Math.floor(position / chunkSize);
        const inside = position - index * chunkSize;
        const chunk = await fetchChunk(index);
        if (chunk.byteLength <= inside && !sparse && (index + 1) * chunkSize <= size) {
          throw vfsError('E_INCOMPLETE', 'chunk ' + String(index) + ' of ' + name + ' is shorter than the chunk size');
        }
        const take = Math.min(total - filled, chunk.byteLength - inside > 0 ? chunk.byteLength - inside : total - filled);
        if (chunk.byteLength - inside > 0) out.set(chunk.subarray(inside, inside + take), filled);
        filled += take;
      }
      state.bytesRead += total;
      return out;
    },
    async readRange(offset, length, step) {
      if (state.closed) throw vfsError('E_CLOSED', 'the reader for ' + name + ' is closed');
      const at = Number(offset || 0);
      const want = length === undefined ? size - at : Number(length);
      const span = Math.max(1, Number(step) > 0 ? Number(step) : chunkSize);
      async function* walk() {
        let done = 0;
        while (done < want && at + done < size) {
          const piece = await reader.readAt(at + done, Math.min(span, want - done, size - (at + done)));
          if (!piece.byteLength) break;
          done += piece.byteLength;
          yield { offset: at + done - piece.byteLength, bytes: piece };
        }
      }
      return walk();
    },
    close() {
      state.closed = true;
    },
  };
  return reader;
}

// Static validation of a vault file by its own bytes: every check names an
// offset and the ASCII text it expects there (an IMG archive says "VER2" at 0,
// an executable says "MZ" at 0).
export async function validateVaultFile(reader, checks) {
  const findings = [];
  for (const check of checks || []) {
    const at = Number(check && check.offset) || 0;
    const magic = textOf(check && check.magic);
    if (!magic) continue;
    try {
      const bytes = await reader.readAt(at, magic.length);
      const seen = Array.from(bytes).map((code) => String.fromCharCode(code)).join('');
      if (seen !== magic) findings.push({ offset: at, expected: magic, seen, ok: false });
    } catch (error) {
      findings.push({ offset: at, expected: magic, seen: '', ok: false, code: codeOf(error), message: textOf(error && error.message) });
    }
  }
  const ok = findings.every((one) => one.ok);
  return { ok, findings };
}

export function vfsContract() {
  return {
    version: 1,
    chunkSize: VFS.chunkSize,
    sources: ['idb', 'opfs'],
    reader: ['stat', 'readAt', 'readRange', 'close'],
    errors: ['E_NOT_FOUND', 'E_RANGE', 'E_INCOMPLETE', 'E_ACCESS', 'E_UNAVAILABLE', 'E_CLOSED', 'E_USAGE'],
    validation: 'validateVaultFile(reader, [{ offset, magic }])',
    storage: 'browser only: IndexedDB and OPFS, never a server-side file store',
  };
}

export default {
  VFS,
  VfsError,
  openVaultRead,
  statVaultFile,
  putVaultFile,
  deleteVaultFile,
  clearBridgeVault,
  writeOpfsTestFile,
  validateVaultFile,
  hasIndexedDb,
  hasOpfs,
  codeOf,
  vfsContract,
};
