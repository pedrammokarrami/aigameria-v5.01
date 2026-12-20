// The catalog migration dry-run: proves the Unified Game Identity Layer can be
// built on a temporary SQLite copy without touching production data.
//
// - Seeds a temporary database with the legacy games, topics and combos.
// - Copies it to a backup file before any migration write.
// - Runs the migration twice: the second run must change 0 rows.
// - Verifies the legacy tables are unchanged and every coaching row is kept.
// - Rolls back by restoring the backup and checks the pre-state fingerprint.
//
// Nothing here touches the backend repository or any production database:
// the temporary directory is created under os.tmpdir() and removed unless
// keepDir is asked for.

import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildIdentities } from './identity.js';

export const MIGRATION_SCHEMA = 'aigameria.catalog-migration/1';

const LEGACY_TABLES = `
CREATE TABLE IF NOT EXISTS games (
  game_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  realm TEXT,
  genre TEXT,
  platforms TEXT NOT NULL,
  rating_label TEXT,
  rating_value REAL,
  accent_color TEXT
);
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  title TEXT,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS combos (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  dedupe_key TEXT,
  payload TEXT NOT NULL
);`;

const IDENTITY_TABLES = `
CREATE TABLE IF NOT EXISTS game_identity (
  identity_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  archive_game_id TEXT UNIQUE,
  display_title TEXT NOT NULL,
  legacy_ids TEXT NOT NULL,
  created_by TEXT,
  reviewed_at TEXT
);
CREATE TABLE IF NOT EXISTS coach_game (
  identity_id TEXT PRIMARY KEY,
  canonical_legacy_id TEXT NOT NULL,
  realm TEXT,
  genre TEXT,
  rating_label TEXT,
  rating_value REAL,
  accent_color TEXT,
  topics_count INTEGER NOT NULL DEFAULT 0,
  combos_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS coach_topic (
  topic_id TEXT PRIMARY KEY,
  identity_id TEXT NOT NULL,
  legacy_game_id TEXT NOT NULL,
  title TEXT,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS coach_combo (
  combo_id TEXT PRIMARY KEY,
  identity_id TEXT NOT NULL,
  legacy_game_id TEXT NOT NULL,
  dedupe_key TEXT,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS archive_snapshot (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  sha256 TEXT NOT NULL,
  fetched_at TEXT NOT NULL,
  counts TEXT NOT NULL
);`;

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

export function openDatabase(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = DELETE');
  return db;
}

function rowsOf(sql, db, args = []) {
  return db.prepare(sql).all(...args).map((row) => ({ ...row }));
}

function countOf(db, table) {
  const row = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get();
  return row ? Number(row.n) : 0;
}

export function legacyFingerprint(db) {
  const digest = (table, orderBy) =>
    crypto
      .createHash('sha256')
      .update(JSON.stringify(rowsOf(`SELECT * FROM ${table} ORDER BY ${orderBy}`, db)))
      .digest('hex');
  return {
    games: { count: countOf(db, 'games'), sha256: digest('games', 'game_id') },
    topics: { count: countOf(db, 'topics'), sha256: digest('topics', 'id') },
    combos: { count: countOf(db, 'combos'), sha256: digest('combos', 'id') },
  };
}

function legacyGameRows(legacyGames) {
  const source = Array.isArray(legacyGames)
    ? legacyGames
    : list(legacyGames && legacyGames.data && legacyGames.data.games).length
      ? legacyGames.data.games
      : list(legacyGames && legacyGames.games);
  return source
    .map((row) => ({
      game_id: text(row && (row.game_id || row.id)),
      name: text(row && (row.name || row.title)),
      realm: text(row && row.realm) || null,
      genre: text(row && row.genre) || null,
      platforms: list(row && row.platforms).map(text).filter(Boolean),
      rating_label: text(row && row.rating_label) || null,
      rating_value: typeof (row && row.rating_value) === 'number' ? row.rating_value : null,
      accent_color: text(row && row.accent_color) || null,
    }))
    .filter((row) => row.game_id);
}

