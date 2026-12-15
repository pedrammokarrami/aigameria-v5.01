// PlayStation 3 startup: the Sony Computer Entertainment card, then the
// glassy wordmark rising over a wave horizon. Its own keyframes, its own
// synthesised chime, nothing shared with the PS5 startup.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 4200;
const REDUCED_DURATION = 800;

export function ps3Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--ps3${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-ps3-bg" aria-hidden="true"></div>
        <div class="boot-ps3-sce" aria-hidden="true">Sony Computer Entertainment</div>
        <div class="boot-ps3-horizon" aria-hidden="true">
          <span class="boot-ps3-wave boot-ps3-wave--far"></span>
          <span class="boot-ps3-wave boot-ps3-wave--near"></span>
        </div>
        <div class="boot-ps3-word" aria-hidden="true">
          <span class="boot-ps3-word-main">PlayStation</span>
          <span class="boot-ps3-word-badge">3</span>
          <i class="boot-ps3-shine"></i>
        </div>
        <div class="boot-ps3-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('ps3');

    let finished = false;
    let timer = 0;

    const onSkip = () => finish();
    const onPad = (event) => {
      if (event.type === 'press' && (event.name === 'a' || event.name === 'start' || event.name === 'b')) {
        finish();
      }
    };
    const offPad = typeof options.subscribePad === 'function' ? options.subscribePad(onPad) : null;

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      window.removeEventListener('keydown', onSkip);
      layer.removeEventListener('pointerdown', onSkip);
      if (typeof offPad === 'function') offPad();
      resolve(true);
    }

    window.addEventListener('keydown', onSkip);
    layer.addEventListener('pointerdown', onSkip);
    timer = setTimeout(finish, reduced ? REDUCED_DURATION : DURATION);
  });
}
