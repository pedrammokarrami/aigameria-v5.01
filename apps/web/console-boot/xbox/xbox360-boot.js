// Xbox 360 startup: a green orb with the crossed X draws its ring, the
// glow swells, the XBOX 360 wordmark slides in and the screen flashes white
// before handing over. Its own keyframes and chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const DURATION = 4000;
const REDUCED_DURATION = 800;

export function xbox360Boot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--xbox360${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-x360-glow" aria-hidden="true"></div>
        <div class="boot-x360-ring" aria-hidden="true"></div>
        <div class="boot-x360-orb" aria-hidden="true">
          <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
            <circle cx="60" cy="60" r="44"/>
            <path d="M40 40 C49 51 55 58 60 64 C65 70 71 77 80 80"/>
            <path d="M80 40 C71 51 65 58 60 64 C55 70 49 77 40 80"/>
          </svg>
        </div>
        <div class="boot-x360-word" aria-hidden="true">XBOX<span>360</span></div>
        <div class="boot-x360-flash" aria-hidden="true"></div>
        <div class="boot-x360-hint">Press any key to skip</div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('xbox360');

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
