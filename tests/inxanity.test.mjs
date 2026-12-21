// The INXANITY Games acquisition rules, checked against the saved INXANITY
// snapshot, its five category pages and the archive's base records. Nothing in
// this suite reads the network, and no game is called playable without the
// evidence file recording a real probe for its exact URL.
//
// Run with: node --test tests/inxanity.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MANIFEST_SCHEMA,
  NEW_IDS,
  NEW_PLATFORMS,
  applyEvidenceToPort,
  buildInxanityCatalog,
  cardsOf,
  categorySets,
  evidenceFor,
  inxanityProblems,
  liveCandidatesOf,
} from '../apps/web/game-library/inxanity/catalog-core.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'apps/web/game-library/inxanity/source');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const readText = (file) => readFileSync(file, 'utf8');

const snapshot = readJson(join(sourceDir, 'games.snapshot.json'));
const categories = {
  pc: readText(join(sourceDir, 'categories/pc.html')),
  ps2: readText(join(sourceDir, 'categories/ps2.html')),
  psp: readText(join(sourceDir, 'categories/psp.html')),
  phone: readText(join(sourceDir, 'categories/phone.html')),
  multiplayer: readText(join(sourceDir, 'categories/multiplayer.html')),
};
const base = {
  platforms: readJson(join(root, 'tests/fixtures/archive/platforms.json')),
  games: readJson(join(root, 'tests/fixtures/archive/games.json')),
  genres: readJson(join(root, 'tests/fixtures/archive/genres.json')),
};
const archive = {
  platforms: base.platforms.platforms,
  games: base.games.games,
  genres: base.genres.genres,
};
const built = buildInxanityCatalog({ snapshot, categories, archive, evidence: null });
const catalog = built.catalog;
const report = built.report;
const baseGameIds = new Set(archive.games.map((game) => game.id));

test('the INXANITY snapshot holds all 306 games and the five category pages parse', (t) => {
  assert.equal(snapshot.games.length, 306, 'the INXANITY snapshot lists 306 games');
  const sets = categorySets(categories);
  assert.equal(sets.pc.size, 129, 'PC category page lists 129 games');
  assert.equal(sets.ps2.size, 68, 'PS2 category page lists 68 games');
  assert.equal(sets.psp.size, 32, 'PSP category page lists 32 games');
  assert.equal(sets.phone.size, 133, 'phone category page lists 133 games');
  assert.equal(sets.multiplayer.size, 108, 'multiplayer category page lists 108 games');
  assert.equal(cardsOf(categories.pc).length, 129, 'the PC cards are read once each');
  t.diagnostic(`INXANITY categories: pc ${sets.pc.size}, ps2 ${sets.ps2.size}, psp ${sets.psp.size}, phone ${sets.phone.size}, multiplayer ${sets.multiplayer.size}`);
});

test('every INXANITY game is an archive record or a merge into an existing one', (t) => {
  assert.equal(catalog.schema_version, MANIFEST_SCHEMA);
  assert.equal(catalog.counts.source_games, 306);
  assert.equal(catalog.counts.matched_existing_games, 22);
  assert.equal(catalog.counts.new_games, 284);
  assert.equal(catalog.counts.archive_base_games, 48);
  assert.equal(catalog.counts.archive_games_after_merge, 332);
  assert.equal(catalog.games.length, 284);
  assert.equal(catalog.merges.length, 22);
  assert.equal(catalog.games.length + catalog.merges.length, 306);
  assert.deepEqual(
    inxanityProblems(catalog, archive),
    [],
    'the catalog has no structural problem'
  );
  for (const merge of catalog.merges) {
    assert.ok(baseGameIds.has(merge.game_id), `${merge.game_id} is an existing archive game`);
  }
  for (const game of catalog.games) {
    assert.ok(!baseGameIds.has(game.id), `${game.id} does not collide with the archive base`);
    assert.ok(game.title, `${game.id} has a title`);
    assert.ok(game.genre.length, `${game.id} has a genre`);
    assert.ok(game.original_platform, `${game.id} has an original platform`);
    assert.equal(game.legal_status, 'UNVERIFIED', `${game.id} makes no legal claim`);
    for (const port of game.web_ports) {
      assert.equal(port.legal_status, 'UNVERIFIED', `${game.id} port makes no legal claim`);
      assert.equal(port.license, 'UNVERIFIED', `${game.id} port has no invented license`);
    }
  }
  t.diagnostic(`catalog: 306 source = ${catalog.games.length} new + ${catalog.merges.length} merged; archive after merge ${catalog.counts.archive_games_after_merge}`);
});

