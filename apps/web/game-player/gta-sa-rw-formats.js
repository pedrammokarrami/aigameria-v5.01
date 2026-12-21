// AIGAMERIA's clean-room RenderWare readers — GTA San Andreas Phase 3.
//
// These are plain JavaScript readers for the RenderWare binary sections a
// visitor's own GTA San Andreas copy ships: IMG (VER2) archives, DFF clumps,
// TXD texture dictionaries, IDE definitions and IPL placements. They read
// the formats from the public documentation (GTAMods wiki, CC BY 4.0) and
// contain no game code, no extracted game data and no Rockstar assets. The
// reader maps the bytes the visitor owns; it never ships them.
//
// Values are little-endian (PC). Anything that is not a recognised section
// is reported, never guessed.

export const RW = {
  STRUCT: 0x01, STRING: 0x02, EXTENSION: 0x03, TEXTURE: 0x06, MATERIAL: 0x07,
  MATERIAL_LIST: 0x08, FRAME_LIST: 0x0e, GEOMETRY: 0x0f, CLUMP: 0x10,
  ATOMIC: 0x14, RASTER: 0x15, TEXTURE_DICTIONARY: 0x16, GEOMETRY_LIST: 0x1a,
  BIN_MESH: 0x050e, NATIVE_DATA: 0x0510,
};

export class RwError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'RwError';
    this.code = code;
  }
}
const fail = (code, message) => { throw new RwError(code, message); };

const text = (view, at, length) => {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    const code = view.getUint8(at + i);
    if (code === 0) break;
    if (code >= 32 && code < 127) out += String.fromCharCode(code);
  }
  return out.trim();
};

// Walks a RenderWare chunk list: every section is a 12-byte header
// (type, size, version stamp) followed by its payload and child sections.
export function readChunks(view, start, end, depth = 0) {
  const chunks = [];
  let at = start;
  while (at + 12 <= end) {
    const type = view.getUint32(at, true);
    const size = view.getUint32(at + 4, true);
    const version = view.getUint32(at + 8, true);
    const body = at + 12;
    const finish = Math.min(end, body + size);
    if (finish <= body && size > 0) break;
    chunks.push({ type, size, version, body, finish, at });
    at = body + size;
    if (size === 0 && depth > 32) break;
  }
  return chunks;
}

// IMG VER2 (and VER3): 'VER2', entry count, then 32-byte directory entries
// (sector offset, streaming size in sectors, size in bytes, 24-byte name).
export async function readImgDirectory(source, name = 'IMG') {
  const head = new Uint8Array(await source.readAt(0, 8));
  if (head.byteLength < 8) fail('E_NOT_IMG', name + ' is shorter than 8 bytes');
  const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const magic = text(view, 0, 4);
  if (magic !== 'VER2' && magic !== 'VER3') fail('E_NOT_IMG', name + ' starts with "' + magic + '", not VER2');
  const count = view.getUint32(4, true);
  if (count > 400000) fail('E_NOT_IMG', name + ' declares ' + count + ' entries');
  const step = magic === 'VER3' ? 20 : 32;
  const dir = new Uint8Array(await source.readAt(8, count * step));
  const dview = new DataView(dir.buffer, dir.byteOffset, dir.byteLength);
  const entries = new Map();
  for (let i = 0; i < count; i += 1) {
    const at = i * step;
    if (at + step > dir.byteLength) break;
    const entry = {
      offset: dview.getUint32(at, true) * 2048,
      streaming: dview.getUint32(at + 4, true) * 2048,
      size: dview.getUint32(at + 8, true),
      name: text(dview, at + 12, step - 12).toLowerCase(),
    };
    if (entry.name) entries.set(entry.name, entry);
  }
  return { magic, count, entries, name };
}

export function readImgEntry(source, entry, cache) {
  const key = entry.name;
  if (cache && cache.has(key)) return Promise.resolve(cache.get(key));
  const read = source.readAt(entry.offset, entry.size).then((bytes) => new Uint8Array(bytes));
  if (cache) read.then((bytes) => cache.set(key, bytes));
  return read;
}

