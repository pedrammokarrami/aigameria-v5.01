// The Unified Game Identity Layer: one identity per game, with the archive's
// id as the only catalog identity and explicit human mapping rows as the only
// join between the legacy coaching rows and the archive.
//
// Rules:
// - Nothing is mapped by title similarity. A legacy row is joined to an archive
//   game only by a row in identity-map.json's archive_links (with reviewed_by).
// - Duplicate legacy rows of one title are merged only by explicit
//   legacy_merges rows; every row's topics and combos are kept, never dropped.
// - A legacy title with no archive link is coaching-only (archive_game_id null)
//   or legacy (no topics yet); it never appears as an archive catalog entry.
// - A game is playable only when the archive's own port is PLAYABLE or
//   PARTIALLY_PLAYABLE and has a launch URL.

import { readFileSync } from 'node:fs';
import defaultMap from './identity-map.json' with { type: 'json' };

export const IDENTITY_SCHEMA = 'aigameria.game-identity/1';

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

export function loadIdentityMap(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function legacyRowsOf(legacyGames) {
  const source = Array.isArray(legacyGames)
    ? legacyGames
    : list(legacyGames && legacyGames.data && legacyGames.data.games).length
      ? legacyGames.data.games
      : list(legacyGames && legacyGames.games);
  const rows = [];
  for (const row of source) {
    const id = text(row && (row.game_id || row.id));
    if (!id) continue;
    rows.push({
      id,
      title: text(row && (row.name || row.title)) || id,
      realm: text(row && row.realm),
      genre: text(row && row.genre),
      rating_label: text(row && row.rating_label),
      rating_value: row && row.rating_value !== null && row.rating_value !== undefined ? row.rating_value : null,
      accent_color: text(row && row.accent_color),
      platforms: list(row && row.platforms).map(text).filter(Boolean),
    });
  }
  return rows;
}

function archiveListOf(archiveGames) {
  const source = Array.isArray(archiveGames)
    ? archiveGames
    : list(archiveGames && archiveGames.games);
  return source.filter((game) => text(game && game.id));
}

export function archivePlayable(game) {
  if (!game) return false;
  return list(game.web_ports).some((port) => {
    const status = text(port && port.verification_status).toUpperCase();
    return (
      (status === 'PLAYABLE' || status === 'PARTIALLY_PLAYABLE') &&
      Boolean(text(port && port.launch_url))
    );
  });
}

export function buildIdentities(options = {}) {
  const map = options.map || defaultMap;
  const now = options.now || (() => new Date().toISOString());
  const archiveGames = archiveListOf(options.archiveGames);
  const rows = legacyRowsOf(options.legacyGames);
  const coaching = options.coaching || {};
  const topicRows = list(coaching.topics).map((topic) => ({
    ...topic,
    id: text(topic && topic.id),
    game_id: text(topic && topic.game_id),
  }));
  const comboRows = list(coaching.combos).map((combo) => ({
    ...combo,
    id: text(combo && combo.id),
    game_id: text(combo && combo.game_id),
  }));

  const conflicts = [];
  const rowById = new Map(rows.map((row) => [row.id, row]));
  const archiveById = new Map(archiveGames.map((game) => [text(game.id), game]));

  // Explicit merges of duplicate legacy rows.
  const aliasToCanonical = new Map();
  const mergeRows = [];
  const mergeById = new Map();
  for (const row of list(map.legacy_merges)) {
    const canonical = text(row && (row.canonical_legacy_id || row.canonical));
    const aliases = list(row && row.aliases).map(text).filter(Boolean);
    if (!canonical || !aliases.length) {
      conflicts.push('a legacy_merges row has no canonical id or no aliases');
      continue;
    }
    if (!rowById.has(canonical)) conflicts.push(`legacy merge names ${canonical}, which is not a legacy game`);
    if (aliasToCanonical.has(canonical) || mergeById.has(canonical)) {
      conflicts.push(`legacy merge ${canonical} appears more than once`);
    }
    for (const alias of aliases) {
      if (alias === canonical) conflicts.push(`legacy merge ${canonical} lists itself as an alias`);
      if (aliasToCanonical.has(alias)) conflicts.push(`legacy id ${alias} is an alias in more than one merge`);
      if (!rowById.has(alias)) conflicts.push(`legacy merge alias ${alias} is not a legacy game`);
      aliasToCanonical.set(alias, canonical);
      mergeById.set(alias, canonical);
    }
    if (aliasToCanonical.get(canonical) && aliasToCanonical.get(canonical) !== canonical) {
      conflicts.push(`legacy canonical id ${canonical} is also an alias of another merge`);
    }
    mergeRows.push({ canonical_legacy_id: canonical, aliases, reason: text(row.reason) });
  }

  // Legacy titles grouped by their canonical id. A row with no merge is its own.
  const groups = new Map();
  for (const row of rows) {
    const canonical = aliasToCanonical.get(row.id) || row.id;
    if (!groups.has(canonical)) groups.set(canonical, []);
    groups.get(canonical).push(row.id);
  }
  const canonicalOf = (id) => aliasToCanonical.get(id) || id;
  const groupOf = (id) => (groups.has(canonicalOf(id)) ? groups.get(canonicalOf(id)) : []);

  // Explicit archive links (human-reviewed only).
  const archiveLinkByArchive = new Map();
  const archiveLinkByLegacy = new Map();
  for (const row of list(map.archive_links)) {
    const legacyId = text(row && row.legacy_id);
    const archiveId = text(row && row.archive_game_id);
    const reviewedBy = text(row && row.reviewed_by);
    if (!legacyId || !archiveId) {
      conflicts.push('an archive_links row has no legacy_id or archive_game_id');
      continue;
    }
    if (!rowById.has(legacyId)) conflicts.push(`archive link names ${legacyId}, which is not a legacy game`);
    if (!archiveById.has(archiveId)) conflicts.push(`archive link names ${archiveId}, which is not an archive game`);
    if (!reviewedBy) conflicts.push(`archive link ${legacyId} → ${archiveId} has no reviewed_by`);
    const canonical = canonicalOf(legacyId);
    const target = archiveById.get(archiveId);
    if (!reviewedBy || !rowById.has(legacyId) || !target) continue;
    if (archiveLinkByArchive.has(archiveId)) {
      conflicts.push(`archive game ${archiveId} is linked by more than one legacy identity`);
      continue;
    }
    if (archiveLinkByLegacy.has(canonical)) {
      conflicts.push(`legacy identity ${canonical} is linked to more than one archive game`);
      continue;
    }
    archiveLinkByArchive.set(archiveId, { canonical, legacyId, reviewedBy });
    archiveLinkByLegacy.set(canonical, archiveId);
  }

  const archiveIdentities = archiveGames
    .map((game) => {
      const archiveId = text(game.id);
      const link = archiveLinkByArchive.get(archiveId);
      const legacyIds = link ? [link.canonical, ...groupOf(link.canonical).filter((id) => id !== link.canonical).sort()] : [];
      return {
        identity_id: `archive:${archiveId}`,
        kind: 'archive',
        archive_game_id: archiveId,
        display_title: text(game.title) || archiveId,
        legacy_ids: legacyIds,
        topics: [],
        combos: [],
        created_by: link ? link.reviewedBy : 'archive',
        reviewed_at: link ? text(map.reviewed_by) || now() : null,
      };
    })
    .sort((a, b) => a.identity_id.localeCompare(b.identity_id));

  const topicsByCanonical = new Map();
  for (const topic of topicRows) {
    if (!topic.id || !topic.game_id) {
      conflicts.push('a coaching topic row has no id or no game_id');
      continue;
    }
    const canonical = canonicalOf(topic.game_id);
    if (!rowById.has(topic.game_id)) {
      const message = `coaching topic ${topic.id} names ${topic.game_id}, which is not a legacy game`;
      if (!conflicts.includes(message)) conflicts.push(message);
      continue;
    }
    if (!topicsByCanonical.has(canonical)) topicsByCanonical.set(canonical, []);
    topicsByCanonical.get(canonical).push({ ...topic, legacy_id: topic.game_id });
  }
  const combosByCanonical = new Map();
  for (const combo of comboRows) {
    if (!combo.id || !combo.game_id) {
      conflicts.push('a coaching combo row has no id or no game_id');
      continue;
    }
    const canonical = canonicalOf(combo.game_id);
    if (!rowById.has(combo.game_id)) {
      const message = `coaching combo ${combo.id} names ${combo.game_id}, which is not a legacy game`;
      if (!conflicts.includes(message)) conflicts.push(message);
      continue;
    }
    if (!combosByCanonical.has(canonical)) combosByCanonical.set(canonical, []);
    combosByCanonical.get(canonical).push({ ...combo, legacy_id: combo.game_id });
  }

  const legacyIdentities = [];
  for (const [canonical, memberIds] of groups) {
    const legacyIds = [canonical, ...memberIds.filter((id) => id !== canonical).sort()];
    const linkedArchive = archiveLinkByLegacy.get(canonical) || null;
    if (linkedArchive) {
      const target = archiveIdentities.find((one) => one.archive_game_id === linkedArchive);
      if (target) {
        target.topics = topicsByCanonical.get(canonical) || [];
        target.combos = combosByCanonical.get(canonical) || [];
      }
      continue;
    }
    const own = rowById.get(canonical) || rowById.get(memberIds[0]) || {};
    const topics = topicsByCanonical.get(canonical) || [];
    const combos = combosByCanonical.get(canonical) || [];
    legacyIdentities.push({
      identity_id: `legacy:${canonical}`,
      kind: topics.length || combos.length ? 'coaching_only' : 'legacy',
      archive_game_id: null,
      display_title: own.title || canonical,
      legacy_ids: legacyIds,
      topics,
      combos,
      coach: {
        realm: own.realm || '',
        genre: own.genre || '',
        rating_label: own.rating_label || '',
        rating_value: own.rating_value === undefined ? null : own.rating_value,
        accent_color: own.accent_color || '',
        platforms: own.platforms || [],
      },
      created_by: 'legacy',
      reviewed_at: null,
    });
  }
  legacyIdentities.sort((a, b) => a.identity_id.localeCompare(b.identity_id));

  const identities = [...archiveIdentities, ...legacyIdentities];
  const byIdentityId = new Map(identities.map((one) => [one.identity_id, one]));
  const byArchiveId = new Map();
  const byLegacyId = new Map();
  for (const identity of identities) {
    if (identity.archive_game_id) byArchiveId.set(identity.archive_game_id, identity);
    for (const legacyId of identity.legacy_ids) byLegacyId.set(legacyId, identity);
  }

  const matched = archiveIdentities
    .filter((one) => one.legacy_ids.length > 0)
    .map((one) => ({
      identity_id: one.identity_id,
      archive_game_id: one.archive_game_id,
      legacy_ids: one.legacy_ids,
      topics_count: one.topics.length,
    }));
  const unmatched = legacyIdentities.map((one) => ({
    identity_id: one.identity_id,
    canonical_legacy_id: one.legacy_ids[0],
    legacy_ids: one.legacy_ids,
    display_title: one.display_title,
    classification: one.kind,
    topics_count: one.topics.length,
    combos_count: one.combos.length,
  }));
  const duplicates = mergeRows.map((row) => ({
    canonical_legacy_id: row.canonical_legacy_id,
    aliases: row.aliases,
    rows_merged: row.aliases.length,
    reason: row.reason,
  }));
  const reviewCandidates = list(map.review_candidates).map((one) => ({
    legacy_id: text(one && one.legacy_id),
    archive_game_id: text(one && one.archive_game_id),
    score: Number(one && one.score) || 0,
    note: text(one && one.note),
    mapped: Boolean(byLegacyId.get(text(one && one.legacy_id))?.archive_game_id),
  }));
  const countedTopics = identities.reduce((sum, one) => sum + one.topics.length, 0);
  const countedCombos = identities.reduce((sum, one) => sum + one.combos.length, 0);
  if (countedTopics !== topicRows.filter((topic) => topic.id && topic.game_id).length) {
    conflicts.push(
      `coaching topics accounted ${countedTopics} of ${topicRows.filter((topic) => topic.id && topic.game_id).length}`
    );
  }
  if (countedCombos !== comboRows.filter((combo) => combo.id && combo.game_id).length) {
    conflicts.push(
      `coaching combos accounted ${countedCombos} of ${comboRows.filter((combo) => combo.id && combo.game_id).length}`
    );
  }

  const report = {
    schema: IDENTITY_SCHEMA,
    generated_at: now(),
    mapped_by_name: false,
    counts: {
      archive_games: archiveGames.length,
      archive_identities: archiveIdentities.length,
      legacy_rows: rows.length,
      unique_legacy_titles: groups.size,
      legacy_identities: legacyIdentities.length,
      archive_links: matched.length,
      coaching_games: legacyIdentities.filter((one) => one.topics.length > 0).length,
      legacy_no_data: legacyIdentities.filter((one) => one.topics.length === 0).length,
      topic_rows: countedTopics,
      combo_rows: countedCombos,
      merged_duplicate_rows: duplicates.reduce((sum, one) => sum + one.rows_merged, 0),
      review_candidates: reviewCandidates.length,
    },
    matched,
    unmatched,
    duplicates,
    conflicts: conflicts.slice(),
    review_candidates: reviewCandidates,
  };

  return {
    schema: IDENTITY_SCHEMA,
    list: identities,
    byIdentityId,
    byArchiveId,
    byLegacyId,
    report,
  };
}

export function resolveIdentity(identities, value) {
  const id = text(value);
  if (!id || !identities) return null;
  return (
    identities.byIdentityId.get(id) ||
    identities.byLegacyId.get(id) ||
    identities.byArchiveId.get(id) ||
    null
  );
}

export function coachingGames(identities) {
  return (identities ? identities.list : [])
    .filter((one) => one.topics.length > 0)
    .map((one) => ({
      identity_id: one.identity_id,
      kind: one.kind,
      name: one.display_title,
      display_title: one.display_title,
      archive_game_id: one.archive_game_id,
      legacy_ids: one.legacy_ids,
      topics: one.topics,
      topics_count: one.topics.length,
      combos: one.combos,
      combos_count: one.combos.length,
      ...(one.coach || {}),
    }))
    .sort((a, b) => a.identity_id.localeCompare(b.identity_id));
}

export function unifiedGame(identities, value) {
  const identity = resolveIdentity(identities, value);
  if (!identity) return null;
  const coach = identity.coach || {};
  return {
    schema: IDENTITY_SCHEMA,
    identity: {
      identity_id: identity.identity_id,
      kind: identity.kind,
      display_title: identity.display_title,
      archive_game_id: identity.archive_game_id,
      legacy_ids: identity.legacy_ids,
    },
    coach: {
      topics: identity.topics,
      topics_count: identity.topics.length,
      combos: identity.combos,
      combos_count: identity.combos.length,
      realm: coach.realm || '',
      genre: coach.genre || '',
      rating_label: coach.rating_label || '',
      rating_value: coach.rating_value === undefined ? null : coach.rating_value,
      accent_color: coach.accent_color || '',
    },
  };
}
