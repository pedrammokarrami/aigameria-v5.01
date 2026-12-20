// Global settings: startup sound, reduced motion, the player's touch
// controls and the two clear actions. Preferences live in localStorage and
// take effect at once; every module that checks a preference asks here so
// the settings sheet and the rest of the console agree on one value.

import { isMuted } from '../console-boot/sound.js';
import { getVolumes, setSoundMuted, setVolume } from '../console-boot/console-audio.js';

const MOTION_KEY = 'aigameria.console.motion';
const TOUCH_KEY = 'aigameria.console.touch';
const ATTRACT_KEY = 'aigameria.console.attract';
const RECENT_PREFIX = 'aigameria.console.recent.';
const PLAYED_PREFIX = 'aigameria.console.played.';
const SAVE_PREFIX = 'aigameria.console.save.';

function readKey(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function writeKey(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    /* private mode: the preference does not persist */
  }
}

function mediaMatches(query) {
  try {
    return window.matchMedia(query).matches;
  } catch (error) {
    return false;
  }
}

function applyMotion(reduced) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.classList.toggle('reduce-motion', Boolean(reduced));
}

export function reducedMotion() {
  const stored = readKey(MOTION_KEY);
  if (stored === 'reduce') return true;
  if (stored === 'full') return false;
  return mediaMatches('(prefers-reduced-motion: reduce)');
}

export function setReducedMotion(on) {
  writeKey(MOTION_KEY, on ? 'reduce' : 'full');
  applyMotion(on);
}

export function soundOn() {
  return !isMuted();
}

export function setSound(on) {
  setSoundMuted(!on);
}

// The master volume of every console sound, kept with the sound library so the
// settings sheet, the player and the Sound Test Lab all read one value.
export function soundVolume() {
  return getVolumes().master;
}

export function setSoundVolume(value) {
  const next = setVolume('master', Number(value));
  return next.master;
}

export function touchControlsOn() {
  const stored = readKey(TOUCH_KEY);
  if (stored === '1') return true;
  if (stored === '0') return false;
  return mediaMatches('(pointer: coarse)');
}

export function setTouchControls(on) {
  writeKey(TOUCH_KEY, on ? '1' : '0');
}

export function attractModeOn() {
  return readKey(ATTRACT_KEY) !== '0';
}

export function setAttractMode(on) {
  writeKey(ATTRACT_KEY, on ? '1' : '0');
}

function keysWithPrefix(prefix) {
  const keys = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && key.startsWith(prefix)) keys.push(key);
    }
  } catch (error) {
    /* nothing can be read, so nothing can be cleared */
  }
  return keys;
}

function removeKeys(keys) {
  keys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      /* the entry stays */
    }
  });
}

// Forgets the recently played shelf of every console. Returns how many
// consoles were cleared.
export function clearRecentGames() {
  const recent = keysWithPrefix(RECENT_PREFIX);
  removeKeys([...recent, ...keysWithPrefix(PLAYED_PREFIX)]);
  return recent.length;
}

// Deletes every saved state on this device. Returns how many were removed.
export function clearSaveData() {
  const keys = keysWithPrefix(SAVE_PREFIX);
  removeKeys(keys);
  return keys.length;
}

export function applySettings() {
  applyMotion(reducedMotion());
}

// A stored reduced-motion choice is in effect from the moment the module
// loads, before the wall or a startup paints.
applySettings();
