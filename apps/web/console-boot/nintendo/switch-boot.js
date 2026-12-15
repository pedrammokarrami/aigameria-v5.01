// Switch startup: the red field wipes across and the white wordmark lands.

import { runBoot } from '../boot-kit.js';

export function switchBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--switch',
    chime: 'switch',
    duration: 2400,
    markup: `
      <div class="boot-sw-wipe" aria-hidden="true"></div>
      <p class="boot-sw-word" aria-hidden="true">Nintendo Switch</p>
      <div class="boot-sw-joy" aria-hidden="true"><span></span><span></span></div>`,
  });
}
