// The Aigameria backend behind the chat.
//
// The site's own backend answers `POST /aigameria-ai/api/v1/ask` with the
// question in `question`, the game in `game`, the photo in `image` when one was
// sent, and answers with `{ ok, markdown, structured, answer_language, media? }`.
// That service is the coach with the photo reader and the language specialists,
// served on the site's own origin. This module turns its answer into the
// `window.AigameriaAPI` object the chat sends to, so the page talks to the real
// bot instead of saying that no API is connected.
//
// A host page may still set `window.AigameriaAPI` itself, before or after load:
// that one wins and nothing here is called.

const ASK_PATH = '/aigameria-ai/api/v1/ask';
const TOKEN_KEY = 'aigameria.token';
const SITE_ORIGIN = 'https://aigameria.com';
// The photo is read at this size: the coach reads the screen the photo shows,
// and the request stays small for the proxy in front of the backend.
const PHOTO_EDGE = 1024;
const PHOTO_QUALITY = 0.82;
// A photo sent with no words still asks what it is for, in the language the
// page is used in (Persian unless a host page names another).
const PHOTO_QUESTIONS = {
  fa: 'چطور این مرحله را رد کنم؟',
  en: 'How do I pass this level?',
};

// On the site itself the backend is same-origin; anywhere else it is reached at
// the site's own address, which a host page may also name first.
function backendBase() {
  if (typeof window !== 'undefined' && window.AIGAMERIA_BACKEND) return String(window.AIGAMERIA_BACKEND);
  if (typeof location !== 'undefined' && /(^|\.)aigameria\.com$/i.test(location.hostname)) return '';
  return SITE_ORIGIN;
}

function sessionToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

// A blob: URL lives in this page and the backend cannot fetch it, so a photo
// travels in `image` as a data URL instead, and the words only name what came
// with the message.
function describeAttachment(attachment) {
  const kind = attachment?.kind || 'file';
  const name = attachment?.name || kind;
  return `Attached ${kind}: ${name}`;
}

function photoQuestion() {
  const named = String(
    (typeof window !== 'undefined' && window.AIGAMERIA_SPEECH_LANG) || '',
  ).toLowerCase();
  return named && !named.startsWith('fa') ? PHOTO_QUESTIONS.en : PHOTO_QUESTIONS.fa;
}

function loadPhoto(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('the photo could not be read'));
    image.src = url;
  });
}

// The photo is drawn to a small canvas and sent as one JPEG data URL. Nothing
// is sent when the browser cannot read the file. Its own URL is made here,
// because the page releases the attachment's preview URL as it sends.
async function photoDataUrl(attachment) {
  const blob = attachment?.file;
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  try {
    const image = await loadPhoto(url);
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    if (!width || !height) return '';
    const scale = Math.min(1, PHOTO_EDGE / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
  } catch {
    return '';
  } finally {
    URL.revokeObjectURL(url);
  }
}

function mediaOf(body) {
  const media = body?.media;
  if (!media || typeof media.url !== 'string') return undefined;
  return {
    kind: media.kind === 'video' ? 'video' : 'image',
    url: media.url,
    poster: media.poster ?? null,
    title: media.title ?? undefined,
  };
}

export function backendAPI(base = backendBase()) {
  return {
    async send({ text = '', attachments = [], context = null } = {}) {
      const said = String(text || '').trim();
      const photo = attachments.find((item) => item?.kind === 'image');
      const image = photo ? await photoDataUrl(photo) : '';
      const question = [
        said || (image ? photoQuestion() : ''),
        ...attachments.map(describeAttachment),
      ]
        .filter(Boolean)
        .join('\n\n');
      if (!question) return '';

      const headers = { 'content-type': 'application/json' };
      const token = sessionToken();
      if (token) headers.authorization = `Bearer ${token}`;

      // The coach room names its game and its answer language; the ask room
      // sends neither, so the backend keeps answering from the question alone.
      const payload = { question };
      if (image) payload.image = image;
      if (context && typeof context === 'object') {
        const game = String(context.game || '').trim().slice(0, 120);
        if (game) payload.game = game;
        const language = String(context.language || '').trim().slice(0, 12);
        if (language) payload.language = language;
        const topic = String(context.topic || '').trim().slice(0, 120);
        if (topic) payload.topic = topic;
      }

      let response;
      try {
        response = await fetch(`${base}${ASK_PATH}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
      } catch {
        throw new Error('The Aigameria backend is not reachable from this page.');
      }

      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(body.detail || body.error || `The backend answered ${response.status}.`);
      }
      if (body.ok === false) {
        throw new Error(body.error || 'The backend could not answer that.');
      }
      const answer = body.markdown || body.answer || body.text || '';
      if (!answer) throw new Error('The backend sent an answer with no text.');
      // The coach's own voice reads the same plan back as audio/mpeg, so the
      // page plays its real voice and not only the device's.
      if (body.speech && typeof body.speech === 'object') {
        body.speech.sayUrl = ASK_PATH.replace(/\/ask$/, '/say');
      }
      return {
        text: answer,
        media: mediaOf(body),
        speech: body.speech ?? null,
        structured: body.structured && typeof body.structured === 'object' ? body.structured : null,
        language: typeof body.answer_language === 'string' ? body.answer_language : null,
      };
    },
  };
}

// Connects the chat once, and leaves an API a host page already set alone.
export function connectBackend({ base = backendBase() } = {}) {
  if (typeof window === 'undefined') return null;
  if (window.AigameriaAPI && typeof window.AigameriaAPI.send === 'function') {
    return window.AigameriaAPI;
  }
  window.AigameriaAPI = backendAPI(base);
  return window.AigameriaAPI;
}

export const BACKEND = { askPath: ASK_PATH, tokenKey: TOKEN_KEY };
