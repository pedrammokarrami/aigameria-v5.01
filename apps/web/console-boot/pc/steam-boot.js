// Steam Desktop boot: the dark client splash with its piston wordmark and
// a loading rule that fills across the bottom.

import { runBoot } from '../boot-kit.js';

export function steamBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--steam',
    chime: 'steam',
    duration: 2300,
    markup: `
      <div class="boot-steam-splash" aria-hidden="true">
        <div class="boot-steam-mark"><span></span><span></span></div>
        <p class="boot-steam-word">STEAM</p>
        <div class="boot-steam-rule"><i></i></div>
        <p class="boot-steam-sub">CONNECTING TO LIBRARY</p>
      </div>`,
  });
}
