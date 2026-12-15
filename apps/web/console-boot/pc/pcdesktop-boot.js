// PC desktop boot: a beige BIOS text screen counts memory, lists the drives
// and then hands over to the operating system with a cursor waiting.

import { runBoot } from '../boot-kit.js';

export function pcdesktopBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--pcdesktop',
    chime: 'pcdesktop',
    duration: 2500,
    markup: `
      <div class="boot-pc-post" aria-hidden="true">
        <p class="boot-pc-head">AIGAMERIA BIOS v4.51 &mdash; GAMING DESKTOP</p>
        <p>CPU: GAMING PROCESSOR 3200 MHz</p>
        <p>Memory Test: <span class="boot-pc-count">65536K OK</span></p>
        <p>Detecting IDE drives... DVD-ROM &middot; SSD 512GB &middot; SSD 1024GB</p>
        <p>Booting games library<i class="boot-pc-caret"></i></p>
      </div>`,
  });
}
