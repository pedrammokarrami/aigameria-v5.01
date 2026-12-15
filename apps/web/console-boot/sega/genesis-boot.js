// Genesis startup: the white screen with the blue SEGA mark and its licence line.

import { runBoot } from '../boot-kit.js';

export function genesisBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--genesis',
    chime: 'genesis',
    duration: 2300,
    markup: `
      <div class="boot-gen-card" aria-hidden="true">
        <span class="boot-gen-sega">SEGA</span>
        <p class="boot-gen-license">Produced by or under license from Sega Enterprises Ltd.</p>
      </div>`,
  });
}
