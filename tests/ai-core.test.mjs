import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const FEATURES = [
  'universal_search', 'coach', 'social', 'arena', 'console',
  'game_sub', 'profile', 'finance', 'creator',
];

test('the shared AI client names every capability and the central endpoints', () => {
  const client = read('apps/web/ai-core.js');
  for (const id of FEATURES) assert.ok(client.includes(id), `missing feature ${id}`);
  assert.ok(client.includes("'/ask'"));
  assert.ok(client.includes("'/stream'"));
  assert.ok(client.includes("'/features'"));
  assert.ok(client.includes('window.AigameriaAI'));
  assert.ok(client.includes('AigameriaAI.search'));
  assert.ok(!client.includes('petros-pool-key'));
});

test('every AI-facing page loads the shared client', () => {
  const pages = [
    'site/hub/index.html',
    'site/social/index.html',
    'site/game-sub/index.html',
    'apps/web/console.html',
    'apps/web/console-tv.html',
    'apps/web/console-selector.html',
  ];
  for (const page of pages) {
    assert.ok(read(page).includes('/ai/ai-core.js'), `${page} does not load the AI core client`);
  }
});

test('each section carries its real context into the AI core', () => {
  const hubSearch = read('site/hub/agc.js');
  assert.ok(hubSearch.includes('attachAI'));
  assert.ok(hubSearch.includes('universal_search'));
  assert.ok(hubSearch.includes('result.answer'));

  const social = read('site/social/app.js');
  assert.ok(social.includes("feature: 'social'"));
  assert.ok(social.includes('AigameriaAI.ask'));
  assert.ok(social.includes('roomName'));

  const account = read('site/account/account.js');
  assert.ok(account.includes("feature: feature"));
  assert.ok(account.includes('advisorContext'));
  assert.ok(account.includes('wallet: record'));
  assert.ok(account.includes('level_scores'));

  const gameSub = read('site/game-sub/src/main.js');
  assert.ok(gameSub.includes('AigameriaAI.setContext'));
  assert.ok(gameSub.includes('subtitle_line'));

  const arena = read('server/arena-adapter.js');
  assert.ok(arena.includes('/api/v1/competitions/ai'));
  assert.ok(arena.includes("feature: 'arena'"));
});
