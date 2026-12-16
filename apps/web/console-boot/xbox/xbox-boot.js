// Original Xbox startup: a green field swells from black, the sphere mark
// draws its two arcs, the orb turns and the XBOX word drops in before the
// screen cuts to the dashboard. Its own keyframes and chime.

import { runBoot } from '../boot-kit.js';

export function xboxBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--xbox',
    chime: 'xbox',
    duration: 3600,
    reducedDuration: 700,
    markup: `
      <div class="boot-xb-field" aria-hidden="true"></div>
      <div class="boot-xb-orb" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round">
          <circle cx="60" cy="60" r="42" pathLength="1"/>
          <path d="M38 38 C47 50 54 57 60 63 C66 69 73 76 82 82" pathLength="1"/>
          <path d="M82 38 C73 50 66 57 60 63 C54 69 47 76 38 82" pathLength="1"/>
        </svg>
      </div>
      <div class="boot-xb-word" aria-hidden="true">XBOX</div>
    `,
  });
}
