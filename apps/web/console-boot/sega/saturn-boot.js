// Saturn startup: concentric rings open out and the SEGA SATURN mark settles.

import { runBoot } from '../boot-kit.js';

export function saturnBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--saturn',
    chime: 'saturn',
    duration: 2500,
    markup: `
      <div class="boot-sat-rings" aria-hidden="true"><span></span><span></span><span></span></div>
      <p class="boot-sat-word" aria-hidden="true">SEGA <b>SATURN</b></p>`,
  });
}
