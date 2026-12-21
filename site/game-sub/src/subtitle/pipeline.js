/**
 * The subtitle pipeline: one captured frame becomes translated subtitle lines.
 *
 * The OCR reader and the translator are injected, so the order of the steps, the
 * de-duplication of a still frame, a failed line and the measured latency are all
 * testable without a browser, a model or a network.
 */
import { readFrame, similarity } from './text.js';

export function createPipeline({
  read,
  translate,
  now = () => Date.now(),
  maxItems = 8,
  seenLimit = 40,
  seenThreshold = 0.9,
  ocrOptions = {}
} = {}) {
  const items = [];
  const seen = [];
  let busy = false;
  let seq = 0;

  function remember(text) {
    seen.push(String(text || '').toLowerCase());
    while (seen.length > seenLimit) seen.shift();
  }

  /** The same line with OCR jitter must not be translated again next frame. */
  function alreadySeen(text) {
    const value = String(text || '');
    return seen.some((row) => similarity(row, value) >= seenThreshold);
  }

  /**
   * Reads one frame, translates what is new in it and keeps the newest items.
   * `status` is 'ok' (new lines), 'seen' (a still frame), 'empty' (no text),
   * 'error' (OCR failed) or 'busy' (a frame is already being read).
   */
  async function runFrame(input) {
    if (busy) return { status: 'busy', added: [], cues: [], lines: [], ms: 0, diagnostics: null };
    busy = true;
    const started = now();
    try {
      let raw;
      try {
        raw = await read(input);
      } catch (error) {
        return {
          status: 'error',
          added: [],
          cues: [],
          lines: [],
          error: 'ocr',
          ms: now() - started,
          diagnostics: {
            stage: 'ocr',
            message: String(error?.message || error),
            cause: error?.diagnostics || null
          }
        };
      }

      const frame = readFrame(raw, ocrOptions);
      if (!frame.cues.length) {
        return {
          status: 'empty',
          added: [],
          cues: [],
          lines: [],
          dropped: frame.dropped,
          ms: now() - started,
          diagnostics: frame.diagnostics || null
        };
      }

      const added = [];
      for (let index = 0; index < frame.cues.length; index += 1) {
        const cue = frame.cues[index];
        if (alreadySeen(cue.text)) continue;
        remember(cue.text);
        seq += 1;
        const previous = added.length
          ? added[added.length - 1].source
          : items.length
            ? items[items.length - 1].source
            : '';
        const next = frame.cues[index + 1]?.text || '';
        const item = {
          id: seq,
          source: cue.text,
          target: '',
          engine: '',
          status: 'pending',
          error: null,
          confidence: cue.confidence ?? null,
          uncertain: Boolean(cue.uncertain),
          bbox: cue.bbox || null,
          at: now(),
          ms: 0
        };
        try {
          const translated = await translate(cue.text, { previous, next, index, count: frame.cues.length });
          item.target = String(translated?.text ?? '');
          item.engine = String(translated?.engine ?? '');
          item.status = item.target ? 'done' : 'empty';
        } catch (error) {
          item.status = 'error';
          item.error = String(error?.message || 'translate');
        }
        item.ms = now() - started;
        added.push(item);
      }

      if (!added.length) {
        return {
          status: 'seen',
          added,
          cues: frame.cues,
          lines: frame.lines,
          dropped: frame.dropped,
          ms: now() - started,
          diagnostics: frame.diagnostics || null
        };
      }

      items.push(...added);
      while (items.length > maxItems) items.shift();
      return {
        status: 'ok',
        added,
        cues: frame.cues,
        lines: frame.lines,
        dropped: frame.dropped,
        ms: now() - started,
        diagnostics: frame.diagnostics || null
      };
    } finally {
      busy = false;
    }
  }

  return {
    runFrame,
    getItems: () => items.slice(),
    isBusy: () => busy,
    reset: () => {
      items.length = 0;
      seen.length = 0;
      seq = 0;
    }
  };
}
