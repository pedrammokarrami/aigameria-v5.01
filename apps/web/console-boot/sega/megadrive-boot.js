// Mega Drive startup: the gold 16-BIT mark over the dark navy.

import { runBoot } from '../boot-kit.js';

export function megadriveBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--megadrive',
    chime: 'megadrive',
    duration: 2500,
    markup: `
      <div class="boot-md-card" aria-hidden="true">
        <span class="boot-md-bit">16-BIT</span>
        <span class="boot-md-word">MEGA DRIVE</span>
      </div>`,
  });
}