function readMaterial(view, chunks, version, at) {
  const material = { r: 1, g: 1, b: 1, a: 1, texture: '', flags: 0 };
  for (const one of chunks) {
    if (one.type === RW.STRUCT) {
      let p = one.body;
      material.flags = view.getUint32(p, true);
      material.r = view.getUint8(p + 4) / 255;
      material.g = view.getUint8(p + 5) / 255;
      material.b = view.getUint8(p + 6) / 255;
      material.a = view.getUint8(p + 7) / 255;
      material.unused = view.getUint32(p + 8, true);
      material.textured = view.getUint32(p + 12, true) !== 0;
    }
    if (one.type === RW.TEXTURE) {
      const strings = readChunks(view, one.body, one.finish).filter((c) => c.type === RW.STRING);
      if (strings[0]) material.texture = text(view, strings[0].body, strings[0].size).toLowerCase();
    }
  }
  return material;
}

function parseGeometry(view, chunk, version) {
  const children = readChunks(view, chunk.body, chunk.finish);
  const struct = children.find((c) => c.type === RW.STRUCT);
  if (!struct) fail('E_NOT_DFF', 'a geometry has no Struct section');
  const p = struct.body;
  const format = view.getUint32(p, true);
  const numTriangles = view.getUint32(p + 4, true);
  const numVertices = view.getUint32(p + 8, true);
  const numMorphs = Math.max(1, view.getUint32(p + 12, true));
  if (numVertices > 4000000 || numTriangles > 4000000) fail('E_NOT_DFF', 'a geometry is too large');
  let at = p + 16;
  if (version < 0x1400ffff) at += 12;
  const prelit = (format & 0x08) !== 0;
  let colors = null;
  if (prelit) {
    colors = new Uint8Array(view.buffer, view.byteOffset + at, numVertices * 4);
    at += numVertices * 4;
  }
  const texSets = (format >> 16) & 0xff;
  const sets = texSets || ((format & 0x04) || (format & 0x80) ? 1 : 0);
  let uvs = null;
  if (sets > 0) {
    uvs = new Float32Array(numVertices * 2);
    for (let i = 0; i < numVertices * 2; i += 1) {
      uvs[i] = view.getFloat32(at, true);
      at += 4;
    }
  }
  const triangles = new Uint32Array(numTriangles * 3);
  const materialOf = new Uint16Array(numTriangles);
  for (let i = 0; i < numTriangles; i += 1) {
    const a = view.getUint16(at, true);
    const b = view.getUint16(at + 2, true);
    const material = view.getUint16(at + 4, true);
    const c = view.getUint16(at + 6, true);
    at += 8;
    triangles[i * 3] = a;
    triangles[i * 3 + 1] = b;
    triangles[i * 3 + 2] = c;
    materialOf[i] = material;
  }
  let vertices = null;
  let normals = null;
  for (let m = 0; m < numMorphs; m += 1) {
    const hasVertices = view.getUint32(at + 16, true) !== 0;
    const hasNormals = view.getUint32(at + 20, true) !== 0;
    at += 24;
    if (hasVertices) {
      if (m === 0) {
        vertices = new Float32Array(numVertices * 3);
        for (let i = 0; i < numVertices * 3; i += 1) { vertices[i] = view.getFloat32(at, true); at += 4; }
      } else {
        at += numVertices * 12;
      }
    }
    if (hasNormals) {
      if (m === 0) {
        normals = new Float32Array(numVertices * 3);
        for (let i = 0; i < numVertices * 3; i += 1) { normals[i] = view.getFloat32(at, true); at += 4; }
      } else {
        at += numVertices * 12;
      }
    }
  }
  if (!vertices) fail('E_NOT_DFF', 'a geometry has no vertices (native geometry is not supported)');
  if (!normals) {
    normals = new Float32Array(numVertices * 3);
    for (let t = 0; t < numTriangles; t += 1) {
      const a = triangles[t * 3] * 3;
      const b = triangles[t * 3 + 1] * 3;
      const c = triangles[t * 3 + 2] * 3;
      const abx = vertices[b] - vertices[a];
      const aby = vertices[b + 1] - vertices[a + 1];
      const abz = vertices[b + 2] - vertices[a + 2];
      const acx = vertices[c] - vertices[a];
      const acy = vertices[c + 1] - vertices[a + 1];
      const acz = vertices[c + 2] - vertices[a + 2];
      const nx = aby * acz - abz * acy;
      const ny = abz * acx - abx * acz;
      const nz = abx * acy - aby * acx;
      for (const index of [a, b, c]) {
        normals[index] += nx;
        normals[index + 1] += ny;
        normals[index + 2] += nz;
      }
    }
    for (let v = 0; v < numVertices * 3; v += 3) {
      const n = Math.hypot(normals[v], normals[v + 1], normals[v + 2]) || 1;
      normals[v] /= n;
      normals[v + 1] /= n;
      normals[v + 2] /= n;
    }
  }
  const materialList = children.find((c) => c.type === RW.MATERIAL_LIST);
  const materials = [];
  if (materialList) {
    const listStruct = readChunks(view, materialList.body, materialList.finish).find((c) => c.type === RW.STRUCT);
    if (listStruct) {
      for (const one of readChunks(view, materialList.body, materialList.finish)) {
        if (one.type === RW.MATERIAL) materials.push(readMaterial(view, readChunks(view, one.body, one.finish), version));
      }
    }
  }
  return { format, numVertices, numTriangles, vertices, normals, colors, uvs, triangles, materialOf, materials, prelit, texSets: sets };
}

