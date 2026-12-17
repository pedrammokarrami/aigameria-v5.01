#!/usr/bin/env node
// Generates the Aigameria universal console sound library: one original
// synthesised sound per console and event (OGG with MP3 fallback), plus the
// manifest the console UI and Sound Test Lab read. Nothing here is sampled or
// copied from another console: every waveform is built from that console's own
// notes in console-boot/sound.js, so no copyrighted recording is shipped.
//
// Usage: node scripts/generate-console-sounds.mjs [--only ps5,ps4] [--events hover,startup]
// ffmpeg (with libvorbis and libmp3lame) must be on PATH.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOTE_SETS } from '../apps/web/console-boot/sound.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = join(root, 'apps/web');
const outRoot = join(webRoot, 'assets/sounds/consoles');
const manifestPath = join(webRoot, 'assets/sounds/console-sound-manifest.json');
const catalogPath = join(webRoot, 'console-catalog/catalog.json');
const workRoot = join(tmpdir(), 'aigameria-console-sounds');

const EVENTS = ['hover', 'select', 'confirm', 'back', 'menu_open', 'menu_close', 'navigation', 'startup', 'shutdown', 'error'];
const BRAND_FALLBACK_EVENTS = ['menu_open', 'menu_close', 'confirm', 'error', 'shutdown'];
const LICENSE = 'CC0-1.0';
const COPYRIGHT = 'Aigameria original synthesis, dedicated to the public domain (CC0-1.0)';

const STYLE_WAVE = {
  'sony-classic': 'triangle',
  'sony-modern': 'sine',
  'sony-handheld': 'sine',
  'nintendo-classic': 'triangle',
  'nintendo-modern': 'sine',
  xbox: 'softsquare',
  'sega-classic': 'saw',
  'sega-modern': 'triangle',
  atari: 'square',
  steam: 'sine',
  pc: 'triangle',
  other: 'triangle',
};

// A representative console per brand, for the brand-level fallback sounds.
const BRAND_NOTES_FROM = {
  sony: 'ps1',
  nintendo: 'nes',
  xbox: 'xbox',
  sega: 'genesis',
  atari: 'atari2600',
  steam: 'steam',
  pc: 'pcdesktop',
  other: 'c64',
};

const BRANDS = Object.keys(BRAND_NOTES_FROM);

function arg(name) {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] : null;
}

const only = (arg('--only') || '').split(',').map((s) => s.trim()).filter(Boolean);
const onlyEvents = (arg('--events') || '').split(',').map((s) => s.trim()).filter(Boolean);

function hash32(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Small deterministic PRNG, so every run writes the same bytes for the same
// console and event.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wave(kind, phase) {
  const p = phase - Math.floor(phase);
  switch (kind) {
    case 'sine': return Math.sin(2 * Math.PI * p);
    case 'triangle': return 2 * Math.abs(2 * (p - 0.5)) - 1;
    case 'square': return Math.tanh(4 * Math.sin(2 * Math.PI * p));
    case 'softsquare': return Math.tanh(2.2 * Math.sin(2 * Math.PI * p));
    case 'saw': return 2 * p - 1;
    default: return Math.sin(2 * Math.PI * p);
  }
}

