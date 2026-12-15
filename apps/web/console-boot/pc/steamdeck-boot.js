// Steam Deck boot: a black handheld screen wakes, the Deck wordmark rises
// and a thin blue light runs across the glass.

import { runBoot } from '../boot-kit.js';

export function steamdeckBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--steamdeck',
    chime: 'steamdeck',
    duration: 2300,
    markup: `
      <div class="boot-deck-glass" aria-hidden="true">
        <p class="boot-deck-word">steam<span>deck</span></p>
        <i class="boot-deck-line"></i>
        <p class="boot-deck-sub">GAMING MODE</p>
      </div>`,
  });
}