// DFF: a Clump (0x10) holds a Struct with the counts, a Frame List (0x0E),
// a Geometry List (0x1A), one Geometry (0x0F) per geometry and one Atomic
// (0x14) per drawable, tying a frame index to a geometry index.
export function parseDff(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const top = readChunks(view, 0, bytes.byteLength);
  for (const clump of top) {
    if (clump.type !== RW.CLUMP) continue;
    const children = readChunks(view, clump.body, clump.finish);
    const struct = children.find((c) => c.type === RW.STRUCT);
    if (!struct) fail('E_NOT_DFF', 'the Clump has no Struct section');
    const numAtomics = view.getUint32(struct.body, true);
    const framesChunk = children.find((c) => c.type === RW.FRAME_LIST);
    const frames = [];
    if (framesChunk) {
      const frameStruct = readChunks(view, framesChunk.body, framesChunk.finish).find((c) => c.type === RW.STRUCT);
      if (frameStruct) {
        let p = frameStruct.body;
        const count = view.getUint32(p, true);
        p += 4;
        for (let i = 0; i < count && p + 68 <= frameStruct.finish; i += 1) {
          const rotation = [
            view.getFloat32(p, true), view.getFloat32(p + 12, true), view.getFloat32(p + 24, true),
            view.getFloat32(p + 4, true), view.getFloat32(p + 16, true), view.getFloat32(p + 28, true),
            view.getFloat32(p + 8, true), view.getFloat32(p + 20, true), view.getFloat32(p + 32, true),
          ];
          const position = [view.getFloat32(p + 36, true), view.getFloat32(p + 40, true), view.getFloat32(p + 44, true)];
          const parent = view.getInt32(p + 48, true);
          frames.push({ rotation, position, parent });
          p += 68;
        }
      }
    }
    const geometries = [];
    const geometryList = children.find((c) => c.type === RW.GEOMETRY_LIST);
    let geometryChunks = children.filter((c) => c.type === RW.GEOMETRY);
    if (geometryList) {
      // RenderWare 3.4+ (the GTA SA DFFs) keep the Geometry chunks inside
      // the Geometry List; older files nest one inside each Atomic.
      const inside = readChunks(view, geometryList.body, geometryList.finish);
      const count = inside.find((c) => c.type === RW.STRUCT);
      const declared = count ? view.getUint32(count.body, true) : 0;
      geometryChunks = inside.filter((c) => c.type === RW.GEOMETRY);
      if (!geometryChunks.length) {
        for (const atomic of children.filter((c) => c.type === RW.ATOMIC)) {
          const nested = readChunks(view, atomic.body, atomic.finish).find((c) => c.type === RW.GEOMETRY);
          if (nested) geometryChunks.push(nested);
        }
      }
      if (!geometryChunks.length && declared === 0) geometryChunks = children.filter((c) => c.type === RW.GEOMETRY);
    }
    for (const one of geometryChunks) {
      try {
        geometries.push(parseGeometry(view, one, clump.version));
      } catch (error) {
        geometries.push({ error: String(error && error.message || error) });
      }
    }
    const atomics = [];
    for (const atomic of children.filter((c) => c.type === RW.ATOMIC)) {
      const atomStruct = readChunks(view, atomic.body, atomic.finish).find((c) => c.type === RW.STRUCT);
      if (!atomStruct) continue;
      atomics.push({
        frame: view.getUint32(atomStruct.body, true),
        geometry: geometryList ? view.getUint32(atomStruct.body + 4, true) : 0,
        flags: view.getUint32(atomStruct.body + 8, true),
      });
    }
    if (!geometries.length) {
      for (const atomic of children.filter((c) => c.type === RW.ATOMIC)) {
        const nested = readChunks(view, atomic.body, atomic.finish).find((c) => c.type === RW.GEOMETRY);
        if (nested) geometries.push(parseGeometry(view, nested, clump.version));
      }
    }
    return { numAtomics, frames, geometries, atomics, name: '' };
  }
  fail('E_NOT_DFF', 'no Clump section was found');
}

