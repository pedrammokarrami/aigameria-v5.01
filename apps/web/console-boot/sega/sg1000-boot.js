// SG-1000 startup: a plain power-on card with a blinking READY prompt.

import { runBoot } from '../boot-kit.js';

export function sg1000Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--sg1000',
    chime: 'sg1000',
    duration: 2400,
    markup: `
      <div class="boot-sg-card" aria-hidden="true">
        <span class="boot-sg-sega">SEGA</span>
        <span class="boot-sg-word">SG-1000</span>
      </div>
      <p class="boot-sg-ready" aria-hidden="true">READY</p>`,
  });
}
