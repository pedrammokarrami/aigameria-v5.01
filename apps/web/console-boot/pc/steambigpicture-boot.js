// Steam Big Picture boot: a television-sized splash, the wordmark ringing in
// from the centre over a blue haze with controller glyphs fading up.

import { runBoot } from '../boot-kit.js';

export function steambigpictureBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--steambigpicture',
    chime: 'steambigpicture',
    duration: 2400,
    markup: `
      <div class="boot-bp-haze" aria-hidden="true"></div>
      <div class="boot-bp-stage" aria-hidden="true">
        <p class="boot-bp-word">steam</p>
        <p class="boot-bp-tag">BIG PICTURE</p>
        <div class="boot-bp-pads"><i></i><i></i><i></i><i></i></div>
      </div>`,
  });
}