const DXT1 = 0x31545844;
const DXT3 = 0x33545844;
const DXT5 = 0x35545844;

function rgb565(value) {
  const r = ((value >> 11) & 0x1f) * 255 / 31;
  const g = ((value >> 5) & 0x3f) * 255 / 63;
  const b = (value & 0x1f) * 255 / 31;
  return [r, g, b];
}
function dxtColors(data, at, dxt1) {
  const c0 = rgb565(data[at] | (data[at + 1] << 8));
  const c1 = rgb565(data[at + 2] | (data[at + 3] << 8));
  const table = [c0, c1, [0, 0, 0], [0, 0, 0]];
  if (!dxt1 || c0[0] * 299 + c0[1] * 587 + c0[2] * 114 > c1[0] * 299 + c1[1] * 587 + c1[2] * 114) {
    table[2] = [0, 1, 2].map((k) => (2 * c0[k] + c1[k]) / 3);
    table[3] = [0, 1, 2].map((k) => (c0[k] + 2 * c1[k]) / 3);
  } else {
    table[2] = [0, 1, 2].map((k) => (c0[k] + c1[k]) / 2);
    table[3] = null;
  }
  return { table, bits: data[at + 4] | (data[at + 5] << 8) | (data[at + 6] << 16) | (data[at + 7] << 24) };
}

function decodeDxt(bytes, width, height, kind) {
  const out = new Uint8Array(width * height * 4);
  const blockSize = kind === 'dxt1' ? 8 : 16;
  let at = 0;
  for (let by = 0; by < height; by += 4) {
    for (let bx = 0; bx < width; bx += 4) {
      if (at + blockSize > bytes.length) break;
      const alpha = new Array(16).fill(255);
      let colorAt = at;
      if (kind === 'dxt3') {
        for (let i = 0; i < 16; i += 1) {
          const nibble = (bytes[at + (i >> 1)] >> ((i & 1) * 4)) & 15;
          alpha[i] = nibble * 17;
        }
        colorAt = at + 8;
      } else if (kind === 'dxt5') {
        const a0 = bytes[at];
        const a1 = bytes[at + 1];
        const ramp = [a0, a1, 255, 0, 0, 0, 0, 0];
        if (a0 > a1) {
          for (let i = 1; i < 7; i += 1) ramp[1 + i] = ((7 - i) * a0 + i * a1) / 7;
        } else {
          for (let i = 1; i < 5; i += 1) ramp[1 + i] = ((5 - i) * a0 + i * a1) / 5;
          ramp[6] = 0;
          ramp[7] = 255;
        }
        for (let i = 0; i < 16; i += 1) {
          const shift = i * 3;
          const byte = at + 2 + (shift >> 3);
          const value = ((bytes[byte] || 0) >> (shift & 7)) | (((bytes[byte + 1] || 0)) << (8 - (shift & 7)));
          alpha[i] = ramp[value & 7];
        }
        colorAt = at + 8;
      }
      const { table, bits } = dxtColors(bytes, colorAt, kind === 'dxt1');
      for (let y = 0; y < 4; y += 1) {
        for (let x = 0; x < 4; x += 1) {
          const px = bx + x;
          const py = by + y;
          if (px >= width || py >= height) continue;
          const index = (bits >> (2 * (y * 4 + x))) & 3;
          const pixel = table[index];
          const o = (py * width + px) * 4;
          out[o] = pixel ? pixel[0] : 0;
          out[o + 1] = pixel ? pixel[1] : 0;
          out[o + 2] = pixel ? pixel[2] : 0;
          out[o + 3] = pixel ? alpha[y * 4 + x] : 0;
        }
      }
      at += blockSize;
    }
  }
  return out;
}