// Every console's own notes, played at the console's own timbre, make each of
// its sounds recognisably its own while staying an original composition.
function planFor(event, notes, style) {
  const n = notes.length;
  const pick = (index) => notes[Math.max(0, Math.min(n - 1, index))];
  const shape = STYLE_WAVE[style] || 'triangle';
  const tones = [];
  let length = 0;

  switch (event) {
    case 'hover':
      tones.push({ f: pick(n - 1), at: 0, dur: 0.09, gain: 0.16, attack: 0.004, shape: 'sine' });
      tones.push({ f: pick(n - 1) * 2, at: 0, dur: 0.07, gain: 0.05, attack: 0.004, shape: 'sine' });
      length = 0.1;
      break;
    case 'select':
      tones.push({ f: pick(1), at: 0, dur: 0.12, gain: 0.2, attack: 0.004, shape });
      tones.push({ f: pick(2), at: 0.045, dur: 0.12, gain: 0.15, attack: 0.004, shape });
      length = 0.18;
      break;
    case 'confirm':
      for (let i = 0; i < Math.min(n, 4); i++) {
        tones.push({ f: pick(i), at: i * 0.05, dur: 0.34, gain: 0.22 - i * 0.03, attack: 0.01, shape });
      }
      length = 0.52;
      break;
    case 'back':
      tones.push({ f: pick(Math.min(n - 1, 2)), at: 0, dur: 0.2, gain: 0.2, attack: 0.006, shape });
      tones.push({ f: pick(0), at: 0.07, dur: 0.24, gain: 0.17, attack: 0.006, shape });
      length = 0.34;
      break;
    case 'menu_open':
      for (let i = 0; i < 3; i++) {
        tones.push({ f: pick(i), at: i * 0.055, dur: 0.25, gain: 0.17 - i * 0.02, attack: 0.008, shape });
      }
      length = 0.42;
      break;
    case 'menu_close':
      for (let i = 0; i < 3; i++) {
        tones.push({ f: pick(Math.min(n - 1, 2 - i)), at: i * 0.05, dur: 0.22, gain: 0.17 - i * 0.02, attack: 0.008, shape });
      }
      length = 0.38;
      break;
    case 'navigation':
      tones.push({ f: pick(Math.min(n - 1, 1)), at: 0, dur: 0.06, gain: 0.13, attack: 0.003, shape: 'softsquare' });
      length = 0.07;
      break;
    case 'startup':
      for (let i = 0; i < n; i++) {
        tones.push({
          f: pick(i),
          at: 0.08 + i * 0.06,
          dur: 2.9 - i * 0.08,
          gain: 0.26 / (i + 1.4),
          attack: 0.42 + i * 0.07,
          shape: i % 2 ? 'triangle' : 'sine',
        });
      }
      tones.push({ f: pick(0) / 2, at: 0.05, dur: 3.1, gain: 0.1, attack: 0.6, shape: 'sine' });
      length = 3.3;
      break;
    case 'shutdown': {
      const reversed = [...notes].reverse();
      for (let i = 0; i < reversed.length; i++) {
        tones.push({
          f: reversed[i],
          at: i * 0.05,
          dur: 1.35 - i * 0.04,
          gain: 0.16 / (i + 1.6),
          attack: 0.05,
          shape: i % 2 ? 'sine' : 'triangle',
        });
      }
      tones.push({ f: pick(0) / 2, at: 0.12, dur: 1.5, gain: 0.12, attack: 0.1, shape: 'sine' });
      length = 1.65;
      break;
    }
    case 'error':
      tones.push({ f: pick(0) * 0.94, at: 0, dur: 0.4, gain: 0.2, attack: 0.01, shape: 'softsquare' });
      tones.push({ f: pick(0) * 0.89, at: 0, dur: 0.42, gain: 0.16, attack: 0.01, shape: 'saw' });
      tones.push({ f: pick(0) * 0.78, at: 0.16, dur: 0.34, gain: 0.14, attack: 0.01, shape: 'softsquare' });
      length = 0.62;
      break;
    default:
      tones.push({ f: pick(0), at: 0, dur: 0.12, gain: 0.16, attack: 0.005, shape });
      length = 0.15;
  }
  return { tones, length };
}

const SR_SHORT = 22050;
const SR_LONG = 44100;

