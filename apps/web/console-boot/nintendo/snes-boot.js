// SNES startup: the four colour tiles pop in under the Super Nintendo wordmark.

import { runBoot } from '../boot-kit.js';

export function snesBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--snes',
    chime: 'snes',
    duration: 2700,
    markup: `
      <div class="boot-snes-tiles" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <p class="boot-snes-word" aria-hidden="true">SUPER NINTENDO</p>
      <p class="boot-snes-sub" aria-hidden="true">Licensed by Nintendo</p>`,
  });
}
