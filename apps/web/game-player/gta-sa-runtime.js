// The AIGAMERIA GTA San Andreas runtime — the clean-room WebGL2 player.
//
// It reads the visitor's own GTA San Andreas files from the Asset Vault
// (IndexedDB chunks written by the browser, never uploaded) and renders the
// real map geometry: gta.dat lists the IDE and IPL files, those name the DFF
// models and TXD textures held in models/gta3.img (and the interior IMG), and
// the placements instance them in the world. Nothing is downloaded, no game
// code is used and no game data is shipped with this repository.
//
// The world is Z-up. The player is a free camera: WASD / arrows / left stick
// move, mouse drag / right stick / touch drag looks, Space and C climb and
// sink, Shift runs. The camera position and state save to the vault and load
// again.

import { openVaultRead, putVaultFile, VFS } from './gta-sa-vfs-bridge.js';
import { readImgDirectory, readImgEntry, parseDff, parseTxd, parseIde, parseIpl, parseGtaDat } from './gta-sa-rw-formats.js';

const GAME = 'grand-theft-auto-san-andreas';
const SAVE_GAME = 'aigameria-gta-sa-runtime-camera';
const KEEP = /^(models\/gta3\.img|models\/gta_int\.img|data\/gta\.dat|data\/.+\.(ide|ipl|dat))$/;
const CHUNK = 4 * 1024 * 1024;

const encoder = new TextEncoder();

function mat4Identity(out) {
  out.fill(0);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}
function mat4Perspective(out, fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}
function mat4LookAt(out, eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let n = Math.hypot(zx, zy, zz) || 1;
  zx /= n; zy /= n; zz /= n;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  n = Math.hypot(xx, xy, xz) || 1;
  xx /= n; xy /= n; xz /= n;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}
