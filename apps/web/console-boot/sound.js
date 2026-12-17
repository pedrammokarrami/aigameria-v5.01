// Startup sound: a short, synthesised chime per boot module, built with the
// Web Audio API so the console ships with no audio files. Mute is a user
// preference kept in localStorage.

const MUTE_KEY = 'aigameria.console.mute';

// An original chord per console startup; no sample is ever used.
export const NOTE_SETS = {
  ps5: [130.81, 196.0, 261.63, 329.63, 392.0, 523.25],
  ps3: [146.83, 220.0, 293.66, 369.99, 440.0, 587.33],
  wii: [261.63, 329.63, 392.0, 523.25, 659.25],
  dreamcast: [329.63, 392.0, 493.88, 587.33, 739.99],
  xbox: [174.61, 220.0, 261.63, 349.23, 440.0],
  xboxone: [220.0, 277.18, 329.63, 440.0, 554.37],
  xboxseries: [196.0, 261.63, 329.63, 392.0, 523.25, 659.25],
  xbox360: [196.0, 246.94, 293.66, 392.0, 493.88, 587.33],
  ps4: [196.0, 293.66, 392.0, 493.88, 587.33],
  ps2: [174.61, 261.63, 349.23, 440.0, 523.25],
  ps1: [261.63, 329.63, 392.0, 523.25],
  psp: [293.66, 369.99, 440.0, 587.33],
  psvita: [392.0, 493.88, 587.33, 739.99],
  nes: [261.63, 329.63, 392.0],
  snes: [293.66, 369.99, 440.0, 587.33],
  n64: [220.0, 277.18, 329.63, 440.0],
  gamecube: [246.94, 311.13, 369.99, 493.88],
  wiiu: [261.63, 392.0, 523.25, 659.25],
  switch: [392.0, 523.25, 659.25, 783.99],
  switch2: [349.23, 440.0, 587.33, 698.46],
  gameboy: [392.0, 523.25],
  gbc: [440.0, 554.37, 659.25],
  gba: [329.63, 415.3, 493.88, 659.25],
  ds: [369.99, 466.16, 587.33],
  '3ds': [493.88, 587.33, 739.99],
  sg1000: [261.63, 329.63, 392.0],
  mastersystem: [293.66, 369.99, 440.0, 587.33],
  genesis: [246.94, 329.63, 392.0, 493.88],
  megadrive: [277.18, 369.99, 440.0, 554.37],
  segacd: [329.63, 415.3, 493.88, 659.25],
  sega32x: [233.08, 311.13, 369.99, 466.16],
  saturn: [196.0, 293.66, 392.0, 587.33],
  gamegear: [392.0, 466.16, 587.33],
  atari2600: [220.0, 329.63, 440.0],
  atari5200: [246.94, 329.63, 392.0],
  atari7800: [261.63, 392.0, 523.25],
  lynx: [329.63, 440.0, 554.37],
  jaguar: [196.0, 261.63, 392.0, 523.25],
  pcengine: [369.99, 466.16, 554.37, 659.25],
  turbografx16: [293.66, 415.3, 493.88, 587.33],
  neogeo: [220.0, 293.66, 369.99, 440.0, 587.33],
  neogeopocket: [392.0, 523.25, 659.25],
  '3do': [261.63, 329.63, 392.0, 493.88, 587.33],
  wonderswan: [440.0, 554.37, 659.25],
  c64: [261.63, 329.63, 392.0],
  amiga: [293.66, 369.99, 466.16, 587.33],
  msx: [277.18, 369.99, 440.0],
  steam: [261.63, 349.23, 440.0, 523.25],
  steambigpicture: [293.66, 392.0, 493.88, 587.33],
  steamdeck: [329.63, 415.3, 493.88, 659.25],
  gog: [220.0, 329.63, 440.0, 554.37],
  epicgames: [246.94, 293.66, 369.99, 493.88],
  pcdesktop: [261.63, 329.63, 392.0, 523.25],
};

let audioContext = null;

export function isMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch (error) {
    return false;
  }
}

export function setMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch (error) {
    /* the preference simply does not persist */
  }
}

export function toggleMuted() {
  const next = !isMuted();
  setMuted(next);
  return next;
}

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      audioContext = new Ctor();
    } catch (error) {
      return null;
    }
  }
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  return audioContext;
}

function tone(audio, destination, { frequency, type = 'sine', start, attack, hold, release, gain }) {
  const oscillator = audio.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  const envelope = audio.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain, start + attack);
  envelope.gain.setValueAtTime(gain, start + attack + hold);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
  oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.start(start);
  oscillator.stop(start + attack + hold + release + 0.05);
  return oscillator;
}

// A warm, slow swell with a high shimmer: original, not sampled.
export function playBootChime(kind = 'ps5') {
  if (isMuted()) return;
  const audio = context();
  if (!audio) return;
  const now = audio.currentTime;
  const master = audio.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.42, now + 0.7);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);
  master.connect(audio.destination);

  const notes = NOTE_SETS[kind] || NOTE_SETS.ps3;
  notes.forEach((frequency, index) => {
    tone(audio, master, {
      frequency,
      type: index % 2 ? 'triangle' : 'sine',
      start: now + index * 0.06,
      attack: 0.45 + index * 0.08,
      hold: 0.2,
      release: 2.2 + index * 0.18,
      gain: 0.3 / (index + 1.4),
    });
  });

  // The Dreamcast chime rises on a filtered sweep of its own.
  if (kind === 'dreamcast') {
    const sweep = audio.createOscillator();
    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(300, now + 0.1);
    sweep.frequency.exponentialRampToValueAtTime(1200, now + 1.4);
    const lowpass = audio.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2400;
    const sweepGain = audio.createGain();
    sweepGain.gain.setValueAtTime(0.0001, now + 0.1);
    sweepGain.gain.exponentialRampToValueAtTime(0.1, now + 0.6);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    sweep.connect(lowpass);
    lowpass.connect(sweepGain);
    sweepGain.connect(master);
    sweep.start(now + 0.1);
    sweep.stop(now + 2.0);
  }

  // Filtered noise gives the swell its air.
  const length = Math.floor(audio.sampleRate * 2.2);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) * 0.5;
  }
  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 4200;
  const noiseGain = audio.createGain();
  noiseGain.gain.value = 0.1;
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now + 0.5);
}
