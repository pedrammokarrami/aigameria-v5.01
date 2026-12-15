// DS startup: the two screens light up in turn, top first, then touch.

import { runBoot } from '../boot-kit.js';

export function dsBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--ds',
    chime: 'ds',
    duration: 2600,
    markup: `
      <div class="boot-ds-screen boot-ds-screen--top" aria-hidden="true"><span>Nintendo DS</span></div>
      <div class="boot-ds-screen boot-ds-screen--bottom" aria-hidden="true"><span>Touch the screen</span></div>`,
  });
}
