// The QR codes Game Sub draws for itself (site/game-sub/src/qr.js).
//
// The three codes below were decoded by an independent reader (jsQR) in a real
// browser before being written here: a frozen, verified matrix is what makes
// this suite able to catch a broken Reed-Solomon block, a wrong interleave or a
// misplaced format strip, which a shape check alone would miss.

import test from 'node:test';
import assert from 'node:assert/strict';

import { qrMatrix, qrSvg } from '../site/game-sub/src/qr.js';

const QUIET = 4;

/** A matrix as rows of 0 and 1, so one code can be read in a test. */
const rowsOf = (code) =>
  code.modules.map((row) => row.map((cell) => (cell ? '1' : '0')).join('')).join('/');

const GOLDEN = {
  v1: {
    text: 'HELLO',
    size: 21,
    rows:
      '111111101101001111111/100000100110101000001/101110100111101011101/101110101001001011101/101110101000101011101/100000101011001000001/111111101010101111111/000000001111100000000/100010111111011111001/000111001011100101111/101100101011001110010/111001000100011010000/001011100100111000110/000000001110111001011/111111101100110001010/100000100001100100010/101110101001001110101/101110100001100001011/101110100111001111000/100000100100011000000/111111101000111110101'
  },
  v4: {
    text: 'https://aigameria.com/game-sub/?sub=ABC234&relay=1&ui=fa',
    size: 33,
    rows:
      '111111100110010011110101001111111/100000100010111110101110001000001/101110101001010110001110001011101/101110101011001111110011101011101/101110101101000101011101001011101/100000101001010111001110101000001/111111101010101010101010101111111/000000001010000100001111100000000/101111100100010111000010101111100/100011000001100011111011001101111/101111110110100110001110000010110/100101010110101000011100111011111/101001111011100101011010000101000/101010011001001110111101011001111/011001110001000001000000111111110/001101010011100010011101011101100/111000110101111011000010110110001/101100011100111010111101001101111/011110110100111111001100000110110/100011010001011110110111001111111/000000110010111011000010100101011/100011001001000100110011111000101/101100100110010110101100100000010/101010011101110100000110010100100/101010100011010101000010111111001/000000001010110000111000100010111/111111100101011110100101101010100/100000101101110110011111100011111/101110101000111100111000111111011/101110101100011111110111110011011/101110101101101000001100001101100/100000100111001010001111000011100/111111101001000001010000111100110'
  },
  v6: {
    text: 'https://github.com/pedrammokarrami/game-sub-tv/releases/download/tv-latest/aigameria-gamesub-tv.apk',
    size: 41,
    rows:
      '11111110101100011111101100000011101111111/10000010100001100010010110000110001000001/10111010011110110101000011010010101011101/10111010111000100001010001111101001011101/10111010000010100101010010011111001011101/10000010010111000001010000000111101000001/11111110101010101010101010101010101111111/00000000110101110110001110101111000000000/10110111000000010110010000011110001001011/11000100010110010011111110001011101110101/00110010110000000110111111101010011010110/10110101010011110010001011100010111110011/00101010100000111100100111111101000001100/11111100100110101100100011011101001000011/10011011001010100111111001100001101010111/11000101000110011000011010111000101011000/11011011001101000010111101011011100010010/01000001111000110000110111010000110101000/00011010011000001010101011110110010011100/00011101101000100110110110101110010100111/11010010001000101001000010001110011011110/01101100010010111101110101000101011010011/10000011100101101110000111001100010000010/10111101011000110011101011000011010000010/10011111111110010100101111111101000000110/00100001101111110101010010111111101001101/11110010001001101001010011101001111001011/11000001011001110000111100110001101111000/00110010111101111010111011010011110011011/01001101011101110011100110011000100101000/10000110001110011011011000110000111001000/00111101000100010111000100110100101101111/01010111000011101110011010100101111110101/00000000101010110111110101001010100011111/11111110111000111010000111001111101011010/10000010110001001100100001010010100010011/10111010001010101001010011100100111110101/10111010111110011101001000111100000010001/10111010111001100111000000000010100100011/10000010011101101101011110111010101011010/11111110110100110110111101010011110000010'
  }
};

test('the version grows with the address and stops where version 6 stops', () => {
  // The exact room of byte mode at level M, per version (ISO 18004).
  const limits = [
    [14, 21],
    [26, 25],
    [42, 29],
    [62, 33],
    [84, 37],
    [106, 41]
  ];
  let previous = 0;
  for (const [bytes, size] of limits) {
    for (const length of [previous + 1, bytes]) {
      const code = qrMatrix('a'.repeat(length));
      assert.ok(code, `${length} bytes must have a code`);
      assert.equal(code.size, size, `${length} bytes belongs to a ${size}-module code`);
      assert.equal(code.modules.length, size);
      assert.ok(code.modules.every((row) => row.length === size), 'every row is square');
    }
    previous = bytes;
  }
  assert.equal(qrMatrix('a'.repeat(107)), null, '107 bytes has no code, never a wrong one');
  assert.equal(qrSvg('a'.repeat(107)), '', 'and no svg is drawn for it');
  assert.equal(qrMatrix('').size, 21, 'an empty address still makes a valid code');
});

