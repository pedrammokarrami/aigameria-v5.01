// WonderSwan boot: a slim silver frame with the blue wordmark inside it.

import { runBoot } from '../boot-kit.js';

export function wonderswanBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--wonderswan',
    chime: 'wonderswan',
    duration: 2200,
    markup: `
      <div class="boot-ws-frame" aria-hidden="true">
        <span>WONDERSWAN</span>
      </div>`,
  });
}