function decodeTexel(bytes, count, depth, rasterFormat) {
  const out = new Uint8Array(count * 4);
  const format = rasterFormat & 0x0f00;
  for (let i = 0; i < count; i += 1) {
    const o = i * 4;
    if (depth === 32) {
      out[o] = bytes[i * 4 + 2];
      out[o + 1] = bytes[i * 4 + 1];
      out[o + 2] = bytes[i * 4];
      out[o + 3] = format === 0x0600 ? 255 : bytes[i * 4 + 3];
    } else if (depth === 24) {
      out[o] = bytes[i * 3 + 2];
      out[o + 1] = bytes[i * 3 + 1];
      out[o + 2] = bytes[i * 3];
      out[o + 3] = 255;
    } else if (depth === 16) {
      const value = bytes[i * 2] | (bytes[i * 2 + 1] << 8);
      if (format === 0x0300 || format === 0x0100) {
        out[o] = ((value >> 8) & 0x0f) * 17;
        out[o + 1] = ((value >> 4) & 0x0f) * 17;
        out[o + 2] = (value & 0x0f) * 17;
        out[o + 3] = format === 0x0300 ? ((value >> 12) & 0x0f) * 17 : (((value >> 15) & 1) ? 255 : 0);
      } else {
        const r = ((value >> 11) & 0x1f) * 255 / 31;
        const g = ((value >> 5) & 0x3f) * 255 / 63;
        const b = (value & 0x1f) * 255 / 31;
        out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
      }
    } else {
      out[o] = out[o + 1] = out[o + 2] = bytes[i] || 0;
      out[o + 3] = 255;
    }
  }
  return out;
}

