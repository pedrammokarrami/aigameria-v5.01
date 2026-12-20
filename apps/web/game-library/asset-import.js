// The standard Import path of the Console TV: the visitor brings the game
// files of the copy they own, the game's own requirement is validated and the
// files stay in this browser only (asset-vault.js). Nothing is downloaded,
// nothing is uploaded and no game is called playable by importing: the import
// prepares the files the browser port boots.
//
// Two screens share it:
//   openImportShelf   the games that are not playable yet but have a port that
//                     boots the visitor's own files (they are hidden from the
//                     showable catalog by the audit),
//   openImportDialog  one game: what it needs, the chosen files, the check,
//                     Save to this device and Remove.

import { assetRequirementFor } from './asset-requirements.js';
import {
  validateImport,
  saveImportedFiles,
  importedSummaries,
  removeImported,
} from './asset-vault.js';

const cache = new Map();
const watchers = new Set();
let syncing = null;

export function syncImported() {
  if (syncing) return syncing;
  syncing = (async () => {
    try {
      const all = await importedSummaries();
      const games = Array.isArray(all && all.games) ? all.games : [];
      const seen = new Set();
      for (const record of games) {
        if (!record || !record.gameId) continue;
        seen.add(record.gameId);
        cache.set(record.gameId, record);
      }
      for (const key of Array.from(cache.keys())) {
        if (!seen.has(key)) cache.delete(key);
      }
    } catch (error) {
      /* a browser without a vault keeps the cache it had */
    }
    syncing = null;
    for (const watcher of Array.from(watchers)) {
      try {
        watcher();
      } catch (error) {
        /* one watcher failing never stops the others */
      }
    }
    return cache;
  })();
  return syncing;
}

export function importedOf(gameId) {
  return cache.get(String(gameId === null || gameId === undefined ? '' : gameId)) || null;
}

export function importedNote(gameId) {
  const record = importedOf(gameId);
  if (!record) return '';
  const count = Array.isArray(record.files) ? record.files.length : 0;
  const mb = Math.max(0.1, Math.round(((Number(record.totalBytes) || 0) / 1048576) * 10) / 10);
  return `${count} file(s), ${mb} MB on this device`;
}

export function watchImported(handler) {
  watchers.add(handler);
  return () => watchers.delete(handler);
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('aigameria:assets', () => {
    syncImported();
  });
}

