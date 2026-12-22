// GTA SA Phase 3.2 — pure regression tests for the clean-room RenderWare readers.
//
// These run in Node with no browser and no Unity. The IMG/DFF/TXD/IDE/IPL bytes
// are built by this test from the public GTMods format documentation; they are
// synthetic format fixtures, never GTA SA game data. The browser runtime test
// (tests/playability/gta-sa-runtime.mjs) covers WebGL, storage and input.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../apps/web/game-player/gta-sa-rw-formats.js', import.meta.url), 'utf8');
const rw = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

const VERSION = 0x1803ffff;
const bytes = (value) => (value instanceof Uint8Array ? value : new Uint8Array(value));
function joinBytes(list) {
  const total = list.reduce((sum, one) => sum + one.byteLength, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const one of list) { out.set(one, at); at += one.byteLength; }
  return out;
}
function chunk(type, body) {
  const data = bytes(body);
  const out = new Uint8Array(12 + data.byteLength);
  const view = new DataView(out.buffer);
  view.setUint32(0, type, true);
  view.setUint32(4, data.byteLength, true);
  view.setUint32(8, VERSION, true);
  out.set(data, 12);
  return out;
}
function u32(...values) {
  const out = new Uint8Array(values.length * 4);
  const view = new DataView(out.buffer);
  values.forEach((value, i) => view.setUint32(i * 4, value >>> 0, true));
  return out;
}
function floats(...values) {
  const out = new Uint8Array(values.length * 4);
  const view = new DataView(out.buffer);
  values.forEach((value, i) => view.setFloat32(i * 4, value, true));
  return out;
}
function fixed(text, length) {
  const out = new Uint8Array(length);
  for (let i = 0; i < text.length && i < length; i += 1) out[i] = text.charCodeAt(i);
  return out;
}

function makeSource(data) {
  return {
    async readAt(offset, length) {
      const at = Math.max(0, Number(offset) || 0);
      return data.slice(at, Math.min(at + Number(length), data.byteLength));
    },
  };
}

function buildTxd() {
  const header = joinBytes([
    u32(9, 0),
    fixed('testtex', 32),
    fixed('', 32),
    u32(0x0500, 21),
    new Uint8Array([4, 0, 4, 0, 32, 1, 0, 0]),
  ]);
  const pixels = new Uint8Array(4 * 4 * 4);
  for (let i = 0; i < 16; i += 1) {
    pixels[i * 4] = 0;
    pixels[i * 4 + 1] = 0;
    pixels[i * 4 + 2] = 255;
    pixels[i * 4 + 3] = 255;
  }
  const raster = chunk(0x15, joinBytes([chunk(0x01, joinBytes([header, u32(pixels.byteLength), pixels]))]));
  return chunk(0x16, joinBytes([chunk(0x01, u32(1)), raster]));
}

function buildDff() {
  const frame = new Uint8Array(68);
  const fview = new DataView(frame.buffer);
  [1, 0, 0, 0, 1, 0, 0, 0, 1].forEach((value, i) => fview.setFloat32(i * 4, value, true));
  fview.setInt32(48, -1, true);
  const frames = chunk(0x0e, joinBytes([chunk(0x01, joinBytes([u32(1), frame]))]));
  const vertices = floats(0, 0, 0, 10, 0, 0, 0, 10, 0);
  const geometryStruct = joinBytes([
    u32(0x02, 1, 3, 1),
    new Uint8Array([0, 0, 1, 0, 0, 0, 2, 0]),
    floats(0, 0, 0, 1),
    u32(1, 0),
    vertices,
  ]);
  const material = chunk(0x07, chunk(0x01, joinBytes([
    u32(0, 0xff0000ff, 0, 0),
    floats(1, 0, 0),
  ])));
  const materialList = chunk(0x08, joinBytes([chunk(0x01, u32(1)), material]));
  const geometry = chunk(0x0f, joinBytes([chunk(0x01, geometryStruct), materialList]));
  const geometryList = chunk(0x1a, joinBytes([chunk(0x01, u32(1)), geometry]));
  const atomic = chunk(0x14, chunk(0x01, u32(0, 0, 4, 0)));
  return chunk(0x10, joinBytes([chunk(0x01, u32(1, 0, 0)), frames, geometryList, atomic]));
}

