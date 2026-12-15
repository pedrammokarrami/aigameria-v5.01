// Nintendo Wii startup: the white screen with the Wii wordmark, then the
// health and safety notice that waits for a press before the channel menu
// opens. Its own keyframes and its own synthesised chime.

import { playBootChime } from '../sound.js';
import { reducedMotion } from '../../console-themes/settings.js';

const LOGO_MS = 1800;
const SAFETY_AUTO_MS = 6500;
const REDUCED_LOGO_MS = 500;

export function wiiBoot(layer, entry, options = {}) {
  return new Promise((resolve) => {
    const reduced = reducedMotion();
    layer.innerHTML = `
      <div class="boot boot--wii${reduced ? ' boot--reduced' : ''}" role="status" aria-label="Starting ${entry.name}">
        <div class="boot-wii-logo" aria-hidden="true">Wii</div>
        <div class="boot-wii-safety" aria-hidden="true">
          <div class="boot-wii-safety-card">
            <p class="boot-wii-safety-title">Health and Safety Information</p>
            <p class="boot-wii-safety-text">Sit a good distance from the screen, take a break every hour, and keep the remote strap around your wrist.</p>
            <p class="boot-wii-safety-text">Photosensitive seizure warning: some people may have seizures when exposed to flashing lights.</p>
            <p class="boot-wii-safety-press"><span class="boot-wii-hand" aria-hidden="true">&#9758;</span> Press A to continue</p>
          </div>
        </div>
      </div>`;
    layer.hidden = false;

    if (!options.muted) playBootChime('wii');

    const root = layer.querySelector('.boot--wii');
    let phase = 'logo';
    let finished = false;
    let phaseTimer = 0;
    let autoTimer = 0;

    function showSafety() {
      if (phase !== 'logo' || finished) return;
      phase = 'safety';
      clearTimeout(phaseTimer);
      root.classList.add('is-safety');
      autoTimer = setTimeout(finish, SAFETY_AUTO_MS);
    }

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(phaseTimer);
      clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKey);
      layer.removeEventListener('pointerdown', onPress);
      if (typeof offPad === 'function') offPad();
      resolve(true);
    }

    function onKey(event) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') event.preventDefault();
      advance();
    }

    function onPress() {
      advance();
    }

    function advance() {
      if (phase === 'logo') showSafety();
      else finish();
    }

    const onPad = (event) => {
      if (event.type === 'press' && (event.name === 'a' || event.name === 'start' || event.name === 'b')) advance();
    };
    const offPad = typeof options.subscribePad === 'function' ? options.subscribePad(onPad) : null;

    window.addEventListener('keydown', onKey);
    layer.addEventListener('pointerdown', onPress);
    phaseTimer = setTimeout(showSafety, reduced ? REDUCED_LOGO_MS : LOGO_MS);
  });
}