function esc(value) {
  return String(value === null || value === undefined ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function overlay(className) {
  const root = document.createElement('div');
  root.className = `ai-overlay ${className || ''}`.trim();
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  return root;
}
function closeOnEscape(root, close) {
  const onKey = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };
  document.addEventListener('keydown', onKey, true);
  return () => document.removeEventListener('keydown', onKey, true);
}
function readFiles(input) {
  const out = [];
  const files = input && input.files ? Array.from(input.files) : [];
  for (const file of files) out.push(file);
  return out;
}

// One game's import dialog.
export function openImportDialog({ game, onClose, onPlay }) {
  const id = String((game && game.id) || '');
  const requirement = (game && game.requirement) || assetRequirementFor(id);
  const root = overlay('ai-dialog');
  const title = (game && game.title) || id;
  const items = Array.isArray(requirement && requirement.requires) ? requirement.requires : [];
  let chosen = [];
  let stopEscape = null;
  const existing = importedOf(id);

  root.innerHTML =
    '<div class="ai-sheet" role="document">' +
    '<header class="ai-head"><strong>' + esc(title) + '</strong>' +
    '<span class="ai-meta">' + esc(requirement ? `${requirement.engine || 'port'} · ${requirement.platform || 'platform'}` : 'no file requirement') + '</span>' +
    '<button class="ai-x" type="button" data-ai-close aria-label="Close">×</button></header>' +
    '<div class="ai-body">' +
    (requirement ? '<p class="ai-note">' + esc(requirement.legal || '') + '</p>' : '') +
    (items.length
      ? '<ul class="ai-needs">' + items.map((item) =>
          '<li data-need="' + esc(item.id) + '"><strong>' + esc(item.kind === 'bios' ? 'BIOS' : 'Game files') + '</strong> — ' + esc(item.label || item.id) +
          (Array.isArray(item.formats) && item.formats.length ? '<span class="ai-formats">' + esc(item.formats.join(' ')) + '</span>' : '') + '</li>'
        ).join('') + '</ul>'
      : '<p class="ai-note">' + esc((requirement && requirement.note) || 'No file requirement is recorded for this port.') + '</p>') +
    '<p class="ai-have" data-ai-have>' + (existing ? 'On this device now: ' + esc(importedNote(id)) : 'No files imported for this game yet.') + '</p>' +
    (items.length
      ? '<div class="ai-drop" data-ai-drop>' +
        '<p>Choose the files from the copy you own, or drop them here.</p>' +
        '<div class="ai-actions">' +
        '<button type="button" class="ai-btn" data-ai-pick="files">Choose files</button>' +
        '<button type="button" class="ai-btn" data-ai-pick="folder">Choose a folder</button>' +
        '</div>' +
        '<input type="file" data-ai-input="files" multiple hidden>' +
        '<input type="file" data-ai-input="folder" webkitdirectory multiple hidden>' +
        '</div>' +
        '<p class="ai-result" data-ai-result role="status" aria-live="polite"></p>' +
        '<div class="ai-actions ai-foot">' +
        (game && game.playable ? '<button type="button" class="ai-btn ai-play" data-ai-play>Play from this device</button>' : '') +
        '<button type="button" class="ai-btn ai-save" data-ai-save disabled>Save to this device</button>' +
        '<button type="button" class="ai-btn ai-remove" data-ai-remove' + (existing ? '' : ' hidden') + '>Remove imported files</button>' +
        '</div>'
      : '') +
    '</div></div>';

  const result = root.querySelector('[data-ai-result]');
  const save = root.querySelector('[data-ai-save]');
  const remove = root.querySelector('[data-ai-remove]');
  const have = root.querySelector('[data-ai-have]');
  const needs = Array.from(root.querySelectorAll('[data-need]'));

  function paint(validation) {
    if (!result) return;
    if (!validation) {
      result.textContent = '';
      return;
    }
    const okItems = new Set(validation.satisfied);
    for (const li of needs) li.classList.toggle('is-ok', okItems.has(li.getAttribute('data-need')));
    if (validation.ok) {
      result.textContent = `Ready: ${validation.files.length} file(s), ${Math.max(0.1, Math.round((validation.totalBytes / 1048576) * 10) / 10)} MB. Every required file is there.`;
      result.className = 'ai-result is-ok';
    } else {
      const missing = validation.missing.map((one) => one.label).join(' · ');
      result.textContent = `Missing: ${missing}. Unused: ${validation.unused.length}.`;
      result.className = 'ai-result is-missing';
    }
    if (save) save.disabled = !validation.ok;
  }

  function choose(files) {
    chosen = files;
    paint(validateImport(requirement || { requires: [] }, chosen));
  }

  function close() {
    if (stopEscape) stopEscape();
    if (root.parentNode) root.parentNode.removeChild(root);
    if (typeof onClose === 'function') onClose(false);
  }

  root.addEventListener('click', async (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-ai-close]') || target === root) {
      close();
      return;
    }
    const pick = target.closest('[data-ai-pick]');
    if (pick) {
      const input = root.querySelector(`[data-ai-input="${pick.getAttribute('data-ai-pick')}"]`);
      if (input) input.click();
      return;
    }
    if (target.closest('[data-ai-play]')) {
      if (typeof onPlay !== 'function' || !game) return;
      if (stopEscape) stopEscape();
      if (root.parentNode) root.parentNode.removeChild(root);
      onPlay(game);
      return;
    }
    if (target.closest('[data-ai-save]')) {
      if (!chosen.length) return;
      if (save) save.disabled = true;
      if (result) result.textContent = 'Saving to this device…';
      try {
        await saveImportedFiles(id, chosen, requirement);
        await syncImported();
        if (have) have.textContent = 'On this device now: ' + importedNote(id);
        if (result) result.textContent = 'Saved to this device.';
        if (stopEscape) stopEscape();
        if (root.parentNode) root.parentNode.removeChild(root);
        if (typeof onClose === 'function') onClose(true);
      } catch (error) {
        if (result) result.textContent = String((error && error.message) || error);
        if (save) save.disabled = false;
      }
      return;
    }
    if (target.closest('[data-ai-remove]')) {
      await removeImported(id);
      await syncImported();
      chosen = [];
      if (have) have.textContent = 'No files imported for this game yet.';
      if (result) result.textContent = 'The imported files were removed from this device.';
      if (remove) remove.hidden = true;
      if (save) save.disabled = true;
      if (typeof onClose === 'function') onClose(true);
    }
  });
  root.addEventListener('change', (event) => {
    const input = event.target;
    if (input && input.matches && input.matches('[data-ai-input]')) choose(readFiles(input));
  });
  root.addEventListener('dragover', (event) => {
    if (event.target && event.target.closest && event.target.closest('[data-ai-drop]')) {
      event.preventDefault();
      root.querySelector('[data-ai-drop]').classList.add('is-over');
    }
  });
  root.addEventListener('dragleave', (event) => {
    if (event.target && event.target.closest && event.target.closest('[data-ai-drop]')) {
      root.querySelector('[data-ai-drop]').classList.remove('is-over');
    }
  });
  root.addEventListener('drop', (event) => {
    if (event.target && event.target.closest && event.target.closest('[data-ai-drop]')) {
      event.preventDefault();
      root.querySelector('[data-ai-drop]').classList.remove('is-over');
      const files = event.dataTransfer && event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
      choose(files);
    }
  });

  document.body.appendChild(root);
  stopEscape = closeOnEscape(root, close);
  syncImported().then(() => {
    const record = importedOf(id);
    if (record && have) have.textContent = 'On this device now: ' + importedNote(id);
    if (remove) remove.hidden = !record;
  });
  return { close, root };
}

