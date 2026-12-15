// Atari 7800 boot: a red sweep draws across the dark and the ProSystem mark lands.

import { runBoot } from '../boot-kit.js';

export function atari7800Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--atari7800',
    chime: 'atari7800',
    duration: 2400,
    markup: `
      <div class="boot-7800-sweep" aria-hidden="true"></div>
      <p class="boot-7800-word" aria-hidden="true">ATARI <b>7800</b></p>
      <p class="boot-7800-sub" aria-hidden="true">PROSYSTEM</p>`,
  });
}
