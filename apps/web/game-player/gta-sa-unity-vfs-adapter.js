// The Unity WebGL VFS adapter — GTA San Andreas Phase 3.
//
// Unity's WebGL build cannot hold a browser File or a Blob: it calls a .jslib
// function synchronously from its own loop. This adapter is the JavaScript
// side of that contract, over the Asset Vault Bridge:
//
//   - the file index (path -> size) is loaded ahead of time by refresh(paths),
//   - open(path) gives a descriptor for one vault file,
//   - preload(fd, offset, length) brings the chunks a frame needs into the
//     adapter's own buffer, and preadPreloaded(fd, offset, length) copies them
//     out synchronously, as the .jslib call does,
//   - pread(fd, offset, length) is the same read as a Promise for a runtime
//     that can await it,
//   - beginSave(path) stages a save chunk by chunk in OPFS, never on a server.
//
// No file lives on a server, no bytes are uploaded: reads come from IndexedDB
// (or OPFS), saves stay in this browser's OPFS.
//
// The matching C# side declares:
//   [DllImport("__Internal")] static extern int AigameriaVfs_Stat(string path, out long size);
//   [DllImport("__Internal")] static extern int AigameriaVfs_Open(string path);
//   [DllImport("__Internal")] static extern int AigameriaVfs_Preload(int fd, long offset, int length);
//   [DllImport("__Internal")] static extern int AigameriaVfs_Pread(int fd, long offset, byte[] buffer, int length);
//   [DllImport("__Internal")] static extern void AigameriaVfs_Close(int fd);
// and the .jslib body calls window.AigameriaGtaVfs.stat / open / preload /
// preadPreloaded / close, which this module installs.

import { openVaultRead, statVaultFile, vfsError, codeOf, VFS, hasOpfs } from './gta-sa-vfs-bridge.js';

export function createUnityVfsAdapter({ gameId = VFS.defaultGameId, source = 'idb', maxCacheBytes = 8 * 1024 * 1024 } = {}) {
  const index = new Map();
  const files = new Map();
  const slots = new Map();
  let nextFd = 1;

  const api = {
    gameId,
    source,
    // The synchronous stat a .jslib call reads: only what refresh loaded.
    stat(path) {
      const name = String(path === null || path === undefined ? '' : path);
      return index.has(name) ? index.get(name) : null;
    },
    // Loads the size of each named file (and of one game's files when a list
    // is given) into the synchronous index.
    async refresh(paths) {
      const names = (Array.isArray(paths) ? paths : [paths]).map(String);
      const found = {};
      for (const name of names) {
        try {
          if (source === 'opfs') {
            const reader = await openVaultRead(gameId, name, { vault: 'opfs' });
            index.set(name, { size: reader.size, sparse: reader.sparse });
            found[name] = { size: reader.size };
            reader.close();
          } else {
            const meta = await statVaultFile(gameId, name);
            if (!meta) continue;
            index.set(name, { size: meta.size, sparse: Boolean(meta.sparse) });
            found[name] = { size: meta.size };
          }
        } catch (error) {
          found[name] = { error: codeOf(error), message: String((error && error.message) || error) };
        }
      }
      return found;
    },
    async open(path) {
      const name = String(path === null || path === undefined ? '' : path);
      const reader = await openVaultRead(gameId, name, { vault: source });
      const fd = nextFd;
      nextFd += 1;
      files.set(fd, { reader, path: name });
      index.set(name, { size: reader.size, sparse: reader.sparse });
      return fd;
    },
    // Brings the chunks this read covers into the buffer a synchronous call
    // copies from. It never keeps more than maxCacheBytes: older slots go.
    async preload(fd, offset, length) {
      const entry = files.get(fd);
      if (!entry) throw vfsError('E_USAGE', 'no open file for descriptor ' + String(fd));
      const bytes = await entry.reader.readAt(Number(offset), Number(length));
      let held = 0;
      for (const one of slots.values()) held += one.bytes.byteLength;
      for (const [key, one] of slots) {
        if (held + bytes.byteLength <= maxCacheBytes) break;
        slots.delete(key);
        held -= one.bytes.byteLength;
      }
      slots.set(fd + '@' + String(offset) + ':' + String(bytes.byteLength), { bytes });
      return bytes.byteLength;
    },
    preadPreloaded(fd, offset, length) {
      const entry = files.get(fd);
      if (!entry) throw vfsError('E_USAGE', 'no open file for descriptor ' + String(fd));
      const want = Number(length);
      for (const one of slots.values()) {
        if (one.bytes.byteLength >= want) return one.bytes.subarray(0, want);
      }
      throw vfsError('E_ACCESS', 'the frame was not preloaded for descriptor ' + String(fd) + ' at ' + String(offset));
    },
    async pread(fd, offset, length) {
      const entry = files.get(fd);
      if (!entry) throw vfsError('E_USAGE', 'no open file for descriptor ' + String(fd));
      return entry.reader.readAt(Number(offset), Number(length));
    },
    close(fd) {
      const entry = files.get(fd);
      if (!entry) return;
      entry.reader.close();
      files.delete(fd);
      for (const key of Array.from(slots.keys())) {
        if (String(key).startsWith(fd + '@')) slots.delete(key);
      }
    },
    // Saves belong to the browser too: chunk 0 is written at offset 0, the
    // save's size is fixed at commit, and nothing leaves the device.
    beginSave(path) {
      const name = String(path === null || path === undefined ? '' : path);
      if (!name) throw vfsError('E_USAGE', 'a save path is needed');
      let writable = null;
      let directory = null;
      let file = null;
      let written = 0;
      let closed = false;
      return {
        async write(offset, bytes) {
          if (!hasOpfs()) throw vfsError('E_UNAVAILABLE', 'OPFS is not available for saves');
          if (!writable) {
            const root = await navigator.storage.getDirectory();
            directory = await root.getDirectoryHandle('aigameria-saves', { create: true });
            const parts = name.split('/').filter(Boolean);
            for (let i = 0; i < parts.length - 1; i += 1) {
              directory = await directory.getDirectoryHandle(parts[i], { create: true });
            }
            file = await directory.getFileHandle(parts[parts.length - 1], { create: true });
            writable = await file.createWritable();
          }
          const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
          await writable.write({ type: 'write', position: Number(offset), data });
          written = Math.max(written, Number(offset) + data.byteLength);
          return { offset: Number(offset), length: data.byteLength };
        },
        async commit(size) {
          if (!writable) throw vfsError('E_USAGE', 'nothing was written to this save');
          const total = Number.isFinite(Number(size)) ? Number(size) : written;
          await writable.truncate(total);
          await writable.close();
          closed = true;
          return { path: name, size: total, bytesWritten: written, stored: 'opfs' };
        },
        async abort() {
          if (writable && !closed) await writable.close().catch(() => {});
        },
      };
    },
  };
  return { api, slots };
}

export function installUnityVfs(options = {}) {
  const adapter = createUnityVfsAdapter(options);
  if (typeof window !== 'undefined') window.AigameriaGtaVfs = adapter.api;
  return adapter;
}

export default { createUnityVfsAdapter, installUnityVfs };