// The games the audit hid that a browser port boots the visitor's own files
// for: each one's import dialog is one click away.
export function openImportShelf({ games, onClose, onPlay }) {
  const root = overlay('ai-shelf');
  let query = '';
  const available = Array.isArray(games) ? games : [];

  root.innerHTML =
    '<div class="ai-sheet" role="document">' +
    '<header class="ai-head"><strong>Import game files</strong>' +
    '<span class="ai-meta">the games that boot the copy you own</span>' +
    '<button class="ai-x" type="button" data-ai-close aria-label="Close">×</button></header>' +
    '<div class="ai-body">' +
    '<p class="ai-note">These games are not playable inside AIGAMERIA yet: their browser port boots the game files of the copy you own. Bring those files here and they stay in this browser only. Importing a file never makes a game playable by itself.</p>' +
    '<label class="ai-find"><input type="search" data-ai-search placeholder="Search the games that need your files" aria-label="Search the games that need your files"></label>' +
    '<div class="ai-list" data-ai-list role="list"></div>' +
    '</div></div>';

  const list = root.querySelector('[data-ai-list]');
  const search = root.querySelector('[data-ai-search]');
  let stopEscape = null;

  function paint() {
    const needle = query.trim().toLowerCase();
    const rows = available.filter((game) => !needle || `${game.title || ''} ${game.id || ''} ${game.console || ''}`.toLowerCase().includes(needle));
    if (!rows.length) {
      list.innerHTML = '<p class="ai-none">No game that needs your files matches that search.</p>';
      return;
    }
    list.innerHTML = rows.map((game) => {
      const record = importedOf(game.id);
      return (
        '<button class="ai-row" type="button" data-ai-open="' + esc(game.id) + '" role="listitem">' +
        '<span class="ai-row-title">' + esc(game.title || game.id) + '</span>' +
        '<span class="ai-row-meta">' + esc(game.console || '') + ' · ' + esc((record ? 'imported: ' + importedNote(game.id) : (game.need || 'needs your files'))) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function close() {
    if (stopEscape) stopEscape();
    if (root.parentNode) root.parentNode.removeChild(root);
    if (typeof onClose === 'function') onClose();
  }

  root.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-ai-close]') || target === root) {
      close();
      return;
    }
    const row = target.closest('[data-ai-open]');
    if (!row) return;
    const game = available.find((one) => one.id === row.getAttribute('data-ai-open'));
    if (!game) return;
    openImportDialog({
      game,
      onClose: () => {
        paint();
      },
      onPlay: (chosenGame) => {
        close();
        if (typeof onPlay === 'function') onPlay(chosenGame);
      },
    });
  });
  if (search) {
    search.addEventListener('input', () => {
      query = String(search.value || '');
      paint();
    });
  }
  document.body.appendChild(root);
  stopEscape = closeOnEscape(root, close);
  syncImported().then(paint);
  paint();
  return { close, root };
}
