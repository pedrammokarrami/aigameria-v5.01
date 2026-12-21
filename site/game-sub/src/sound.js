/**
 * PETROSUB's own soundtrack, written here and synthesised in the browser.
 *
 * It is an original piece: a slow piano melody in D minor over a quiet string
 * pad, a low drone and a cold wind, with a long generated reverb. No audio file
 * is loaded and no melody of any game or film is quoted. The tempo is slow (52)
 * and the dynamics stay restrained, so the menu feels lonely and noir rather
 * than loud.
 *
 * A browser gives no sound before a person has interacted with the page, so the
 * context is built on the first real pointer, key or touch, and the music starts
 * only when the preference says it is on; it fades in and out, loops seamlessly
 * and never stops for a panel, a sheet or a live translation session. The menu
 * that touches it gets a very quiet cue of its own.
 */
const BEAT = 60 / 52;
const CYCLE = BEAT * 32;
const MASTER = 0.5;
const REVERB_WET = 0.55;

/** The melody: [beat, MIDI note, beats held, velocity] over eight bars. */
const MELODY = [
  [0, 69, 2.5, 0.55],
  [2.5, 65, 1.5, 0.42],
  [4, 64, 2, 0.4],
  [6, 62, 3, 0.46],
  [9.5, 65, 1.5, 0.36],
  [11, 69, 2.5, 0.5],
  [14, 67, 2, 0.38],
  [16, 65, 2, 0.45],
  [18, 64, 2, 0.36],
  [20, 62, 3, 0.48],
  [23.5, 60, 1.5, 0.34],
  [25, 62, 2, 0.4],
  [27, 57, 3, 0.4],
  [30, 61, 1, 0.28]
];

/** The strings: [beat, beats held, MIDI chord] — Dm, Bb, Gm, A. */
const STRINGS = [
  [0, 8, [50, 53, 57]],
  [8, 8, [46, 50, 53]],
  [16, 8, [43, 46, 50]],
  [24, 8, [45, 49, 52]]
];

const midi = (note) => 440 * Math.pow(2, (note - 69) / 12);

