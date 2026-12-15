// The Dreamcast system menu markup: orange spiral backdrop, a vertical
// section menu, the game list, the spinning disc and the details and
// launch layers. Nothing is shared with the PlayStation or Nintendo homes.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const SWIRL_PATH = 'M52 10 C76 14 90 38 82 62 C74 84 46 92 26 78 C8 66 6 38 24 24 C40 12 64 16 74 34 C82 50 72 68 54 70 C38 72 26 58 32 44 C36 34 50 32 56 40';

export function swirlSvg() {
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SWIRL_PATH}"/></svg>`;
}

const ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5 L18 12 L8 18.5 Z"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9.5 17.5V6.5l8-2v10.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="15" cy="15" r="2.5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/></svg>',
};

export function iconFor(name) {
  return ICONS[name] || ICONS.play;
}

function sectionMarkup(section) {
  return `<button class="dc-section" type="button" data-section="${esc(section.id)}">
    <span class="dc-section-icon">${iconFor(section.glyph)}</span>
    <span class="dc-section-label">${esc(section.label)}</span>
  </button>`;
}

function gameMarkup(game, index, cover) {
  return `<li><button class="dc-game" type="button" data-index="${index}" data-game="${esc(game.id)}">
    <span class="dc-game-art"><img src="${cover}" alt="" draggable="false"></span>
    <span class="dc-game-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
  </button></li>`;
}

export function dreamcastMarkup({ entry, sections, games, covers }) {
  return `
    <div class="dreamcast" tabindex="-1" data-zone="menu">
      <div class="dc-bg" aria-hidden="true">
        <span class="dc-spiral-bg">${swirlSvg()}</span>
        <span class="dc-rings"></span>
        <span class="dc-scan"></span>
      </div>
      <header class="dc-top">
        <span class="dc-logo"><span class="dc-logo-swirl">${swirlSvg()}</span>Dreamcast</span>
        <time class="dc-clock"></time>
      </header>
      <div class="dc-body">
        <nav class="dc-menu" aria-label="${esc(entry.name)} menu">
          <p class="dc-menu-title">Menu</p>
          ${sections.map(sectionMarkup).join('')}
        </nav>
        <section class="dc-library" aria-label="${esc(entry.name)} games">
          <p class="dc-library-title">Games</p>
          <ul class="dc-games">${games.map((game, index) => gameMarkup(game, index, covers.get(game.id))).join('')}</ul>
        </section>
        <aside class="dc-disc-wrap" aria-hidden="true">
          <div class="dc-disc">
            <span class="dc-disc-label"><img class="dc-disc-art" alt="" draggable="false"></span>
            <span class="dc-disc-hole"></span>
          </div>
          <p class="dc-disc-title"></p>
        </aside>
      </div>
      <footer class="dc-info">
        <span class="dc-info-text"></span>
        <span class="dc-info-hints">Arrows browse &#183; Enter open &#183; Esc back</span>
      </footer>
      <section class="dc-details" hidden aria-label="Game details">
        <div class="dc-details-card">
          <div class="dc-details-disc"><img class="dc-details-art" alt="" draggable="false"></div>
          <div class="dc-details-text">
            <p class="dc-details-kicker"></p>
            <h2 class="dc-details-title"></h2>
            <p class="dc-details-meta"></p>
            <p class="dc-details-body"></p>
            <dl class="dc-details-grid"></dl>
            <div class="dc-details-actions">
              <button type="button" class="dc-btn dc-btn--go" data-act="play">Play</button>
              <button type="button" class="dc-btn dc-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="dc-btn dc-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="dc-btn dc-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="dc-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="dc-launch" hidden aria-live="polite">
        <div class="dc-launch-card">
          <span class="dc-launch-swirl" aria-hidden="true">${swirlSvg()}</span>
          <img class="dc-launch-art" alt="" draggable="false">
          <p class="dc-launch-title"></p>
          <div class="dc-launch-bar"><span></span></div>
        </div>
      </div>
      <div class="dc-toast" hidden role="status"></div>
    </div>`;
}
