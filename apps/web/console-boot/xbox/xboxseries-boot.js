// Xbox Series X|S startup: the sphere draws in a single fast stroke, a cold
// vertical light climbs the screen and the mark holds before the handover.
// Its own sequence, not the One's with a different word.

import { runBoot } from '../boot-kit.js';

export function xboxSeriesBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--xboxseries',
    chime: 'xboxseries',
    duration: 4000,
    reducedDuration: 700,
    markup: `
      <div class="boot-xs-columns" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
      <div class="boot-xs-orb" aria-hidden="true">
        <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
          <circle cx="60" cy="60" r="41" pathLength="1"/>
          <path d="M40 40 C48 50 54 56 60 61 C66 66 72 72 80 80" pathLength="1"/>
          <path d="M80 40 C72 50 66 56 60 61 C54 66 48 72 40 80" pathLength="1"/>
        </svg>
      </div>
      <div class="boot-xs-word" aria-hidden="true">XBOX<span>SERIES X|S</span></div>
      <div class="boot-xs-sheen" aria-hidden="true"></div>
    `,
  });
}