test('the duplicate matches name the real existing archive games', (t) => {
  const bySlug = new Map(catalog.merges.map((merge) => [merge.slug, merge.game_id]));
  assert.equal(bySlug.get('gta-3'), 'grand-theft-auto-iii');
  assert.equal(bySlug.get('counter-strike'), 'counter-strike-1-6');
  assert.equal(bySlug.get('halo-ce'), 'halo-combat-evolved');
  assert.equal(bySlug.get('nfs-most-wanted'), 'need-for-speed-most-wanted');
  assert.equal(bySlug.get('binding-of-isaac'), 'the-binding-of-isaac-repentance-plus');
  assert.equal(bySlug.get('quake'), 'quake');
  assert.equal(bySlug.get('quake-2'), 'quake-ii');
  assert.equal(bySlug.get('quake-3'), 'quake-iii-arena');
  assert.equal(bySlug.get('doom-classic'), 'doom');
  assert.equal(bySlug.get('lego-island'), 'lego-island');
  assert.equal(bySlug.get('minecraft'), 'minecraft-1-8-8');
  assert.equal(bySlug.get('simpsons-hit-and-run'), 'the-simpsons-hit-and-run');
  assert.equal(bySlug.get('f1-06'), 'formula-one-06');
  assert.equal(bySlug.get('warcraft-2'), 'warcraft-ii');
  assert.equal(bySlug.get('tekken-5'), 'tekken-5');
  assert.equal(bySlug.get('tomb-raider'), 'tomb-raider');
  assert.equal(bySlug.get('ssx-3'), 'ssx-3');
  assert.equal(bySlug.get('diablo'), 'diablo');
  assert.equal(bySlug.get('half-life'), 'half-life');
  assert.equal(bySlug.get('crash-bash'), 'crash-bash');
  assert.equal(bySlug.get('rtcw'), 'return-to-castle-wolfenstein');
  assert.equal(bySlug.get('god-of-war-chains-of-olympus'), 'god-of-war-chains-of-olympus');
  assert.ok(!bySlug.has('doom'), 'DOOM II Multiplayer is not merged into Doom (1993)');
  assert.ok(!bySlug.has('tekken-5-dark-resurrection'), 'Tekken 5 DR is its own game');
  t.diagnostic(`merged existing archive games: ${catalog.merges.length}`);
});

test('the two different games that share a slug or title keep their own records', () => {
  assert.equal(NEW_IDS.doom, 'doom-ii-multiplayer');
  const doom = catalog.games.find((game) => game.id === 'doom-ii-multiplayer');
  assert.ok(doom, 'DOOM II Multiplayer has its own archive game id');
  assert.ok(
    !doom.aliases.includes('doom'),
    'the archive Doom keeps its own id; the INXANITY doom slug is not copied as an alias'
  );
  const dr = catalog.games.find((game) => game.id === 'tekken-5-dark-resurrection');
  assert.ok(dr, 'Tekken 5: Dark Resurrection has its own archive game id');
  const tekken = catalog.merges.find((merge) => merge.game_id === 'tekken-5');
  assert.ok(tekken, 'the PS2 Tekken 5 is merged into the archive Tekken 5');
  const tekkenPorts = tekken.web_ports.map((port) => port.source_url);
  assert.ok(
    !tekkenPorts.some((url) => /tekkendr|tekdarkres|tekken\.lauta\.site/i.test(url)),
    'the Dark Resurrection port is not attached to the PS2 Tekken 5'
  );
  assert.ok(
    tekkenPorts.some((url) => /tekken5\.gamingretro\.online/i.test(url)),
    'the PS2 Tekken 5 source port is attached to the archive Tekken 5'
  );
});

