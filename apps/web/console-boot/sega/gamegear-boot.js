// Game Gear startup: the backlit LCD lights up in navy with SEGA red and the mark.

import { runBoot } from '../boot-kit.js';

export function gamegearBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--gamegear',
    chime: 'gamegear',
    duration: 2300,
    markup: `
      <div class="boot-gg-screen" aria-hidden="true">
        <span class="boot-gg-sega">SEGA</span>
        <span class="boot-gg-word">GAME GEAR</span>
      </div>`,
  });
}
