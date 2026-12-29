/**
 * A QR code drawn by this page itself, with no library behind it.
 *
 * Byte mode, error correction M, versions 1 to 6 (up to 106 bytes): enough for
 * one of this page's addresses. The camera of another phone or tablet reads it
 * and opens the same page, so nothing has to be typed on a TV remote. An address
 * too long for version 6 gets no code at all, never a wrong one.
 */

/** Error correction codewords and the blocks per version (ISO 18004, level M). */
const VERSIONS = [
  null,
  { ec: 10, blocks: [[1, 16]] },
  { ec: 16, blocks: [[1, 28]] },
  { ec: 26, blocks: [[1, 44]] },
  { ec: 18, blocks: [[2, 32]] },
  { ec: 24, blocks: [[2, 43]] },
  { ec: 16, blocks: [[4, 27]] }
];

/** The alignment pattern centres of each version; version 1 has none. */
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];

/** The two finder-like patterns of the dark and light modules, for the score. */
const PATTERN = [
  [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1]
];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
}

function multiply(a, b) {
  return a && b ? EXP[LOG[a] + LOG[b]] : 0;
}

/** The generator polynomial of a degree, highest power first, leading 1 implied. */
function divisor(degree) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < result.length; j += 1) {
      result[j] = multiply(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = multiply(root, 0x02);
  }
  return result;
}

/** The Reed-Solomon codewords of one block. */
function remainder(data, div) {
  const result = new Uint8Array(div.length);
  for (const byte of data) {
    const factor = byte ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < div.length; i += 1) result[i] ^= multiply(div[i], factor);
  }
  return result;
}

function dataCount(version) {
  return VERSIONS[version].blocks.reduce((sum, [count, size]) => sum + count * size, 0);
}

/** The bytes of the message, padded to the version's room for data. */
function dataCodewords(bytes, version) {
  const room = dataCount(version);
  const bits = [];
  const push = (value, length) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, room * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const out = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    out.push(byte);
  }
  for (let pad = 0xec; out.length < room; pad ^= 0xec ^ 0x11) out.push(pad);
  return out;
}

/** Every codeword in the order the matrix takes them: data blocks, then their codes. */
function codewords(bytes, version) {
  const spec = VERSIONS[version];
  const data = dataCodewords(bytes, version);
  const div = divisor(spec.ec);
  const blocks = [];
  let at = 0;
  for (const [count, size] of spec.blocks) {
    for (let i = 0; i < count; i += 1) {
      const slice = data.slice(at, at + size);
      at += size;
      blocks.push({ data: slice, ec: remainder(slice, div) });
    }
  }
  const out = [];
  const widest = Math.max(...blocks.map((block) => block.data.length));
  for (let i = 0; i < widest; i += 1) {
    for (const block of blocks) if (i < block.data.length) out.push(block.data[i]);
  }
  for (let i = 0; i < spec.ec; i += 1) {
    for (const block of blocks) out.push(block.ec[i]);
  }
  return out;
}

/** The mask's rule for one module; row and column are the matrix's own. */
function masked(mask, row, col) {
  switch (mask) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

/** The 15 bits of the format strip: level M and this mask, with their own check. */
function formatBits(mask) {
  const data = mask; // level M reads 00, so the mask alone is the five bits
  let rem = data;
  for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function drawFormat(grid, size, mask) {
  const bits = formatBits(mask);
  const bit = (i) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i += 1) grid[i][8] = bit(i);
  grid[7][8] = bit(6);
  grid[8][8] = bit(7);
  grid[8][7] = bit(8);
  for (let i = 9; i < 15; i += 1) grid[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i += 1) grid[8][size - 1 - i] = bit(i);
  for (let i = 8; i < 15; i += 1) grid[size - 15 + i][8] = bit(i);
  grid[size - 8][8] = true; // the one module that is always dark
}

/** How hard this mask makes the code to read; the lowest score wins. */
function penalty(grid, size) {
  let score = 0;
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < size; i += 1) {
      let run = 1;
      for (let j = 1; j < size; j += 1) {
        const now = pass ? grid[j][i] : grid[i][j];
        const before = pass ? grid[j - 1][i] : grid[i][j - 1];
        if (now === before) {
          run += 1;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else {
          run = 1;
        }
      }
    }
  }
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const value = grid[r][c];
      if (value === grid[r][c + 1] && value === grid[r + 1][c] && value === grid[r + 1][c + 1]) score += 3;
    }
  }
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < size; i += 1) {
      for (let j = 0; j <= size - 11; j += 1) {
        for (const pattern of PATTERN) {
          let fits = true;
          for (let k = 0; k < 11 && fits; k += 1) {
            const value = pass ? grid[j + k][i] : grid[i][j + k];
            if (value !== (pattern[k] === 1)) fits = false;
          }
          if (fits) score += 40;
        }
      }
    }
  }
  let dark = 0;
  for (const row of grid) for (const cell of row) if (cell) dark += 1;
  const total = size * size;
  score += Math.floor(Math.abs((dark * 100) / total - 50) / 5) * 10;
  return score;
}

