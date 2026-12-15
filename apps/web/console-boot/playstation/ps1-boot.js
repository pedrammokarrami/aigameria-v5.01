// PlayStation 1 startup: the studio card, then the four-colour ribbon logo
// folding into place above the wordmark. Its own keyframes and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 3800;
const REDUCED_DURATION = 700;

export function ps1Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--ps1${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-ps1-sce" aria-hidden="true">Sony Computer Entertainment</div>
        <div class="boot-ps1-ribbon" aria-hidden="true">
          <span class="boot-ps1-strip boot-ps1-strip--r"></span>
          <span class="boot-ps1-strip boot-ps1-strip--y"></span>
          <span class="boot-ps1-strip boot-ps1-strip--g"></span>
          <span class="boot-ps1-strip boot-ps1-strip--b"></span>
        </div>
        <div class="boot-ps1-word" aria-hidden="true">PlayStation</div>
        <div class="boot-ps1-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('ps1');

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
