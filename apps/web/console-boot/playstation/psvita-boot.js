// PS Vita startup: blue points of light drift inward, a thin line draws
// under the wordmark and holds. Its own keyframes and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 3500;
const REDUCED_DURATION = 700;

function dotsMarkup() {
  let markup = '';
  for (let i = 0; i < 18; i++) {
    const angle = (i * 20) % 360;
    const radius = 38 + ((i * 13) % 30);
    const delay = ((i * 113) % 1400) / 1000;
    markup += `<span style="--angle:${angle}deg;--radius:${radius}vmin;animation-delay:${delay}s"></span>`;
  }
  return markup;
}

export function psvitaBoot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--psvita${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-vita-dots" aria-hidden="true">${dotsMarkup()}</div>
        <div class="boot-vita-word" aria-hidden="true">PS Vita</div>
        <div class="boot-vita-line" aria-hidden="true"></div>
        <div class="boot-vita-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('psvita');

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
