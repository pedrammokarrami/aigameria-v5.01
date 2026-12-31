// The languages the coach speaks and hears on this device.
//
// One voice pack holds every language — the voice it wears, the phrases around
// a turn, the words it says of a name — and it is downloaded once with Petros
// Download, kept on this device, and used from then on without asking the
// server for a language. The check happens after the person has spoken: the
// hearing answers which language it was, and a language that is not on the
// device is fetched before the conversation carries on in it.

import { VoicePackDownload } from './petros-download.js';

export const BUNDLE_URL = new URL('../../voice-packs/voice-packs.json', import.meta.url).href;
export const BUNDLE_BYTES = 88 * 1024;
const META_KEY = 'petros.voice.packs';
const CACHE_NAME = 'petros-voice-packs';

// Codes the hearing and the phone write differently from the pack.
const ALIASES = {
  iw: 'he',
  in: 'id',
  ji: 'yi',
  jw: 'jv',
  mo: 'ro',
  nb: 'no',
  nn: 'no',
  tl: 'fil',
  cmn: 'zh',
  yue: 'zh',
  fas: 'fa',
  per: 'fa',
  ara: 'ar',
  tur: 'tr',
  deu: 'de',
  ger: 'de',
  fra: 'fr',
  fre: 'fr',
  spa: 'es',
  rus: 'ru',
  hin: 'hi',
  urd: 'ur',
  zho: 'zh',
  chi: 'zh',
  jpn: 'ja',
  kor: 'ko',
  por: 'pt',
  ita: 'it',
  nld: 'nl',
  dut: 'nl',
  pol: 'pl',
  ind: 'id',
};

const LOCALES = {
  fa: 'fa-IR',
  en: 'en-US',
  ar: 'ar-SA',
  tr: 'tr-TR',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  hi: 'hi-IN',
  ur: 'ur-PK',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  id: 'id-ID',
  nl: 'nl-NL',
  pl: 'pl-PL',
  he: 'he-IL',
  sv: 'sv-SE',
  uk: 'uk-UA',
  ro: 'ro-RO',
  el: 'el-GR',
  cs: 'cs-CZ',
  hu: 'hu-HU',
  fi: 'fi-FI',
  da: 'da-DK',
  no: 'nb-NO',
  vi: 'vi-VN',
  th: 'th-TH',
  ms: 'ms-MY',
  bn: 'bn-BD',
  ta: 'ta-IN',
  te: 'te-IN',
  sw: 'sw-KE',
  az: 'az-AZ',
  hy: 'hy-AM',
  ka: 'ka-GE',
  kk: 'kk-KZ',
  uz: 'uz-UZ',
  ku: 'ku-TR',
  ps: 'ps-AF',
};

// The language of a spoken word as a two-letter code, or '' when it is not one
// ("auto", an empty answer, a language the hearing could not name).
export function normalizeLanguage(tag) {
  const text = String(tag || '').trim().toLowerCase().replace(/_/g, '-');
  if (!text || text === 'auto' || text === 'und' || text === 'unknown' || text === 'none') return '';
  const first = text.split('-')[0];
  if (!first || first.length > 3) return '';
  return ALIASES[first] || first;
}

export function localeFor(code) {
  const language = normalizeLanguage(code);
  if (!language) return '';
  return LOCALES[language] || language;
}

function nameOf(code) {
  const language = normalizeLanguage(code);
  const pageLang = typeof document !== 'undefined' ? document.documentElement?.lang || 'en' : 'en';
  try {
    const names = new Intl.DisplayNames([pageLang], { type: 'language' });
    const name = names.of(language);
    if (name && name !== language) return name;
  } catch {
    /* the browser keeps no name list; the code is the name */
  }
  return language.toUpperCase();
}

function readMeta() {
  try {
    const raw = globalThis.localStorage?.getItem(META_KEY);
    return raw ? JSON.parse(raw) || {} : {};
  } catch {
    return {};
  }
}

