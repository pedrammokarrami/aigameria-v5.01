// GameCube startup: an indigo cube turns over and the wordmark settles.

import { runBoot } from '../boot-kit.js';

export function gamecubeBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gamecube',
    chime: 'gamecube',
    duration: 2600,
    markup: `
      <div class="boot-gc-stage" aria-hidden="true">
        <div class="boot-gc-cube"><span></span><span></span><span></span><span></span><span></span><span></span></div>
      </div>
      <p class="boot-gc-word" aria-hidden="true">Nintendo GameCube</p>`,
  });
}
