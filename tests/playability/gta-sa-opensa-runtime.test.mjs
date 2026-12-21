// The OpenSA runtime of AIGAMERIA's Game Player: GTA San Andreas is framed
// from the OpenSA browser build, and inside it the visitor picks their own
// installed game folder (files never leave the device).
//
// Run with: node --test tests/playability/gta-sa-opensa-runtime.test.mjs

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  OPENSA,
  isGtaSa,
  opensaRuntimeFor,
  rememberOpensaSession,
  savedOpensaSession,
} from '../../apps/web/game-player/gta-sa-opensa.js';
import { gameRuntime } from '../../apps/web/game-player/runtime.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const runtimeSource = readFileSync(
  join(root, 'apps/web/game-player/runtime.js'),
  'utf8'
);

describe('isGtaSa', () => {
  describe('negative cases', () => {
    it('is false for no game', () => {
      assert.equal(isGtaSa(null), false);
      assert.equal(isGtaSa(undefined), false);
    });

    it('is false for another GTA game', () => {
      assert.equal(isGtaSa({ id: 'gta-vice-city', title: 'GTA Vice City' }), false);
    });
  });

  describe('positive cases', () => {
    it('is true for the archive id', () => {
      assert.equal(isGtaSa({ id: 'gta-san-andreas' }), true);
    });

    it('is true for the title and for an alias', () => {
      assert.equal(isGtaSa({ id: 'some-id', title: 'GTA San Andreas' }), true);
      assert.equal(isGtaSa({ id: 'some-id', aliases: ['gta-san-andreas'] }), true);
    });
  });
});

describe('opensaRuntimeFor', () => {
  describe('negative cases', () => {
    it('returns null for another game, so the archive answer stands', () => {
      assert.equal(opensaRuntimeFor({ id: 'gta-vice-city' }), null);
    });
  });

  describe('positive cases', () => {
    it('frames the OpenSA build for GTA San Andreas', () => {
      const info = opensaRuntimeFor({ id: 'gta-san-andreas', title: 'GTA San Andreas' });
      assert.equal(info.kind, 'native');
      assert.equal(info.runtime, 'opensa');
      assert.equal(info.launchUrl, OPENSA.launchUrl);
      assert.equal(info.embeddable, true);
      assert.equal(info.license, 'AGPL-3.0');
      assert.ok(info.label.includes('OpenSA'));
    });

    it('says the visitor brings their own files and the picker needs Chromium', () => {
      const info = opensaRuntimeFor({ id: 'gta-san-andreas' });
      const text = info.limitations.join(' ');
      assert.ok(text.includes('your own legally owned GTA San Andreas folder'));
      assert.ok(text.includes('never uploaded'));
      assert.ok(text.includes('File System Access API'));
    });
  });
});

describe('gameRuntime', () => {
  describe('negative cases', () => {
    it('keeps a game the probes did not verify as not playable', () => {
      const info = gameRuntime({ id: 'not-a-probed-game', title: 'Not Probed' });
      assert.equal(info.kind, 'not-playable');
      assert.equal(info.embeddable, false);
    });
  });

  describe('positive cases', () => {
    it('plays GTA San Andreas in AIGAMERIA through OpenSA', () => {
      const info = gameRuntime({ id: 'gta-san-andreas', title: 'GTA San Andreas' });
      assert.equal(info.kind, 'native');
      assert.equal(info.runtime, 'opensa');
      assert.equal(info.launchUrl, OPENSA.launchUrl);
      assert.equal(info.embeddable, true);
    });
  });
});

describe('the runtime wiring', () => {
  describe('negative cases', () => {
    it('does not read the game folder in AIGAMERIA itself', () => {
      assert.ok(!runtimeSource.includes('showDirectoryPicker'));
    });
  });

  describe('positive cases', () => {
    it('checks OpenSA before the inner-runtime probe', () => {
      assert.ok(runtimeSource.includes('opensaRuntimeFor(game)'));
      assert.ok(runtimeSource.indexOf('opensaRuntimeFor(game)') < runtimeSource.indexOf('innerStatus('));
    });

    it('shows the OpenSA folder hint inside the frame and records the session', () => {
      assert.ok(runtimeSource.includes('OPENSA.notice'));
      assert.ok(runtimeSource.includes('rememberOpensaSession()'));
    });
  });
});

describe('rememberOpensaSession', () => {
  describe('negative cases', () => {
    it('returns null and never throws when storage is missing', () => {
      assert.equal(savedOpensaSession(), null);
      assert.doesNotThrow(() => rememberOpensaSession());
    });
  });

  describe('positive cases', () => {
    it('saves and reads back the runtime that last ran', () => {
      const store = new Map();
      globalThis.localStorage = {
        getItem: (key) => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => store.set(key, value),
      };
      try {
        const saved = rememberOpensaSession('2026-12-21T00:00:00.000Z');
        assert.equal(saved.runtime, 'opensa');
        assert.deepEqual(savedOpensaSession(), saved);
      } finally {
        delete globalThis.localStorage;
      }
    });
  });
});
