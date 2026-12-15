// GOG boot: a violet ring closes around the GOG wordmark while the colour
// sweeps along its letters.

import { runBoot } from '../boot-kit.js';

export function gogBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gog',
    chime: 'gog',
    duration: 2300,
    markup: `
      <div class="boot-gog-stage" aria-hidden="true">
        <div class="boot-gog-ring"></div>
        <p class="boot-gog-word">GOG</p>
        <p class="boot-gog-sub">GAMES &middot; GOOD OLD &amp; NEW</p>
      </div>`,
  });
}
