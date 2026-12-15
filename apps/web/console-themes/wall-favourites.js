// The wall's Favourites card: up to six favoured games as cover chips with
// their console pill, the highlighted chip's title shown below, and Enter
// (or a tap) powering that console on straight into the game.

import { favouriteList } from '../game-library/favourites.js';
import { gameById } from '../game-library/library.js';
import { coverFor } from '../game-library/cover-art.js';
import { escapeHtml } from '../console-catalog/logos.js';

export function createWallFavourites({ root, entries, onPick }) {
  const section = root.querySelector('.stage-favourites');
  const row = root.querySelector('.stage-fav-row');
  const title = root.querySelector('.stage-fav-title');
  let items = [];

  function updateTitle(position) {
    const item = items[position] || items[0];
    if (!item || !title || !row) return;
    title.textContent = `${item.game.title} \u00b7 ${item.entry.name}`;
    row.querySelectorAll('.fav-chip').forEach((chip, index) => {
      chip.classList.toggle('is-active', index === position);
    });
  }

  async function refresh() {
    if (!section || !row) return;
    const list = favouriteList();
    const next = [];
    for (const fav of list) {
      if (next.length >= 6) break;
      const entry = entries.get(fav.platform);
      if (!entry) continue;
      let game = null;
      try {
        game = await gameById(fav.platform, fav.gameId);
      } catch (error) {
        game = null;
      }
      if (game) next.push({ entry, game });
    }
    items = next;
    if (!items.length) {
      row.innerHTML = '';
      title.textContent = '';
      section.hidden = true;
      return;
    }
    row.innerHTML = items
      .map(
        ({ entry, game }, position) => `<button class="fav-chip${position === 0 ? ' is-active' : ''}" type="button" role="listitem" data-position="${position}" style="--fav-accent:${escapeHtml(entry.accent)}" title="${escapeHtml(game.title)} (${escapeHtml(entry.name)})">
          <img class="fav-chip-art" src="${coverFor(game, entry)}" alt="" draggable="false">
          <span class="fav-chip-pill">${escapeHtml(entry.label || entry.name)}</span>
        </button>`
      )
      .join('');
    section.hidden = false;
    updateTitle(0);
  }

  row.addEventListener('click', (event) => {
    const chip = event.target.closest('.fav-chip');
    if (!chip) return;
    const item = items[Number(chip.dataset.position)];
    if (item) onPick(item.entry, item.game);
  });

  row.addEventListener('focusin', (event) => {
    const chip = event.target.closest('.fav-chip');
    if (chip) updateTitle(Number(chip.dataset.position));
  });

  row.addEventListener('pointerover', (event) => {
    const chip = event.target.closest('.fav-chip');
    if (chip) updateTitle(Number(chip.dataset.position));
  });

  row.addEventListener('keydown', (event) => {
    const chip = event.target.closest('.fav-chip');
    if (!chip) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const chips = row.querySelectorAll('.fav-chip');
    const next = Number(chip.dataset.position) + (event.key === 'ArrowLeft' ? -1 : 1);
    const target = chips[Math.max(0, Math.min(chips.length - 1, next))];
    if (target) target.focus();
  });

  return { refresh };
}