// Seed the legacy tables of a temporary database from the snapshot fixtures.
export function seedLegacy(db, options = {}) {
  db.exec(LEGACY_TABLES);
  const games = legacyGameRows(options.legacyGames);
  const coaching = options.coaching || {};
  const topics = list(coaching.topics).filter((one) => text(one && one.id) && text(one && one.game_id));
  const combos = list(coaching.combos).filter((one) => text(one && one.id) && text(one && one.game_id));
  const gameIds = new Set(games.map((row) => row.game_id));

  const insertGame = db.prepare(
    'INSERT OR REPLACE INTO games (game_id, name, realm, genre, platforms, rating_label, rating_value, accent_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const row of games) {
    insertGame.run(
      row.game_id,
      row.name,
      row.realm,
      row.genre,
      JSON.stringify(row.platforms),
      row.rating_label,
      row.rating_value,
      row.accent_color
    );
  }
  const insertTopic = db.prepare('INSERT OR REPLACE INTO topics (id, game_id, title, payload) VALUES (?, ?, ?, ?)');
  for (const topic of topics) {
    if (!gameIds.has(topic.game_id)) {
      throw new Error(`legacy topic ${topic.id} names unknown legacy game ${topic.game_id}`);
    }
    insertTopic.run(topic.id, topic.game_id, text(topic.title) || null, JSON.stringify(topic));
  }
  const insertCombo = db.prepare(
    'INSERT OR REPLACE INTO combos (id, game_id, dedupe_key, payload) VALUES (?, ?, ?, ?)'
  );
  for (const combo of combos) {
    if (!gameIds.has(combo.game_id)) {
      throw new Error(`legacy combo ${combo.id} names unknown legacy game ${combo.game_id}`);
    }
    insertCombo.run(
      combo.id,
      combo.game_id,
      text(combo.dedupe_key) || null,
      JSON.stringify(combo)
    );
  }
  const counts = {
    games: countOf(db, 'games'),
    topics: countOf(db, 'topics'),
    combos: countOf(db, 'combos'),
  };
  if (games.length !== counts.games) {
    throw new Error(`seeded ${counts.games} legacy games of ${games.length} rows (an id repeats)`);
  }
  return counts;
}

// Insert or update one row by its primary key, returning what happened.
function putRow(db, table, primaryKey, row) {
  const existing = db.prepare(`SELECT * FROM ${table} WHERE ${primaryKey} = ?`).get(row[primaryKey]);
  const current = existing ? { ...existing } : null;
  const columns = Object.keys(row);
  if (!current) {
    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
    db.prepare(sql).run(...columns.map((column) => row[column]));
    return 'inserted';
  }
  const changed = columns.filter((column) => {
    const before = current[column] === undefined ? null : current[column];
    const after = row[column] === undefined ? null : row[column];
    return before !== after;
  });
  if (!changed.length) return 'unchanged';
  const sql = `UPDATE ${table} SET ${changed.map((column) => `${column} = ?`).join(', ')} WHERE ${primaryKey} = ?`;
  db.prepare(sql).run(...changed.map((column) => row[column]), row[primaryKey]);
  return 'updated';
}

function preservesPayload(legacyPayload, newPayload, legacyGameId) {
  let before;
  let after;
  try {
    before = JSON.parse(legacyPayload);
    after = JSON.parse(newPayload);
  } catch {
    return false;
  }
  if (!after || typeof after !== 'object') return false;
  if (text(after.legacy_id)) {
    if (text(after.legacy_id) !== text(legacyGameId) || text(legacyGameId) !== text(before.game_id)) {
      return false;
    }
  }
  return Object.keys(before).every((key) => JSON.stringify(before[key]) === JSON.stringify(after[key]));
}

