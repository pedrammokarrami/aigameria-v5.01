// Switch 2 startup: a cyan-to-red line draws across the dark and the mark lands.

import { runBoot } from '../boot-kit.js';

export function switch2Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--switch2',
    chime: 'switch2',
    duration: 2400,
    markup: `
      <div class="boot-s2-line" aria-hidden="true"></div>
      <p class="boot-s2-word" aria-hidden="true">Nintendo Switch <b>2</b></p>`,
  });
}
