// What the page and the coach agree on, in one module.
//
// Data and constants only: no file system, no network, no Node APIs, so the
// same module runs in the page and in the tests. The two JSON Schema files
// next to it are the same contract for anything that validates by schema.

export const ASK_PATH = '/api/v1/ask';
export const VOICE_PATH = '/api/v1/voice';
export const HEALTH_PATH = '/aigameria-ai/health';

export const CACHE_TIERS = ['memory', 'redis', 'redis-shared', 'singleflight', 'miss'];

const REQUEST_KEYS = [
  'question', 'game', 'topic', 'language', 'include_sources', 'use_cache', 'image',
  'attachments', 'history', 'platform', 'spoiler_free',
];
const IMAGE_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,/;
const ATTACHMENT_KINDS = ['image', 'frame', 'video', 'audio', 'file'];
const ATTACHMENT_KEYS = [
  'kind', 'name', 'mime', 'data_url', 'width', 'height', 'timestamp', 'duration', 'status', 'error',
];
const MAX_ATTACHMENTS = 32;
const MAX_HISTORY = 8;

// One file that came with the question: a photo, a frame of a video with its
// second, or the clip's own entry. A failed file keeps its place and its reason.
export function isAttachment(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!ATTACHMENT_KINDS.includes(value.kind)) return false;
  for (const key of Object.keys(value)) {
    if (!ATTACHMENT_KEYS.includes(key)) return false;
  }
  const status = value.status === undefined ? 'ready' : value.status;
  if (status !== 'ready' && status !== 'failed') return false;
  if (status === 'failed') {
    return value.error === undefined || typeof value.error === 'string';
  }
  if (value.data_url !== undefined) {
    if (typeof value.data_url !== 'string' || !IMAGE_DATA_URL.test(value.data_url)) return false;
  }
  if (value.kind === 'frame' && typeof value.timestamp !== 'number') return false;
  return true;
}

export function isAskRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.question !== 'string' || !value.question.trim()) return false;
  for (const key of Object.keys(value)) {
    if (!REQUEST_KEYS.includes(key)) return false;
  }
  if (value.language !== undefined && !/^[a-z]{2}$/.test(value.language)) return false;
  for (const key of ['game', 'topic', 'platform']) {
    if (value[key] !== undefined && typeof value[key] !== 'string') return false;
  }
  for (const key of ['include_sources', 'use_cache', 'spoiler_free']) {
    if (value[key] !== undefined && typeof value[key] !== 'boolean') return false;
  }
  if (value.image !== undefined) {
    if (typeof value.image !== 'string' || !IMAGE_DATA_URL.test(value.image)) return false;
  }
  if (value.attachments !== undefined) {
    if (!Array.isArray(value.attachments) || value.attachments.length > MAX_ATTACHMENTS) return false;
    if (!value.attachments.every(isAttachment)) return false;
  }
  if (value.history !== undefined) {
    if (!Array.isArray(value.history) || value.history.length > MAX_HISTORY) return false;
    for (const turn of value.history) {
      if (!turn || typeof turn !== 'object' || Array.isArray(turn)) return false;
      for (const key of ['question', 'answer', 'game']) {
        if (turn[key] !== undefined && typeof turn[key] !== 'string') return false;
      }
    }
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
