// Dreamcast startup: the swirl draws itself in orange on black, the glow
// swells behind it, then the Dreamcast wordmark and its self-boot caption
// settle before the screen hands over. Its own keyframes and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 4300;
const REDUCED_DURATION = 800;

export function dreamcastBoot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--dreamcast${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-dc-glow" aria-hidden="true"></div>
        <div class="boot-dc-swirl" aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M52 10 C76 14 90 38 82 62 C74 84 46 92 26 78 C8 66 6 38 24 24 C40 12 64 16 74 34 C82 50 72 68 54 70 C38 72 26 58 32 44 C36 34 50 32 56 40"/>
          </svg>
        </div>
        <div class="boot-dc-word" aria-hidden="true">Dreamcast</div>
        <p class="boot-dc-sub" aria-hidden="true">Self-Boot</p>
        <div class="boot-dc-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('dreamcast');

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
