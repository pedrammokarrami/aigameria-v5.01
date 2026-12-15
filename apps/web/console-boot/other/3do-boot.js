// 3DO boot: a tri-colour orb spins in behind the white 3DO mark.

import { runBoot } from '../boot-kit.js';

export function threeDoBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--3do',
    chime: '3do',
    duration: 2400,
    markup: `
      <div class="boot-3do-orb" aria-hidden="true"></div>
      <p class="boot-3do-word" aria-hidden="true">3DO</p>
      <p class="boot-3do-sub" aria-hidden="true">INTERACTIVE MULTIPLAYER</p>`,
  });
}
