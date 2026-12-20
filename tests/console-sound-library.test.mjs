// Checks the Aigameria universal console sound library, its manifest and the
// runtime fallback rules. Run with: node --test tests/console-sound-library.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOTE_SETS, isMuted, setMuted, toggleMuted } from '../apps/web/console-boot/sound.js';
import { resolveFromManifest } from '../apps/web/console-boot/console-audio.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = join(root, 'apps/web');
const manifestPath = join(webRoot, 'assets/sounds/console-sound-manifest.json');
const catalogPath = join(webRoot, 'console-catalog/catalog.json');

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const EVENTS = ['hover', 'select', 'confirm', 'back', 'menu_open', 'menu_close', 'navigation', 'startup', 'shutdown', 'error'];
const BRAND_EVENTS = ['menu_open', 'menu_close', 'confirm', 'error', 'shutdown'];

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function eachSound(visit) {
  for (const [id, record] of Object.entries(manifest.consoles)) {
    for (const [event, sound] of Object.entries(record.sounds)) visit(`console ${id}/${event}`, sound);
  }
  for (const [brand, sounds] of Object.entries(manifest.brands)) {
    for (const [event, sound] of Object.entries(sounds)) visit(`brand ${brand}/${event}`, sound);
  }
  for (const [event, sound] of Object.entries(manifest.common)) visit(`common/${event}`, sound);
}

test('the manifest names its formats, licence and events', () => {
  assert.equal(manifest.version, 1);
  assert.deepEqual(manifest.formats, ['ogg', 'mp3']);
  assert.equal(manifest.preferred_format, 'ogg');
  assert.equal(manifest.fallback_format, 'mp3');
  assert.equal(manifest.license, 'CC0-1.0');
  assert.equal(manifest.commercial_use, true);
  assert.equal(manifest.attribution_required, false);
  assert.equal(manifest.authenticity, 'generated_original');
  assert.deepEqual(manifest.events, EVENTS);
  assert.deepEqual(manifest.volumes, { master: 0.65, ui: 0.6, startup: 0.85 });
});

test('every console on the catalog has exactly its own ten events', () => {
  const catalogIds = catalog.consoles.map((entry) => entry.id).sort();
  assert.deepEqual(Object.keys(manifest.consoles).sort(), catalogIds);
  for (const entry of catalog.consoles) {
    const record = manifest.consoles[entry.id];
    assert.equal(record.id, entry.id);
    assert.equal(record.name, entry.name);
    assert.deepEqual(Object.keys(record.sounds), EVENTS, entry.id);
    assert.ok(record.profile.notes.length >= 2, `${entry.id} has its own notes`);
    assert.ok(record.profile.timbre, `${entry.id} has a timbre`);
    assert.ok(record.brand, `${entry.id} has a brand`);
  }
});

test('every console has its own notes in sound.js, so no two consoles share a tune', () => {
  for (const entry of catalog.consoles) {
    assert.ok(Array.isArray(NOTE_SETS[entry.id]), `sound.js has notes for ${entry.id}`);
  }
  const fingerprints = new Map();
  for (const entry of catalog.consoles) {
    const key = NOTE_SETS[entry.id].join(',');
    assert.ok(!fingerprints.has(key), `${entry.id} shares its notes with ${fingerprints.get(key)}`);
    fingerprints.set(key, entry.id);
  }
});

test('the brand and common fallbacks cover every event a console can ask for', () => {
  const brandNotes = new Map(catalog.families.map((family) => [family.brand, family]));
  for (const brand of brandNotes.keys()) {
    assert.ok(manifest.brands[brand], `brand ${brand} has fallbacks`);
    for (const event of BRAND_EVENTS) assert.ok(manifest.brands[brand][event], `brand ${brand} has ${event}`);
  }
  for (const event of EVENTS) assert.ok(manifest.common[event], `common has ${event}`);
});

test('a console falls back to its brand, then the common set, and never another console', () => {
  const ps5 = resolveFromManifest(manifest, 'ps5', 'startup');
  assert.equal(ps5.source, 'console');
  assert.equal(ps5.sound.ogg.src, 'assets/sounds/consoles/sony/ps5/ps5-startup.ogg');

  const ps5Menu = resolveFromManifest(manifest, 'ps5', 'menu_open');
  assert.equal(ps5Menu.source, 'console');

  // A console missing an event falls back to its own brand's sound.
  const thin = {
    consoles: { demo: { id: 'demo', brand: 'sony', sounds: {} } },
    brands: { sony: { confirm: { ogg: { src: 'brand.ogg' } } } },
    common: { confirm: { ogg: { src: 'common.ogg' } }, back: { ogg: { src: 'common-back.ogg' } } },
  };
  assert.equal(resolveFromManifest(thin, 'demo', 'confirm').source, 'brand');
  assert.equal(resolveFromManifest(thin, 'demo', 'back').source, 'common');
  // An unknown console never gets another console's sound.
  const unknown = resolveFromManifest(manifest, 'not-a-console', 'startup');
  assert.equal(unknown.source, 'common');
  assert.equal(unknown.sound.ogg.src, 'assets/sounds/consoles/common/common-startup.ogg');
  // A missing event resolves to nothing rather than a neighbour's cue.
  assert.equal(resolveFromManifest(manifest, 'ps5', 'does-not-exist'), null);
});

