// The voice service: a recording goes out, the words that were said come back.
//
// The page hands over a blob (audio/webm or audio/mp4 by device) and, when a
// host page names one, the language; without one the service picks the
// language from the speech itself (`auto`), so every language is heard. The
// service answers `{ text, language }`. This is the only place the endpoint is
// named, so a page that speaks to another one changes this file alone.

const VOICE_PATH = '/api/v1/voice';

export async function transcribeVoice(blob, type, { base, language = 'auto', signal } = {}) {
  if (!base) throw new Error('The voice service has no address.');
  const code = String(language || 'auto').trim().toLowerCase();
  const query = code && code !== 'auto' ? `?lang=${encodeURIComponent(code)}` : '';

  let response;
  try {
    response = await fetch(`${base}${VOICE_PATH}${query}`, {
      method: 'POST',
      headers: { 'content-type': type || 'audio/webm' },
      body: blob,
      signal,
    });
  } catch (error) {
    if (error && error.name === 'AbortError') throw error;
    throw new Error('The voice service is not reachable from this page.');
  }

  const body = await response.json().catch(() => ({}));
  // A piece with no speech in it is not a failure: there are simply no words.
  if (response.status === 422) return '';
  if (!response.ok) {
    throw new Error(body.detail || body.error || `the voice service answered ${response.status}`);
  }
  return String(body.text || '').trim();
}