/** The smallest version that holds these bytes, or 0 when version 6 cannot. */
function pickVersion(length) {
  for (let version = 1; version <= 6; version += 1) {
    if (length <= dataCount(version) - 2) return version;
  }
  return 0;
}

/** The modules of one code: a square grid of true (dark) and false (light). */
export function qrMatrix(text) {
  const value = String(text ?? '');
  const bytes = typeof TextEncoder === 'function' ? Array.from(new TextEncoder().encode(value)) : null;
  if (!bytes) return null;
  const version = pickVersion(bytes.length);
  if (!version) return null;

  const size = 17 + 4 * version;
  const base = Array.from({ length: size }, () => new Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (row, col, dark) => {
    if (row < 0 || col < 0 || row >= size || col >= size) return;
    base[row][col] = dark;
    fixed[row][col] = true;
  };

  // The three finder patterns, each with the light separator around it.
  for (const [row, col] of [
    [0, 0],
    [0, size - 7],
    [size - 7, 0]
  ]) {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        set(row + r, col + c, inside && (edge || core));
      }
    }
  }

  // The timing rows that join the finders.
  for (let i = 8; i < size - 8; i += 1) {
    if (!fixed[6][i]) set(6, i, i % 2 === 0);
    if (!fixed[i][6]) set(i, 6, i % 2 === 0);
  }

  // The alignment pattern (versions 2 to 6 carry one, bottom right onward).
  const centers = ALIGN[version];
  for (const row of centers) {
    for (const col of centers) {
      if (fixed[row][col]) continue;
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          const far = Math.max(Math.abs(r), Math.abs(c));
          set(row + r, col + c, far === 2 || far === 0);
        }
      }
    }
  }

  // The two format strips and the dark module, left for the chosen mask to write.
  for (let i = 0; i <= 5; i += 1) {
    fixed[i][8] = true;
    fixed[8][i] = true;
  }
  fixed[7][8] = true;
  fixed[8][7] = true;
  fixed[8][8] = true;
  for (let i = 0; i < 8; i += 1) fixed[8][size - 1 - i] = true;
  for (let i = 0; i < 8; i += 1) fixed[size - 1 - i][8] = true;

  // The message, in the two-module zigzag that skips the timing column.
  const bits = [];
  for (const byte of codewords(bytes, version)) {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >>> i) & 1);
  }
  let index = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!fixed[row][col] && index < bits.length) {
          base[row][col] = bits[index] === 1;
          index += 1;
        }
      }
    }
  }

  // Each mask in turn, with its own format strip, and the calmest one kept.
  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    const grid = base.map((row) => row.slice());
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (!fixed[row][col] && masked(mask, row, col)) grid[row][col] = !grid[row][col];
      }
    }
    drawFormat(grid, size, mask);
    const score = penalty(grid, size);
    if (score < bestScore) {
      bestScore = score;
      best = grid;
    }
  }
  return { size, modules: best };
}

/**
 * One code as an SVG string, white on white with the quiet border the spec asks
 * for, or '' when the address is longer than these versions hold.
 */
export function qrSvg(text, { label = '', quiet = 4 } = {}) {
  const code = qrMatrix(text);
  if (!code) return '';
  const edge = code.size + quiet * 2;
  let path = '';
  for (let row = 0; row < code.size; row += 1) {
    for (let col = 0; col < code.size; col += 1) {
      if (code.modules[row][col]) path += `M${col + quiet},${row + quiet}h1v1h-1z`;
    }
  }
  const said = String(label || text || '')
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  return `<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${edge} ${edge}" role="img" aria-label="${said}" shape-rendering="crispEdges"><rect width="${edge}" height="${edge}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