test('no sound is ever borrowed from another console', () => {
  for (const entry of catalog.consoles) {
    for (const event of EVENTS) {
      const resolved = resolveFromManifest(manifest, entry.id, event);
      assert.equal(resolved.source, 'console', `${entry.id}/${event}`);
      assert.ok(resolved.sound.ogg.src.includes(`/${entry.id}/${entry.id}-${event}.`), `${entry.id}/${event} file name`);
    }
  }
});

test('every sound lists an OGG and an MP3 with matching files, sizes and hashes', () => {
  let checked = 0;
  eachSound((label, sound) => {
    for (const format of ['ogg', 'mp3']) {
      const file = sound[format];
      assert.ok(file && typeof file.src === 'string' && file.src, `${label} has ${format}`);
      assert.ok(file.src.endsWith('.' + format), `${label} ${format} src ends in .${format}`);
      assert.equal(file.mime, format === 'ogg' ? 'audio/ogg' : 'audio/mpeg', `${label} ${format} mime`);
      assert.equal(file.codec, format === 'ogg' ? 'vorbis' : 'mp3', `${label} ${format} codec`);
      assert.ok(file.duration > 0, `${label} ${format} duration`);
      const path = join(webRoot, file.src);
      assert.ok(existsSync(path), `${label} ${format} file exists at ${file.src}`);
      assert.equal(statSync(path).size, file.size, `${label} ${format} size`);
      assert.equal(sha256(readFileSync(path)), file.sha256, `${label} ${format} sha256`);
      checked++;
    }
    assert.equal(sound.license, 'CC0-1.0', `${label} licence`);
    assert.equal(sound.authenticity, 'generated_original', `${label} authenticity`);
    assert.equal(sound.verification_status, 'verified_generated', `${label} verification`);
  });
  assert.ok(checked >= catalog.consoles.length * EVENTS.length * 2, 'every console and event was checked');
  assert.equal(checked, manifest.counts.audio_files, 'the counts match the files');
});

test('no source path is listed twice', () => {
  const seen = new Map();
  eachSound((label, sound) => {
    for (const format of ['ogg', 'mp3']) {
      const src = sound[format].src;
      assert.ok(!seen.has(src), `${label} ${format} reuses ${src} from ${seen.get(src)}`);
      seen.set(src, label);
    }
  });
});

test('nothing claims to be an authentic recording or a licensed recreation', () => {
  eachSound((label, sound) => {
    assert.ok(!['authentic_original', 'licensed_recreation'].includes(sound.authenticity), `${label} overclaims`);
    assert.equal(sound.authenticity, 'generated_original', label);
  });
  const missing = manifest.missing_authentic_audio;
  assert.ok(missing, 'the manifest says what is missing');
  assert.deepEqual(missing.consoles.slice().sort(), catalog.consoles.map((entry) => entry.id).sort());
  assert.ok(missing.reason.length > 20);
});

test('sound.js keeps its mute preference API', () => {
  // With no browser storage the preference simply does not persist, and the
  // exported functions still answer like a toggle.
  assert.equal(typeof isMuted, 'function');
  assert.equal(typeof setMuted, 'function');
  assert.equal(typeof toggleMuted, 'function');
  assert.equal(typeof isMuted(), 'boolean');
});

test('the Sound Test Lab page is reachable beside Console TV', () => {
  const lab = join(webRoot, 'sound-lab.html');
  assert.ok(existsSync(lab), 'sound-lab.html exists');
  const page = readFileSync(lab, 'utf8');
  assert.ok(page.includes('./console-catalog/catalog.js'));
  assert.ok(page.includes('./console-boot/console-audio.js'));
  assert.ok(page.includes('compare'));
  const tv = readFileSync(join(webRoot, 'console-tv.html'), 'utf8');
  assert.ok(tv.includes('./console-boot/console-audio.js'), 'Console TV uses the sound manager');
});

test('every console surface plays its own sounds and keeps mute and volume', () => {
  const read = (path) => readFileSync(join(webRoot, path), 'utf8');
  const audio = read('console-boot/console-audio.js');
  assert.ok(audio.includes('let pendingCue = null'), 'one cue waits for the first gesture');
  assert.ok(audio.includes('stopAll();'), 'a new cue stops the previous one');
  assert.ok(audio.includes('if (preloadedFor !== chosenId)'), 'only the chosen console is preloaded');
  assert.ok(read('console-boot/boot.js').includes('playConsoleSound(entry.id, \'startup\')'), 'boot plays the console startup sound');
  assert.ok(read('console-themes/wall.js').includes('preloadConsoleSound(id)'), 'the wall preloads the chosen console');
  assert.ok(read('console-themes/settings.js').includes('export function soundVolume'), 'settings expose the sound volume');
  assert.ok(read('console-themes/wall-settings.js').includes('data-wsg-volume'), 'the settings sheet has a volume control');
  assert.ok(read('console-themes/wall-settings.js').includes('data-wsg-toggle="sound"'), 'the settings sheet keeps mute');
  assert.ok(read('console-store/console-store.js').includes('playConsoleSound(consoleId, event)'), 'the stores play console sounds');
  const player = read('game-player/player.js');
  assert.ok(player.includes('data-panel-volume'), 'the player has a volume control');
  assert.ok(player.includes('data-act="mute"') && player.includes('data-panel-act="mute"'), 'the player keeps mute');
});