function buildImg(entries, version = 'VER2') {
  // entries: [{ name, bytes }]
  const dirSize = 8 + entries.length * 32;
  const sector = (n) => Math.ceil(n / 2048) * 2048;
  let at = sector(dirSize);
  const placed = [];
  for (const one of entries) {
    placed.push({ ...one, at });
    at += sector(bytes(one.bytes).byteLength);
  }
  const out = new Uint8Array(at);
  const view = new DataView(out.buffer);
  out.set(fixed(version, 4), 0);
  view.setUint32(4, entries.length, true);
  placed.forEach((one, i) => {
    const o = 8 + i * 32;
    view.setUint32(o, one.at / 2048, true);
    view.setUint32(o + 4, Math.ceil(bytes(one.bytes).byteLength / 2048), true);
    view.setUint32(o + 8, bytes(one.bytes).byteLength, true);
    out.set(fixed(one.name, 24), o + 12);
    out.set(bytes(one.bytes), one.at);
  });
  return out;
}

test('readChunks walks chunk headers and their sizes', () => {
  const one = chunk(0x01, u32(7, 8, 9));
  const list = rw.readChunks(new DataView(one.buffer), 0, one.byteLength);
  assert.equal(list.length, 1);
  assert.equal(list[0].type, 0x01);
  assert.equal(list[0].size, 12);
  assert.equal(list[0].body, 12);
  assert.equal(list[0].finish, one.byteLength);
});

test('IMG VER2 directory: sector offset, sizes and names', async () => {
  const dff = buildDff();
  const img = buildImg([{ name: 'test.dff', bytes: dff }]);
  const directory = await rw.readImgDirectory(makeSource(img), 'gta3.img');
  assert.equal(directory.magic, 'VER2');
  assert.equal(directory.count, 1);
  const entry = directory.entries.get('test.dff');
  assert.ok(entry);
  assert.equal(entry.offset % 2048, 0);
  assert.equal(entry.offset, 2048);
  assert.equal(entry.size, dff.byteLength);
  const read = await rw.readImgEntry(makeSource(img), entry);
  assert.equal(read.byteLength, dff.byteLength);
  assert.equal(read[0], 0x10);
});

test('IMG VER3 directory has 20-byte entries', async () => {
  const payload = new Uint8Array([1, 2, 3, 4]);
  const out = new Uint8Array(2048 + 2048);
  out.set(fixed('VER3', 4), 0);
  new DataView(out.buffer).setUint32(4, 1, true);
  const view = new DataView(out.buffer);
  view.setUint32(8, 1, true);          // sector 1 = offset 2048
  view.setUint16(20, 4, true);         // VER3 size field (16 bit)
  out.set(fixed('small.obj', 12), 20);
  out.set(payload, 2048);
  const directory = await rw.readImgDirectory(makeSource(out), 'img');
  assert.equal(directory.magic, 'VER3');
  const entry = directory.entries.get('small.obj');
  assert.ok(entry);
  assert.equal(entry.offset, 2048);
});

test('IMG rejects a file that is not VER2 or VER3', async () => {
  const bad = new Uint8Array(8);
  bad.set(fixed('VER1', 4), 0);
  await assert.rejects(() => rw.readImgDirectory(makeSource(bad), 'bad.img'), (error) => error.code === 'E_NOT_IMG');
  await assert.rejects(() => rw.readImgDirectory(makeSource(new Uint8Array(4)), 'short.img'), (error) => error.code === 'E_NOT_IMG');
});

test('IMG entry cache returns the same bytes', async () => {
  const dff = buildDff();
  const img = buildImg([{ name: 'test.dff', bytes: dff }]);
  const source = makeSource(img);
  const cache = new Map();
  const entry = (await rw.readImgDirectory(source)).entries.get('test.dff');
  const one = await rw.readImgEntry(source, entry, cache);
  const two = await rw.readImgEntry(source, entry, cache);
  assert.equal(one, two);
  assert.equal(cache.get('test.dff'), one);
});

test('DFF parser reads Geometry inside Geometry List (GTA SA / RenderWare 3.4+)', () => {
  const dff = buildDff();
  const parsed = rw.parseDff(dff);
  assert.equal(parsed.frames.length, 1);
  assert.equal(parsed.atomics.length, 1);
  assert.equal(parsed.atomics[0].frame, 0);
  assert.equal(parsed.atomics[0].geometry, 0);
  assert.equal(parsed.geometries.length, 1);
  const geometry = parsed.geometries[0];
  assert.ok(!geometry.error, geometry.error);
  assert.equal(geometry.numVertices, 3);
  assert.equal(geometry.numTriangles, 1);
  assert.deepEqual(Array.from(geometry.triangles), [0, 1, 2]);
  assert.deepEqual(Array.from(geometry.vertices.slice(0, 9)), [0, 0, 0, 10, 0, 0, 0, 10, 0]);
  assert.equal(geometry.materials.length, 1);
  assert.equal(geometry.materials[0].r, 1);
  assert.equal(geometry.materials[0].g, 0);
  assert.equal(geometry.materials[0].texture, 'testtex');
  // Normals are computed when the file has none.
  assert.equal(geometry.normals.length, 9);
  assert.ok(geometry.normals.some((value) => value !== 0));
});

