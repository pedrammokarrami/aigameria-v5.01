// Shared boot plumbing: the chime, the reduced-motion check, the skip
// listeners and the timer every startup repeats. Each console still ships
// its own markup module and its own stylesheet.

import { playBootChime } from './sound.js';
import { reducedMotion } from '../console-themes/settings.js';

export function runBoot(layer, entry, options, { className, markup, chime, duration = 4000, reducedDuration = 700 }) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `<div class="boot ${className}${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">${markup}<div class="boot-hint">Press any key to skip</div></div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime(chime);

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
    timer = setTimeout(finish, reduced ? reducedDuration : duration);
  });
}
