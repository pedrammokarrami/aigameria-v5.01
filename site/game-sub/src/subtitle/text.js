/**
 * OCR text to subtitle cues.
 *
 * Pure functions: no DOM, no network, no timers. The rules come from what an
 * on-screen OCR pass really returns — wrapped lines, box outlines, HUD numbers
 * and the same line jittering between two frames — so the OCR engine itself can
 * stay a thin adapter and every decision below is testable on its own.
 */

/** A line that ends here finishes its thought; the next OCR line starts a new one. */
const ENDS = /[.!?…:;،؛؟。！？、」』„“"'»)]$/;
/** A trailing hyphen means the word continues on the next line. */
const BROKEN_WORD = /[-‐–]$/;
/** Characters an OCR engine returns from a box, a border or a scan artefact. */
const ARTEFACTS = /[|¦¬~^<>[\]{}«»]/g;
/** Control characters an OCR engine leaves from a bad glyph. */
const CONTROLS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
/** A line of only digits, punctuation or HUD symbols carries no dialogue. */
const HUD_ONLY = /^[\d\s.,:%+\-/\\()*#§©¤°=]*$/;

/** Collapses the whitespace and artefacts an OCR pass leaves around one line. */
export function normalizeLine(value) {
  return String(value ?? '')
    .replace(CONTROLS, ' ')
    .replace(ARTEFACTS, ' ')
    .replace(/[ \t\u00a0\u1680\u2000-\u200a\u202f\u205f]+/g, ' ')
    .replace(/\s+([,.:;!?])/g, '$1')
    .trim();
}

/** True when a line carries nothing a translator could work with. */
export function isNoise(value) {
  const line = normalizeLine(value);
  if (line.length < 2) return true;
  if (HUD_ONLY.test(line)) return true;
  const letters = line.replace(/[^\p{L}\p{N}]/gu, '');
  if (!letters) return true;
  if (!/\p{L}/u.test(letters) && letters.length <= 5) return true;
  return false;
}

/** Splits an OCR result into raw lines, whatever it used as a line break. */
export function splitLines(text) {
  return String(text ?? '').split(/\r\n|[\n\r\u2028\u2029]/);
}

/**
 * Joins the lines one sentence was wrapped across. Only a broken word or a
 * lowercase continuation merges: two all-caps lines are two game lines, and
 * merging them would invent a sentence the game never showed.
 */
export function mergeWrapped(lines) {
  const out = [];
  for (const raw of lines) {
    const line = normalizeLine(raw);
    if (!line) continue;
    const last = out[out.length - 1];
    if (last && !ENDS.test(last)) {
      if (BROKEN_WORD.test(last)) {
        out[out.length - 1] = `${last.replace(BROKEN_WORD, '')}${line}`;
        continue;
      }
      const continues = /^[a-z\u0590-\u05ff\u0600-\u06ff]/.test(line);
      if (continues) {
        out[out.length - 1] = `${last} ${line}`;
        continue;
      }
    }
    out.push(line);
  }
  return out;
}

/** Normalised Levenshtein ratio: 1 for the same text, 0 for nothing in common. */
export function similarity(a, b) {
  const left = normalizeLine(a).toLowerCase();
  const right = normalizeLine(b).toLowerCase();
  if (!left || !right) return left === right ? 1 : 0;
  if (left === right) return 1;
  const cols = right.length + 1;
  let previous = Array.from({ length: cols }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    for (let j = 1; j < cols; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
    }
    previous = current;
  }
  return 1 - previous[cols - 1] / Math.max(left.length, right.length);
}

/** Drops the same line read twice with OCR jitter (one or two characters off). */
export function dedupe(lines, { threshold = 0.85 } = {}) {
  const out = [];
  for (const line of lines) {
    const last = out[out.length - 1];
    if (last && similarity(last, line) >= threshold) continue;
    out.push(line);
  }
  return out;
}

/** Groups lines into cues a subtitle box can show at once. */
export function toCues(lines, { maxChars = 84, maxLines = 2 } = {}) {
  const cues = [];
  for (const line of lines) {
    const last = cues[cues.length - 1];
    const fits = last && last.lines.length < maxLines && last.text.length + line.length + 1 <= maxChars;
    if (!fits) {
      cues.push({ id: cues.length + 1, lines: [line], text: line });
      continue;
    }
    last.lines.push(line);
    last.text = `${last.text} ${line}`;
  }
  return cues;
}

/**
 * One OCR result in, cues out: line breaks joined, noise counted, duplicates
 * dropped, then grouped. `dropped` is what the UI reports instead of hiding it.
 * A structured engine result (lines with confidence and word boxes) is filtered
 * by confidence before the same text rules run; a plain string keeps the old
 * behaviour so every caller and test stays compatible.
 */
export function readFrame(input, options = {}) {
  if (input && typeof input === 'object' && Array.isArray(input.lines)) {
    return readStructuredFrame(input, options);
  }
  const raw = splitLines(input);
  // Noise goes first, so a HUD number never merges into the line beside it.
  const kept = raw.filter((line) => !isNoise(line));
  const lines = dedupe(mergeWrapped(kept), options);
  return {
    lines,
    cues: toCues(lines, options),
    dropped: raw.length - kept.length,
    total: raw.length,
    diagnostics: { totalLines: raw.length, kept: lines.length, lowConfidence: 0, droppedNoise: raw.length - kept.length }
  };
}

/**
 * Computes the confidence of a line and drops the low-confidence words; the
 * line itself is kept only when its confidence clears the threshold and its
 * remaining text is real dialogue. `diagnostics` records every decision, so a
 * failed frame can be inspected instead of guessed at.
 */
export function readStructuredFrame(result, options = {}) {
  const baseLine = Number.isFinite(Number(options.minLineConfidence)) ? Number(options.minLineConfidence) : 50;
  const baseWord = Number.isFinite(Number(options.minWordConfidence)) ? Number(options.minWordConfidence) : 10;
  const uncertainConfidence = Number.isFinite(Number(options.uncertainConfidence))
    ? Number(options.uncertainConfidence)
    : 65;
  const sourceLines = Array.isArray(result.lines) ? result.lines : [];

  const collect = (minLineConfidence, minWordConfidence) => {
    const kept = [];
    const diagnostics = {
      totalLines: sourceLines.length,
      kept: 0,
      lowConfidence: 0,
      noise: 0,
      empty: 0,
      minLineConfidence,
      minWordConfidence,
      lines: []
    };
    for (const line of sourceLines) {
      const words = Array.isArray(line.words) ? line.words : [];
      const goodWords = words.filter((word) => (Number(word.confidence) || 0) >= minWordConfidence);
      const confidence = Number(line.confidence) || 0;
      const text = normalizeLine(
        words.length ? goodWords.map((word) => word.text).join(' ') : String(line.text ?? '')
      );
      const compact = text.replace(/\s+/g, '');
      const alnum = compact.replace(/[^\p{L}\p{N}]/gu, '');
      const letterRatio = compact.length ? alnum.length / compact.length : 0;
      const shortSingle = words.length > 0 && words.length < 2 && text.length <= 3;
      let keptLine = false;
      let reason = 'kept';
      if (confidence < minLineConfidence) {
        reason = 'low-confidence';
        diagnostics.lowConfidence += 1;
      } else if (
        !text ||
        isNoise(text) ||
        shortSingle ||
        letterRatio < 0.5 ||
        (words.length > 0 && goodWords.length === 0)
      ) {
        reason = 'noise';
        diagnostics.noise += 1;
      } else {
        keptLine = true;
        diagnostics.kept += 1;
        kept.push({ text, confidence, bbox: line.bbox || null });
      }
      diagnostics.lines.push({
        text: normalizeLine(line.text),
        confidence: Math.round(confidence * 10) / 10,
        words: words.length,
        goodWords: goodWords.length,
        letterRatio: Math.round(letterRatio * 100) / 100,
        bbox: line.bbox || null,
        kept: keptLine,
        reason
      });
    }
    const values = kept.map((line) => line.confidence);
    diagnostics.averageConfidence = values.length
      ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10
      : 0;
    return { kept, diagnostics };
  };

  let pass = collect(baseLine, baseWord);
  let relaxed = false;
  const initialKept = pass.kept.length;
  const onlyShort = pass.kept.length > 0 && pass.kept.every((line) => line.text.length <= 3);
  if (pass.kept.length === 0 || onlyShort) {
    const lower = collect(8, 5);
    if (lower.kept.length > pass.kept.length) {
      pass = { kept: lower.kept, diagnostics: lower.diagnostics };
      relaxed = true;
    }
  }
  const keptLines = pass.kept;
  const lines = dedupe(mergeWrapped(keptLines.map((line) => line.text)), options);
  const cues = toCues(lines, options);
  const confidenceByText = new Map(keptLines.map((line) => [normalizeLine(line.text), line.confidence]));
  const bboxByText = new Map(keptLines.map((line) => [normalizeLine(line.text), line.bbox || null]));
  for (const cue of cues) {
    const values = cue.lines.map((line) => confidenceByText.get(normalizeLine(line)) ?? 0);
    cue.confidence = values.length ? Math.round(Math.min(...values) * 10) / 10 : 0;
    cue.bbox = cue.lines.map((line) => bboxByText.get(normalizeLine(line))).find(Boolean) || null;
    cue.uncertain = relaxed || cue.confidence < uncertainConfidence;
  }
  const diagnostics = { ...pass.diagnostics, relaxed, initialKept };
  return {
    lines,
    cues,
    dropped: Math.max(0, sourceLines.length - keptLines.length),
    total: sourceLines.length,
    diagnostics
  };
}
