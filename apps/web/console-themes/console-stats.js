// The library statistics screen shared by every console: a full-screen dark
// screen in the console's own accent with the library count, games played,
// saves stored, a small bar row of the genres present and the last five
// games played with their dates. S or a Stats button opens it; Esc or Back
// closes it. Counts come from the console's own games and what is stored
// locally on the device.

import { recentIds, playedAt } from '../game-library/library.js';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

function formatDate(at) {
  if (!at) return 'Recently played';
  const date = new Date(at);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.toLocaleDateString()} ${hours}:${minutes}`;
}

export function createStats({ host, entry, games, covers, canOpen, onOpen, onClose, openOnPad = true }) {
  let open = false;
  let destroyed = false;

  const el = document.createElement('div');
  el.className = 'console-stats';
  el.hidden = true;
  el.style.setProperty('--cs-accent', entry.accent || '#6fd4ff');
  el.innerHTML = `
    <div class="cs-backdrop" data-cs="close"></div>
    <section class="cs-panel" role="dialog" aria-modal="true" aria-label="Library statistics" tabindex="-1">
      <header class="cs-head">
        <div>
          <h2>Library Stats</h2>
          <p class="cs-sub">${esc(entry.name)}</p>
        </div>
        <button class="cs-close" type="button" data-cs="close" aria-label="Close statistics">Esc</button>
      </header>
      <div class="cs-numbers">
        <div class="cs-num"><b class="cs-count-games">0</b><span>Games in library</span></div>
        <div class="cs-num"><b class="cs-count-played">0</b><span>Games played</span></div>
        <div class="cs-num"><b class="cs-count-saves">0</b><span>Saves stored</span></div>
      </div>
      <div class="cs-section">
        <h3>Genres present</h3>
        <div class="cs-genres"></div>
      </div>
      <div class="cs-section">
        <h3>Last five played</h3>
        <ol class="cs-recent"></ol>
        <p class="cs-empty" hidden>No games played on this console yet.</p>
      </div>
    </section>`;
  host.appendChild(el);

  const panel = el.querySelector('.cs-panel');
  const gamesCountEl = el.querySelector('.cs-count-games');
  const playedCountEl = el.querySelector('.cs-count-played');
  const savesCountEl = el.querySelector('.cs-count-saves');
  const genresEl = el.querySelector('.cs-genres');
  const recentEl = el.querySelector('.cs-recent');
  const emptyEl = el.querySelector('.cs-empty');

  function countSaves() {
    const prefix = `aigameria.console.save.${entry.id}.`;
    let total = 0;
    try {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith(prefix)) total += 1;
      }
    } catch (error) {
      total = 0;
    }
    return total;
  }

  function genreRows() {
    const counts = new Map();
    games.forEach((game) => {
      const genre = String(game.genre || 'Other').trim() || 'Other';
      counts.set(genre, (counts.get(genre) || 0) + 1);
    });
    const rows = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const max = rows.reduce((top, [, count]) => Math.max(top, count), 1);
    return rows
      .map(
        ([genre, count]) =>
          `<div class="cs-genre"><span class="cs-genre-name">${esc(genre)}</span><span class="cs-bar"><i style="width:${Math.round((count / max) * 100)}%"></i></span><span class="cs-genre-count">${count}</span></div>`
      )
      .join('');
  }

  function recentRows() {
    const ids = recentIds(entry.id).slice(0, 5);
    return ids
      .map((id) => {
        const game = games.find((item) => item.id === id);
        if (!game) return '';
        return `<li class="cs-recent-row"><img class="cs-thumb" src="${covers.get(game.id) || ''}" alt="" draggable="false"><span class="cs-recent-text"><strong>${esc(game.title)}</strong><em>${esc(formatDate(playedAt(entry.id, id)))}</em></span></li>`;
      })
      .join('');
  }

  function render() {
    const played = recentIds(entry.id);
    gamesCountEl.textContent = String(games.length);
    playedCountEl.textContent = String(played.length);
    savesCountEl.textContent = String(countSaves());
    genresEl.innerHTML = genreRows();
    const recent = recentRows();
    recentEl.innerHTML = recent;
    emptyEl.hidden = recent.length > 0;
  }

  function openStats() {
    if (destroyed || open || !games.length) return false;
    if (typeof canOpen === 'function' && !canOpen()) return false;
    render();
    open = true;
    el.hidden = false;
    host.classList.add('cs-open');
    if (typeof onOpen === 'function') onOpen();
    window.setTimeout(() => {
      if (!open) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
    return true;
  }

  function close(options = {}) {
    if (destroyed || !open) return;
    open = false;
    el.hidden = true;
    host.classList.remove('cs-open');
    if (options.notify !== false && typeof onClose === 'function') onClose();
  }

  function handlePad(name) {
    if (destroyed) return false;
    if (!host.isConnected) {
      destroy();
      return false;
    }
    if (!open) {
      if (!openOnPad || name !== 'lb') return false;
      return openStats();
    }
    if (name === 'b' || name === 'back' || name === 'start' || name === 'a') close();
    return true;
  }

  function onKeyDown(event) {
    if (destroyed) return;
    if (!host.isConnected) {
      destroy();
      return;
    }
    if (!open) {
      if ((event.key === 's' || event.key === 'S') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target;
        if (target && (/^(INPUT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable)) return;
        if (host.querySelector('.cg:not([hidden])')) return;
        if (host.querySelector('.store-shell:not([hidden])')) return;
        if (openStats()) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
      return;
    }
    const key = event.key;
    if (key === 'Escape' || key === 'Backspace') {
      event.preventDefault();
      close();
    }
    event.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDown, true);

  el.addEventListener('click', (event) => {
    const target = event.target && event.target.closest ? event.target.closest('[data-cs="close"]') : null;
    if (target) close();
  });

  host.addEventListener('click', (event) => {
    if (destroyed || !event.target || !event.target.closest) return;
    if (event.target.closest('[data-act="stats"]')) {
      event.preventDefault();
      openStats();
    }
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    open = false;
    window.removeEventListener('keydown', onKeyDown, true);
    el.remove();
  }

  return {
    open: openStats,
    close,
    handlePad,
    destroy,
    get isOpen() {
      return open;
    },
  };
}
