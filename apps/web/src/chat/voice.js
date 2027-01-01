// The voice service: a recording goes out, the words that were said come back
// with the language they were said in.
//
// The page hands over a blob (audio/webm or audio/mp4 by device) and, when a
// host page names one, the language; without one the service picks the language
// from the speech itself (`auto`), so every language is heard. The service
// answers `{ text, language }`; the language is what the page checks a voice
// language pack against, so a conversation carries on in whatever was spoken.
// This is the only place the endpoint is named.

const VOICE_PATH = '/api/v1/voice';
// A recording that is never answered says so instead of holding the message
// box at "Writing what was said…": the hearing has a deadline, and past it the
// page has to be told that nothing is coming. The server gives up by itself
// before this, so its own reason reaches the page. A piece of six seconds
// with the language still to find takes about twenty-six seconds on a small
// server, so the wait leaves room above that.
const HEAR_TIMEOUT_MS = 50000;

export async function transcribeVoice(
  blob,
  type,
  { base, language = 'auto', signal, timeout = HEAR_TIMEOUT_MS } = {},
) {
  if (!base) throw new Error('The voice service has no address.');
  const code = String(language || 'auto').trim().toLowerCase();
  const query = code && code !== 'auto' ? `?lang=${encodeURIComponent(code)}` : '';

  // One deadline covers the whole exchange — the recording going out and the
  // answer being read — and the caller's own signal still stops it when asked.
  const stop = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    stop.abort();
  }, Math.max(1000, Number(timeout) || HEAR_TIMEOUT_MS));
  const relay = () => stop.abort();
  if (signal) {
    if (signal.aborted) stop.abort();
    else signal.addEventListener('abort', relay, { once: true });
  }

  try {
    let response;
    try {
      response = await fetch(`${base}${VOICE_PATH}${query}`, {
        method: 'POST',
        headers: { 'content-type': type || 'audio/webm' },
        body: blob,
        signal: stop.signal,
      });
    } catch (error) {
      if (timedOut) throw new Error('The voice service did not answer in time.');
      if (error && error.name === 'AbortError') throw error;
      throw new Error('The voice service is not reachable from this page.');
    }

    let body;
    try {
      body = await response.json();
    } catch {
      if (timedOut) throw new Error('The voice service did not answer in time.');
      body = {};
    }
    // A piece with no speech in it is not a failure: there are simply no words.
    // Anything else the hearing refused a recording for is said as it was.
    if (response.status === 422) {
      const detail = String(body.detail || '');
      if (!detail || /nothing was said/i.test(detail)) return { text: '', language: '' };
      throw new Error(detail);
    }
    if (!response.ok) {
      throw new Error(body.detail || body.error || `the voice service answered ${response.status}`);
    }
    return {
      text: String(body.text || '').trim(),
      language: String(body.language || '').trim().toLowerCase(),
    };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', relay);
  }
}
