// Xbox 360 environment markup: the shared chrome (logo, dashboard
// switcher, clock, search) and its details, search and launch layers. Each
// dashboard draws itself into .x360-stage with its own markup and rules.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const XBOX_ORB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 8 C9.8 10.2 11 11.6 12 12.8 C13 14 14.2 15.4 16 16"/><path d="M16 8 C14.2 10.2 13 11.6 12 12.8 C11 14 9.8 15.4 8 16"/></svg>';
const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/></svg>';
const POWER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M12 3 V11"/><path d="M6.2 7.4 A8 8 0 1 0 17.8 7.4"/></svg>';

export function xboxMarkup({ entry, interfaces }) {
  return `
    <div class="xbox360" tabindex="-1">
      <header class="x360-top">
        <span class="x360-logo">
          <span class="x360-logo-orb">${XBOX_ORB}</span>
          <span class="x360-logo-word">XBOX<span class="x360-logo-badge">360</span></span>
        </span>
        <div class="x360-switch" role="tablist" aria-label="Xbox 360 dashboards">
          ${interfaces
            .map(
              (item, index) =>
                `<button class="x360-switch-btn" type="button" role="tab" data-interface="${esc(item.id)}" data-index="${index}">${esc(item.label)}</button>`
            )
            .join('')}
        </div>
        <div class="x360-top-right">
          <time class="x360-clock"></time>
          <button class="x360-iconbtn" type="button" data-act="search" aria-label="Search games" title="Search games">${SEARCH_ICON}</button>
          <button class="x360-iconbtn" type="button" data-act="power" aria-label="Power off and return to the console wall" title="Power off">${POWER_ICON}</button>
        </div>
      </header>
      <div class="x360-stage" aria-label="${esc(entry.name)} dashboard"></div>
      <p class="x360-hints">Arrows or D-pad browse &#183; Enter or &#9400; select &#183; Tab or Y switches dashboard &#183; Esc or &#927; back</p>
      <section class="x360-details" hidden aria-label="Game details">
        <div class="x360-details-card">
          <div class="x360-details-art"><img alt="" draggable="false"></div>
          <div class="x360-details-text">
            <p class="x360-details-kicker"></p>
            <h2 class="x360-details-title"></h2>
            <p class="x360-details-meta"></p>
            <p class="x360-details-body"></p>
            <dl class="x360-details-grid"></dl>
            <div class="x360-details-actions">
              <button type="button" class="x360-btn x360-btn--go" data-act="play">Play</button>
              <button type="button" class="x360-btn x360-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="x360-btn x360-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="x360-btn x360-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="x360-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="x360-search" hidden role="dialog" aria-modal="true" aria-label="Search games">
        <div class="x360-search-box">
          <input class="x360-search-input" type="search" placeholder="Search games" autocomplete="off" spellcheck="false" aria-label="Search games">
          <button class="x360-btn" type="button" data-act="back">Back</button>
        </div>
        <ul class="x360-search-results" role="listbox"></ul>
        <p class="x360-search-empty" hidden>No games match that search.</p>
      </div>
      <div class="x360-launch" hidden aria-live="polite">
        <div class="x360-launch-card">
          <span class="x360-launch-orb" aria-hidden="true">${XBOX_ORB}</span>
          <img class="x360-launch-art" alt="" draggable="false">
          <p class="x360-launch-title"></p>
          <div class="x360-launch-bar"><span></span></div>
        </div>
      </div>
      <div class="x360-toast" hidden role="status"></div>
    </div>`;
}
