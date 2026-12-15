// Sega CD startup: a silver disc spins up out of the dark with the SEGA CD mark.

import { runBoot } from '../boot-kit.js';

export function segacdBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--segacd',
    chime: 'segacd',
    duration: 2500,
    markup: `
      <div class="boot-cd-disc" aria-hidden="true"><span></span></div>
      <p class="boot-cd-word" aria-hidden="true">SEGA <b>CD</b></p>`,
  });
}