function writeMeta(next) {
  try {
    globalThis.localStorage?.setItem(META_KEY, JSON.stringify(next || {}));
  } catch {
    /* a browser with no store keeps the pack for this visit only */
  }
}

async function openCache() {
  try {
    if (typeof caches === 'undefined') return null;
    return await caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

let loaded = null;

// The bundle already on this device, as parsed JSON, or null.
export async function loadBundle() {
  if (loaded) return loaded;
  const cache = await openCache();
  if (!cache) return null;
  try {
    const answer = await cache.match(BUNDLE_URL);
    if (!answer) return null;
    const bundle = await answer.json();
    loaded = bundle;
    return bundle;
  } catch {
    return null;
  }
}

export function cachedBundle() {
  return loaded;
}

export async function packState() {
  const meta = readMeta();
  const bundle = await loadBundle();
  if (!bundle) return { installed: false, ...meta };
  return {
    installed: !!meta.version && meta.version === bundle.version,
    version: bundle.version,
    bytes: Number(meta.bytes) || 0,
    at: Number(meta.at) || 0,
    verified: meta.verified || 'unchecked',
  };
}

// The pack this device is missing, fetched with Petros Download. A pack that is
// already here answers at once, and a newer one replaces the older one.
export async function ensurePack({ onEvent = () => {}, onDownload = () => {} } = {}) {
  const meta = readMeta();
  const bundle = await loadBundle();
  if (bundle && meta.version === bundle.version) return bundle;

  const download = new VoicePackDownload(BUNDLE_URL, {
    expectedBytes: Number(meta.bytes) || BUNDLE_BYTES,
    onEvent,
  });
  onDownload(download);
  const result = await download.start();
  const text = await result.blob.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('The voice pack that arrived is not readable.');
  }
  if (!parsed?.version || !parsed?.languages) {
    throw new Error('The voice pack that arrived is not the right file.');
  }

  const cache = await openCache();
  if (cache) {
    try {
      await cache.put(
        BUNDLE_URL,
        new Response(text, { headers: { 'content-type': 'application/json' } })
      );
    } catch {
      /* the pack is still used for this visit */
    }
  }
  writeMeta({
    version: parsed.version,
    bytes: result.bytes,
    at: Date.now(),
    verified: result.verified,
  });
  loaded = parsed;
  return parsed;
}

export async function removePack() {
  loaded = null;
  writeMeta({});
  const cache = await openCache();
  if (cache) {
    try {
      await cache.delete(BUNDLE_URL);
    } catch {
      /* it is gone already */
    }
  }
}

// What a language wears on this device: the voice it is said in, the phrases
// around a turn, and the words it says of a name. A language the pack does not
// name yet is still spoken — the device's own voice for that locale, and the
// server's voice when the device has none.
export function profileFrom(bundle, code) {
  const language = normalizeLanguage(code);
  if (!language) return null;
  const entry = bundle?.languages?.[language] || null;
  return {
    code: language,
    locale: entry?.locale || localeFor(language),
    name: entry?.name || nameOf(language),
    native: entry?.native || nameOf(language),
    rate: Number(entry?.rate) || 1,
    pitch: Number(entry?.pitch) || 1,
    voices: Array.isArray(entry?.voices) ? entry.voices : [],
    phrases: entry?.phrases && typeof entry.phrases === 'object' ? entry.phrases : {},
    lexicon: entry?.lexicon && typeof entry.lexicon === 'object' ? entry.lexicon : {},
    curated: !!entry,
  };
}

// The profile of a language from the pack this page already holds; null before
// the pack is on the device, which is what asks for the download.
export function profileFor(code) {
  if (!loaded) return null;
  return profileFrom(loaded, code);
}

export function languagesIn(bundle) {
  return Object.keys(bundle?.languages || {}).map((code) => ({
    code,
    ...profileFrom(bundle, code),
  }));
}
