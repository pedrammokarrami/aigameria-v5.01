// Amiga boot: the kickstart disc slides in on the pale screen.

import { runBoot } from '../boot-kit.js';

export function amigaBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--amiga',
    chime: 'amiga',
    duration: 2400,
    markup: `
      <div class="boot-amiga-screen" aria-hidden="true">
        <div class="boot-amiga-disc"></div>
        <p>AMIGA</p>
      </div>`,
  });
}
