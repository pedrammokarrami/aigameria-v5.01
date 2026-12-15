// Atari 2600 boot: the wood-era Fuji rising in orange on black.

import { runBoot } from '../boot-kit.js';

export function atari2600Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--atari2600',
    chime: 'atari2600',
    duration: 2300,
    markup: `
      <div class="boot-2600-fuji" aria-hidden="true"><span></span><span></span><span></span></div>
      <p class="boot-2600-word" aria-hidden="true">ATARI 2600</p>
      <p class="boot-2600-sub" aria-hidden="true">VIDEO COMPUTER SYSTEM</p>`,
  });
}
