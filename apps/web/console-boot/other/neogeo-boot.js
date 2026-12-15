// Neo Geo boot: the arcade cabinet wordmark slams in red and white.

import { runBoot } from '../boot-kit.js';

export function neogeoBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--neogeo',
    chime: 'neogeo',
    duration: 2400,
    markup: `
      <p class="boot-ng-word" aria-hidden="true">NEO<b>GEO</b></p>
      <p class="boot-ng-sub" aria-hidden="true">MAX 330 MEGA</p>`,
  });
}
