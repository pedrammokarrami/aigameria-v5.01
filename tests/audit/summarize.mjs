import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const evidenceDir = path.join(root, 'evidence');
const reportFile = path.join(root, 'report', 'results.json');
const tests = [];
let testsError = null;

try {
  const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
  const walk = (suite) => {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const results = test.results || [];
        const last = results[results.length - 1] || {};
        tests.push({ title: spec.title, status: last.status || 'unknown', ms: last.duration || 0 });
      }
    }
    for (const child of suite.suites || []) walk(child);
  };
  for (const suite of report.suites || []) walk(suite);
} catch (error) {
  testsError = String(error?.message || error);
}

const evidence = {};
try {
  for (const file of fs.readdirSync(evidenceDir)) {
    if (!file.endsWith('.json')) continue;
    try {
      const data = JSON.parse(fs.readFileSync(path.join(evidenceDir, file), 'utf8'));
      if (data && data.name) evidence[data.name] = data;
    } catch (error) {
      /* one unreadable evidence file does not hide the others */
    }
  }
} catch (error) {
  evidence.__error = { message: String(error?.message || error) };
}

const pick = (value, keys) => {
  if (!value) return null;
  const out = {};
  for (const key of keys) if (key in value) out[key] = value[key];
  return out;
};

console.log(`AUDIT_SUMMARY_TESTS ${JSON.stringify({ testsError, tests })}`);
console.log(
  `AUDIT_SUMMARY_ARCHITECTURE ${JSON.stringify(
    pick(evidence.architecture, [
      'files',
      'missing',
      'externalOrigins',
      'endpoints',
      'storageKeys',
      'pageErrors',
      'consoleErrors',
      'badSameOrigin',
      'failedSameOrigin',
      'menu',
      'menuHrefs',
      'liveButtons',
      'archive',
      'interfaceStrings',
      'optionsVisible',
    ])
  )}`
);
console.log(`AUDIT_SUMMARY_SETTINGS ${JSON.stringify(evidence['settings-storage'] || null)}`);
console.log(
  `AUDIT_SUMMARY_SCREEN ${JSON.stringify(
    pick(evidence['screen-capture'], [
      'status',
      'reason',
      'notice',
      'startMs',
      'fakeSource',
      'note',
      'picture',
      'pause',
      'translationsDuringCapture',
      'afterStop',
    ])
  )}`
);
console.log(`AUDIT_SUMMARY_DISPLAY ${JSON.stringify(evidence['display-window'] || null)}`);
console.log(`AUDIT_SUMMARY_VOICE ${JSON.stringify(evidence['backend-voice'] || null)}`);
console.log(`AUDIT_SUMMARY_EXIT ${JSON.stringify(evidence.exit || null)}`);

const translation = evidence['type-line-translation'];
console.log(
  `AUDIT_SUMMARY_TRANSLATION ${JSON.stringify(
    translation
      ? {
          results: translation.results,
          hardcoded: translation.hardcoded,
          history: translation.history,
          engineValues: translation.engineValues,
          latenciesMs: translation.latenciesMs,
        }
      : null
  )}`
);

const ocr = evidence['ocr-images'];
console.log(
  `AUDIT_SUMMARY_OCR ${JSON.stringify(
    ocr
      ? {
          images: ocr.images,
          duplicate: ocr.duplicate,
          pageErrors: ocr.pageErrors,
          consoleErrors: ocr.consoleErrors,
          badSameOrigin: ocr.badSameOrigin,
        }
      : null
  )}`
);

const tuning = evidence['ocr-tuning'];
if (tuning) console.log(`AUDIT_SUMMARY_TUNING ${JSON.stringify(tuning)}`);

const repeatShot = evidence['repeat-screenshot'];
if (repeatShot) console.log(`AUDIT_SUMMARY_REPEAT ${JSON.stringify(repeatShot)}`);
const translationContext = evidence['translation-context'];
if (translationContext) {
  console.log(`AUDIT_SUMMARY_TRANSLATION_CONTEXT ${JSON.stringify(translationContext)}`);
}

const p1 = Object.keys(evidence)
  .filter((name) => ['voice-input', 'voice-output', 'outbox-recovery', 'translation-correction', 'p1-automated'].includes(name))
  .sort()
  .map((name) => evidence[name]);
if (p1.length) console.log(`AUDIT_SUMMARY_P1 ${JSON.stringify(p1)}`);
