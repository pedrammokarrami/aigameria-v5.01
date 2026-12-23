// How one game of the catalog is presented: its real status sentence, the
// files or account it asks for, its probe notes, and the honest label of its
// Play button. A game that cannot run inside AIGAMERIA is never labelled Play,
// and a partially playable one keeps the archive's own Partly playable sentence.

import { gameRuntime } from '../game-player/runtime.js';

function list(value) {
  return Array.isArray(value) ? value : [];
}

export function statusTextFor(game) {
  return String((game && game.statusText) || '').trim() || 'Not verified yet';
}

export function requirementTextFor(game) {
  if (!game) return '';
  const parts = [];
  const assetRequirements = list(game.assetRequirements).map((one) => String(one || '').trim()).filter(Boolean);
  if (assetRequirements.length) parts.push(...assetRequirements);
  const account = list(game.knownIssues)
    .map((one) => String(one || '').trim())
    .find((one) => /\bfree account\b|\baccount\b/i.test(one));
  if (account) parts.push(account);
  return parts.join(' \u00b7 ');
}

export function notesTextFor(game) {
  if (!game) return '';
  return list(game.knownIssues)
    .map((one) => String(one || '').trim())
    .filter(Boolean)
    .filter((one) => !/\bfree account\b/i.test(one))
    .join(' \u00b7 ');
}

export function playLabelFor(game, upper) {
  const info = game && typeof game === 'object' ? gameRuntime(game) : { embeddable: false };
  if (info.embeddable) return upper ? 'PLAY' : 'Play';
  return upper ? 'NOT PLAYABLE IN AIGAMERIA' : 'Not playable in AIGAMERIA';
}

// Whether the Play button must stay disabled: a game that cannot run inside
// AIGAMERIA keeps its button visible but never starts a launch.
export function playDisabledFor(game) {
  const info = game && typeof game === 'object' ? gameRuntime(game) : { embeddable: false };
  return !info.embeddable;
}