export function createMusic() {
  let context = null;
  let master = null;
  let wet = null;
  let wind = null;
  let windGain = null;
  let nextCycle = 0;
  let timer = null;
  let level = 0.5;
  let running = false;
  let closing = null;

  function impulse(seconds) {
    const rate = context.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.49);
      }
    }
    return buffer;
  }

  function ensure() {
    if (context) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0.0001;
      master.connect(context.destination);

      // A long room: the reverb tail is generated here, not loaded.
      const convolver = context.createConvolver();
      convolver.buffer = impulse(3.4);
      wet = context.createGain();
      wet.gain.value = REVERB_WET;
      wet.connect(convolver).connect(master);

      // The cold city: filtered noise moving as slow as the fog.
      const frames = Math.floor(context.sampleRate * 3);
      const noise = context.createBuffer(1, frames, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 360;
      filter.Q.value = 0.7;
      const sway = context.createOscillator();
      const depth = context.createGain();
      sway.type = 'sine';
      sway.frequency.value = 0.031;
      depth.gain.value = 190;
      sway.connect(depth).connect(filter.frequency);
      windGain = context.createGain();
      windGain.gain.value = 0.032;
      source.connect(filter).connect(windGain).connect(master);
      source.start();
      sway.start();

      // A low drone under the piano, barely heard.
      const droneGain = context.createGain();
      droneGain.gain.value = 0.036;
      for (const pitch of [36.71, 73.42]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = pitch;
        oscillator.connect(droneGain);
        oscillator.start();
      }
      droneGain.connect(master);
      wind = source;
      return true;
    } catch (error) {
      context = null;
      master = null;
      wet = null;
      return false;
    }
  }

  function piano(when, frequency, length, velocity) {
    const now = Math.max(context.currentTime, when);
    const hold = Math.min(6.5, Math.max(0.55, length + 1.9));
    const voice = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2300;
    filter.Q.value = 0.4;
    voice.gain.setValueAtTime(0.0001, now);
    voice.gain.linearRampToValueAtTime(velocity * 0.34, now + 0.012);
    voice.gain.exponentialRampToValueAtTime(0.0001, now + hold);
    voice.connect(filter);
    filter.connect(master);
    filter.connect(wet);
    for (const [ratio, kind, gainValue] of [
      [1, 'sine', 1],
      [2.001, 'triangle', 0.2],
      [3.004, 'sine', 0.08],
      [4.006, 'sine', 0.04]
    ]) {
      const oscillator = context.createOscillator();
      const tone = context.createGain();
      oscillator.type = kind;
      oscillator.frequency.setValueAtTime(frequency * ratio, now);
      tone.gain.value = gainValue;
      oscillator.connect(tone).connect(voice);
      oscillator.start(now);
      oscillator.stop(now + hold + 0.08);
    }
  }

  function strings(when, frequency, length, velocity) {
    const now = Math.max(context.currentTime, when);
    const attack = Math.min(4.2, Math.max(1.6, length * 0.32));
    const release = Math.min(6.4, Math.max(2.4, length * 0.45));
    const hold = Math.max(0.8, length - attack * 0.4);
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 780;
    filter.Q.value = 0.6;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(velocity * 0.085, now + attack);
    gain.gain.setValueAtTime(velocity * 0.085, now + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + hold + release);
    gain.connect(filter);
    filter.connect(wet);
    filter.connect(master);
    for (const detune of [-6, 7]) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.detune.setValueAtTime(detune, now);
      oscillator.connect(gain);
      oscillator.start(now);
      oscillator.stop(now + attack + hold + release + 0.1);
    }
  }

  function schedule(startAt) {
    for (const [at, note, beats, velocity] of MELODY) {
      piano(startAt + at * BEAT, midi(note), beats * BEAT, velocity);
    }
    for (const [at, beats, chord] of STRINGS) {
      for (const note of chord) strings(startAt + at * BEAT, midi(note), beats * BEAT, 0.9);
    }
  }

  function pump() {
    if (!running || !context) return;
    const now = context.currentTime;
    while (nextCycle < now + 5) {
      schedule(nextCycle);
      nextCycle += CYCLE;
    }
    timer = setTimeout(pump, 1200);
  }

  function playCue(name) {
    if (!context || !master) return;
    try {
      if (context.state === 'suspended') context.resume().catch(() => {});
      const now = context.currentTime;
      if (name === 'move') {
        // A quiet dry tick: one short, low, string-like knock.
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(196, now);
        oscillator.frequency.exponentialRampToValueAtTime(147, now + 0.07);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.07, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        oscillator.connect(gain).connect(master);
        oscillator.start(now);
        oscillator.stop(now + 0.1);
      } else if (name === 'select') {
        // A single low piano note, with the room's own tail.
        piano(now, midi(57), 1.4, 0.44);
      } else if (name === 'back') {
        piano(now, midi(53), 0.9, 0.34);
        piano(now + 0.11, midi(45), 1.1, 0.3);
      }
    } catch (error) {
      /* silence is better than a broken click */
    }
  }

  const music = {
    isOn: () => running,
    volume: () => level,
    /** The first real pointer, key or touch gives the browser a context. */
    gesture() {
      if (context) return;
      ensure();
      if (running) music.start(level);
    },
    started: () => Boolean(context),
    /** Starts the score; the call must come from a person's own gesture. */
    start(value = level) {
      level = Math.min(1, Math.max(0, Number(value) || 0));
      if (!ensure()) return;
      if (context.state === 'suspended') context.resume().catch(() => {});
      if (closing) {
        clearTimeout(closing);
        closing = null;
      }
      if (running) {
        music.setVolume(level);
        return;
      }
      running = true;
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(level * MASTER, now + 2.6);
      nextCycle = now + 0.55;
      pump();
    },
    setVolume(value) {
      level = Math.min(1, Math.max(0, Number(value) || 0));
      if (!master || !context) return;
      const now = context.currentTime;
      master.gain.setTargetAtTime(running ? level * MASTER : 0.0001, now, 0.22);
    },
    /** Fades the score out; nothing is cut off with a click. */
    stop() {
      if (!context || !running) {
        running = false;
        return;
      }
      running = false;
      clearTimeout(timer);
      timer = null;
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 1.3);
      const going = context;
      closing = setTimeout(() => {
        closing = null;
        context = null;
        master = null;
        wet = null;
        wind = null;
        windGain = null;
        going.close().catch(() => {});
      }, 1450);
    },
    cue(name) {
      playCue(name);
    }
  };
  return music;
}
