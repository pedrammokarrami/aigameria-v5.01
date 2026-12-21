const { test } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { FIXTURES, evidence, similarity, wordRecall, openPage } = require('./helpers');

const STRATEGIES = [
  { id: 'x3-gray-sharp-p3', scale: 3, gray: true, contrast: 1.8, sharpen: true, psm: 3 },
  { id: 'x3-gray-sharp-p11', scale: 3, gray: true, contrast: 1.8, sharpen: true, psm: 11 },
  { id: 'x4-gray-sharp-p3', scale: 4, gray: true, contrast: 1.8, sharpen: true, psm: 3 },
  { id: 'x4-gray-sharp-p11', scale: 4, gray: true, contrast: 1.8, sharpen: true, psm: 11 },
  { id: 'x6-gray-sharp-p11', scale: 6, gray: true, contrast: 1.8, sharpen: true, psm: 11 },
  {
    id: 'crop-dialogue-1280-gray-sharp-p6',
    crop: { sx: 0.28, sy: 0.58, sw: 0.5, sh: 0.36 },
    targetWidth: 1280,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    psm: 6,
  },
  {
    id: 'crop-dialogue-1280-gray-sharp-p11',
    crop: { sx: 0.28, sy: 0.58, sw: 0.5, sh: 0.36 },
    targetWidth: 1280,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    psm: 11,
  },
  {
    id: 'crop-tight-1280-gray-sharp-p6',
    crop: { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 },
    targetWidth: 1280,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    psm: 6,
  },
  {
    id: 'crop-tight-1280-gray-sharp-p11',
    crop: { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 },
    targetWidth: 1280,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    psm: 11,
  },
  {
    id: 'crop-tight-1600-gray-sharp-p11',
    crop: { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 },
    targetWidth: 1600,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    psm: 11,
  },
  {
    id: 'crop-tight-1280-color-sharp-p11',
    crop: { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 },
    targetWidth: 1280,
    contrast: 1.6,
    sharpen: true,
    psm: 11,
  },
  {
    id: 'crop-tight-1280-gray-otsu-p6',
    crop: { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 },
    targetWidth: 1280,
    gray: true,
    contrast: 1.8,
    sharpen: true,
    threshold: true,
    psm: 6,
  },
];

