// N64 startup: the four colour mark and the NINTENDO 64 wordmark.

import { runBoot } from '../boot-kit.js';

export function n64Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--n64',
    chime: 'n64',
    duration: 2700,
    markup: `
      <div class="boot-n64-mark" aria-hidden="true"><span>N</span><i></i></div>
      <p class="boot-n64-word" aria-hidden="true">NINTENDO 64</p>`,
  });
}
