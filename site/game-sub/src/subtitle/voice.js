/**
 * Microphone voice input, through the browser's own MediaRecorder.
 *
 * The recording is a real audio Blob from the microphone; the backend's existing
 * faster-whisper /api/v1/voice endpoint turns it into words. No speech model is
 * bundled here and no audio is invented when the microphone is unavailable.
 */

export const VOICE_INPUT_LANGS = [
  { id: 'en', label: 'English', speech: 'en-US' },
  { id: 'fa', label: 'Persian', speech: 'fa-IR' }
];

export function voiceSupport(scope = globalThis) {
  const nav = scope.navigator;
  if (typeof scope.isSecureContext === 'boolean' && !scope.isSecureContext) {
    return { ok: false, reason: 'secure' };
  }
  if (!nav?.mediaDevices?.getUserMedia) return { ok: false, reason: 'api' };
  if (typeof scope.MediaRecorder !== 'function') return { ok: false, reason: 'recorder' };
  return { ok: true, reason: null };
}

export function speechLanguage(id = 'en') {
  return VOICE_INPUT_LANGS.find((language) => language.id === id)?.speech || 'en-US';
}

function voiceError(error) {
  const name = String(error?.name || '');
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError') return 'missing';
  if (name === 'NotReadableError' || name === 'AbortError') return 'busy';
  return 'mic';
}

/**
 * Starts one microphone recording. Resolves to a handle whose `stop()` returns
 * the recorded Blob and whose `cancel()` stops it without keeping the result.
 * `maxMs` stops a recording that was left running, so the microphone is never
 * held forever.
 */
export async function recordVoice({ language = 'en', maxMs = 12000 } = {}) {
  const support = voiceSupport();
  if (!support.ok) throw new Error(support.reason);

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 }
    });
  } catch (error) {
    throw new Error(voiceError(error));
  }

  const mime =
    typeof MediaRecorder.isTypeSupported === 'function'
      ? ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) => MediaRecorder.isTypeSupported(type)) || ''
      : '';
  let recorder;
  try {
    recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw new Error('recorder');
  }

  let timer = null;
  let cleaned = false;
  const chunks = [];
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(timer);
    stream.getTracks().forEach((track) => track.stop());
  };

  const finished = new Promise((resolve, reject) => {
    recorder.addEventListener('dataavailable', (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    });
    recorder.addEventListener('error', () => {
      cleanup();
      reject(new Error('recorder'));
    });
    recorder.addEventListener('stop', () => {
      cleanup();
      const type = recorder.mimeType || chunks[0]?.type || 'audio/webm';
      const blob = new Blob(chunks, { type });
      if (!blob.size) reject(new Error('empty'));
      else resolve({ blob, language: language === 'fa' ? 'fa' : 'en', type });
    });
  });

  timer = setTimeout(() => {
    if (recorder.state !== 'inactive') recorder.stop();
  }, maxMs);

  try {
    recorder.start();
  } catch (error) {
    cleanup();
    throw new Error('recorder');
  }

  return {
    language,
    stop() {
      if (recorder.state !== 'inactive') recorder.stop();
      return finished;
    },
    cancel() {
      if (recorder.state !== 'inactive') recorder.stop();
      return finished.catch(() => null);
    }
  };
}