// What is wrong with the migrated database against the legacy rows and the
// identity list, as sentences a test can fail on.
export function verifyMigration(db, identities, before, after) {
  const problems = [];
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    problems.push('the migration changed the legacy tables');
  }
  const legacyTopics = rowsOf('SELECT * FROM topics ORDER BY id', db);
  const legacyCombos = rowsOf('SELECT * FROM combos ORDER BY id', db);
  const newTopics = new Map(rowsOf('SELECT * FROM coach_topic', db).map((row) => [row.topic_id, row]));
  const newCombos = new Map(rowsOf('SELECT * FROM coach_combo', db).map((row) => [row.combo_id, row]));
  const identitiesInDb = new Map(
    rowsOf('SELECT * FROM game_identity', db).map((row) => [row.identity_id, row])
  );
  if (identitiesInDb.size !== identities.list.length) {
    problems.push(`game_identity holds ${identitiesInDb.size} rows, the identity layer has ${identities.list.length}`);
  }
  for (const identity of identities.list) {
    const row = identitiesInDb.get(identity.identity_id);
    if (!row) {
      problems.push(`${identity.identity_id} is missing from game_identity`);
      continue;
    }
    if ((row.kind === 'archive') !== Boolean(identity.archive_game_id)) {
      problems.push(`${identity.identity_id} has the wrong archive link`);
    }
  }
  if (countOf(db, 'coach_topic') !== legacyTopics.length) {
    problems.push(`coach_topic holds ${countOf(db, 'coach_topic')} of ${legacyTopics.length} legacy topics`);
  }
  if (countOf(db, 'coach_combo') !== legacyCombos.length) {
    problems.push(`coach_combo holds ${countOf(db, 'coach_combo')} of ${legacyCombos.length} legacy combos`);
  }
  for (const row of legacyTopics) {
    const migrated = newTopics.get(row.id);
    if (!migrated) {
      problems.push(`legacy topic ${row.id} is missing from coach_topic`);
      continue;
    }
    const expected = identities.byLegacyId.get(row.game_id);
    if (!expected) {
      problems.push(`legacy topic ${row.id} has no identity for ${row.game_id}`);
      continue;
    }
    if (migrated.identity_id !== expected.identity_id) {
      problems.push(`topic ${row.id} points at ${migrated.identity_id}, expected ${expected.identity_id}`);
    }
    if (migrated.legacy_game_id !== row.game_id) {
      problems.push(`topic ${row.id} lost its legacy game id`);
    }
    if (!preservesPayload(row.payload, migrated.payload, row.game_id)) {
      problems.push(`topic ${row.id} payload changed during migration`);
    }
  }
  for (const row of legacyCombos) {
    const migrated = newCombos.get(row.id);
    if (!migrated) {
      problems.push(`legacy combo ${row.id} is missing from coach_combo`);
      continue;
    }
    const expected = identities.byLegacyId.get(row.game_id);
    if (!expected || migrated.identity_id !== expected.identity_id) {
      problems.push(`combo ${row.id} is attached to the wrong identity`);
    }
    if (migrated.dedupe_key !== row.dedupe_key) {
      problems.push(`combo ${row.id} lost its dedupe_key`);
    }
    if (!preservesPayload(row.payload, migrated.payload, row.game_id)) {
      problems.push(`combo ${row.id} payload changed during migration`);
    }
  }
  const legacyWithTopics = new Set(legacyTopics.map((row) => text(row.game_id)));
  const coachGames = new Map(rowsOf('SELECT * FROM coach_game', db).map((row) => [row.identity_id, row]));
  for (const identity of identities.list) {
    if (identity.kind === 'archive') {
      if (coachGames.has(identity.identity_id)) {
        problems.push(`archive identity ${identity.identity_id} has a coach_game row`);
      }
      continue;
    }
    const row = coachGames.get(identity.identity_id);
    if (!row) {
      problems.push(`${identity.identity_id} is missing from coach_game`);
      continue;
    }
    if (Number(row.topics_count) !== identity.topics.length) {
      problems.push(`${identity.identity_id} recorded ${Number(row.topics_count)} topics, expected ${identity.topics.length}`);
    }
    if (Number(row.combos_count) !== identity.combos.length) {
      problems.push(`${identity.identity_id} recorded ${Number(row.combos_count)} combos, expected ${identity.combos.length}`);
    }
    const canonical = identity.legacy_ids[0];
    for (const alias of identity.legacy_ids.slice(1)) {
      if (!legacyWithTopics.has(alias) && !identities.byLegacyId.has(alias)) {
        problems.push(`merged legacy id ${alias} of ${canonical} is unknown`);
      }
      if (identitiesInDb.has(`legacy:${alias}`)) {
        problems.push(`merged legacy id ${alias} kept its own identity row`);
      }
    }
  }
  const leaked = db
    .prepare("SELECT COUNT(*) AS n FROM game_identity WHERE kind != 'archive' AND archive_game_id IS NOT NULL")
    .get();
  if (leaked && Number(leaked.n) > 0) {
    problems.push(`${Number(leaked.n)} coaching identities were mapped to an archive game without a link`);
  }
  const archiveLinked = rowsOf(
    "SELECT identity_id, legacy_ids FROM game_identity WHERE kind = 'archive' AND legacy_ids != '[]'",
    db
  );
  if (archiveLinked.length !== identities.report.matched.length) {
    problems.push(
      `game_identity holds ${archiveLinked.length} archive links, the map has ${identities.report.matched.length}`
    );
  }
  return {
    problems,
    counts: {
      legacy_games: before.games.count,
      legacy_topics: before.topics.count,
      legacy_combos: before.combos.count,
      game_identity: countOf(db, 'game_identity'),
      coach_game: countOf(db, 'coach_game'),
      coach_topic: countOf(db, 'coach_topic'),
      coach_combo: countOf(db, 'coach_combo'),
      archive_snapshot: countOf(db, 'archive_snapshot'),
    },
  };
}

