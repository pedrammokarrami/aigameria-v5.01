// The PlayStation 3 XMB markup: category columns (icon, label, item list),
// the wave backdrop, and the details, search and launch layers. Nothing
// here is shared with the PS5 home.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const SVG_OPEN = '<svg class="xmb-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';

const PATHS = {
  users: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.4.2 4.2 1.8 4.7 4.6"/>',
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M5 19.5c.8-3.6 3.4-5.6 7-5.6s6.2 2 7 5.6"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/>',
  photo: '<rect x="3.5" y="5" width="17" height="14" rx="2.4"/><circle cx="8.5" cy="9.5" r="1.4"/><path d="M4.5 17l4.6-4.6 3.4 3.4 2.6-2.4 4.4 3.6"/>',
  music: '<path d="M9.5 17.5V6.5l8-2v10.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="15" cy="15" r="2.5"/>',
  video: '<rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M10.2 9.2l4.8 2.8-4.8 2.8z" fill="currentColor" stroke="none"/>',
  game: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.4"/><path d="M6.6 17.4l10.8-10.8"/>',
  network: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.8 2.4 4.2 5.3 4.2 8.5s-1.4 6.1-4.2 8.5c-2.8-2.4-4.2-5.3-4.2-8.5s1.4-6.1 4.2-8.5z"/>',
  psn: '<path d="M5.5 8.5h13l-1.2 10.4H6.7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
  friends: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.4.2 4.2 1.8 4.7 4.6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.4 15.4L20.5 20.5"/>',
  display: '<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M9 19.5h6M12 16v3.5"/>',
};

export function iconFor(name) {
  return SVG_OPEN + (PATHS[name] || PATHS.game) + '</svg>';
}

function itemMarkup(item, index, covers) {
  const icon = item.game
    ? `<img src="${covers.get(item.game.id)}" alt="" draggable="false">`
    : iconFor(item.glyph || 'game');
  return `<li>
    <button class="xmb-item" type="button" data-item="${esc(item.id)}" data-index="${index}" title="${esc(item.label)}">
      <span class="xmb-item-icon">${icon}</span>
      <span class="xmb-item-label">${esc(item.label)}</span>
    </button>
  </li>`;
}

function categoryMarkup(category, covers) {
  return `<section class="xmb-category" data-cat="${esc(category.id)}" aria-label="${esc(category.label)}">
    <button class="xmb-cat-btn" type="button" data-cat="${esc(category.id)}" aria-label="${esc(category.label)}">
      <span class="xmb-cat-icon">${iconFor(category.glyph || category.id)}</span>
      <span class="xmb-cat-label">${esc(category.label)}</span>
    </button>
    <ul class="xmb-items" role="list">
      ${category.items.map((item, index) => itemMarkup(item, index, covers)).join('')}
    </ul>
  </section>`;
}

export function ps3Markup({ entry, categories, covers }) {
  return `
    <div class="ps3" tabindex="-1">
      <div class="xmb-bg" aria-hidden="true">
        <span class="xmb-band xmb-band--1"></span>
        <span class="xmb-band xmb-band--2"></span>
        <span class="xmb-band xmb-band--3"></span>
        <!-- The XMB wave: translucent ribbons sweeping across the background. -->
        <svg class="xmb-wave" viewBox="0 0 1280 800" preserveAspectRatio="none" aria-hidden="true">
          <path class="xmb-wave-path xmb-wave-path--a" d="M-120 470 C 200 360, 420 590, 700 470 S 1080 320, 1400 450 L1400 800 L-120 800 Z"/>
          <path class="xmb-wave-path xmb-wave-path--b" d="M-120 590 C 260 500, 520 680, 800 560 S 1120 470, 1400 560 L1400 800 L-120 800 Z"/>
          <path class="xmb-wave-path xmb-wave-path--c" d="M-120 380 C 180 320, 460 470, 720 380 S 1100 260, 1400 350 L1400 470 C 1100 380, 800 500, 520 420 S 180 380, -120 440 Z"/>
        </svg>
        <span class="xmb-haze"></span>
      </div>
      <header class="xmb-top">
        <span class="xmb-user">Aigameria</span>
        <time class="xmb-clock"></time>
      </header>
      <div class="xmb-stage">
        <div class="xmb-track" aria-label="${esc(entry.name)} Cross Media Bar">
          ${categories.map((category) => categoryMarkup(category, covers)).join('')}
        </div>
      </div>
      <p class="xmb-hints">Arrows or D-pad browse &#183; Enter or &#9400; select &#183; Esc or &#927; back</p>
      <section class="xmb-panel" hidden role="dialog" aria-label="XMB submenu">
        <div class="xmb-panel-inner">
          <p class="xmb-panel-kicker">XMB</p>
          <h2 class="xmb-panel-title"></h2>
          <p class="xmb-panel-note">Simulated XMB screen &#8212; this web rebuild shows the structure; it cannot change the console's own settings.</p>
          <label class="xmb-profile" hidden>Profile name
            <input class="xmb-profile-input" type="text" maxlength="24" placeholder="Aigameria" autocomplete="off" spellcheck="false" aria-label="Profile name">
          </label>
          <p class="xmb-profile-saved" role="status" hidden>Saved on this device.</p>
          <button class="xmb-btn" type="button" data-act="back">Back</button>
        </div>
      </section>
      <aside class="xmb-details" hidden aria-label="Game details">
        <div class="xmb-details-inner">
          <div class="xmb-details-text">
            <p class="xmb-details-kicker"></p>
            <h2 class="xmb-details-title"></h2>
            <p class="xmb-details-meta"></p>
            <p class="xmb-details-body"></p>
            <dl class="xmb-details-grid"></dl>
          </div>
          <div class="xmb-details-art"><img alt="" draggable="false"></div>
        </div>
        <div class="xmb-details-actions">
          <button class="xmb-btn xmb-btn--primary" type="button" data-act="play">Play</button>
          <button class="xmb-btn xmb-btn--gallery" type="button" data-act="gallery">Gallery</button>
          <button class="xmb-btn xmb-btn--stats" type="button" data-act="stats">Stats</button>
          <button class="xmb-btn xmb-btn--fav" type="button" data-act="fav" aria-pressed="false">Favourite</button>
          <button class="xmb-btn" type="button" data-act="back">Back</button>
        </div>
      </aside>
      <div class="xmb-search" hidden role="dialog" aria-modal="true" aria-label="Search games">
        <div class="xmb-search-head">
          <span class="xmb-search-icon">${iconFor('search')}</span>
          <input class="xmb-search-input" type="search" placeholder="Search games" autocomplete="off" spellcheck="false" aria-label="Search games">
          <button class="xmb-btn" type="button" data-act="back">Back</button>
        </div>
        <ul class="xmb-search-results" role="listbox"></ul>
        <p class="xmb-search-empty" hidden>No games found.</p>
      </div>
      <div class="xmb-launch" hidden aria-live="polite">
        <div class="xmb-launch-card">
          <img class="xmb-launch-art" alt="" draggable="false">
          <p class="xmb-launch-title"></p>
          <div class="xmb-launch-line"><span></span></div>
          <p class="xmb-launch-note">PlayStation 3</p>
        </div>
      </div>
      <div class="xmb-toast" hidden role="status"></div>
    </div>`;
}
