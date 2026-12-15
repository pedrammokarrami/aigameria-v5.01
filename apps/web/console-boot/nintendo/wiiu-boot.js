// Wii U startup: the GamePad screen rises out of the dark with the blue Wii U mark.

import { runBoot } from '../boot-kit.js';

export function wiiuBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--wiiu',
    chime: 'wiiu',
    duration: 2600,
    markup: `
      <div class="boot-wu-pad" aria-hidden="true">
        <div class="boot-wu-screen"><span>Wii U</span></div>
      </div>`,
  });
}
