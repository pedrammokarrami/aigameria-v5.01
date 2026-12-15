// Atari Lynx boot: the wide handheld LCD flickers on in amber and black.

import { runBoot } from '../boot-kit.js';

export function lynxBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--lynx',
    chime: 'lynx',
    duration: 2300,
    markup: `
      <div class="boot-lynx-lcd" aria-hidden="true">
        <span>LYNX</span>
        <small>ATARI</small>
      </div>`,
  });
}
