// Game Boy Advance startup: "Nintendo" drops in, then the wide GBA wordmark.

import { runBoot } from '../boot-kit.js';

export function gbaBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gba',
    chime: 'gba',
    duration: 2500,
    markup: `
      <p class="boot-gba-nintendo" aria-hidden="true">Nintendo</p>
      <p class="boot-gba-word" aria-hidden="true">GAME BOY ADVANCE</p>`,
  });
}
