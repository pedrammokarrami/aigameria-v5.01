// Game Boy Color startup: colour bars sweep the dark screen and the wordmark lands.

import { runBoot } from '../boot-kit.js';

export function gbcBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gbc',
    chime: 'gbc',
    duration: 2500,
    markup: `
      <div class="boot-gbc-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
      <p class="boot-gbc-word" aria-hidden="true">GAME BOY <b>COLOR</b></p>`,
  });
}
