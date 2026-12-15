// Master System startup: the Sega blue panel opens and the white wordmark lands.

import { runBoot } from '../boot-kit.js';

export function mastersystemBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--mastersystem',
    chime: 'mastersystem',
    duration: 2500,
    markup: `
      <div class="boot-sms-panel" aria-hidden="true"></div>
      <div class="boot-sms-card" aria-hidden="true">
        <span class="boot-sms-sega">SEGA</span>
        <span class="boot-sms-word">MASTER SYSTEM</span>
      </div>`,
  });
}
