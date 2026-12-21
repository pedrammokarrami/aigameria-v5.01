import test from 'node:test';
import assert from 'node:assert/strict';

import { loadGames, slug } from '../site/game-sub/src/data.js';

test('the game list is read from the Aigameria server, never hard-coded', async () => {
  let asked = null;
  const answer = await loadGames(async (url, options) => {
    asked = { url, options };
    return {
      ok: true,
      json: async () => ({
        count: 2,
        data: {
          games: [
            { game_id: 'cs2', name: 'CS2' },
            { game_id: 'valorant', name: 'Valorant' },
          ],
        },
      }),
    };
  });
  assert.deepEqual(asked.url, '/api/v1/games');
  assert.deepEqual(asked.options, { headers: { accept: 'application/json' } });
  assert.deepEqual(answer, {
    ok: true,
    games: [
      { id: 'cs2', title: 'CS2' },
      { id: 'valorant', title: 'Valorant' },
    ],
    total: 2,
    error: null,
  });
});

test('a game without an id gets the title\'s own slug', async () => {
  const answer = await loadGames(async () => ({
    ok: true,
    json: async () => ({
      data: { games: [{ name: "Marvel's Spider-Man 2" }] },
    }),
  }));
  assert.deepEqual(answer.games, [{ id: 'marvel-s-spider-man-2', title: "Marvel's Spider-Man 2" }]);
  assert.equal(answer.total, 1);
  assert.equal(slug("Marvel's Spider-Man 2"), 'marvel-s-spider-man-2');
});

test('a server that does not answer is an error, not an empty game list', async () => {
  const answer = await loadGames(async () => ({ ok: false, json: async () => ({}) }));
  assert.deepEqual(answer, { ok: false, games: [], total: 0, error: 'status' });
});

test('an archive with no games array says its shape was wrong', async () => {
  const answer = await loadGames(async () => ({ ok: true, json: async () => ({ data: {} }) }));
  assert.deepEqual(answer, { ok: false, games: [], total: 0, error: 'shape' });
});

test('a network failure is reported, never filled in', async () => {
  const answer = await loadGames(async () => {
    throw new Error('offline');
  });
  assert.deepEqual(answer, { ok: false, games: [], total: 0, error: 'network' });
});
