// Atari Jaguar boot: the red JAGUAR mark slams in with its gold 64-BIT badge.

import { runBoot } from '../boot-kit.js';

export function jaguarBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--jaguar',
    chime: 'jaguar',
    duration: 2300,
    markup: `
      <div class="boot-jag-panel" aria-hidden="true">
        <span class="boot-jag-bit">64-BIT</span>
        <span class="boot-jag-word">JAGUAR</span>
      </div>`,
  });
}
