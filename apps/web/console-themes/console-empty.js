// The honest empty console home. A console whose server catalog has no games
// yet (or whose read failed) shows this note and a Try again button where
// its own home would list games — nothing invented fills the gap. The kit
// consoles get the same block from console-kit.js.

import { emptyNoteFor, requestRetry } from '../game-library/catalog-source.js';

export function emptyStateHtml({ entry, esc }) {
  const text = emptyNoteFor(entry) || `No ${esc(entry.name)} games are on the AIGAMERIA server yet.`;
  return `<div class="env-none" role="status">
    <p class="env-none-title">No games yet</p>
    <p class="env-none-text">${text}</p>
    <button class="env-none-retry" type="button" data-retry="retry">Try again</button>
  </div>`;
}

// One listener per console root; the Try again button reads the server
// again through the app's retry handler and remounts the console.
export function bindRetry(host, entry) {
  host.addEventListener('click', (event) => {
    const button = event.target && event.target.closest ? event.target.closest('[data-retry="retry"]') : null;
    if (!button) return;
    event.preventDefault();
    requestRetry(entry);
  });
}