function mat4Model(out, inst) {
  const rad = Math.PI / 180;
  const rx = (inst.rx || 0) * rad;
  const ry = (inst.ry || 0) * rad;
  const rz = (inst.rz || 0) * rad;
  const sx = Math.sin(rx);
  const cx = Math.cos(rx);
  const sy = Math.sin(ry);
  const cy = Math.cos(ry);
  const sz = Math.sin(rz);
  const cz = Math.cos(rz);
  // GTA SA IPL placements carry three angles (around X, Y and Z). R = Rz * Ry * Rx,
  // written column-major for gl.uniformMatrix4fv.
  out[0] = cz * cy; out[1] = sz * cy; out[2] = -sy; out[3] = 0;
  out[4] = cz * sy * sx - sz * cx; out[5] = sz * sy * sx + cz * cx; out[6] = cy * sx; out[7] = 0;
  out[8] = cz * sy * cx + sz * sx; out[9] = sz * sy * cx - cz * sx; out[10] = cy * cx; out[11] = 0;
  out[12] = inst.x; out[13] = inst.y; out[14] = inst.z; out[15] = 1;
  return out;
}
function mat4Multiply(out, a, b) {
  // Column-major matrices: out = a * b, so out[col * 4 + row] is the dot of
  // row `row` of a with column `col` of b. (The old loop computed b * a,
  // which sent the projection and view matrices in the wrong order and left
  // every drawn triangle off screen.)
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[col * 4 + row] =
        a[row] * b[col * 4] +
        a[4 + row] * b[col * 4 + 1] +
        a[8 + row] * b[col * 4 + 2] +
        a[12 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

const VS = `#version 300 es
in vec3 aPos; in vec3 aNormal; in vec2 aUv; in vec4 aColor;
uniform mat4 uMvp; uniform mat4 uModel;
out vec3 vNormal; out vec2 vUv; out vec4 vColor; out vec3 vWorld;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vWorld = world.xyz;
  vNormal = mat3(uModel) * aNormal;
  vUv = aUv; vColor = aColor;
  gl_Position = uMvp * world;
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vNormal; in vec2 vUv; in vec4 vColor; in vec3 vWorld;
uniform sampler2D uTexture; uniform int uHasTexture; uniform vec4 uMaterial;
uniform vec3 uEye; uniform vec3 uSun; uniform vec4 uFog;
out vec4 outColor;
void main() {
  vec4 base = uMaterial * vColor;
  if (uHasTexture == 1) base *= texture(uTexture, vUv);
  vec3 n = normalize(vNormal);
  if (dot(n, uEye - vWorld) < 0.0) n = -n;
  float lambert = 0.55 + 0.45 * max(dot(n, normalize(uSun)), 0.0);
  vec3 lit = base.rgb * lambert;
  float dist = length(vWorld - uEye);
  float fog = clamp((dist - uFog.x) / max(uFog.y - uFog.x, 1.0), 0.0, 1.0) * uFog.w;
  outColor = vec4(mix(lit, uFog.rgb, fog), 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error('shader: ' + gl.getShaderInfoLog(shader));
  }
  return shader;
}

function makeGl(gl) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VS));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(program));
  const u = (name) => gl.getUniformLocation(program, name);
  return {
    program,
    aPos: gl.getAttribLocation(program, 'aPos'),
    aNormal: gl.getAttribLocation(program, 'aNormal'),
    aUv: gl.getAttribLocation(program, 'aUv'),
    aColor: gl.getAttribLocation(program, 'aColor'),
    uMvp: u('uMvp'), uModel: u('uModel'), uTexture: u('uTexture'), uHasTexture: u('uHasTexture'),
    uMaterial: u('uMaterial'), uEye: u('uEye'), uSun: u('uSun'), uFog: u('uFog'),
  };
}

function createGpu(gl, g) {
  function uploadTexture(texture) {
    if (!texture || !texture.pixels) return null;
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texture.width, texture.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, texture.pixels);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return handle;
  }
  function uploadMesh(mesh, material, texture) {
    const geometry = mesh.geometry;
    const count = geometry.triangles.length;
    if (!count) return null;
    // One buffer per draw: positions, normals, UVs and vertex colours, with
    // the indices of just this material's triangles.
    const indices = [];
    for (let t = 0; t < geometry.numTriangles; t += 1) {
      if (geometry.materialOf[t] !== mesh.materialIndex) continue;
      indices.push(geometry.triangles[t * 3], geometry.triangles[t * 3 + 1], geometry.triangles[t * 3 + 2]);
    }
    if (!indices.length) return null;
    const n = geometry.numVertices;
    const packed = new Float32Array(n * 10);
    for (let i = 0; i < n; i += 1) {
      const o = i * 10;
      packed[o] = geometry.vertices[i * 3];
      packed[o + 1] = geometry.vertices[i * 3 + 1];
      packed[o + 2] = geometry.vertices[i * 3 + 2];
      packed[o + 3] = geometry.normals[i * 3];
      packed[o + 4] = geometry.normals[i * 3 + 1];
      packed[o + 5] = geometry.normals[i * 3 + 2];
      packed[o + 6] = geometry.uvs ? geometry.uvs[i * 2] : 0;
      packed[o + 7] = geometry.uvs ? geometry.uvs[i * 2 + 1] : 0;
      const colour = geometry.colors;
      packed[o + 8] = colour ? colour[i * 4] / 255 : 1;
      packed[o + 9] = colour ? colour[i * 4 + 1] / 255 : 1;
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, packed, gl.STATIC_DRAW);
    const stride = 40;
    gl.enableVertexAttribArray(g.aPos); gl.vertexAttribPointer(g.aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(g.aNormal); gl.vertexAttribPointer(g.aNormal, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(g.aUv); gl.vertexAttribPointer(g.aUv, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(g.aColor); gl.vertexAttribPointer(g.aColor, 2, gl.FLOAT, false, stride, 32);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {
      vao, vbo, ibo, vboBytes: packed.byteLength, iboBytes: indices.length * 4, indexCount: indices.length,
      material, texture, color: [material ? material.r : 1, material ? material.g : 1, material ? material.b : 1, material ? material.a : 1],
    };
  }
  return { uploadTexture, uploadMesh };
}

export function createRuntime({ canvas, gameId = GAME, onUpdate = null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL2 is not available in this browser');
  const g = makeGl(gl);
  const gpu = createGpu(gl, g);

  const state = {
    gameId, status: 'IDLE', stage: 'idle', real: false,
    defs: 0, ideFiles: 0, iplFiles: 0, placements: 0, imgEntries: 0, imgFiles: 0,
    modelsLoaded: 0, modelsPending: 0, modelsFailed: 0, drawn: 0, frames: 0, fps: 0,
    modelErrors: [], missing: [], source: [], pixels: 0, input: { keyboard: 0, pointer: 0, gamepad: 0 },
    camera: { x: 0, y: 0, z: 60, yaw: 0, pitch: -0.15, saved: false },
    draw: { calls: 0, triangles: 0 },
  };

  const camera = state.camera;
  const keys = new Set();
  const look = { dragging: false, x: 0, y: 0, touchId: null, stick: null };
  let sun = [0.5, 0.4, 0.7];

  // The placements in a 64 m grid so only the nearby ones are considered.
  const CELL = 64;
  let grid = new Map();
  let definitions = new Map();
  let imgIndex = new Map();
  let imgReaders = new Map();
  let imgCache = new Map();
  let placements = [];
  let models = new Map();
  let loading = new Set();
  let placementOf = new Map();

  function reset() {
    for (const model of models.values()) releaseModel(model);
    models = new Map();
    loading = new Set();
    grid = new Map();
    placements = [];
    placementOf = new Map();
    definitions = new Map();
    imgIndex = new Map();
    imgReaders = new Map();
    imgCache = new Map();
    state.modelsLoaded = 0;
    state.modelsFailed = 0;
    state.drawn = 0;
    state.frames = 0;
  }
  function releaseModel(model) {
    if (!model || !model.meshes) return;
    for (const mesh of model.meshes) {
      if (!mesh) continue;
      gl.deleteVertexArray(mesh.vao);
      gl.deleteBuffer(mesh.vbo);
      gl.deleteBuffer(mesh.ibo);
      if (mesh.texture) gl.deleteTexture(mesh.texture);
    }
  }

  const key = (x, y) => Math.floor(x / CELL) + ':' + Math.floor(y / CELL);
  function buildGrid(list) {
    grid = new Map();
    for (const one of list) {
      const k = key(one.x, one.y);
      let cell = grid.get(k);
      if (!cell) { cell = []; grid.set(k, cell); }
      cell.push(one);
    }
  }
  function nearby(x, y, radius) {
    const out = [];
    const cx = Math.floor(x / CELL);
    const cy = Math.floor(y / CELL);
    const reach = Math.ceil(radius / CELL);
    for (let ix = cx - reach; ix <= cx + reach; ix += 1) {
      for (let iy = cy - reach; iy <= cy + reach; iy += 1) {
        const cell = grid.get(ix + ':' + iy);
        if (!cell) continue;
        for (const one of cell) {
          const dx = one.x - x;
          const dy = one.y - y;
          const d2 = dx * dx + dy * dy;
          if (d2 <= radius * radius) out.push({ one, d2 });
        }
      }
    }
    out.sort((a, b) => a.d2 - b.d2);
    return out;
  }

  async function readText(path) {
    const reader = await openVaultRead(gameId, path, { vault: 'idb' });
    try {
      const bytes = await reader.readAt(0, reader.size);
      return new TextDecoder().decode(bytes);
    } finally {
      reader.close();
    }
  }

  async function loadImg(path, name) {
    if (imgReaders.has(path)) return imgReaders.get(path);
    const reader = await openVaultRead(gameId, path, { vault: 'idb' });
    const directory = await readImgDirectory(reader, name);
    imgReaders.set(path, reader);
    for (const [entryName, entry] of directory.entries) {
      entry.img = path;
      if (!imgIndex.has(entryName)) imgIndex.set(entryName, entry);
    }
    return reader;
  }

  async function imgBytes(name) {
    const entry = imgIndex.get(name);
    if (!entry) throw new Error('no IMG entry named ' + name);
    const reader = imgReaders.get(entry.img);
    if (imgCache.has(name)) return imgCache.get(name);
    const bytes = await readImgEntry(reader, entry, imgCache);
    if (imgCache.size > 96) imgCache.delete(imgCache.keys().next().value);
    return bytes;
  }

  // A model is its DFF geometry and the TXD dictionary named by its IDE
  // definition. Both live in the IMG archives the visitor owns.
  async function loadModel(def, name) {
    const dff = await imgBytes(def.model + '.dff');
    const parsed = parseDff(dff);
    const textures = new Map();
    if (def.txd) {
      try {
        const txd = await imgBytes(def.txd + '.txd');
        const dict = parseTxd(txd);
        for (const [texName, texture] of dict.textures) textures.set(texName, texture);
      } catch (error) {
        state.modelErrors.push({ model: name, txd: def.txd, error: String(error && error.message || error) });
      }
    }
    const meshes = [];
    for (let gi = 0; gi < parsed.geometries.length; gi += 1) {
      const geometry = parsed.geometries[gi];
      if (!geometry || geometry.error || !geometry.numTriangles) continue;
      if (!geometry.materials.length) geometry.materials.push({ r: 0.8, g: 0.8, b: 0.8, a: 1, texture: '' });
      for (let mi = 0; mi < geometry.materials.length; mi += 1) {
        const material = geometry.materials[mi];
        let texture = null;
        if (material.texture && textures.has(material.texture)) {
          const source = textures.get(material.texture);
          if (!source.gpu) source.gpu = gpu.uploadTexture(source);
          texture = source.gpu;
        }
        const mesh = gpu.uploadMesh({ geometry, materialIndex: mi }, material, texture);
        if (mesh) meshes.push(mesh);
      }
    }
    return { meshes, geometries: parsed.geometries.length, frames: parsed.frames.length, atomics: parsed.atomics.length, textures: textures.size, name };
  }

  async function boot({ real = false, source = [] } = {}) {
    reset();
    state.status = 'BOOTING';
    state.stage = 'vault';
    state.real = real;
    state.source = source;
    state.missing = [];
    const missing = (path, error) => { state.missing.push({ path, error: String(error && error.code || error && error.message || error) }); };
    try {
      let gtaDat = '';
      try { gtaDat = await readText('data/gta.dat'); } catch (error) { missing('data/gta.dat', error); }
      try {
        await loadImg('models/gta3.img', 'gta3.img');
      } catch (error) { missing('models/gta3.img', error); }
      try { await loadImg('models/gta_int.img', 'gta_int.img'); } catch (error) { /* interiors are optional */ }
      const listed = gtaDat ? parseGtaDat(gtaDat) : { ide: [], ipl: [], img: [], col: [] };
      for (const path of listed.img) {
        if (path === 'models/gta3.img' || path === 'models/gta_int.img') continue;
        try { await loadImg(path, path.split('/').pop()); } catch (error) { missing(path, error); }
      }
      state.stage = 'ide';
      for (const path of listed.ide) {
        try {
          const text = await readText(path);
          const defs = parseIde(text);
          for (const [id, def] of defs) definitions.set(id, def);
          state.ideFiles += 1;
        } catch (error) { missing(path, error); }
      }
      state.stage = 'ipl';
      for (const path of listed.ipl) {
        try {
          const text = await readText(path);
          for (const one of parseIpl(text)) {
            const def = definitions.get(one.id);
            if (!def) continue;
            one.def = def;
            placements.push(one);
          }
          state.iplFiles += 1;
        } catch (error) { missing(path, error); }
      }
      state.defs = definitions.size;
      state.placements = placements.length;
      state.imgFiles = imgReaders.size;
      for (const reader of imgReaders.values()) state.imgEntries += 1;
      state.imgEntries = imgIndex.size;
      if (!placements.length) {
        state.status = 'NO_PLACEMENTS';
        state.stage = 'ipl';
        return state;
      }
      // Start above the middle of the placements the visitor's files placed,
      // looking north along +Y with the Z axis up.
      let sumX = 0; let sumY = 0; let sumZ = 0;
      const sample = Math.min(placements.length, 4000);
      for (let i = 0; i < sample; i += 1) {
        const one = placements[i];
        sumX += one.x; sumY += one.y; sumZ += one.z;
      }
      camera.x = sumX / sample;
      camera.y = sumY / sample;
      camera.z = sumZ / sample + 35;
      camera.yaw = Math.PI / 2;
      camera.pitch = -0.25;
      buildGrid(placements);
      state.stage = 'booted';
      state.status = 'BOOTED';
      try { await loadState(); } catch (error) { /* the saved camera is optional */ }
      return state;
    } catch (error) {
      state.status = 'FAILED';
      state.missing.push({ path: '', error: String(error && error.message || error) });
      return state;
    }
  }

  // ---- the frame loop -----------------------------------------------------

  const view = new Float32Array(16);
  const proj = new Float32Array(16);
  const mvp = new Float32Array(16);
  const modelMatrix = new Float32Array(16);
  const eye = [0, 0, 0];
  let last = 0;
  let fpsAt = 0;
  let fpsFrames = 0;

  function bindInput() {
    const onKey = (event, down) => {
      const k = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (down) { keys.add(k); state.input.keyboard += 1; } else keys.delete(k);
    };
    window.addEventListener('keydown', (event) => {
      if (event.target && /INPUT|TEXTAREA/.test(event.target.tagName || '')) return;
      onKey(event, true);
      if (['w', 'a', 's', 'd', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Shift'].includes(event.key)) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => onKey(event, false));
    canvas.addEventListener('pointerdown', (event) => {
      try { canvas.setPointerCapture(event.pointerId); } catch (error) { /* the pointer is already gone */ }
      state.input.pointer += 1;
      if (event.pointerType === 'touch' && event.clientX < canvas.clientWidth * 0.4) {
        look.stick = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
      } else {
        look.dragging = true;
        look.touchId = event.pointerId;
        look.x = event.clientX;
        look.y = event.clientY;
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      if (look.stick && look.stick.id === event.pointerId) {
        look.stick.dx = (event.clientX - look.stick.x) / 48;
        look.stick.dy = (event.clientY - look.stick.y) / 48;
      } else if (look.dragging && look.touchId === event.pointerId) {
        camera.yaw += (event.clientX - look.x) * 0.0035;
        camera.pitch = Math.max(-1.5, Math.min(1.5, camera.pitch - (event.clientY - look.y) * 0.0035));
        look.x = event.clientX;
        look.y = event.clientY;
      }
    });
    const up = (event) => {
      if (look.stick && look.stick.id === event.pointerId) look.stick = null;
      if (look.dragging && look.touchId === event.pointerId) look.dragging = false;
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
  }

  function input(dt) {
    let fwd = 0; let side = 0; let rise = 0; let run = false;
    if (keys.has('w') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('s') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('a') || keys.has('ArrowLeft')) side -= 1;
    if (keys.has('d') || keys.has('ArrowRight')) side += 1;
    if (keys.has(' ')) rise += 1;
    if (keys.has('c') || keys.has('control')) rise -= 1;
    if (keys.has('shift') || keys.has('Shift')) run = true;
    if (look.stick) { side += look.stick.dx; fwd -= look.stick.dy; }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      state.input.gamepad += 1;
      const ax = pad.axes || [];
      if (Math.abs(ax[0] || 0) > 0.15) side += ax[0];
      if (Math.abs(ax[1] || 0) > 0.15) fwd -= ax[1];
      camera.yaw += (ax[2] || 0) * dt * 2.2;
      camera.pitch = Math.max(-1.5, Math.min(1.5, camera.pitch - (ax[3] || 0) * dt * 1.8));
      if ((pad.buttons && pad.buttons[7] && pad.buttons[7].pressed) || (pad.buttons && pad.buttons[5] && pad.buttons[5].pressed)) run = true;
      break;
    }
    const speed = (run ? 60 : 18) * dt;
    const cos = Math.cos(camera.yaw);
    const sin = Math.sin(camera.yaw);
    camera.x += (cos * fwd - sin * side) * speed;
    camera.y += (sin * fwd + cos * side) * speed;
    camera.z += rise * speed;
    if (camera.z < 1) camera.z = 1;
    const cp = Math.cos(camera.pitch);
    eye[0] = camera.x; eye[1] = camera.y; eye[2] = camera.z;
    const target = [camera.x + Math.cos(camera.yaw) * cp, camera.y + Math.sin(camera.yaw) * cp, camera.z + Math.sin(camera.pitch)];
    mat4Perspective(proj, 1.05, canvas.width / Math.max(1, canvas.height), 0.3, 1800);
    mat4LookAt(view, eye, target, [0, 0, 1]);
    mat4Multiply(mvp, proj, view);
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.floor(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function frame(now) {
    if (!last) last = now;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    resize();
    input(dt);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0.42, 0.55, 0.68, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(g.program);
    gl.uniformMatrix4fv(g.uMvp, false, mvp);
    gl.uniform3fv(g.uEye, eye);
    gl.uniform3fv(g.uSun, sun);
    gl.uniform4f(g.uFog, 260, 620, 0, 0.85);
    gl.uniform1i(g.uTexture, 0);
    gl.activeTexture(gl.TEXTURE0);

    const RANGE = 340;
    const found = nearby(camera.x, camera.y, RANGE);
    let budget = 3;
    const started = performance.now();
    state.draw = { calls: 0, triangles: 0 };
    let drawn = 0;
    const keep = new Set();
    for (const { one, d2 } of found) {
      const name = one.def.model;
      keep.add(name);
      let model = models.get(name);
      if (!model) {
        if (budget > 0 && !loading.has(name) && performance.now() - started < 6) {
          budget -= 1;
          loading.add(name);
          loadModel(one.def, name).then((built) => {
            loading.delete(name);
            if (built.meshes.length) {
              models.set(name, built);
              state.modelsLoaded = models.size;
            } else {
              state.modelsFailed += 1;
            }
          }).catch((error) => {
            loading.delete(name);
            state.modelsFailed += 1;
            if (state.modelErrors.length < 40) state.modelErrors.push({ model: name, error: String(error && error.message || error) });
          });
        }
        continue;
      }
      if (!model.meshes || !model.meshes.length) continue;
      mat4Model(modelMatrix, one);
      gl.uniformMatrix4fv(g.uModel, false, modelMatrix);
      for (const mesh of model.meshes) {
        const colour = mesh.material || { r: 1, g: 1, b: 1, a: 1 };
        gl.uniform4f(g.uMaterial, colour.r, colour.g, colour.b, colour.a);
        gl.uniform1i(g.uHasTexture, mesh.texture ? 1 : 0);
        if (mesh.texture) gl.bindTexture(gl.TEXTURE_2D, mesh.texture);
        gl.bindVertexArray(mesh.vao);
        gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_INT, 0);
        state.draw.calls += 1;
        state.draw.triangles += mesh.indexCount / 3;
      }
      drawn += 1;
    }
    gl.bindVertexArray(null);
    // The drawing buffer can be cleared by the compositor before an outside
    // readPixels call (even with preserveDrawingBuffer on some headless
    // browsers), so count the pixels here, right after the draw, early in the
    // run. An outside readPixels that sees an empty buffer falls back to this.
    if (drawn > 0 && state.pixels === 0 &&
        (state.frames === 2 || state.frames === 5 || state.frames === 10 || state.frames === 20)) {
      try { pixelCount(); } catch (error) { /* readPixels is optional */ }
    }
    // Models far behind the player leave memory: the count stays bounded.
    for (const [name, model] of Array.from(models)) {
      if (keep.has(name)) continue;
      releaseModel(model);
      models.delete(name);
    }
    state.modelsPending = loading.size;
    state.modelsLoaded = models.size;
    state.drawn = drawn;
    state.frames += 1;
    fpsFrames += 1;
    if (now - fpsAt > 500) {
      state.fps = Math.round((fpsFrames * 1000) / (now - fpsAt));
      fpsAt = now;
      fpsFrames = 0;
      if (onUpdate) onUpdate(state);
    }
    requestAnimationFrame(frame);
  }

  // ---- saving the camera --------------------------------------------------

  async function saveState() {
    const data = encoder.encode(JSON.stringify({
      at: Date.now(), x: camera.x, y: camera.y, z: camera.z, yaw: camera.yaw, pitch: camera.pitch,
    }));
    await putVaultFile({ gameId: SAVE_GAME, path: 'camera.json', size: data.byteLength, chunks: [{ index: 0, bytes: data }], chunkSize: 64 * 1024 });
    camera.saved = true;
    return state.camera;
  }
  async function loadState() {
    const reader = await openVaultRead(SAVE_GAME, 'camera.json', { vault: 'idb' });
    try {
      const bytes = await reader.readAt(0, reader.size);
      const saved = JSON.parse(new TextDecoder().decode(bytes));
      if (Number.isFinite(saved.x)) camera.x = saved.x;
      if (Number.isFinite(saved.y)) camera.y = saved.y;
      if (Number.isFinite(saved.z)) camera.z = saved.z;
      if (Number.isFinite(saved.yaw)) camera.yaw = saved.yaw;
      if (Number.isFinite(saved.pitch)) camera.pitch = saved.pitch;
      camera.saved = true;
      return state.camera;
    } finally {
      reader.close();
    }
  }

  // ---- importing the visitor's own folder --------------------------------

  function relativePath(file) {
    const value = String((file && (file.webkitRelativePath || file.name)) || '');
    const parts = value.split('/').filter(Boolean);
    if (parts.length > 1 && file && file.webkitRelativePath) parts.shift();
    return parts.join('/').toLowerCase().replace(/\\/g, '/');
  }
  async function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('aigameria-gta-vault-bridge', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
        if (!db.objectStoreNames.contains('chunks')) db.createObjectStore('chunks');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('the vault could not be opened'));
    });
  }
  // Stores the selected files one 4 MiB chunk at a time: the whole IMG is
  // never held in memory, so a 1 GB archive and a phone both survive it.
  async function importFiles(files, onProgress = null) {
    const db = await openDb();
    const list = Array.from(files || []).filter((file) => KEEP.test(relativePath(file)));
    const stored = [];
    for (const file of list) {
      const path = relativePath(file);
      const size = file.size;
      const count = Math.max(1, Math.ceil(size / CHUNK));
      const meta = { gameId, path, size, chunkSize: CHUNK, chunkCount: count, sparse: false, at: Date.now() };
      await new Promise((resolve, reject) => {
        const tx = db.transaction(['files'], 'readwrite');
        tx.objectStore('files').put(meta, gameId + '\u0000' + path);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('the vault record failed'));
      });
      for (let index = 0; index < count; index += 1) {
        const at = index * CHUNK;
        const bytes = new Uint8Array(await file.slice(at, Math.min(at + CHUNK, size)).arrayBuffer());
        await new Promise((resolve, reject) => {
          const tx = db.transaction(['chunks'], 'readwrite');
          tx.objectStore('chunks').put({ index, bytes, length: bytes.byteLength }, gameId + '\u0000' + path + '\u0000' + String(index));
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error || new Error('the vault chunk failed'));
        });
      }
      stored.push({ path, size, chunks: count });
      if (onProgress) onProgress(stored.length, list.length, path);
    }
    db.close();
    return { stored, files: list.length, bytes: stored.reduce((sum, one) => sum + one.size, 0) };
  }

  // A tiny named test set: the Playwright probe writes synthetic section
  // bytes straight into the vault to exercise the readers (clearly synthetic,
  // never called real game data).
  async function importNamed(entries) {
    for (const one of entries) {
      const bytes = one.bytes instanceof Uint8Array ? one.bytes : new Uint8Array(one.bytes);
      const path = String(one.path).toLowerCase();
      await putVaultFile({
        gameId, path, size: bytes.byteLength, chunkSize: 256 * 1024,
        chunks: [{ index: 0, bytes }], sparse: false,
      });
    }
    return entries.length;
  }

  function pixelCount() {
    const out = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, out);
    let coloured = 0;
    for (let i = 0; i < out.length; i += 4) {
      if (Math.abs(out[i] - 107) > 6 || Math.abs(out[i + 1] - 140) > 6 || Math.abs(out[i + 2] - 173) > 6) coloured += 1;
    }
    if (coloured === 0 && state.pixels > 0) {
      // The compositor cleared the default framebuffer after the frame that
      // counted it; keep the count taken from that real draw.
      return state.pixels;
    }
    state.pixels = coloured;
    return coloured;
  }

  const runtime = {
    state, canvas, gl,
    boot, importFiles, importNamed, saveState, loadState, pixelCount,
    start() {
      bindInput();
      resize();
      requestAnimationFrame(frame);
      return true;
    },
    stop() { state.status = 'STOPPED'; },
    setCamera(next) { Object.assign(camera, next); },
    stats() { return JSON.parse(JSON.stringify(state)); },
  };
  if (typeof window !== 'undefined') window.__gtaRuntime = runtime;
  return runtime;
}

export default { createRuntime };
