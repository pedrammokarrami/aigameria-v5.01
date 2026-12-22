import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { escapeRegex, titlePattern, embeddedConsoleMessage, embeddedPageErrorUrl } =
  require('./harness-helpers.cjs');

const BASE = 'http://127.0.0.1:4199';

test('a game title is cut before escaping, so a parenthesis never breaks the expression', () => {
  // The archived title that made the old escape-then-cut expression invalid:
  // its parenthesis sits on the forty-character cut.
  const title = 'Age of Empires II HD (Conquerors Trial Edition)';
  assert.equal(title.length > 40, true);
  const pattern = titlePattern(title);
  assert.equal(pattern instanceof RegExp, true);
  assert.equal(pattern.test(title), true);
  assert.equal(pattern.test(title.slice(0, 40)), true);
});

test('a title pattern matches the first forty characters of a long title', () => {
  const title = 'A Game With A Very Long Title That Keeps Going Past The Limit';
  const pattern = titlePattern(title);
  assert.equal(pattern.test(title.slice(0, 40)), true);
  assert.equal(pattern.test(title), true);
});

test('regular expression characters in a title stay escaped', () => {
  const pattern = titlePattern('C++ [Beta] (v1.0)?');
  assert.equal(pattern.test('C++ [Beta] (v1.0)?'), true);
  assert.equal(pattern.test('C Beta v10'), false);
  assert.equal(escapeRegex('a.b'), 'a\\.b');
});

test('an empty title still gives a valid, empty-matching pattern', () => {
  const pattern = titlePattern('');
  assert.equal(pattern.test(''), true);
  assert.equal(pattern.test('any title'), true);
});

test('a console message from an embedded page is not an AIGAMERIA page error', () => {
  assert.equal(embeddedConsoleMessage('https://example.org/game/', 'error', BASE), true);
  assert.equal(embeddedConsoleMessage(BASE + '/console-tv.html', 'Failed to load resource', BASE), false);
});

test('a framing refusal reported by the browser is the embedded page message', () => {
  const text = "Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: \"frame-ancestors 'none'\".";
  assert.equal(embeddedConsoleMessage('', text, BASE), true);
  assert.equal(embeddedConsoleMessage(BASE + '/console-tv.html', 'Uncaught error in console-tv.html', BASE), false);
});

test('a permissions policy violation about unload is the embedded page message', () => {
  assert.equal(
    embeddedConsoleMessage('', 'Permissions policy violation: unload is not allowed in this document.', BASE),
    true
  );
  assert.equal(
    embeddedConsoleMessage('', 'Permissions policy violation: gamepad is not allowed.', BASE),
    false
  );
});

test('an exception thrown by an embedded game script is the game error', () => {
  const stack = 'ReferenceError: register_plugin is not defined\n    at https://example.org/game/js/plugin.js:3:10';
  const url = embeddedPageErrorUrl(stack, BASE);
  assert.equal(url.startsWith('https://example.org/game/js/plugin.js'), true);
});

test('an exception thrown by AIGAMERIA own script stays a page error', () => {
  const stack = 'TypeError: x is not a function\n    at http://127.0.0.1:4199/console-tv.html:12:5';
  assert.equal(embeddedPageErrorUrl(stack, BASE), '');
});

test('an exception naming both an own and an embedded script stays a page error', () => {
  const stack = [
    'Error: mixed',
    '    at http://127.0.0.1:4199/console-tv.html:12:5',
    '    at https://example.org/game/js/plugin.js:3:10',
  ].join('\n');
  assert.equal(embeddedPageErrorUrl(stack, BASE), '');
});

test('an exception with no script URL stays a page error', () => {
  assert.equal(embeddedPageErrorUrl('Vl', BASE), '');
  assert.equal(embeddedPageErrorUrl('', BASE), '');
  assert.equal(embeddedPageErrorUrl(undefined, BASE), '');
});
