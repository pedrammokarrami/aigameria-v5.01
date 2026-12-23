'use strict';

// Pure helpers for the Phase 7 runtime audit's own classification. They have no
// Playwright dependency, so their regression tests run without a browser.

// Escapes a regular expression. A game's title is cut before it is escaped: an
// escaped character cut in half makes an invalid expression.
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// The regular expression that finds a game's button in a console home.
function titlePattern(title) {
  return new RegExp(escapeRegex(String(title || '').slice(0, 40)), 'i');
}

// An embedded game page and its own frames are another site: the console
// messages they log are the game's, not errors of AIGAMERIA's page. A framing
// refusal and a permissions-policy violation about unload are reported about a
// page the game embeds, not about AIGAMERIA.
function embeddedConsoleMessage(url, text, base) {
  const where = String(url || '');
  const words = String(text || '');
  return Boolean(where && !where.startsWith(base)) ||
    (/Permissions policy violation/i.test(words) && /unload/i.test(words)) ||
    (/Framing '/i.test(words) && /Content Security Policy/i.test(words));
}

// An exception thrown by an embedded game page's own script is the game's
// error, not AIGAMERIA's: its stack names the external script URL. Returns
// that URL, or an empty string when the exception stays a page error.
function embeddedPageErrorUrl(stack, base) {
  const urls = String(stack || '').match(/https?:\/\/[^\s)]+/g) || [];
  const own = urls.some((one) => one.startsWith(base));
  const foreign = urls.find((one) => !one.startsWith(base));
  return !own && foreign ? foreign : '';
}

module.exports = { escapeRegex, titlePattern, embeddedConsoleMessage, embeddedPageErrorUrl };
