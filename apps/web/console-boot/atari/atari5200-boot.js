// Atari 5200 boot: a silver panel with the Super System wordmark and its four dots.

import { runBoot } from '../boot-kit.js';

export function atari5200Boot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--atari5200',
    chime: 'atari5200',
    duration: 2400,
    markup: `
      <div class="boot-5200-panel" aria-hidden="true">
        <p class="boot-5200-word">ATARI <b>5200</b></p>
        <p class="boot-5200-sub">SUPER SYSTEM</p>
        <div class="boot-5200-dots"><i></i><i></i><i></i><i></i></div>
      </div>`,
  });
}
