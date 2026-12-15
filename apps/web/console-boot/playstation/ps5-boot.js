// PlayStation 5 startup: a point of light opens into a beam, the four
// PlayStation shapes drift across it, and the wordmark settles. Any input
// skips it. Original animation and synthesised sound.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 4400;
const REDUCED_DURATION = 700;

function dustMarkup() {
  let markup = '';
  for (let i = 0; i < 26; i++) {
    const left = (i * 37) % 100;
    const top = (i * 53 + 11) % 100;
    const size = 1 + (i % 4);
    const delay = ((i * 131) % 1600) / 1000;
    const duration = 2.4 + ((i * 29) % 1600) / 1000;
    markup += `<span style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;animation-delay:${delay}s;animation-duration:${duration}s"></span>`;
  }
  return markup;
}

export function ps5Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--ps5${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-ps5-dust" aria-hidden="true">${dustMarkup()}</div>
        <div class="boot-ps5-beam" aria-hidden="true"></div>
        <div class="boot-ps5-core" aria-hidden="true"></div>
        <div class="boot-ps5-shapes" aria-hidden="true">
          <span class="boot-shape boot-shape--triangle"></span>
          <span class="boot-shape boot-shape--circle"></span>
          <span class="boot-shape boot-shape--cross"></span>
          <span class="boot-shape boot-shape--square"></span>
        </div>
        <div class="boot-ps5-word" aria-hidden="true">PlayStation<span>5</span></div>
        <div class="boot-ps5-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('ps5');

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
