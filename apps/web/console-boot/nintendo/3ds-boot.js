// 3DS startup: the widescreen top shows the mark in depth, the bottom previews tiles.

import { runBoot } from '../boot-kit.js';

export function threeDsBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--3ds',
    chime: '3ds',
    duration: 2500,
    markup: `
      <div class="boot-3ds-screen boot-3ds-screen--top" aria-hidden="true">
        <span class="boot-3ds-layer">Nintendo 3DS</span>
        <span class="boot-3ds-layer">Nintendo 3DS</span>
      </div>
      <div class="boot-3ds-screen boot-3ds-screen--bottom" aria-hidden="true">
        <span class="boot-3ds-tiles"><i></i><i></i><i></i><i></i></span>
      </div>`,
  });
}
