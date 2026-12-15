// Epic Games Launcher boot: a black field, a white shield outline drawing
// itself, then the wordmark cutting in underneath.

import { runBoot } from '../boot-kit.js';

export function epicgamesBoot(layer, entry, options = {}) {
  return runBoot(layer, entry, options, {
    className: 'boot--epicgames',
    chime: 'epicgames',
    duration: 2300,
    markup: `
      <div class="boot-epic-stage" aria-hidden="true">
        <div class="boot-epic-shield"></div>
        <p class="boot-epic-word">EPIC GAMES</p>
        <p class="boot-epic-sub">LAUNCHER</p>
      </div>`,
  });
}
