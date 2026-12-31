// The coach's voice: its answer is said aloud, in the voice and the tone of the
// game's genre, in the answer's own language.
//
// The coach's own API reads the words with the keyless voice (audio/mpeg), and
// the phone only lets sound start after a tap: the audio is unlocked on the
// first touch and played on the same context, so the answer is really heard.
let current = null;
let currentAudio = null;
let audioContext = null;

// What the language just heard wears on this device: the pack that arrived for
// it picks the voice, the locale and the pace the answer is said in, so the
// same coach does not read one answer in one voice and the next in another.
let profile = null;

export function setVoiceProfile(next) {
  profile = next && next.code ? next : null;
}

export function voiceProfile() {
  return profile;
}

function unlockAudio() {
  if (typeof window === 'undefined') return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {
    if (!audioContext) audioContext = new Context();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  } catch {
    return null;
  }
}

if (typeof document !== 'undefined') {
  for (const type of ['pointerdown', 'touchstart', 'touchend', 'keydown']) {
    document.addEventListener(type, unlockAudio, { passive: true });
  }
}

async function playFromApi(plan) {
  const url = plan.sayUrl;
  if (!url || typeof fetch !== 'function') return false;
  try {
    const answer = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        text: plan.text,
        language: plan.language || 'fa',
        genre: plan.genre || '',
        game: plan.game || '',
        voice: plan.voice?.voice || '',
      }),
    });
    if (!answer.ok) return false;
    const buffer = await answer.arrayBuffer();
    if (!buffer || buffer.byteLength < 800) return false;

    const context = unlockAudio();
    if (context) {
      try {
        const decoded = await context.decodeAudioData(buffer.slice(0));
        const source = context.createBufferSource();
        source.buffer = decoded;
        source.connect(context.destination);
        source.onended = () => {
          if (current === source) current = null;
        };
        current = source;
        source.start();
        return true;
      } catch {
        /* the context could not read it: the element is tried instead */
      }
    }

    if (typeof Audio === 'undefined') return false;
    const audio = new Audio(URL.createObjectURL(new Blob([buffer], { type: 'audio/mpeg' })));
    currentAudio = audio;
    audio.addEventListener('ended', () => {
      try {
        URL.revokeObjectURL(audio.src);
      } catch {
        /* the object is gone already */
      }
      if (currentAudio === audio) currentAudio = null;
    });
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

function speakWithDevice(plan) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false;
  if (typeof SpeechSynthesisUtterance === 'undefined') return false;

  const synth = window.speechSynthesis;
  synth.cancel();

  const voice = plan.voice || {};
  // The pack of the language just heard speaks first: its locale and its pace,
  // unless the answer itself asks for another voice.
  const locale = profile?.locale || voice.locale || plan.language || 'en-US';
  const utterance = new SpeechSynthesisUtterance(String(plan.text));
  utterance.lang = locale;
  utterance.rate = Number(voice.rate) || Number(profile?.rate) || 1;
  utterance.pitch = Number(voice.pitch) || Number(profile?.pitch) || 1;
  utterance.volume = voice.volume === undefined ? 1 : Number(voice.volume);

  const lang = String(utterance.lang).toLowerCase();
  const prefix = String(plan.language || profile?.code || '').toLowerCase();
  const voices = synth.getVoices ? synth.getVoices() : [];
  const named = (profile?.voices || []).map((name) => String(name).toLowerCase());
  const chosen =
    voices.find((item) => named.includes(String(item.name || '').toLowerCase())) ||
    voices.find((item) => String(item.lang || '').toLowerCase() === lang) ||
    voices.find((item) => String(item.lang || '').toLowerCase().startsWith(`${prefix}-`));
  if (chosen) utterance.voice = chosen;

  synth.speak(utterance);
  return true;
}

export async function speakPlan(plan) {
  if (!plan || !plan.ok || !plan.text) return false;
  stopSpeech();
  unlockAudio();
  if (await playFromApi(plan)) return true;
  return speakWithDevice(plan);
}

export function stopSpeech() {
  if (current) {
    try {
      current.stop();
    } catch {
      /* it has stopped already */
    }
    current = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      URL.revokeObjectURL(currentAudio.src);
    } catch {
      /* it has stopped already */
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
