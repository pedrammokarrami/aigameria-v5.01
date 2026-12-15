// MSX boot: a deep blue screen with the BASIC prompt blinking.

import { runBoot } from '../boot-kit.js';

export function msxBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--msx',
    chime: 'msx',
    duration: 2400,
    markup: `
      <div class="boot-msx-screen" aria-hidden="true">
        <p class="boot-msx-word">MSX</p>
        <p class="boot-msx-basic">Microsoft BASIC</p>
        <p class="boot-msx-ready">READY<i></i></p>
      </div>`,
  });
}
