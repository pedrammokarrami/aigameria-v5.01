// TurboGrafx-16 boot: orange wordmark with a 16-BIT underline on black.

import { runBoot } from '../boot-kit.js';

export function turbografx16Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--turbografx16',
    chime: 'turbografx16',
    duration: 2300,
    markup: `
      <p class="boot-tg-word" aria-hidden="true">TurboGrafx-16</p>
      <div class="boot-tg-line" aria-hidden="true"></div>
      <p class="boot-tg-sub" aria-hidden="true">16-BIT</p>`,
  });
}
