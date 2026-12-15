// Neo Geo Pocket boot: a mono handheld LCD blinks on in grey and black.

import { runBoot } from '../boot-kit.js';

export function neogeopocketBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--neogeopocket',
    chime: 'neogeopocket',
    duration: 2200,
    markup: `
      <div class="boot-ngp-lcd" aria-hidden="true">
        <span>NEO GEO</span>
        <small>POCKET</small>
      </div>`,
  });
}
