// The Aigameria backend behind the chat.
//
// The site's own backend answers `POST /aigameria-ai/api/v1/ask` with the
// question in `question`, the screens the player sent in `attachments`, the
// game in `game` and the earlier turns in `history`, and answers with
// `{ ok, markdown, structured, answer_language, media, intent, speech? }`.
// That service is the coach with the picture reader and the language
// specialists, served on the site's own origin. This module turns its answer
// into the `window.AigameriaAPI` object the chat sends to, so the page talks to
// the real bot instead of saying that no API is connected.
//
// A host page may still set `window.AigameriaAPI` itself, before or after load:
// that one wins and nothing here is called.

const ASK_PATH = '/aigameria-ai/api/v1/ask';
const TOKEN_KEY = 'aigameria.token';
const SITE_ORIGIN = 'https://aigameria.com';
// A message that is only a photo or a clip still asks something: the coach is
// told what the player wants looked at, in the language the page is used in.
const ONLY_PHOTO = {
  fa: 'این بازی چیه؟ چطور این قسمت رو رد کنم؟',
  en: 'What game is this? How do I get past this part?',
};
const ONLY_CLIP = {
  fa: 'این کلیپ رو ببین؛ چه اتفاقی افتاد و الان چیکار کنم؟',
  en: 'Watch this clip: what happened, and what should I do now?',
};

// On the site itself the backend is same-origin; anywhere else it is reached at
// the site's own address, which a host page may also name first.
export function backendBase() {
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

function pageLanguage() {
  const named = String(
    (typeof window !== 'undefined' && window.AIGAMERIA_SPEECH_LANG) || '',
  ).toLowerCase();
  return named && !named.startsWith('fa') ? 'en' : 'fa';
}

function onlyMediaQuestion(hasClip, language) {
  const table = hasClip ? ONLY_CLIP : ONLY_PHOTO;
  return table[language] || table.fa;
}

// A refusal is written out as it came: FastAPI puts a list in `detail` for a
// body it did not accept, and the page must show words, not "[object Object]".
function errorText(body, status) {
  const detail = body?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail) && detail.length) {
    const first = detail[0] || {};
    const where = Array.isArray(first.loc) ? first.loc.slice(1).join('.') : '';
    const what = String(first.msg || 'the request was not accepted');
    return where ? `${where}: ${what}` : what;
  }
  if (detail && typeof detail === 'object') return String(detail.message || detail.error || status);
  if (typeof body?.error === 'string' && body.error.trim()) return body.error;
  return `The backend answered ${status}.`;
}

// The page waits this long for the coach before it gives up on a request. It is
// under the gateway's own cut-off, so the page says what happened instead of
// hanging, and a request the network dropped is tried once more first.
const ANSWER_TIMEOUT_MS = 55000;
const RETRY_WAIT_MS = 1200;
// What the page says when the request never came back. The old words ("the
// backend is not reachable") were shown for any dropped connection — a slow
// answer on a phone looked like the site was broken.
const CONNECTION_LOST = {
  fa: 'ارتباط با سرور قطع شد. یک بار دیگر بفرست تا دوباره تلاش کنم.',
  en: 'The connection to the server dropped. Send it again and I will try once more.',
};
const ANSWER_TOO_SLOW = {
  fa: 'جواب بیشتر از ۵۵ ثانیه طول کشید. دوباره بفرست؛ سؤال کوتاه‌تر سریع‌تر جواب می‌گیرد.',
  en: 'The answer took more than 55 seconds. Send it again — a shorter question answers faster.',
};

function pageOf(language) {
  const named = String(language || '').trim().toLowerCase();
  return named.startsWith('fa') || !named ? 'fa' : named.slice(0, 2);
}

function saidWords(table, language) {
  return table[pageOf(language)] || table.en;
}

// One request, tried twice when the network itself failed (a phone that changed
// network, a server mid-restart). A refusal the server actually sent is not
// retried: it is the answer.
async function postJson(url, payload, headers, language) {
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), ANSWER_TIMEOUT_MS) : 0;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        ...(controller ? { signal: controller.signal } : {}),
      });
      const body = await response.json().catch(() => ({}));
      if (timer) clearTimeout(timer);
      return { response, body };
    } catch (error) {
      if (timer) clearTimeout(timer);
      lastError = error;
      // A request the network could not carry is tried once more; a request the
      // page itself gave up on after the full wait is not: the server already
      // had its time.
      const aborted = /abort/i.test(String((error && (error.name || error.message)) || ''));
      if (attempt === 0 && !aborted) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
      } else {
        break;
      }
    }
  }
  const reason = String((lastError && (lastError.name || lastError.message)) || '');
  const timedOut = /abort/i.test(reason);
  throw new Error(saidWords(timedOut ? ANSWER_TOO_SLOW : CONNECTION_LOST, language));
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

// What the files became on the page: the data URLs of the photos, and of the
// frames taken from a clip, each with its own second. A file that could not be
// read is sent as failed, so the coach knows it never saw it.
function wireAttachments(attachments) {
  const outgoing = [];
  for (const item of attachments || []) {
    if (!Array.isArray(item?.outgoing)) continue;
    for (const one of item.outgoing) outgoing.push(one);
  }
  return outgoing;
}

export function backendAPI(base = backendBase()) {
  return {
    async send({ text = '', attachments = [], context = null, history = [] } = {}) {
      const said = String(text || '').trim();
      const files = wireAttachments(attachments);
      const hasClip = files.some((item) => item.kind === 'video' || item.kind === 'frame');
      const hasPhoto = files.some((item) => item.kind === 'image' || item.kind === 'frame');
      const language = String(context?.language || '').trim().slice(0, 12) || pageLanguage();
      const question = said || (hasPhoto || hasClip ? onlyMediaQuestion(hasClip, language) : '');
      if (!question) return '';

      const headers = { 'content-type': 'application/json' };
      const token = sessionToken();
      if (token) headers.authorization = `Bearer ${token}`;

      // The coach room names its game and its answer language; the ask room
      // sends neither, so the backend keeps answering from the question alone.
      const payload = {
        question,
        attachments: files,
        history: (Array.isArray(history) ? history : []).slice(-4),
        spoiler_free: true,
      };
      if (context && typeof context === 'object') {
        const game = String(context.game || '').trim().slice(0, 120);
        if (game) payload.game = game;
        const named = String(context.language || '').trim().slice(0, 12);
        if (named) payload.language = named;
        const topic = String(context.topic || '').trim().slice(0, 120);
        if (topic) payload.topic = topic;
        const platform = String(context.platform || '').trim().slice(0, 24);
        if (platform) payload.platform = platform;
      }

      let response;
      let body;
      try {
        const posted = await postJson(`${base}${ASK_PATH}`, payload, headers, language);
        response = posted.response;
        body = posted.body;
      } catch (error) {
        throw error instanceof Error ? error : new Error(saidWords(CONNECTION_LOST, language));
      }
      if (!response.ok) {
        throw new Error(errorText(body, response.status));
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
        mediaReport: body.media && typeof body.media === 'object' ? body.media : null,
        intent: typeof body.intent === 'string' ? body.intent : '',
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
