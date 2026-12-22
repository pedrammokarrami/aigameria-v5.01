import test from 'node:test';
import assert from 'node:assert/strict';

import {
  consoleSystemFor,
  parseSaveKey,
  consoleSaveRecords,
  deleteConsoleSave,
  copyConsoleSave,
  readConsoleProfile,
  writeConsoleProfile,
  consoleSettings,
  setConsoleSetting,
} from '../apps/web/console-themes/console-system.js';

function fakeStorage() {
  const data = new Map();
  return {
    data,
    get length() { return data.size; },
    key(index) { return Array.from(data.keys())[index] || null; },
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(String(key), String(value)); },
    removeItem(key) { data.delete(String(key)); },
    clear() { data.clear(); },
  };
}

test('console system rows match the real console vocabulary', () => {
  const ps1 = consoleSystemFor({ id: 'ps1', name: 'PlayStation' });
  assert.deepEqual(ps1.media, ['CD Player']);
  assert.ok(ps1.settings.includes('Memory Card'));
  assert.equal(ps1.storageLabel, 'Memory Card');

  const ps2 = consoleSystemFor({ id: 'ps2', name: 'PlayStation 2' });
  assert.deepEqual(ps2.media, []);
  assert.ok(ps2.settings.includes('Screen Size'));
  assert.equal(ps2.storageLabel, 'Memory Card');

  const c64 = consoleSystemFor({ id: 'c64', name: 'Commodore 64' });
  assert.deepEqual(c64.media, []);
  assert.deepEqual(c64.settings, []);
  assert.equal(c64.storageLabel, 'Disk');

  const unknown = consoleSystemFor({ id: 'not-a-console', name: 'Unknown' });
  assert.equal(unknown.hasMediaRows, false);
  assert.equal(unknown.hasSettingsRows, false);
  assert.equal(unknown.storageLabel, 'Save Data');
});

test('save keys keep dotted game ids and slots', () => {
  assert.deepEqual(parseSaveKey('aigameria.console.save.ps2.my.game.2'), {
    consoleId: 'ps2', gameId: 'my.game', slot: 2,
  });
  assert.deepEqual(parseSaveKey('aigameria.console.save.switch.a.b.c.3'), {
    consoleId: 'switch', gameId: 'a.b.c', slot: 3,
  });
  assert.equal(parseSaveKey('aigameria.console.save.ps2.missing-slot'), null);
});

test('profile and system options persist locally with honest bounds', () => {
  const storage = fakeStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });

  const longName = 'x'.repeat(40);
  writeConsoleProfile('ps2', { name: longName, avatar: 'star' });
  assert.deepEqual(readConsoleProfile('ps2'), { name: 'x'.repeat(32), avatar: 'star' });

  writeConsoleProfile('ps2', { name: 'Player One', avatar: 'unknown-avatar' });
  assert.deepEqual(readConsoleProfile('ps2'), { name: 'Player One', avatar: 'star' });

  const labels = ['Sound', 'Memory Card'];
  assert.deepEqual(consoleSettings('ps2', labels), { Sound: false, 'Memory Card': false });
  setConsoleSetting('ps2', 'Sound', true, labels);
  assert.deepEqual(consoleSettings('ps2', labels), { Sound: true, 'Memory Card': false });
  assert.deepEqual(consoleSettings('ps2', labels), { Sound: true, 'Memory Card': false });
});

test('console saves are the real player slots: list, copy and delete', () => {
  const storage = fakeStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  const games = [
    { id: 'my.game', title: 'Dotted Game' },
    { id: 'other', title: 'Other Game' },
  ];
  storage.setItem('aigameria.console.save.ps2.my.game.1', JSON.stringify({ savedAt: 1000, state: { level: 2 } }));
  storage.setItem('aigameria.console.save.ps2.other.2', JSON.stringify({ savedAt: 2000, state: { level: 4 } }));
  storage.setItem('aigameria.console.save.ps3.other.1', JSON.stringify({ savedAt: 3000, state: { level: 9 } }));

  const rows = consoleSaveRecords('ps2', games);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].title, 'Other Game');
  assert.equal(rows[0].slot, 2);
  assert.equal(rows[1].gameId, 'my.game');
  assert.equal(rows[1].slot, 1);
  assert.equal(rows[1].valid, true);

  assert.equal(copyConsoleSave('ps2', 'my.game', 1, 3), true);
  assert.deepEqual(JSON.parse(storage.getItem('aigameria.console.save.ps2.my.game.3')).state, { level: 2 });

  assert.equal(deleteConsoleSave('aigameria.console.save.ps2.other.2'), true);
  assert.equal(storage.getItem('aigameria.console.save.ps2.other.2'), null);
  assert.equal(consoleSaveRecords('ps2', games).length, 2);
  assert.ok(storage.getItem('aigameria.console.save.ps3.other.1'), 'another console save is untouched');
});
