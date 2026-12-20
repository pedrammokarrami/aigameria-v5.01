// What the page and the coach agree on, in one module.
//
// Data and constants only: no file system, no network, no Node APIs, so the
// same module runs in the page and in the tests. The two JSON Schema files
// next to it are the same contract for anything that validates by schema.

export const ASK_PATH = '/api/v1/ask';
export const VOICE_PATH = '/api/v1/voice';
export const HEALTH_PATH = '/aigameria-ai/health';

export const CACHE_TIERS = ['memory', 'redis', 'redis-shared', 'singleflight', 'miss'];

const REQUEST_KEYS = ['question', 'game', 'topic', 'language', 'include_sources', 'use_cache', 'image'];
const IMAGE_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,/;

export function isAskRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.question !== 'string' || !value.question.trim()) return false;
  for (const key of Object.keys(value)) {
    if (!REQUEST_KEYS.includes(key)) return false;
  }
  if (value.language !== undefined && !/^[a-z]{2}$/.test(value.language)) return false;
  for (const key of ['game', 'topic']) {
    if (value[key] !== undefined && typeof value[key] !== 'string') return false;
  }
  for (const key of ['include_sources', 'use_cache']) {
    if (value[key] !== undefined && typeof value[key] !== 'boolean') return false;
  }
  if (value.image !== undefined) {
    if (typeof value.image !== 'string' || !IMAGE_DATA_URL.test(value.image)) return false;
  }
  return true;
}

export function isAskResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.ok !== 'boolean') return false;
  if (value.ok === false) return typeof value.error === 'string' && value.error.length > 0;
  if (value.cache_tier !== undefined && !CACHE_TIERS.includes(value.cache_tier)) return false;
  return typeof (value.markdown || value.answer || value.text) === 'string';
}
