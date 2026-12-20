'use strict';

// The console home comparison: two screenshots of the same console home at the
// same fixed viewport, compared pixel by pixel. Every difference is put in one
// of two groups so a palette change never reads as a broken layout:
//
//   layout difference  the edge map changed (an element moved, appeared,
//                      disappeared or was resized)
//   colour-only        the edge map is the same and the pixel's colour changed
//                      (a palette change, a tint, a contrast change)
//
// The edge map is built from each image's own contrast-normalised luminance,
// so a palette change that shifts the overall brightness keeps the same edges
// while a moved element changes them. The module is pure: it takes RGBA
// buffers (no PNG, no browser) and returns the counts, the scores and the
// pixels of the diff image.

const SCHEMA = 'aigameria.console-home-compare/1';

const UNCHANGED = [0, 0, 0];
const COLOUR = [255, 176, 32];
const LAYOUT = [255, 40, 120];

function round(value, places = 4) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function luminance(rgba, width, height) {
  const out = new Float32Array(width * height);
  for (let i = 0, p = 0; i < out.length; i += 1, p += 4) {
    out[i] = 0.2126 * rgba[p] + 0.7152 * rgba[p + 1] + 0.0722 * rgba[p + 2];
  }
  return out;
}

// Normalise the luminance to a fixed mean and spread, so the edge map depends
// on the structure of the image rather than on how bright its palette is.
function normalise(values) {
  const n = values.length;
  const out = new Float32Array(n);
  if (!n) return out;
  let sum = 0;
  for (let i = 0; i < n; i += 1) sum += values[i];
  const mean = sum / n;
  let variance = 0;
  for (let i = 0; i < n; i += 1) {
    const delta = values[i] - mean;
    variance += delta * delta;
  }
  const deviation = Math.sqrt(variance / n);
  if (deviation < 1e-6) {
    out.fill(128);
    return out;
  }
  for (let i = 0; i < n; i += 1) {
    const value = ((values[i] - mean) / deviation) * 48 + 128;
    out[i] = value < 0 ? 0 : value > 255 ? 255 : value;
  }
  return out;
}

function edgeMap(values, width, height, edgeDelta) {
  const out = new Uint8Array(width * height);
  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width;
    for (let x = 1; x < width - 1; x += 1) {
      const i = row + x;
      const gx = values[i + 1] - values[i - 1];
      const gy = values[i + width] - values[i - width];
      if (Math.abs(gx) + Math.abs(gy) > edgeDelta) out[i] = 1;
    }
  }
  return out;
}

function emptyResult(width, height, thresholds, status, error) {
  return {
    schema: SCHEMA,
    status,
    error: error || '',
    width,
    height,
    total_pixels: width * height,
    layout_pixels: 0,
    color_pixels: 0,
    unchanged_pixels: width * height,
    difference_ratio: 0,
    layout_ratio: 0,
    color_ratio: 0,
    difference_score: 0,
    layout_score: 0,
    color_score: 0,
    thresholds,
    exceeded: { layout: status === 'layout_drift', colour: status === 'colour_drift' },
    diffPixels: new Uint8Array(width * height * 4),
  };
}

function compareImages(options = {}) {
  const reference = options.reference;
  const current = options.current;
  const width = Number(options.width || 0);
  const height = Number(options.height || 0);
  const thresholds = {
    pixelDelta: Number((options.thresholds && options.thresholds.pixelDelta) ?? 12),
    edgeDelta: Number((options.thresholds && options.thresholds.edgeDelta) ?? 32),
    layoutRatio: Number((options.thresholds && options.thresholds.layoutRatio) ?? 0.002),
    colorRatio: Number((options.thresholds && options.thresholds.colorRatio) ?? 0.01),
  };
  if (!width || !height) {
    return emptyResult(width, height, thresholds, 'size_mismatch', 'the viewport size is missing');
  }
  const expected = width * height * 4;
  if (!reference || !current || reference.length !== expected || current.length !== expected) {
    return emptyResult(
      width,
      height,
      thresholds,
      'size_mismatch',
      `expected ${width}x${height} RGBA, got ${reference ? reference.length : 0} and ${current ? current.length : 0} bytes`
    );
  }

  const refEdges = edgeMap(normalise(luminance(reference, width, height)), width, height, thresholds.edgeDelta);
  const curEdges = edgeMap(normalise(luminance(current, width, height)), width, height, thresholds.edgeDelta);
  const diffPixels = new Uint8Array(expected);
  const total = width * height;
  let layoutPixels = 0;
  let colorPixels = 0;

  for (let i = 0; i < total; i += 1) {
    const p = i * 4;
    const r = reference[p];
    const g = reference[p + 1];
    const b = reference[p + 2];
    const dr = r - current[p];
    const dg = g - current[p + 1];
    const db = b - current[p + 2];
    const delta = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db));
    const layout = refEdges[i] !== curEdges[i];
    let color = UNCHANGED;
    if (layout) {
      layoutPixels += 1;
      color = LAYOUT;
    } else if (delta > thresholds.pixelDelta) {
      colorPixels += 1;
      color = COLOUR;
    } else {
      const grey = Math.round((0.299 * r + 0.587 * g + 0.114 * b) * 0.35);
      color = [grey, grey, grey];
    }
    diffPixels[p] = color[0];
    diffPixels[p + 1] = color[1];
    diffPixels[p + 2] = color[2];
    diffPixels[p + 3] = 255;
  }

  const layoutRatio = layoutPixels / total;
  const colorRatio = colorPixels / total;
  const differenceRatio = (layoutPixels + colorPixels) / total;
  const exceeded = {
    layout: layoutRatio > thresholds.layoutRatio,
    color: colorRatio > thresholds.colorRatio,
  };
  const status = exceeded.layout ? 'layout_drift' : exceeded.color ? 'colour_drift' : 'match';
  return {
    schema: SCHEMA,
    status,
    error: '',
    width,
    height,
    total_pixels: total,
    layout_pixels: layoutPixels,
    color_pixels: colorPixels,
    unchanged_pixels: total - layoutPixels - colorPixels,
    difference_ratio: round(differenceRatio, 6),
    layout_ratio: round(layoutRatio, 6),
    color_ratio: round(colorRatio, 6),
    difference_score: round(differenceRatio * 100, 4),
    layout_score: round(layoutRatio * 100, 4),
    color_score: round(colorRatio * 100, 4),
    thresholds,
    exceeded,
    diffPixels,
  };
}

module.exports = {
  SCHEMA,
  COLOURS: { UNCHANGED, COLOUR, LAYOUT },
  compareImages,
  edgeMap,
  luminance,
  normalise,
};
