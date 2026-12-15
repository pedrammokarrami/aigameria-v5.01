// NES startup: a red and cream power-on card, as the cartridge console wakes.

import { runBoot } from '../boot-kit.js';

export function nesBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--nes',
    chime: 'nes',
    duration: 2600,
    markup: `
      <div class="boot-nes-card" aria-hidden="true">
        <p class="boot-nes-line">NINTENDO ENTERTAINMENT SYSTEM</p>
        <p class="boot-nes-push">PUSH START</p>
      </div>`,
  });
}
