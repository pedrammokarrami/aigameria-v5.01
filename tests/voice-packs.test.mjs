// The voice languages of the coach, as one runnable check.
//
// Run with: node --test tests/voice-packs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BUNDLE_URL,
  normalizeLanguage,
  localeFor,
  profileFrom,
  languagesIn,
} from '../apps/web/src/voice/packs.js';
import { planParts, percentOf, etaFor, PARTS } from '../apps/web/src/voice/petros-download.js';

const bundle = JSON.parse(
  readFileSync(new URL('../apps/web/voice-packs/voice-packs.json', import.meta.url), 'utf8')
);

test('a language is a two-letter code, whatever the hearing wrote', () => {
  assert.equal(normalizeLanguage('fa-IR'), 'fa');
  assert.equal(normalizeLanguage('EN_us'), 'en');
  assert.equal(normalizeLanguage('zh-Hant'), 'zh');
  assert.equal(normalizeLanguage('pt-BR'), 'pt');
  assert.equal(normalizeLanguage('iw'), 'he');
  assert.equal(normalizeLanguage('deu'), 'de');
  assert.equal(normalizeLanguage('urd'), 'ur');
  assert.equal(normalizeLanguage('auto'), '');
  assert.equal(normalizeLanguage(''), '');
  assert.equal(normalizeLanguage('und'), '');
  assert.equal(normalizeLanguage(undefined), '');
});

test('the pack the page fetches sits beside the page, not inside src', () => {
  assert.match(BUNDLE_URL, /[^/]*voice-packs\/voice-packs\.json$/);
});

test('the pack names a language with the voice it wears on a device', () => {
  assert.ok(bundle.version);
  assert.ok(bundle.languages.fa);
  assert.equal(bundle.languages.fa.locale, 'fa-IR');
  assert.equal(bundle.languages.fa.native, 'فارسی');
  assert.ok(Array.isArray(bundle.languages.fa.voices));

  for (const [code, entry] of Object.entries(bundle.languages)) {
    assert.equal(code, normalizeLanguage(code), `${code} is not the code the chat writes`);
    assert.ok(entry.locale, `${code} has no locale`);
    assert.ok(entry.name, `${code} has no name`);
    assert.ok(entry.native, `${code} has no native name`);
    assert.ok(entry.phrases && entry.phrases.voiceMissing, `${code} does not say what is missing`);
    assert.ok(Number(entry.rate) > 0 && Number(entry.pitch) > 0, `${code} has no pace`);
  }
  // The languages a coach is asked for first are all in the pack.
  for (const code of ['fa', 'en', 'ar', 'tr', 'de', 'fr', 'es', 'ru', 'hi', 'ur', 'zh', 'ja', 'ko']) {
    assert.ok(bundle.languages[code], `${code} is missing from the pack`);
  }
});

test('what the page says a language wears, once the pack is here', () => {
  const fa = profileFrom(bundle, 'fa-IR');
  assert.equal(fa.code, 'fa');
  assert.equal(fa.locale, 'fa-IR');
  assert.equal(fa.native, 'فارسی');
  assert.equal(fa.curated, true);
  assert.deepEqual(fa.lexicon, bundle.languages.fa.lexicon);

  // A language the pack does not name yet is still spoken: its own locale, the
  // device's voice for it, and no invented phrases.
  const sw = profileFrom(bundle, 'sw');
  assert.equal(sw.code, 'sw');
  assert.equal(sw.locale, 'sw-KE');
  assert.equal(sw.curated, false);
  assert.deepEqual(sw.phrases, {});

  assert.equal(profileFrom(bundle, 'auto'), null);
  assert.equal(localeFor('ko'), 'ko-KR');
  assert.equal(languagesIn(bundle).length, Object.keys(bundle.languages).length);
});

test('the file is cut into parts that cover it exactly, without a gap', () => {
  const total = 1024 * 1024 * 3 + 17;
  const plan = planParts(total, PARTS);
  assert.equal(plan.length, 4);
  assert.equal(plan[0].start, 0);
  assert.equal(plan[plan.length - 1].end, total - 1);
  for (let index = 1; index < plan.length; index++) {
    assert.equal(plan[index].start, plan[index - 1].end + 1, 'a byte is missing between two parts');
  }
});

test('a small file is one connection and a huge one no more than four', () => {
  assert.equal(planParts(4096, PARTS).length, 1);
  assert.equal(planParts(1024 * 1024 * 40, PARTS).length, 4);
  assert.equal(planParts(0, PARTS).length, 0);
});

test('the percentage and the time left are the ones the numbers give', () => {
  assert.equal(percentOf(0, 1000), 0);
  assert.equal(percentOf(500, 1000), 50);
  assert.equal(percentOf(1000, 1000), 100);
  assert.equal(percentOf(1200, 1000), 100);
  assert.equal(percentOf(10, 0), 0);
  assert.equal(etaFor(0, 1000, 100), 10);
  assert.equal(etaFor(1000, 1000, 100), 0);
  assert.equal(etaFor(0, 1000, 0), null);
});
