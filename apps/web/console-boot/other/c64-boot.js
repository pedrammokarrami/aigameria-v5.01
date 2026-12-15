// Commodore 64 boot: the BASIC blue screen types itself in.

import { runBoot } from '../boot-kit.js';

export function c64Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--c64',
    chime: 'c64',
    duration: 2600,
    markup: `
      <div class="boot-c64-screen" aria-hidden="true">
        <p>**** COMMODORE 64 BASIC V2 ****</p>
        <p>64K RAM SYSTEM  38911 BASIC BYTES FREE</p>
        <p>READY.<i></i></p>
      </div>`,
  });
}
