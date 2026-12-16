// Xbox One startup: the flat white sphere mark fills, a thin ring sweeps the
// screen and the wordmark settles under it. Flatter and quieter than the 360,
// which is the point of the generation.

import { runBoot } from '../boot-kit.js';

export function xboxOneBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--xboxone',
    chime: 'xboxone',
    duration: 3800,
    reducedDuration: 700,
    markup: `
      <div class="boot-xone-ring" aria-hidden="true"></div>
      <div class="boot-xone-orb" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
          <circle cx="60" cy="60" r="40"/>
          <path d="M39 39 C47 50 54 57 60 62 C66 67 73 74 81 81"/>
          <path d="M81 39 C73 50 66 57 60 62 C54 67 47 74 39 81"/>
        </svg>
      </div>
      <div class="boot-xone-word" aria-hidden="true">XBOX<span>ONE</span></div>
      <div class="boot-xone-flash" aria-hidden="true"></div>
    `,
  });
}
