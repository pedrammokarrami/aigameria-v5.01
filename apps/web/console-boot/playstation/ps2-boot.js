// PlayStation 2 startup: blue towers rise one after another out of the
// dark and the wordmark settles beneath them. Its own keyframes and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 4000;
const REDUCED_DURATION = 700;

export function ps2Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--ps2${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-ps2-glow" aria-hidden="true"></div>
        <div class="boot-ps2-towers" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="boot-ps2-word" aria-hidden="true">PlayStation<span>2</span></div>
        <div class="boot-ps2-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('ps2');

    let finished = false;
    let timer = 0;
    const onSkip = () => finish();
    const onPad = (event) => {
      if (event.type === 'press' && (event.name === 'a' || event.name === 'start' || event.name === 'b')) finish();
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
