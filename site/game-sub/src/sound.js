/**
 * PETROSUB's music: Max Payne's own theme, "Max Theme Short" from the
 * Max Payne (2001) soundtrack, streamed from its soundtrack page. The link was
 * chosen by the site's owner; no audio file is copied into this repository.
 *
 * A browser gives no sound before a person has interacted with the page, so the
 * track is built and played on the first real pointer, key or touch, and only
 * when the music switch says it is on. It loops, fades in and out, and never
 * stops for a panel, a sheet or a live translation session. The menu's own
 * quiet cues are still synthesised in the browser with the Web Audio API.
 */
const TRACK_URL =
  'https://nu.vgmtreasurechest.com/soundtracks/max-payne-2001/ikkkynmkio/23.%20Max%20Theme%20Short.mp3';
const FADE_MS = 1200;

export function createMusic() {
  let track = null;
  let context = null;
  let master = null;
  let level = 0.5;
  let running = false;
  let fadeTimer = null;
  let stopTimer = null;
  let failed = false;

  /** The Max Payne theme: one real track, loaded by the browser's audio. */
  function ensureTrack() {
    if (track) return track;
    if (typeof window === 'undefined' || typeof window.Audio !== 'function') return null;
    try {
      track = new window.Audio();
      track.preload = 'auto';
      track.loop = true;
      track.volume = 0;
      track.src = TRACK_URL;
      track.addEventListener('error', () => {
        failed = true;
      });
      track.load();
      return track;
    } catch (error) {
      track = null;
      return null;
    }
  }

  /** A Web Audio context only for the menu's quiet cues; never before a gesture. */
  function ensureContext() {
    if (context) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 1;
      master.connect(context.destination);
      return true;
    } catch (error) {
      context = null;
      master = null;
      return false;
    }
  }

  function fadeTo(target, ms, after) {
    clearInterval(fadeTimer);
    fadeTimer = null;
    if (!track) {
      if (after) after();
      return;
    }
    const from = Number(track.volume) || 0;
    const started = Date.now();
    fadeTimer = setInterval(() => {
      if (!track) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        return;
      }
      const progress = Math.min(1, (Date.now() - started) / ms);
      track.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
      if (progress >= 1) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (after) after();
      }
    }, 40);
  }

  function playCue(name) {
    if (!context || !master) return;
    try {
      if (context.state === 'suspended') context.resume().catch(() => {});
      const now = context.currentTime;
      const tones =
        name === 'move'
          ? [[196, 0.09, 0.05]]
          : name === 'select'
            ? [[220, 0.18, 0.07]]
            : name === 'back'
              ? [[147, 0.15, 0.06], [110, 0.2, 0.05]]
              : [];
      for (const [frequency, length, peak] of tones) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
        oscillator.connect(gain).connect(master);
        oscillator.start(now);
        oscillator.stop(now + length + 0.02);
      }
    } catch (error) {
      /* silence is better than a broken click */
    }
  }

  const music = {
    url: TRACK_URL,
    isOn: () => running,
    volume: () => level,
    started: () => Boolean(track || context),
    failed: () => failed,
    /** The first real pointer, key or touch lets the browser play the theme. */
    gesture() {
      if (track && context) return;
      ensureTrack();
      ensureContext();
      if (running) music.start(level);
    },
    /** Starts the theme; the call must come from a person's own gesture. */
    start(value = level) {
      level = Math.min(1, Math.max(0, Number(value) || 0));
      ensureContext();
      const audio = ensureTrack();
      if (!audio) return;
      if (context && context.state === 'suspended') context.resume().catch(() => {});
      clearTimeout(stopTimer);
      stopTimer = null;
      if (running) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        audio.volume = level;
        return;
      }
      running = true;
      failed = false;
      audio.volume = 0;
      const played = audio.play();
      if (played && played.catch) {
        played.catch(() => {
          failed = true;
        });
      }
      fadeTo(level, FADE_MS);
    },
    setVolume(value) {
      level = Math.min(1, Math.max(0, Number(value) || 0));
      if (!track) return;
      if (!running) {
        track.volume = 0;
        return;
      }
      clearInterval(fadeTimer);
      fadeTimer = null;
      track.volume = level;
    },
    /** Fades the theme out, then pauses it; the cues' context stays alive. */
    stop() {
      running = false;
      if (!track) return;
      fadeTo(0, FADE_MS);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        if (track && !running) track.pause();
      }, FADE_MS + 80);
    },
    cue(name) {
      playCue(name);
    }
  };
  return music;
}