export function runMigration(db, identities, options = {}) {
  const snapshot = options.snapshot || null;
  db.exec(IDENTITY_TABLES);
  const before = legacyFingerprint(db);
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;
  const account = (result) => {
    if (result === 'inserted') inserted += 1;
    else if (result === 'updated') updated += 1;
    else unchanged += 1;
  };
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const identity of identities.list) {
      account(
        putRow(db, 'game_identity', 'identity_id', {
          identity_id: identity.identity_id,
          kind: identity.kind,
          archive_game_id: identity.archive_game_id ?? null,
          display_title: identity.display_title,
          legacy_ids: JSON.stringify(identity.legacy_ids),
          created_by: identity.created_by ?? null,
          reviewed_at: identity.reviewed_at ?? null,
        })
      );
      if (identity.kind !== 'archive') {
        const coach = identity.coach || {};
        account(
          putRow(db, 'coach_game', 'identity_id', {
            identity_id: identity.identity_id,
            canonical_legacy_id: identity.legacy_ids[0] || '',
            realm: coach.realm || '',
            genre: coach.genre || '',
            rating_label: coach.rating_label || '',
            rating_value: typeof coach.rating_value === 'number' ? coach.rating_value : null,
            accent_color: coach.accent_color || '',
            topics_count: identity.topics.length,
            combos_count: identity.combos.length,
          })
        );
      }
      // An archive identity linked to a legacy game carries that game's
      // topics and combos: they are migrated with every other coaching row.
      for (const topic of identity.topics) {
        account(
          putRow(db, 'coach_topic', 'topic_id', {
            topic_id: topic.id,
            identity_id: identity.identity_id,
            legacy_game_id: topic.legacy_id || topic.game_id,
            title: text(topic.title) || null,
            payload: JSON.stringify(topic),
          })
        );
      }
      for (const combo of identity.combos) {
        account(
          putRow(db, 'coach_combo', 'combo_id', {
            combo_id: combo.id,
            identity_id: identity.identity_id,
            legacy_game_id: combo.legacy_id || combo.game_id,
            dedupe_key: text(combo.dedupe_key) || null,
            payload: JSON.stringify(combo),
          })
        );
      }
    }
    if (snapshot) {
      account(
        putRow(db, 'archive_snapshot', 'id', {
          id: 1,
          sha256: text(snapshot.sha256),
          fetched_at: text(snapshot.fetchedAt),
          counts: JSON.stringify(snapshot.counts || {}),
        })
      );
    }
    const after = legacyFingerprint(db);
    const verified = verifyMigration(db, identities, before, after);
    if (verified.problems.length) {
      db.exec('ROLLBACK');
      const error = new Error(`migration verification failed: ${verified.problems[0]}`);
      error.problems = verified.problems;
      throw error;
    }
    db.exec('COMMIT');
    return {
      changes: inserted + updated,
      inserted,
      updated,
      unchanged,
      before,
      after,
      verified,
    };
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      /* the transaction was already rolled back */
    }
    throw error;
  }
}