// TXD: a Texture Dictionary (0x16) holds a Struct with the texture count
// and one Raster (0x15) per texture. On the PC (platform 8 or 9) the Raster
// Struct is the 86-byte Direct3D header; DXT1/3/5 and uncompressed 8/16/24/32
// bit PC rasters are decoded to RGBA. PS2 rasters are reported as skipped.
export function parseTxd(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const top = readChunks(view, 0, bytes.byteLength);
  const textures = new Map();
  let skipped = 0;
  for (const dict of top) {
    if (dict.type !== RW.TEXTURE_DICTIONARY) continue;
    const children = readChunks(view, dict.body, dict.finish);
    for (const raster of children.filter((c) => c.type === RW.RASTER)) {
      const struct = readChunks(view, raster.body, raster.finish).find((c) => c.type === RW.STRUCT);
      if (!struct) continue;
      const p = struct.body;
      const platform = view.getUint32(p, true);
      if (platform !== 8 && platform !== 9) { skipped += 1; continue; }
      const name = text(view, p + 8, 32).toLowerCase();
      const rasterFormat = view.getUint32(p + 72, true);
      const d3dFormat = view.getUint32(p + 76, true);
      const width = view.getUint16(p + 80, true);
      const height = view.getUint16(p + 82, true);
      const depth = view.getUint8(p + 84);
      const numLevels = Math.max(1, view.getUint8(p + 85));
      const flags = view.getUint8(p + 87);
      const compressed = (flags & 0x08) !== 0 || d3dFormat === DXT1 || d3dFormat === DXT3 || d3dFormat === DXT5;
      const kind = d3dFormat === DXT1 ? 'dxt1' : d3dFormat === DXT5 ? 'dxt5' : d3dFormat === DXT3 ? 'dxt3' : '';
      let at = p + 88;
      let pixels = null;
      let decodedAs = 'none';
      try {
        if (compressed && kind) {
          const size = view.getUint32(at, true);
          at += 4;
          const data = new Uint8Array(view.buffer, view.byteOffset + at, Math.min(size, struct.finish - at));
          pixels = decodeDxt(data, width, height, kind);
          decodedAs = kind;
        } else if (!(rasterFormat & 0x2000) && !(rasterFormat & 0x4000)) {
          const size = view.getUint32(at, true);
          at += 4;
          const data = new Uint8Array(view.buffer, view.byteOffset + at, Math.min(size, struct.finish - at));
          pixels = decodeTexel(data, width * height, depth, rasterFormat);
          decodedAs = 'uncompressed-' + String(depth);
        } else {
          decodedAs = 'palette';
        }
      } catch (error) {
        decodedAs = 'error: ' + String(error && error.message || error);
      }
      if (name && pixels) textures.set(name, { name, width, height, depth, numLevels, pixels, decodedAs, compressed });
      else if (name) textures.set(name, { name, width, height, depth, numLevels, pixels: null, decodedAs, compressed });
    }
  }
  return { textures, skipped };
}

export function parseIde(input) {
  const defs = new Map();
  const lines = String(input || '').split(/\r?\n/);
  let section = '';
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line || line === 'end') { if (line === 'end') section = ''; continue; }
    const lower = line.toLowerCase();
    if (/^(objs|tobj|peds|cars|weap|anim|hier|2dfx|txdp|path|mlo)$/.test(lower)) { section = lower; continue; }
    if (section !== 'objs' && section !== 'peds' && section !== 'cars' && section !== 'tobj' && section !== 'weap') continue;
    const fields = line.split(',').map((one) => one.trim());
    if (fields.length < 3) continue;
    const id = Number(fields[0]);
    if (!Number.isFinite(id)) continue;
    const model = fields[1].toLowerCase();
    const txd = fields[2].toLowerCase();
    if (!model) continue;
    defs.set(id, { id, model, txd, kind: section, drawDistance: Number(fields[3]) || 0 });
  }
  return defs;
}

export function parseIpl(input) {
  const placements = [];
  const lines = String(input || '').split(/\r?\n/);
  let section = '';
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const lower = line.toLowerCase();
    if (lower === 'end') { section = ''; continue; }
    if (/^(inst|cull|zone|occl|pick|path|tobj|anim)$/.test(lower)) { section = lower; continue; }
    if (section !== 'inst') continue;
    const fields = line.split(',').map((one) => one.trim());
    const id = Number(fields[0]);
    const x = Number(fields[1]);
    const y = Number(fields[2]);
    const z = Number(fields[3]);
    if (!Number.isFinite(id) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) continue;
    placements.push({
      id, x, y, z,
      rx: Number(fields[4]) || 0,
      ry: Number(fields[5]) || 0,
      rz: Number(fields[6]) || 0,
      flags: Number(fields[7]) || 0,
    });
  }
  return placements;
}

export function parseGtaDat(input) {
  const out = { ide: [], ipl: [], img: [], col: [] };
  for (const raw of String(input || '').split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const match = /^(IDE|IPL|IMG|COLFILE|COL)\s+(.+)$/i.exec(line);
    if (!match) continue;
    const kind = match[1].toUpperCase();
    const path = match[2].trim().replace(/\\/g, '/').toLowerCase();
    if (kind === 'IDE') out.ide.push(path);
    else if (kind === 'IPL') out.ipl.push(path);
    else if (kind === 'IMG') out.img.push(path);
    else out.col.push(path);
  }
  return out;
}

export default { RW, RwError, readChunks, readImgDirectory, readImgEntry, parseDff, parseTxd, parseIde, parseIpl, parseGtaDat };
