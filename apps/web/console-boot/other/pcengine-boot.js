// PC Engine boot: a red band wipes across an off-white card and the wordmark lands.

import { runBoot } from '../boot-kit.js';

export function pcengineBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--pcengine',
    chime: 'pcengine',
    duration: 2300,
    markup: `
      <div class="boot-pce-band" aria-hidden="true"></div>
      <p class="boot-pce-word" aria-hidden="true">PC ENGINE</p>
      <p class="boot-pce-sub" aria-hidden="true">NEC &#183; 16-BIT</p>`,
  });
}
