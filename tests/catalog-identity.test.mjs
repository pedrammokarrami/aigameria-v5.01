// The Unified Game Identity Layer: 48 archive identities, 194 legacy titles
// (30 with coaching topics), 5 explicit duplicate merges, no name-based
// mapping, and every coaching topic accounted for.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  archivePlayable,
  buildIdentities,
  coachingGames,
  resolveIdentity,
  unifiedGame,
} from '../server/catalog/identity.js';
import {
  archiveGames,
  coaching,
  identityMap,
  legacyGames,
  readFixture,
} from './catalog-fixtures.mjs';

const generatedAt = '2026-12-20T00:00:00.000Z';

function built(map = identityMap()) {
  return buildIdentities({
    archiveGames: archiveGames(),
    legacyGames: legacyGames(),
    coaching: coaching(),
    map,
    now: () => generatedAt,
  });
}

test('the identity layer accounts for every archive game and every legacy title', () => {
  const identities = built();
  assert.deepEqual(identities.report.conflicts, []);
  assert.deepEqual(identities.report.counts, {
    archive_games: 48,
    archive_identities: 48,
    legacy_rows: 200,
    unique_legacy_titles: 194,
    legacy_identities: 194,
    archive_links: 0,
    coaching_games: 30,
    legacy_no_data: 164,
    topic_rows: 33,
    combo_rows: 2,
    merged_duplicate_rows: 6,
    review_candidates: 8,
  });
  assert.equal(identities.list.length, 242);
  assert.equal(identities.report.mapped_by_name, false);
  assert.deepEqual(identities.report.matched, []);
  assert.equal(identities.report.unmatched.length, 194);

  const archiveOnly = identities.list.filter((one) => one.kind === 'archive');
  assert.equal(archiveOnly.length, 48);
  for (const one of archiveOnly) {
    assert.equal(one.identity_id, `archive:${one.archive_game_id}`);
    assert.deepEqual(one.legacy_ids, [], `${one.archive_game_id} is not mapped by title`);
    assert.deepEqual(one.topics, []);
  }
});

test('duplicate legacy rows merge only by explicit rows and keep every topic', () => {
  const identities = built();
  assert.equal(identities.report.duplicates.length, 5);
  assert.equal(identities.report.counts.merged_duplicate_rows, 6);

  const dotaAlias = identities.byLegacyId.get('dota-2');
  const dota = identities.byLegacyId.get('dota2');
  assert.equal(dotaAlias, dota);
  assert.equal(dota.identity_id, 'legacy:dota2');
  assert.deepEqual(dota.legacy_ids, ['dota2', 'dota-2']);
  assert.equal(dota.topics.length, 2);
  assert.deepEqual(dota.topics.map((one) => one.id).sort(), ['dota2-topic-1', 'dota2-topic-2']);
  assert.equal(dota.combos.length, 0);
  assert.equal(dota.kind, 'coaching_only');
  assert.equal(identities.byIdentityId.has('legacy:dota-2'), false);

  const pairs = [
    ['crusader-kings-3', 'crusader-kings-iii'],
    ['hearts-of-iron-4', 'hearts-of-iron-iv'],
    ['kingdom-come-deliverance-2', 'kingdom-come-2'],
    ['kingdom-come-deliverance-2', 'kingdom-come-deliverance-ii'],
    ['total-war-warhammer-3', 'total-war-warhammer-iii'],
  ];
  for (const [canonical, alias] of pairs) {
    assert.equal(identities.byLegacyId.get(alias), identities.byLegacyId.get(canonical));
    assert.equal(identities.byLegacyId.get(canonical).identity_id, `legacy:${canonical}`);
  }
  const kingdom = identities.byLegacyId.get('kingdom-come-deliverance-2');
  assert.deepEqual(kingdom.legacy_ids, [
    'kingdom-come-deliverance-2',
    'kingdom-come-2',
    'kingdom-come-deliverance-ii',
  ]);
});

test('all 33 coaching topics and 2 combos are preserved and none is attached to an archive game', () => {
  const identities = built();
  const total = identities.list.reduce((sum, one) => sum + one.topics.length, 0);
  assert.equal(total, 33);
  assert.equal(identities.list.reduce((sum, one) => sum + one.combos.length, 0), 2);

  const cs2 = identities.byIdentityId.get('legacy:cs2');
  assert.equal(cs2.topics.length, 2);
  assert.equal(cs2.combos.length, 1);
  assert.equal(cs2.combos[0].dedupe_key, 'cs2:combo:1');
  const fc27 = identities.byIdentityId.get('legacy:fc27');
  assert.equal(fc27.topics.length, 1);
  assert.equal(fc27.combos.length, 1);

  const coachingList = coachingGames(identities);
  assert.equal(coachingList.length, 30);
  assert.equal(coachingList.reduce((sum, one) => sum + one.topics_count, 0), 33);
  for (const one of coachingList) {
    assert.ok(one.topics_count > 0);
    assert.equal(one.archive_game_id, null, `${one.identity_id} is not an archive game`);
    assert.ok(Array.isArray(one.topics));
  }
  for (const identity of identities.list) {
    if (identity.kind === 'archive') continue;
    assert.equal(identity.archive_game_id, null);
    assert.equal(identity.kind === 'coaching_only', identity.topics.length > 0);
  }
});