function synth(consoleId, event, notes, style) {
  const sampleRate = event === 'startup' || event === 'shutdown' ? SR_LONG : SR_SHORT;
  const rng = mulberry32(hash32(`${consoleId}::${event}::aigameria-sound-v1`));
  const plan = planFor(event, notes, style);
  const detune = 1 + (rng() - 0.5) * 0.003; // a few cents per console, per sound
  const length = Math.ceil(plan.length * sampleRate);
  const samples = new Float32Array(length);

  for (const tone of plan.tones) {
    const start = Math.floor(tone.at * sampleRate);
    const count = Math.max(1, Math.floor(tone.dur * sampleRate));
    const freq = tone.f * detune;
    const attack = Math.max(0.001, tone.attack);
    const decay = 5 / Math.max(0.05, tone.dur - attack);
    let phase = 0;
    for (let i = 0; i < count && start + i < length; i++) {
      const t = i / sampleRate;
      const env = t < attack ? t / attack : Math.exp(-(t - attack) * decay);
      // A touch of second harmonic gives each console's timbre its body.
      const body = wave(tone.shape, phase) + 0.22 * wave(tone.shape, phase * 2) + 0.08 * wave('sine', phase * 3);
      samples[start + i] += env * tone.gain * body;
      phase += freq / sampleRate;
    }
  }

  // A quiet, filtered swell of noise under the startup and shutdown sounds, as
  // air around the chord (deterministic, from the same seed).
  if (event === 'startup' || event === 'shutdown') {
    const noise = mulberry32(hash32(`${consoleId}::${event}::air`));
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const env = Math.min(1, t / 0.5) * Math.exp(-Math.max(0, t - 0.5) * 1.4);
      const white = noise() * 2 - 1;
      last = last * 0.82 + white * 0.18; // a gentle high-pass, airy rather than hissy
      samples[i] += (white - last) * 0.016 * env;
    }
  }

  let peak = 0;
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  if (peak > 0) {
    const scale = 0.86 / peak;
    for (let i = 0; i < length; i++) samples[i] *= scale;
  }
  return { samples, sampleRate, duration: Number((length / sampleRate).toFixed(3)) };
}

function wavBuffer(samples, sampleRate) {
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0, 'ascii');
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVE', 8, 'ascii');
  data.write('fmt ', 12, 'ascii');
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); // PCM
  data.writeUInt16LE(1, 22); // mono
  data.writeUInt32LE(sampleRate, 24);
  data.writeUInt32LE(sampleRate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36, 'ascii');
  data.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return data;
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function encode(wavPath, outPath, codec, quality, title, comment) {
  mkdirSync(dirname(outPath), { recursive: true });
  const args = ['-y', '-loglevel', 'error', '-i', wavPath, '-ac', '1', '-map_metadata', '-1'];
  if (codec === 'ogg') args.push('-c:a', 'libvorbis', '-q:a', String(quality));
  else args.push('-ar', '22050', '-c:a', 'libmp3lame', '-q:a', String(quality));
  args.push('-metadata', `title=${title}`, '-metadata', 'artist=Aigameria', '-metadata', `comment=${comment}`, outPath);
  execFileSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
  const buffer = readFileSync(outPath);
  return { buffer, size: buffer.length, sha256: sha256(buffer) };
}

function render(id, event, notes, style, outBase, title) {
  const { samples, sampleRate, duration } = synth(id, event, notes, style);
  const wavPath = join(workRoot, `${outBase.replace(/[\\/]/g, '_')}.wav`);
  mkdirSync(workRoot, { recursive: true });
  writeFileSync(wavPath, wavBuffer(samples, sampleRate));
  const comment = `${title} — Aigameria original synthesis for ${id} (${event}), ${LICENSE}`;
  const oggPath = join(outRoot, `${outBase}.ogg`);
  const mp3Path = join(outRoot, `${outBase}.mp3`);
  const ogg = encode(wavPath, oggPath, 'ogg', 3, title, comment);
  const mp3 = encode(wavPath, mp3Path, 'mp3', 4, title, comment);
  return {
    ogg: {
      src: relative(webRoot, oggPath).split('\\').join('/'),
      size: ogg.size,
      sha256: ogg.sha256,
      duration,
      mime: 'audio/ogg',
      codec: 'vorbis',
    },
    mp3: {
      src: relative(webRoot, mp3Path).split('\\').join('/'),
      size: mp3.size,
      sha256: mp3.sha256,
      duration,
      mime: 'audio/mpeg',
      codec: 'mp3',
    },
    license: LICENSE,
    authenticity: 'generated_original',
    verification_status: 'verified_generated',
  };
}

