// Sega 32X startup: red angular bars converge on the 32X mark over blue SEGA.

import { runBoot } from '../boot-kit.js';

export function sega32xBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--sega32x',
    chime: 'sega32x',
    duration: 2400,
    markup: `
      <div class="boot-32-bars" aria-hidden="true"><span></span><span></span><span></span></div>
      <p class="boot-32-word" aria-hidden="true">32X</p>
      <p class="boot-32-sub" aria-hidden="true">SEGA</p>`,
  });
}