test('every new platform is a real hardware addition with no invented playable claim', (t) => {
  const ids = catalog.platforms.map((platform) => platform.id);
  assert.deepEqual(ids.sort(), ['nintendo-gamecube', 'nintendo-wii']);
  assert.equal(catalog.counts.platform_additions, 2);
  for (const platform of catalog.platforms) {
    const source = NEW_PLATFORMS.find((one) => one.id === platform.id);
    assert.ok(source, `${platform.id} comes from the addition table`);
    assert.equal(platform.family, 'Nintendo');
    assert.ok(platform.release_year);
    assert.equal(platform.browser_track, 'browser_candidate');
    assert.ok(platform.stats.game_count >= 1, 'the INXANITY games on the platform are counted');
    assert.equal(platform.stats.browser_playable_games, 0, 'no playable claim is made before evidence');
    assert.equal(platform.stats.browser_playable_web_ports, 0, 'no playable web port is claimed before evidence');
  }
  assert.ok(catalog.counts.required_files_games >= 1, 'the "Needs your disc" game is recorded');
  assert.equal(catalog.platforms.length, 2);
  t.diagnostic(`platform additions: ${ids.join(', ')}`);
});

test('every genre is a named vocabulary token and new genres are listed as additions', () => {
  const genres = new Set();
  for (const game of catalog.games) game.genre.forEach((genre) => genres.add(genre));
  for (const merge of catalog.merges) {
    const baseGame = archive.games.find((game) => game.id === merge.game_id);
    assert.ok(baseGame, `${merge.game_id} exists`);
  }
  for (const id of genres) {
    assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), `${id} is a kebab-case genre id`);
  }
  for (const genre of catalog.genres) {
    assert.ok(genre.id && genre.name, 'a genre addition has an id and a name');
    assert.ok(genre.game_count > 0, 'a genre addition counts the games using it');
  }
  assert.ok(catalog.genres.some((genre) => genre.id === 'open-world'));
  assert.ok(catalog.genres.some((genre) => genre.id === 'horror'));
  assert.ok(catalog.genres.some((genre) => genre.id === 'simulation'));
});

test('no source claim of playable is made before a real probe', () => {
  const statuses = new Set();
  for (const game of catalog.games) {
    for (const port of game.web_ports) {
      statuses.add(port.verification_status);
      assert.notEqual(port.verification_status, 'PLAYABLE');
      assert.notEqual(port.verification_status, 'PARTIALLY_PLAYABLE');
      assert.equal(port.last_verified, null);
      assert.equal(port.test_report, null);
    }
  }
  for (const merge of catalog.merges) {
    for (const port of merge.web_ports) {
      statuses.add(port.verification_status);
      assert.notEqual(port.verification_status, 'PLAYABLE');
      assert.notEqual(port.verification_status, 'PARTIALLY_PLAYABLE');
    }
  }
  assert.ok(statuses.has('EXTERNAL_ONLY'), 'live INXANITY sources are EXTERNAL_ONLY');
  assert.ok(statuses.has('UNAVAILABLE'), 'the 16 no-URL games are UNAVAILABLE');
  assert.ok(statuses.has('NEEDS_ASSETS'), 'the INXANITY "Needs your disc" port is NEEDS_ASSETS');
  assert.equal(catalog.evidence.present, false);
});

test('the source records the five categories, WebGPU, phone and multiplayer counts', (t) => {
  assert.equal(catalog.counts.phone_games, 133, 'the dataset phone flag is kept');
  assert.equal(catalog.counts.multiplayer_games, 114, 'the dataset mp flag is kept');
  assert.equal(catalog.counts.saves_games, 83, 'the dataset saves flag is kept');
  assert.equal(catalog.counts.needs_webgpu_games, 21, 'the Needs WebGPU tag is kept');
  assert.equal(catalog.counts.source_no_url, 16, 'the 16 no-URL games are recorded');
  assert.ok(catalog.counts.live_web_ports >= 300, 'the live source ports are recorded');
  assert.ok(catalog.counts.probe_urls >= catalog.counts.probe_targets);
  assert.ok(catalog.targets.length >= 306);
  assert.equal(catalog.targets.filter((target) => target.unavailable).length, 16);
  t.diagnostic(`headless WebGPU: ${catalog.counts.needs_webgpu_games} games need it; phone ${catalog.counts.phone_games}; multiplayer ${catalog.counts.multiplayer_games}`);
});