test('nothing is mapped by title similarity: the eight candidates stay unmatched', () => {
  const identities = built();
  assert.equal(identities.report.review_candidates.length, 8);
  for (const candidate of identities.report.review_candidates) {
    assert.equal(candidate.mapped, false, `${candidate.legacy_id} is not mapped`);
    const one = identities.byLegacyId.get(candidate.legacy_id);
    assert.ok(one, `${candidate.legacy_id} is a legacy game`);
    assert.equal(one.archive_game_id, null);
    assert.ok(identities.byArchiveId.get(candidate.archive_game_id), `${candidate.archive_game_id} is an archive game`);
  }
  for (const id of ['diablo-4', 'god-of-war', 'gta-v', 'gta-vi', 'minecraft', 'need-for-speed-unbound', 'tekken-8', 'the-binding-of-isaac-rebirth']) {
    assert.equal(identities.byLegacyId.get(id).archive_game_id, null);
  }
  // The two similar-name titles with coaching keep their own topics.
  assert.equal(identities.byLegacyId.get('god-of-war').topics.length, 1);
  assert.equal(identities.byLegacyId.get('gta-v').topics.length, 1);
});

test('an explicit human-reviewed archive link joins the games and keeps the coaching data', () => {
  const map = identityMap();
  map.archive_links = [
    { legacy_id: 'gta-v', archive_game_id: 'grand-theft-auto-iii', reviewed_by: 'human-review' },
    { legacy_id: 'dota-2', archive_game_id: 'counter-strike-1-6', reviewed_by: 'human-review' },
  ];
  const identities = built(map);
  assert.deepEqual(identities.report.conflicts, []);
  assert.equal(identities.report.counts.archive_links, 2);
  assert.equal(identities.report.counts.legacy_identities, 192);

  const gta = identities.byIdentityId.get('archive:grand-theft-auto-iii');
  assert.deepEqual(gta.legacy_ids, ['gta-v']);
  assert.equal(gta.topics.length, 1);
  assert.equal(gta.topics[0].legacy_id, 'gta-v');
  assert.equal(identities.byLegacyId.get('gta-v'), gta);
  assert.equal(identities.byIdentityId.has('legacy:gta-v'), false);

  const cs = identities.byIdentityId.get('archive:counter-strike-1-6');
  assert.deepEqual(cs.legacy_ids, ['dota2', 'dota-2']);
  assert.equal(cs.topics.length, 2);
  assert.equal(identities.byLegacyId.get('dota-2'), cs);
  assert.equal(identities.byIdentityId.has('legacy:dota2'), false);
  const total = identities.list.reduce((sum, one) => sum + one.topics.length, 0);
  assert.equal(total, 33, 'no topic is lost by joining an archive game');
  assert.equal(identities.report.matched.length, 2);
});

test('a bad or conflicting mapping row is reported, never silently applied', () => {
  const noReviewer = identityMap();
  noReviewer.archive_links = [{ legacy_id: 'gta-v', archive_game_id: 'grand-theft-auto-iii' }];
  const badReview = built(noReviewer);
  assert.ok(badReview.report.conflicts.some((one) => one.includes('reviewed_by')));
  assert.equal(badReview.report.counts.archive_links, 0);

  const duplicateTarget = identityMap();
  duplicateTarget.archive_links = [
    { legacy_id: 'gta-v', archive_game_id: 'grand-theft-auto-iii', reviewed_by: 'human' },
    { legacy_id: 'gta-vi', archive_game_id: 'grand-theft-auto-iii', reviewed_by: 'human' },
  ];
  const duplicate = built(duplicateTarget);
  assert.ok(duplicate.report.conflicts.some((one) => one.includes('more than one legacy identity')));

  const unknownAlias = identityMap();
  unknownAlias.legacy_merges.push({ canonical_legacy_id: 'dota2', aliases: ['not-a-legacy-game'], reason: 'test' });
  const unknown = built(unknownAlias);
  assert.ok(unknown.report.conflicts.some((one) => one.includes('not-a-legacy-game')));
});

test('identity lookup resolves legacy ids, aliases, archive ids and identity ids', () => {
  const identities = built();
  assert.equal(resolveIdentity(identities, 'tomb-raider').identity_id, 'archive:tomb-raider');
  assert.equal(resolveIdentity(identities, 'archive:tomb-raider').identity_id, 'archive:tomb-raider');
  assert.equal(resolveIdentity(identities, 'dota-2').identity_id, 'legacy:dota2');
  assert.equal(resolveIdentity(identities, 'legacy:dota2').identity_id, 'legacy:dota2');
  assert.equal(resolveIdentity(identities, 'not-a-game'), null);

  const unified = unifiedGame(identities, 'dota-2');
  assert.equal(unified.identity.identity_id, 'legacy:dota2');
  assert.equal(unified.identity.archive_game_id, null);
  assert.equal(unified.coach.topics_count, 2);
  assert.equal(unified.coach.combos_count, 0);
  const archive = unifiedGame(identities, 'river-raid');
  assert.equal(archive.identity.kind, 'archive');
  assert.equal(archive.identity.archive_game_id, 'river-raid');
});

test('a game is playable only when the archive port is probed and has a launch URL', () => {
  const games = archiveGames();
  const playable = games
    .filter((game) => archivePlayable(game))
    .map((game) => game.id)
    .sort();
  const expected = readFixture('archive/playable-games.json')
    .games.map((game) => game.id)
    .sort();
  assert.deepEqual(playable, expected);
  assert.deepEqual(playable, ['a-dark-room', 'astray', 'battle-city', 'chrome-dino', 'hextris', 'river-raid']);
  const zelda = games.find((game) => game.id === 'zelda-ii');
  assert.equal(archivePlayable(zelda), false);
  const broken = games.find((game) => game.id === 'tomb-raider');
  assert.equal(archivePlayable(broken), false);
});
