import test from 'node:test';
import assert from 'node:assert/strict';

import { UI_LANGUAGES } from '../site/game-sub/src/flow.js';
import {
  setLang,
  t,
  langDir,
  hasWords,
  englishKeys,
  englishWords,
  adoptWords,
} from '../site/game-sub/src/i18n.js';

test('every language of the world can be chosen as the interface language', () => {
  assert.ok(UI_LANGUAGES.length >= 180, `only ${UI_LANGUAGES.length} languages`);
  const ids = UI_LANGUAGES.map((one) => one.id);
  assert.equal(new Set(ids).size, ids.length, 'no language is listed twice');
  for (const one of UI_LANGUAGES) {
    assert.match(one.id, /^[a-z]{2}$/);
    assert.ok(one.name.trim(), one.id);
  }
  for (const code of [
    'en', 'fa', 'ar', 'es', 'fr', 'de', 'ru', 'tr', 'it', 'pt', 'nl', 'pl', 'uk',
    'ja', 'ko', 'zh', 'hi', 'id', 'vi', 'th', 'he', 'sw', 'bn', 'ur', 'ku', 'az',
    'am', 'zu', 'yo', 'no', 'sv', 'da', 'fi', 'el', 'cs', 'hu', 'ro', 'bg', 'sr',
  ]) {
    assert.ok(ids.includes(code), `${code} is missing`);
  }
});

test('the direction of every interface language, right to left where it is', () => {
  for (const code of ['fa', 'ar', 'he', 'ur', 'ps', 'sd', 'yi', 'ku', 'dv', 'ug']) {
    assert.equal(langDir(code), 'rtl', code);
  }
  for (const code of ['en', 'es', 'de', 'ja', 'zh', 'ko', 'ru', 'hi']) {
    assert.equal(langDir(code), 'ltr', code);
  }
});

test('a language with no written words reads English', () => {
  setLang('ja');
  assert.equal(hasWords('ja'), false);
  assert.equal(t('askLanguage'), 'Choose your language');
  setLang('en');
});

test('words translated by the backend are kept and spoken for that language', () => {
  const values = englishWords();
  assert.equal(values.length, englishKeys().length);
  assert.ok(values.includes('Choose your language'));
  assert.equal(adoptWords('ja', ['word']), false, 'a short answer is refused');
  assert.equal(hasWords('ja'), false);
  const words = values.map((word) => `【${word}】`);
  assert.equal(adoptWords('ja', words), true);
  assert.equal(hasWords('ja'), true);
  setLang('ja');
  assert.equal(t('askLanguage'), '【Choose your language】');
  assert.equal(t('stepOf', { n: 1, total: 6 }), '【Step {n} of {total}】'.replace('{n}', '1').replace('{total}', '6'));
  setLang('en');
  assert.equal(t('askLanguage'), 'Choose your language');
});