test('the reports keep the full analysis and the archive payload keeps the archive games', () => {
  assert.equal(report.analysis.length, 306);
  assert.equal(report.merges.length, 22);
  assert.equal(report.platform_additions.length, 2);
  assert.ok(report.genre_additions.length >= 1);
  assert.equal(report.counts.new_games, 284);
  for (const entry of report.analysis) {
    assert.ok(entry.game_id && entry.slug && entry.title, 'an analysis row names its game');
    assert.ok(['new', 'merge'].includes(entry.action));
    assert.ok(entry.version === null, 'INXANITY publishes no port version');
    assert.ok(entry.original_platform, 'an analysis row names the original platform');
    assert.ok(entry.genre.length, 'an analysis row names a genre');
  }
  assert.ok(report.analysis.some((entry) => entry.repository_hints.length > 0), 'GitHub source hints are kept, never verified');
  const payloadFile = join(root, 'docs/inxanity/ARCHIVE-PAYLOAD.json');
  if (existsSync(payloadFile)) {
    const payload = readJson(payloadFile);
    assert.equal(payload.game_additions.length, 284);
    assert.equal(payload.game_merges.length, 22);
    assert.equal(payload.platform_additions.length, 2);
    for (const merge of payload.game_merges) {
      assert.ok(merge.game_id, 'a merge names its archive game');
      assert.ok(Array.isArray(merge.web_ports), 'a merge lists its ports');
    }
  }
});

test('a real probe result upgrades only the exact URL it measured', () => {
  const target = catalog.targets.find((one) => one.game_id === 'gta-v');
  assert.ok(target && target.urls.length, 'GTA V has a live candidate URL');
  const url = target.urls[0];
  const evidence = {
    at: '2026-12-21',
    games: {
      'gta-v': {
        game_id: 'gta-v',
        url,
        verdict: 'PLAYABLE',
        reason: '',
        iframe_supported: true,
        at: '2026-12-21',
        report: 'apps/web/game-library/inxanity/evidence.json',
      },
    },
  };
  const withEvidence = buildInxanityWithEvidence(evidence);
  const game = withEvidence.catalog.games.find((one) => one.id === 'gta-v');
  assert.ok(game, 'GTA V is a new catalog game');
  const port = game.web_ports.find((one) => one.launch_url === url);
  assert.ok(port, 'the tested port exists');
  assert.equal(port.verification_status, 'PLAYABLE');
  assert.equal(port.last_verified, '2026-12-21');
  assert.equal(port.test_report, 'apps/web/game-library/inxanity/evidence.json');
  assert.equal(port.iframe_supported, true);
  assert.deepEqual(inxanityProblems(withEvidence.catalog, archive), []);

  // A port that was not the tested URL keeps its own status.
  const other = game.web_ports.find((one) => one.launch_url !== url);
  if (other) assert.notEqual(other.verification_status, 'PLAYABLE');

  // The evidence is matched to the game id and URL by the shared function.
  const portBefore = game.web_ports.find((one) => one.launch_url === url);
  const notMatched = applyEvidenceToPort(
    { ...portBefore, launch_url: 'https://not-the-tested-site.example/' },
    'gta-v',
    evidence,
    '2026-12-21'
  );
  assert.equal(notMatched.verification_status, portBefore.verification_status);

  // The evidence lookup is by game id, never by slug guessed from a title.
  assert.ok(evidenceFor(evidence, 'gta-v'));
  assert.equal(evidenceFor(evidence, 'grand-theft-auto-v'), null);
});

function buildInxanityWithEvidence(evidence) {
  return buildInxanityCatalog({ snapshot, categories, archive, evidence });
}