test('OCR tuning: compare preprocessing on the real game screenshot', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'iphone-safari', 'tuning runs on the Chromium projects');
  test.setTimeout(300_000);
  const file = path.join(FIXTURES, 'walking-dead-dialogue.jpg');
  const reference = 'a neighbor her babysitter just some guy';
  if (!fs.existsSync(file)) {
    evidence(testInfo, 'ocr-tuning', { status: 'BLOCKED', reason: 'fixture missing' });
    return;
  }
  const base64 = fs.readFileSync(file).toString('base64');
  await openPage(page);

  const started = Date.now();
  const raw = await page.evaluate(
    async ({ dataUrl, strategies }) => {
      const module = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js');
      const createWorker = module.createWorker ?? module.default?.createWorker;
      const worker = await createWorker('eng', 1);
      const image = await new Promise((resolve, reject) => {
        const node = new Image();
        node.onload = () => resolve(node);
        node.onerror = () => reject(new Error('image load'));
        node.src = dataUrl;
      });
      const w = image.naturalWidth;
      const h = image.naturalHeight;

      const otsu = (data) => {
        const hist = new Array(256).fill(0);
        let total = 0;
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          hist[lum] += 1;
          total += 1;
          sum += lum;
        }
        let sumB = 0;
        let wB = 0;
        let best = 0;
        let threshold = 127;
        for (let t = 0; t < 256; t += 1) {
          wB += hist[t];
          if (!wB) continue;
          const wF = total - wB;
          if (!wF) break;
          sumB += t * hist[t];
          const mB = sumB / wB;
          const mF = (sum - sumB) / wF;
          const between = wB * wF * (mB - mF) * (mB - mF);
          if (between > best) {
            best = between;
            threshold = t;
          }
        }
        return threshold;
      };

      const sharpenKernel = (data, width, height) => {
        const copy = new Uint8ClampedArray(data);
        const k = [0, -1, 0, -1, 5, -1, 0, -1, 0];
        for (let y = 1; y < height - 1; y += 1) {
          for (let x = 1; x < width - 1; x += 1) {
            for (let c = 0; c < 3; c += 1) {
              let sum = 0;
              let ki = 0;
              for (let dy = -1; dy <= 1; dy += 1) {
                for (let dx = -1; dx <= 1; dx += 1) {
                  const off = ((y + dy) * width + (x + dx)) * 4 + c;
                  sum += copy[off] * k[ki];
                  ki += 1;
                }
              }
              data[(y * width + x) * 4 + c] = Math.min(255, Math.max(0, sum));
            }
          }
        }
      };

      const render = async (fn) => {
        return new Promise((resolve) => fn.toBlob(resolve, 'image/png'));
      };

      const results = [];
      for (const strategy of strategies) {
        const crop = strategy.crop || { sx: 0, sy: 0, sw: 1, sh: 1 };
        const sx = Math.round(crop.sx * w);
        const sy = Math.round(crop.sy * h);
        const sw = Math.max(1, Math.round(crop.sw * w));
        const sh = Math.max(1, Math.round(crop.sh * h));
        const targetWidth = strategy.targetWidth || Math.round(w * (strategy.scale || 1));
        const scale = targetWidth / sw;
        const cw = Math.max(1, Math.round(sw * scale));
        const ch = Math.max(1, Math.round(sh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, cw, ch);
        if (strategy.gray || strategy.contrast || strategy.sharpen || strategy.threshold) {
          const pixels = ctx.getImageData(0, 0, cw, ch);
          const data = pixels.data;
          if (strategy.contrast && strategy.contrast !== 1) {
            for (let i = 0; i < data.length; i += 4) {
              for (let c = 0; c < 3; c += 1) {
                data[i + c] = Math.min(255, Math.max(0, (data[i + c] - 128) * strategy.contrast + 128));
              }
            }
          }
          if (strategy.gray) {
            for (let i = 0; i < data.length; i += 4) {
              const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
              data[i] = lum;
              data[i + 1] = lum;
              data[i + 2] = lum;
            }
          }
          if (strategy.sharpen) sharpenKernel(data, cw, ch);
          if (strategy.threshold) {
            const threshold = otsu(data);
            for (let i = 0; i < data.length; i += 4) {
              const v = data[i] > threshold ? 255 : 0;
              data[i] = v;
              data[i + 1] = v;
              data[i + 2] = v;
            }
          }
          ctx.putImageData(pixels, 0, 0);
        }
        const blob = await render(canvas);
        const then = Date.now();
        let text = '';
        let error = null;
        try {
          await worker.setParameters({ tessedit_pageseg_mode: String(strategy.psm || 3) });
          const result = await worker.recognize(blob);
          text = String(result?.data?.text ?? '');
        } catch (err) {
          error = String(err?.message || err);
        }
        results.push({
          id: strategy.id,
          width: cw,
          height: ch,
          psm: strategy.psm || 3,
          ms: Date.now() - then,
          text,
          error,
        });
      }
      await worker.terminate();
      return results;
    },
    {
      dataUrl: `data:image/jpeg;base64,${base64}`,
      strategies: STRATEGIES,
    }
  );

  const rows = (raw || []).map((row) => {
    const recall = wordRecall(reference, row.text);
    return {
      ...row,
      reference,
      ocrCharAccuracy: Math.round(similarity(reference, row.text) * 100),
      ocrWordRecall: Math.round(recall.ratio * 100),
      ocrWordsFound: recall.found,
      ocrWordsTotal: recall.total,
      ocrWordsMissing: recall.missing,
    };
  });
  const data = { source: 'walking-dead-dialogue.jpg 428x232 real game screenshot', totalMs: Date.now() - started, rows };
  evidence(testInfo, 'ocr-tuning', data);
  console.log('AUDIT_SUMMARY_TUNING ' + JSON.stringify(data));
});