test('the frozen codes are the ones an independent reader decoded', () => {
  for (const [name, golden] of Object.entries(GOLDEN)) {
    const code = qrMatrix(golden.text);
    assert.ok(code, name);
    assert.equal(code.size, golden.size, name);
    assert.equal(rowsOf(code), golden.rows, `${name} changed`);
  }
});

test('every code carries its finders, timing lines, alignment pattern and dark module', () => {
  for (const length of [5, 20, 30, 50, 70, 100]) {
    const code = qrMatrix('a'.repeat(length));
    const { size, modules } = code;
    for (const [row, col] of [
      [0, 0],
      [0, size - 7],
      [size - 7, 0]
    ]) {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const far = Math.max(Math.abs(r - 3), Math.abs(c - 3));
          assert.equal(modules[row + r][col + c], far !== 2, `finder at ${row},${col} module ${r},${c}`);
        }
      }
    }
    // The light separator between each finder and the message.
    for (let i = 0; i < 8; i += 1) {
      assert.equal(modules[7][i], false, 'separator under the first finder');
      assert.equal(modules[i][7], false, 'separator beside the first finder');
      assert.equal(modules[7][size - 1 - i], false, 'separator under the top right finder');
      assert.equal(modules[size - 1 - i][7], false, 'separator beside the bottom left finder');
    }
    for (let i = 8; i < size - 8; i += 1) {
      assert.equal(modules[6][i], i % 2 === 0, `timing row at ${i}`);
      assert.equal(modules[i][6], i % 2 === 0, `timing column at ${i}`);
    }
    assert.equal(modules[size - 8][8], true, 'the module that is always dark');
    if (size >= 25) {
      const centre = size - 7;
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          const far = Math.max(Math.abs(r), Math.abs(c));
          assert.equal(modules[centre + r][centre + c], far === 2 || far === 0, `alignment at ${r},${c}`);
        }
      }
    }
  }
});

test('both copies of the format strip agree and carry level M with a valid check', () => {
  for (const length of [5, 20, 30, 50, 70, 100]) {
    const { size, modules } = qrMatrix('a'.repeat(length));
    const first = [];
    for (let i = 0; i <= 5; i += 1) first.push(modules[i][8]);
    first.push(modules[7][8], modules[8][8], modules[8][7]);
    for (let i = 9; i < 15; i += 1) first.push(modules[8][14 - i]);
    const second = [];
    for (let i = 0; i < 8; i += 1) second.push(modules[8][size - 1 - i]);
    for (let i = 8; i < 15; i += 1) second.push(modules[size - 15 + i][8]);
    assert.deepEqual(first, second, 'the two copies of the format strip say the same thing');

    const word = first.reduce((sum, bit, i) => sum | ((bit ? 1 : 0) << i), 0) ^ 0x5412;
    assert.equal((word >>> 13) & 0b11, 0b00, 'error correction level M');
    // A valid strip divides exactly by the BCH generator 0x537.
    let left = word;
    for (let i = 14; i >= 10; i -= 1) {
      if ((left >>> i) & 1) left ^= 0x537 << (i - 10);
    }
    assert.equal(left, 0, 'the format check bits are right');
  }
});

test('the svg keeps the quiet border, names itself and escapes its label', () => {
  const url = 'https://aigameria.com/game-sub/tv/';
  const one = qrSvg(url, { label: '<tv> & "a"' });
  assert.equal(one, qrSvg(url, { label: '<tv> & "a"' }), 'the same address draws the same code');
  const code = qrMatrix(url);
  const edge = code.size + QUIET * 2;
  assert.match(one, new RegExp(`viewBox="0 0 ${edge} ${edge}"`));
  assert.match(one, /role="img"/);
  assert.match(one, /aria-label="&lt;tv&gt; &amp; &quot;a&quot;"/);
  assert.match(one, /fill="#fff"/);
  let drawn = 0;
  for (const match of one.matchAll(/M(\d+),(\d+)h1v1/g)) {
    const col = Number(match[1]);
    const row = Number(match[2]);
    assert.ok(col >= QUIET && col < edge - QUIET, `column ${col} stays inside the code`);
    assert.ok(row >= QUIET && row < edge - QUIET, `row ${row} stays inside the code`);
    drawn += 1;
  }
  let dark = 0;
  for (const row of code.modules) for (const cell of row) if (cell) dark += 1;
  assert.equal(drawn, dark, 'every dark module is drawn and nothing else is');
});

test('a non-Latin address is encoded as its UTF-8 bytes and never throws', () => {
  const code = qrMatrix('https://aigameria.com/fa/زیرنویس');
  assert.ok(code, 'a Persian address still makes a code');
  assert.ok(code.size >= 21 && code.size <= 41);
  assert.equal(qrMatrix('ز'.repeat(60)), null, 'sixty Persian letters are past 106 bytes');
});