// The whole dry-run on a temporary SQLite copy: seed, backup, migrate twice,
// verify preservation and idempotency, restore the backup and check rollback.
export async function dryRun(options = {}) {
  const startedAt = Date.now();
  const now = options.now || (() => Date.now());
  const isoNow = () => new Date(now()).toISOString();
  const baseDir = options.dir || os.tmpdir();
  await fsp.mkdir(baseDir, { recursive: true });
  const workDir = await fsp.mkdtemp(path.join(baseDir, 'catalog-migration-'));
  const dbFile = path.join(workDir, 'catalog.sqlite');
  const backupFile = path.join(workDir, 'catalog.pre-migration.sqlite');
  const report = {
    schema: MIGRATION_SCHEMA,
    ok: false,
    problems: [],
    started_at: isoNow(),
    work_dir: workDir,
    production_touched: false,
  };
  let db = null;
  const closeDb = () => {
    if (!db) return;
    try {
      db.close();
    } catch {
      /* already closed */
    }
    db = null;
  };
  const removeDb = async () => {
    for (const file of [dbFile, `${dbFile}-wal`, `${dbFile}-shm`, `${dbFile}-journal`]) {
      await fsp.rm(file, { force: true }).catch(() => {});
    }
  };
  try {
    const identities = buildIdentities({
      archiveGames: options.archive,
      legacyGames: options.legacyGames,
      coaching: options.coaching,
      map: options.map,
      now: isoNow,
    });
    report.identities = identities.report;
    if (identities.report.conflicts.length) report.problems.push(...identities.report.conflicts);

    db = openDatabase(dbFile);
    const seeded = seedLegacy(db, {
      legacyGames: options.legacyGames,
      coaching: options.coaching,
    });
    report.seeded = seeded;
    report.pre = { legacy: legacyFingerprint(db) };
    closeDb();
    await fsp.copyFile(dbFile, backupFile);

    db = openDatabase(dbFile);
    const first = runMigration(db, identities, { snapshot: options.snapshot, now: isoNow });
    const second = runMigration(db, identities, { snapshot: options.snapshot, now: isoNow });
    report.migration = {
      first: { changes: first.changes, inserted: first.inserted, updated: first.updated, unchanged: first.unchanged },
      second: { changes: second.changes, inserted: second.inserted, updated: second.updated, unchanged: second.unchanged },
      verified: first.verified,
    };
    report.post = { legacy: second.after, new_tables: second.verified.counts };
    if (second.changes !== 0) {
      report.problems.push(`the second migration run changed ${second.changes} rows instead of 0`);
    }
    if (options.snapshot && second.verified.counts.archive_snapshot !== 1) {
      report.problems.push('the archive snapshot row was not recorded');
    }
    closeDb();

    await removeDb();
    await fsp.copyFile(backupFile, dbFile);
    db = openDatabase(dbFile);
    const restored = legacyFingerprint(db);
    const newTables = rowsOf(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('game_identity','coach_game','coach_topic','coach_combo','archive_snapshot')",
      db
    ).map((row) => row.name);
    report.rollback = {
      backup_file: path.basename(backupFile),
      matches_pre: JSON.stringify(restored) === JSON.stringify(report.pre.legacy),
      restored,
      new_tables_after_rollback: newTables,
    };
    if (!report.rollback.matches_pre) {
      report.problems.push('rollback did not restore the pre-migration state');
    }
    if (newTables.length) {
      report.problems.push(`rollback left identity tables behind: ${newTables.join(', ')}`);
    }
    closeDb();
    report.ok = report.problems.length === 0;
  } catch (error) {
    report.problems.push(text(error && error.message) || 'the migration dry-run failed');
    if (error && Array.isArray(error.problems)) report.migration_problems = error.problems;
    closeDb();
  } finally {
    closeDb();
    if (!options.keepDir) {
      await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
      report.work_dir = null;
    }
    report.durationMs = Date.now() - startedAt;
  }
  return report;
}
