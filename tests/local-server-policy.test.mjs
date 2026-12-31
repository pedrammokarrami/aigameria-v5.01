// The policy of the in-browser local server, as one runnable check.
//
// Run with: node --test tests/local-server-policy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../apps/web/petros-local/policy.js', import.meta.url), 'utf8');
// The script runs in this same realm, so the lists and maps it builds are the
// ones this check compares against: a context of its own would give every
// object a prototype the assertions do not know.
vm.runInThisContext(source, { filename: 'apps/web/petros-local/policy.js' });
const policy = globalThis.PetrosLocalPolicy;

const NOW = 1_800_000_000_000;

test('the AI Petros API answers first and the keyless backends follow it', () => {
  const ids = policy.UPSTREAMS.map((one) => one.id);
  assert.deepEqual(ids, ['petros', 'pollinations', 'grex']);
  assert.equal(policy.UPSTREAMS[0].url, 'https://aipetros.xyz/v1/chat/completions');
  assert.equal(policy.UPSTREAMS[0].model, 'petros-auto');
  assert.equal(policy.UPSTREAMS[1].extra.private, true);
});

test('a limit is a rate limit, no balance or no permission', () => {
  assert.equal(policy.isLimit(429), true);
  assert.equal(policy.isLimit(402), true);
  assert.equal(policy.isLimit(403), true);
  assert.equal(policy.isLimit(400), false);
  assert.equal(policy.isLimit(404), false);
  assert.equal(policy.isLimit(500), false);
  assert.equal(policy.isLimit(0), false);
});

test('how long an upstream rests after each answer', () => {
  assert.equal(policy.restMsFor(429, 0), 60_000);
  assert.equal(policy.restMsFor(402, 0), 60_000);
  assert.equal(policy.restMsFor(429, '5'), 5_000);
  assert.equal(policy.restMsFor(429, '7200'), 3_600_000);
  assert.equal(policy.restMsFor(500, 0), 15_000);
  assert.equal(policy.restMsFor(0, 0), 5_000);
});

test('every upstream is always in the order, the resting ones last', () => {
  const order = (rests) => policy.order(rests, NOW).map((one) => one.id);
  assert.deepEqual(order({}), ['petros', 'pollinations', 'grex']);
  assert.deepEqual(order({ petros: NOW + 60_000 }), ['pollinations', 'grex', 'petros']);
  // A rest that has run out is not a rest any more.
  assert.deepEqual(order({ petros: NOW - 1 }), ['petros', 'pollinations', 'grex']);
  // All resting: all three are still asked, the one that rested longest ago first.
  assert.deepEqual(
    order({ petros: NOW + 30_000, pollinations: NOW + 5_000, grex: NOW + 20_000 }),
    ['pollinations', 'grex', 'petros'],
  );
});

test('a rest is recorded and cleared for one upstream only', () => {
  const before = { pollinations: NOW + 1000 };
  const after = policy.restFor(before, 'petros', NOW + 5000);
  assert.deepEqual(after, { pollinations: NOW + 1000, petros: NOW + 5000 });
  assert.deepEqual(policy.restFor(after, 'petros', 0), { pollinations: NOW + 1000 });
  assert.deepEqual(before, { pollinations: NOW + 1000 });
});

test('when every upstream has rested the pool starts again from the top', () => {
  const rested = { petros: NOW + 60_000, pollinations: NOW + 60_000, grex: NOW + 60_000 };
  assert.equal(policy.allResting(rested, NOW), true);
  assert.equal(policy.allResting({ petros: NOW + 60_000 }, NOW), false);
  const fresh = policy.restart();
  assert.deepEqual(fresh, {});
  assert.equal(policy.allResting(fresh, NOW), false);
});

test('the local server lists the automatic model and each pinned one', () => {
  const models = policy.modelCatalog().map((one) => one.id);
  assert.equal(models[0], 'petros-auto');
  assert.ok(models.includes('openai-fast'));
  assert.ok(models.includes('deepseek/deepseek-v4:free'));
});

test('the service worker loads this same policy', () => {
  const worker = readFileSync(new URL('../apps/web/petros-local/sw.js', import.meta.url), 'utf8');
  assert.ok(worker.includes("importScripts('./policy.js')"));
});
