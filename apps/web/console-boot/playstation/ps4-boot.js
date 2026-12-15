// PlayStation 4 startup: a blue light rises from the bottom with drifting
// particles, and the PS4 wordmark settles in the middle. Its own keyframes
// and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 3600;
const REDUCED_DURATION = 700;

function particlesMarkup() {
  let markup = '';
  for (let i = 0; i < 22; i++) {
    const left = (i * 41 + 7) % 100;
    const size = 2 + (i % 3);
    const delay = ((i * 97) % 1800) / 1000;
    const duration = 2 + ((i * 53) % 1500) / 1000;
    markup += `<span style="left:${left}%;width:${size}px;height:${size}px;animation-delay:${delay}s;animation-duration:${duration}s"></span>`;
  }
  return markup;
}

export function ps4Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--ps4${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-ps4-glow" aria-hidden="true"></div>
        <div class="boot-ps4-particles" aria-hidden="true">${particlesMarkup()}</div>
        <div class="boot-ps4-word" aria-hidden="true">PlayStation<span>4</span></div>
        <div class="boot-ps4-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('ps4');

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