test('the runtime evidence file, when written by the probe, is honest and usable', (t) => {
  const evidenceFile = join(root, 'apps/web/game-library/inxanity/evidence.json');
  if (!existsSync(evidenceFile)) return;
  const evidence = readJson(evidenceFile);
  assert.equal(evidence.schema_version, 'aigameria.inxanity-evidence/1');
  const entries = Object.values(evidence.games || {}).filter(Boolean);
  if (!entries.length) {
    t.diagnostic('the evidence file is the empty placeholder: no INXANITY game is called playable yet');
    return;
  }
  const playableCount = evidence.summary
    ? Number(evidence.summary.playable || 0) + Number(evidence.summary.partially_playable || 0)
    : 0;
  const screenshotCount = evidence.summary ? Number(evidence.summary.with_screenshot || 0) : 0;
  const allScreenshots = playableCount > 0 && screenshotCount >= playableCount;
  for (const entry of entries) {
    assert.ok(entry.game_id, 'an evidence row names its game id');
    assert.ok(entry.verdict, 'an evidence row has a verdict');
    if (entry.verdict === 'PLAYABLE' || entry.verdict === 'PARTIALLY_PLAYABLE') {
      assert.ok(entry.url, 'a playable row names the URL it tested');
      assert.ok(entry.at, 'a playable row has a date');
      if (allScreenshots) {
        assert.ok(entry.screenshot, 'a playable row has real evidence screenshot');
        assert.ok(entry.screenshot_sha256, 'a playable row hashes the screenshot');
      }
      if (entry.screenshot) {
        const file = join(root, entry.screenshot);
        assert.ok(existsSync(file), `the evidence screenshot exists: ${entry.screenshot}`);
      } else {
        const pixels = entry.metrics && entry.metrics.pixel_stats;
        assert.ok(
          pixels && Number(pixels.width) > 0 && Number(pixels.height) > 0,
          'a playable row keeps the pixel stats the probe measured'
        );
      }
    }
    assert.ok(entry.attempts.length > 0 || entry.verdict === 'UNAVAILABLE', 'a tested row lists its attempts');
  }
  assert.equal(evidence.summary.tested, entries.filter((entry) => entry.url || entry.attempts.length > 0).length);
  const testedRows = entries.filter((entry) => entry.url || entry.attempts.length > 0);
  const mobileRows = entries.filter((entry) => entry.mobile && entry.mobile.tested);
  const mobileScreenshotCount = evidence.summary.with_mobile_screenshot;
  const measuredMobileScreenshots = typeof mobileScreenshotCount === 'number';
  if (measuredMobileScreenshots) {
    assert.equal(
      mobileScreenshotCount,
      mobileRows.length,
      'every phone-tested game has its own mobile evidence screenshot'
    );
    assert.equal(
      evidence.summary.with_screenshot,
      testedRows.length,
      'every tested game has a real evidence screenshot'
    );
    for (const entry of mobileRows) {
      assert.ok(entry.mobile.screenshot, `${entry.game_id} phone pass has a screenshot`);
      assert.equal(
        entry.mobile.screenshot,
        `apps/web/game-library/inxanity/screenshots/${entry.game_id}-mobile.png`,
        `${entry.game_id} phone screenshot keeps its own -mobile.png file`
      );
      assert.notEqual(
        entry.mobile.screenshot,
        entry.screenshot,
        `${entry.game_id} phone screenshot never overwrites the desktop screenshot`
      );
      assert.ok(entry.mobile.screenshot_sha256, `${entry.game_id} phone screenshot is hashed`);
      assert.ok(
        existsSync(join(root, entry.mobile.screenshot)),
        `${entry.game_id} phone screenshot file exists: ${entry.mobile.screenshot}`
      );
    }
    for (const entry of testedRows) {
      assert.ok(entry.screenshot, `${entry.game_id} keeps the real screenshot its probe took`);
      assert.equal(
        entry.screenshot,
        `apps/web/game-library/inxanity/screenshots/${entry.game_id}.png`,
        `${entry.game_id} desktop screenshot is its own desktop picture`
      );
      assert.ok(entry.screenshot_sha256, `${entry.game_id} desktop screenshot is hashed`);
      assert.ok(
        existsSync(join(root, entry.screenshot)),
        `${entry.game_id} desktop screenshot file exists: ${entry.screenshot}`
      );
    }
  }
  t.diagnostic(`probe evidence: ${evidence.summary.tested} tested, ${evidence.summary.playable} playable, ${evidence.summary.partially_playable} partial, ${evidence.summary.broken} failed`);
});

test('the console source catalog exposes the same records the probe targets', () => {
  const file = join(root, 'apps/web/game-library/inxanity/catalog.json');
  if (!existsSync(file)) return;
  const committed = readJson(file);
  if (!committed.games || !committed.games.length) return;
  assert.equal(committed.schema_version, MANIFEST_SCHEMA);
  assert.equal(committed.targets.length, 306);
  assert.equal(committed.counts.source_games, 306);
  assert.equal(committed.games.length + committed.merges.length, 306);
  assert.deepEqual(inxanityProblems(committed, archive), []);
});