test('DFF rejects a file without a Clump section', () => {
  assert.throws(() => rw.parseDff(u32(1, 2, 3)), (error) => error.code === 'E_NOT_DFF');
});

test('TXD parser decodes a 32-bit uncompressed pixel raster', () => {
  const txd = buildTxd();
  const parsed = rw.parseTxd(txd);
  assert.equal(parsed.textures.size, 1);
  const texture = parsed.textures.get('testtex');
  assert.ok(texture);
  assert.equal(texture.width, 4);
  assert.equal(texture.height, 4);
  assert.equal(texture.decodedAs, 'uncompressed-32');
  assert.equal(texture.pixels.length, 4 * 4 * 4);
  assert.equal(texture.pixels[0], 0);
  assert.equal(texture.pixels[1], 0);
  assert.equal(texture.pixels[2], 255);
  assert.equal(texture.pixels[3], 255);
  assert.equal(parsed.skipped, 0);
});

test('TXD parser counts a non-PC raster as skipped', () => {
  const header = joinBytes([
    u32(0x0500, 21),
    new Uint8Array([2, 0, 2, 0, 32, 1, 0, 0]),
  ]);
  const raster = chunk(0x15, joinBytes([
    chunk(0x01, joinBytes([u32(5, 0), fixed('ps2tex', 32), u32(0), u32(0), u32(0), u32(0), header, u32(0)]))
  ]));
  const txd = chunk(0x16, joinBytes([chunk(0x01, u32(1)), raster]));
  const parsed = rw.parseTxd(txd);
  assert.equal(parsed.skipped, 1);
  assert.equal(parsed.textures.size, 0);
});

test('IDE parser reads objs, peds and cars definitions', () => {
  const defs = rw.parseIde(`
# comment
objs
100, CoolModel, cooltxd, 299, 0
peds
7, Cop, cop, 26, 0
cars
400, Infernus, infernus, 1, 0, 0
weap
1, Bat, bat, 0, 0
end
`);
  assert.equal(defs.size, 3);
  assert.equal(defs.get(100).model, 'coolmodel');
  assert.equal(defs.get(100).txd, 'cooltxd');
  assert.equal(defs.get(100).kind, 'objs');
  assert.equal(defs.get(100).drawDistance, 299);
  assert.equal(defs.get(7).kind, 'peds');
  assert.equal(defs.get(7).txd, 'cop');
  assert.equal(defs.get(400).kind, 'cars');
  assert.equal(defs.get(400).model, 'infernus');
  assert.equal(defs.get(400).txd, 'infernus');
});

test('IPL parser reads inst placements and skips other sections', () => {
  const list = rw.parseIpl(`
inst
100, 10.5, -20, 3.25, 0, 0, 90, 0
cull
100, 0, 0, 0, 10, 10, 10
inst
7, -100, 200.5, 0, 0, 0, 0, 1
end
`);
  assert.equal(list.length, 2);
  assert.deepEqual(list[0], { id: 100, x: 10.5, y: -20, z: 3.25, rx: 0, ry: 0, rz: 90, flags: 0 });
  assert.deepEqual(list[1], { id: 7, x: -100, y: 200.5, z: 0, rx: 0, ry: 0, rz: 0, flags: 1 });
});

test('gta.dat parser normalises Windows paths and character case', () => {
  const listed = rw.parseGtaDat(`
IDE DATA\\MAPS\\LA.IDE
IPL data\\maps\\la.ipl
IMG MODELS\\GTA3.IMG
COLFILE MODELS\\COLL\\LA.COL
# IDE DATA\\MAPS\\IGNORED.IDE
`);
  assert.deepEqual(listed.ide, ['data/maps/la.ide']);
  assert.deepEqual(listed.ipl, ['data/maps/la.ipl']);
  assert.deepEqual(listed.img, ['models/gta3.img']);
  assert.deepEqual(listed.col, ['models/coll/la.col']);
});

test('a full synthetic IMG -> DFF -> TXD path decodes', async () => {
  const dff = buildDff();
  const txd = buildTxd();
  const img = buildImg([{ name: 'test.dff', bytes: dff }, { name: 'testtex.txd', bytes: txd }]);
  const source = makeSource(img);
  const directory = await rw.readImgDirectory(source, 'gta3.img');
  assert.equal(directory.entries.size, 2);
  const modelEntry = directory.entries.get('test.dff');
  const textureEntry = directory.entries.get('testtex.txd');
  const parse = rw.parseDff(await rw.readImgEntry(source, modelEntry));
  assert.equal(parse.geometries.length, 1);
  const texd = rw.parseTxd(await rw.readImgEntry(source, textureEntry));
  const textureName = parse.geometries[0].materials[0].texture;
  assert.equal(texd.textures.get(textureName).width, 4);
});
