// The console home comparison logic, tested on synthetic RGBA images with no
// browser and no PNG: a palette-only change must be reported as colour-only
// with zero layout difference, and a moved element as a layout difference.

import test from 'node:test';
import assert from 'node:assert/strict';
import compare from './console-home/compare.js';

const { compareImages, COLOURS } = compare;

function image(width, height, fill) {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = fill[0];
    data[i * 4 + 1] = fill[1];
    data[i * 4 + 2] = fill[2];
    data[i * 4 + 3] = 255;
  }
  return data;
}

function rect(data, width, x, y, w, h, color) {
  for (let py = y; py < y + h; py += 1) {
    for (let px = x; px < x + w; px += 1) {
      const p = (py * width + px) * 4;
      data[p] = color[0];
      data[p + 1] = color[1];
      data[p + 2] = color[2];
      data[p + 3] = 255;
    }
  }
}

const WIDTH = 64;
const HEIGHT = 40;
const SCENE = (() => {
  const data = image(WIDTH, HEIGHT, [12, 18, 34]);
  rect(data, WIDTH, 6, 6, 20, 12, [220, 60, 50]);
  rect(data, WIDTH, 34, 10, 22, 18, [40, 120, 230]);
  rect(data, WIDTH, 9, 26, 16, 8, [240, 240, 240]);
  return data;
})();

test('the same image has no difference and matches', () => {
  const result = compareImages({
    reference: SCENE,
    current: SCENE,
    width: WIDTH,
    height: HEIGHT,
  });
  assert.equal(result.status, 'match');
  assert.equal(result.layout_pixels, 0);
  assert.equal(result.color_pixels, 0);
  assert.equal(result.difference_score, 0);
  assert.equal(result.layout_score, 0);
  assert.equal(result.color_score, 0);
  assert.equal(result.total_pixels, WIDTH * HEIGHT);
});

test('a palette-only change is colour drift with zero layout difference', () => {
  const palette = (() => {
    const data = image(WIDTH, HEIGHT, [24, 30, 52]);
    rect(data, WIDTH, 6, 6, 20, 12, [230, 120, 90]);
    rect(data, WIDTH, 34, 10, 22, 18, [90, 160, 240]);
    rect(data, WIDTH, 9, 26, 16, 8, [250, 250, 250]);
    return data;
  })();
  const result = compareImages({
    reference: SCENE,
    current: palette,
    width: WIDTH,
    height: HEIGHT,
    thresholds: { pixelDelta: 12, edgeDelta: 32, layoutRatio: 0.002, colorRatio: 0.005 },
  });
  assert.equal(result.layout_pixels, 0, 'a palette change moves no edge');
  assert.equal(result.layout_score, 0);
  assert.ok(result.color_pixels > 0, 'the changed colours are counted separately');
  assert.equal(result.status, 'colour_drift');
  assert.equal(result.exceeded.layout, false);
  assert.equal(result.exceeded.color, true);
});

test('a moved element is a layout difference, not a colour-only one', () => {
  const moved = (() => {
    const data = image(WIDTH, HEIGHT, [12, 18, 34]);
    rect(data, WIDTH, 16, 14, 20, 12, [220, 60, 50]);
    rect(data, WIDTH, 34, 10, 22, 18, [40, 120, 230]);
    rect(data, WIDTH, 9, 26, 16, 8, [240, 240, 240]);
    return data;
  })();
  const result = compareImages({
    reference: SCENE,
    current: moved,
    width: WIDTH,
    height: HEIGHT,
    thresholds: { pixelDelta: 12, edgeDelta: 32, layoutRatio: 0.002, colorRatio: 0.01 },
  });
  assert.ok(result.layout_pixels > 0, 'the moved rectangle changes edges');
  assert.ok(result.layout_score > 0);
  assert.equal(result.status, 'layout_drift');
  assert.equal(result.exceeded.layout, true);
});

test('a different size is a size mismatch, never a palette change', () => {
  const small = image(32, 20, [12, 18, 34]);
  const result = compareImages({
    reference: SCENE,
    current: small,
    width: WIDTH,
    height: HEIGHT,
  });
  assert.equal(result.status, 'size_mismatch');
  assert.match(result.error, /RGBA/);
});

test('the diff image marks unchanged, colour-only and layout pixels differently', () => {
  const palette = (() => {
    const data = new Uint8Array(SCENE);
    for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
      const p = i * 4;
      if (data[p] === 220 && data[p + 1] === 60) {
        data[p] = 240;
        data[p + 1] = 140;
        data[p + 2] = 40;
      }
    }
    return data;
  })();
  const layout = (() => {
    const data = new Uint8Array(palette);
    rect(data, WIDTH, 6, 6, 20, 12, [12, 18, 34]);
    rect(data, WIDTH, 22, 2, 20, 12, [240, 140, 40]);
    return data;
  })();
  const result = compareImages({
    reference: SCENE,
    current: layout,
    width: WIDTH,
    height: HEIGHT,
    thresholds: { pixelDelta: 12, edgeDelta: 32, layoutRatio: 0.002, colorRatio: 0.01 },
  });
  const colors = new Set();
  for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
    const p = i * 4;
    colors.add(`${result.diffPixels[p]},${result.diffPixels[p + 1]},${result.diffPixels[p + 2]}`);
  }
  assert.ok(colors.has(COLOURS.LAYOUT.join(',')), 'layout pixels are magenta');
  assert.ok(result.color_pixels > 0, 'the palette pixels still count as colour-only');
  assert.ok(colors.has(COLOURS.COLOUR.join(',')), 'colour pixels are amber');
  assert.equal(result.layout_pixels > 0, true);
  assert.equal(result.layout_pixels + result.color_pixels + result.unchanged_pixels, WIDTH * HEIGHT);
});