function main() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  } catch (error) {
    console.error('ffmpeg is required (with libvorbis and libmp3lame) to encode the sounds.');
    process.exit(1);
  }
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
  const families = new Map((catalog.families || []).map((family) => [family.id, family]));
  const consoles = catalog.consoles || [];
  const events = onlyEvents.length ? EVENTS.filter((event) => onlyEvents.includes(event)) : EVENTS;

  const manifest = {
    version: 1,
    generator: 'scripts/generate-console-sounds.mjs',
    synthesis: 'Aigameria console sound synthesis v1',
    audio_root: 'assets/sounds/consoles',
    formats: ['ogg', 'mp3'],
    preferred_format: 'ogg',
    fallback_format: 'mp3',
    events: EVENTS,
    license: LICENSE,
    copyright: COPYRIGHT,
    authenticity: 'generated_original',
    commercial_use: true,
    attribution_required: false,
    verification_status: 'verified_generated',
    volumes: { master: 0.65, ui: 0.6, startup: 0.85 },
    missing_authentic_audio: {
      consoles: consoles.map((entry) => entry.id),
      reason: 'No authentic hardware recordings or licensed third-party sounds were collected. Every sound is original synthesis generated from the console\'s own notes.',
    },
    common: {},
    brands: {},
    consoles: {},
    counts: {},
  };

  // Common fallback sounds: one set every console can fall back to.
  const commonNotes = NOTE_SETS.ps5;
  for (const event of events) {
    manifest.common[event] = render('common', event, commonNotes, 'sony-modern', `common/common-${event}`, `Aigameria common ${event}`);
  }

  // Brand fallback sounds: one set per brand for the core events.
  for (const brand of BRANDS) {
    const source = BRAND_NOTES_FROM[brand];
    const notes = NOTE_SETS[source] || commonNotes;
    const style = STYLE_WAVE[(consoles.find((entry) => entry.id === source) || {}).style] || 'triangle';
    const sounds = {};
    for (const event of events.filter((event) => BRAND_FALLBACK_EVENTS.includes(event))) {
      sounds[event] = render(brand, event, notes, style, `common/brands/${brand}/${brand}-${event}`, `Aigameria ${brand} ${event}`);
    }
    manifest.brands[brand] = sounds;
  }

  let consoleSounds = 0;
  let brandSounds = 0;
  for (const entry of consoles) {
    if (only.length && !only.includes(entry.id)) continue;
    const family = families.get(entry.family) || {};
    const brand = family.brand || 'other';
    const style = entry.style || 'other';
    const notes = NOTE_SETS[entry.id] || NOTE_SETS[entry.boot] || commonNotes;
    const sounds = {};
    for (const event of events) {
      sounds[event] = render(
        entry.id,
        event,
        notes,
        style,
        `${brand}/${entry.id}/${entry.id}-${event}`,
        `${entry.name} ${event}`
      );
      consoleSounds++;
    }
    manifest.consoles[entry.id] = {
      id: entry.id,
      name: entry.name,
      family: entry.family,
      brand,
      style,
      profile: { notes, timbre: STYLE_WAVE[style] || 'triangle' },
      sounds,
    };
  }
  for (const brand of BRANDS) brandSounds += Object.keys(manifest.brands[brand] || {}).length;

  manifest.counts = {
    consoles: Object.keys(manifest.consoles).length,
    events: events.length,
    console_sounds: consoleSounds,
    brand_fallbacks: brandSounds,
    common_fallbacks: Object.keys(manifest.common).length,
    audio_files: (consoleSounds + brandSounds + Object.keys(manifest.common).length) * 2,
  };

  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log(
    `Generated ${manifest.counts.console_sounds} console sounds, ${manifest.counts.brand_fallbacks} brand fallbacks, ` +
    `${manifest.counts.common_fallbacks} common fallbacks (${manifest.counts.audio_files} OGG+MP3 files).`
  );
  console.log(`Manifest: ${relative(root, manifestPath)} (${statSync(manifestPath).size} bytes)`);
  if (!existsSync(outRoot)) console.log('No audio directory was written.');
}

main();
