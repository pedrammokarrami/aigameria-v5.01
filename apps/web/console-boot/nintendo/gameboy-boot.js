// Game Boy startup: the dot matrix LCD lights up and "Nintendo" drops in.

import { runBoot } from '../boot-kit.js';

export function gameboyBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gameboy',
    chime: 'gameboy',
    duration: 2600,
    markup: `
      <div class="boot-gb-lcd" aria-hidden="true">
        <p class="boot-gb-nintendo">Nintendo</p>
        <p class="boot-gb-mark">GAME BOY</p>
      </div>`,
  });
}
