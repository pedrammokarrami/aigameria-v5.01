/**
 * OCR adapter: Tesseract.js (Apache-2.0) from its own CDN, run in this browser.
 *
 * Nothing is bundled and no model is committed: the engine WASM and the language
 * data are downloaded the first time a language is used, which is why the panel
 * says so and why a failure is reported as a failure rather than as empty text.
 * The address is pinned; `recognize` returns the raw text the pipeline reads.
 */

const CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js';
const DEFAULT_PSM = '11';

function extractLines(data) {
  const lines = [];
  const seen = new Set();
  const addLine = (line) => {
    if (!line || seen.has(line)) return;
    seen.add(line);
    const words = Array.isArray(line.words)
      ? line.words
          .map((word) => ({
            text: String(word?.text ?? '').trim(),
            confidence: Number(word?.confidence) || 0,
            bbox: word?.bbox || null,
          }))
          .filter((word) => word.text)
      : [];
    const text = String(line.text ?? words.map((word) => word.text).join(' ')).trim();
    if (!text) return;
    const wordConfidences = words.map((word) => word.confidence).filter((value) => value > 0);
    const confidence = Number.isFinite(Number(line.confidence))
      ? Number(line.confidence)
      : wordConfidences.length
        ? Math.min(...wordConfidences)
        : 0;
    lines.push({ text, confidence, bbox: line.bbox || null, words });
  };
  const walk = (node) => {
    if (!node) return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node !== 'object') return;
    if (Array.isArray(node.lines)) {
      node.lines.forEach((line) => {
        if (line && (Array.isArray(line.words) || typeof line.text === 'string')) addLine(line);
        else walk(line);
      });
    }
    if (Array.isArray(node.paragraphs)) node.paragraphs.forEach(walk);
    if (Array.isArray(node.blocks)) node.blocks.forEach(walk);
    if (Array.isArray(node.words) && !node.lines && typeof node.text === 'string') addLine(node);
  };
  const roots = Array.isArray(data?.blocks) && data.blocks.length
    ? data.blocks
    : Array.isArray(data?.paragraphs) && data.paragraphs.length
      ? data.paragraphs
      : Array.isArray(data?.lines) && data.lines.length
        ? data.lines
        : [];
  if (roots.length) walk(roots);
  if (!lines.length && Array.isArray(data?.lines)) data.lines.forEach(addLine);
  if (!lines.length && data?.text) {
    const fallback = String(data.text)
      .split(/\r\n|[\n\r\u2028\u2029]/)
      .map((text) => text.trim())
      .filter(Boolean);
    for (const text of fallback) {
      lines.push({
        text,
        confidence: Number(data.confidence) || 0,
        bbox: null,
        words: [],
      });
    }
  }
  return lines;
}

export const OCR_LANGS = [
  { id: 'eng', label: 'English' },
  { id: 'jpn', label: 'Japanese' },
  { id: 'kor', label: 'Korean' },
  { id: 'chi_sim', label: 'Chinese (simplified)' },
  { id: 'rus', label: 'Russian' },
  { id: 'ara', label: 'Arabic' },
  { id: 'fas', label: 'Persian' },
  { id: 'deu', label: 'German' },
  { id: 'fra', label: 'French' },
  { id: 'spa', label: 'Spanish' }
];

/**
 * Loads the engine for one language. Throws 'ocrLoad' when the module, the WASM
 * core or the language data cannot be fetched — the panel says exactly that.
 */
export async function createOcrEngine({ lang = 'eng', psm = DEFAULT_PSM, onProgress } = {}) {
  let module;
  try {
    module = await import(CDN);
  } catch (error) {
    throw new Error('ocrLoad');
  }

  const createWorker = module.createWorker ?? module.default?.createWorker;
  if (typeof createWorker !== 'function') throw new Error('ocrLoad');

  let worker;
  try {
    worker = await createWorker(lang, 1, {
      logger: (message) => {
        if (onProgress) onProgress(message);
      }
    });
    if (typeof worker.setParameters === 'function') {
      await worker.setParameters({ tessedit_pageseg_mode: String(psm) });
    }
  } catch (error) {
    throw new Error('ocrLoad');
  }

  return {
    lang,
    psm: String(psm),
    /**
     * Structured recognition of one frame: raw text, line/word confidence and
     * word bounding boxes, so the pipeline can drop visual noise instead of
     * translating every stray glyph. Throws 'ocrRun' when the engine fails.
     */
    async recognize(blob) {
      let data;
      try {
        const answer = await worker.recognize(blob, {}, { text: true, blocks: true });
        data = answer?.data ?? {};
      } catch (error) {
        try {
          const answer = await worker.recognize(blob);
          data = answer?.data ?? {};
        } catch (retryError) {
          const failure = new Error('ocrRun');
          failure.diagnostics = {
            stage: 'recognize',
            message: String(retryError?.message || retryError),
            firstError: String(error?.message || error),
          };
          throw failure;
        }
      }
      return {
        text: String(data.text ?? ''),
        confidence: Number(data.confidence) || 0,
        lines: extractLines(data),
      };
    },
    async terminate() {
      try {
        await worker.terminate();
      } catch (error) {
        /* already gone */
      }
    }
  };
}
