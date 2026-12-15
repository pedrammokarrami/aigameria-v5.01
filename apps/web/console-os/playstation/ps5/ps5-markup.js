// The PlayStation 5 environment's markup, kept apart from its behaviour.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/></svg>';
const POWER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 3 V11"/><path d="M6.2 7.4 A8 8 0 1 0 17.8 7.4"/></svg>';

export function tileMarkup(game, cover) {
  return `<button class="ps5-tile" type="button" data-game="${esc(game.id)}" aria-label="${esc(game.title)}">
    <span class="ps5-tile-art"><img src="${cover}" alt="" draggable="false"></span>
  </button>`;
}

export function ps5Markup(entry) {
  return `
    <div class="ps5" tabindex="-1">
      <div class="ps5-ambient" aria-hidden="true">
        <div class="ps5-ambient-art"></div>
        <div class="ps5-ambient-glow"></div>
      </div>
      <header class="ps5-top">
        <div class="ps5-profile">
          <span class="ps5-avatar" aria-hidden="true">A</span>
          <span class="ps5-user">Aigameria</span>
        </div>
        <div class="ps5-top-right">
          <time class="ps5-clock"></time>
          <button class="ps5-iconbtn" type="button" data-act="search" aria-label="Search games" title="Search games">${SEARCH_ICON}</button>
          <button class="ps5-iconbtn" type="button" data-act="power" aria-label="Power off and return to the console wall" title="Power off">${POWER_ICON}</button>
        </div>
      </header>
      <div class="ps5-recent" hidden>
        <p class="ps5-recent-label">Recently played</p>
        <div class="ps5-recent-row"></div>
      </div>
      <section class="ps5-rail" aria-label="${esc(entry.name)} game library">
        <div class="ps5-tiles"></div>
      </section>
      <section class="ps5-info">
        <div class="ps5-info-text">
          <p class="ps5-kicker"></p>
          <h1 class="ps5-title"></h1>
          <p class="ps5-meta"></p>
        </div>
        <div class="ps5-info-actions">
          <button class="ps5-btn ps5-btn--play" type="button" data-act="play"><span aria-hidden="true">&#9654;</span> Play</button>
          <button class="ps5-btn" type="button" data-act="details">Details</button>
        </div>
      </section>
      <aside class="ps5-panel ps5-details" hidden aria-label="Game details">
        <button class="ps5-close" type="button" data-act="close" aria-label="Close details">&#10005;</button>
        <div class="ps5-details-art"></div>
        <h2 class="ps5-details-title"></h2>
        <p class="ps5-details-meta"></p>
        <p class="ps5-details-body"></p>
        <dl class="ps5-details-grid"></dl>
        <div class="ps5-details-actions">
          <button class="ps5-btn ps5-btn--play" type="button" data-act="play">Play</button>
          <button class="ps5-btn ps5-btn--gallery" type="button" data-act="gallery">Gallery</button>
          <button class="ps5-btn ps5-btn--stats" type="button" data-act="stats">Stats</button>
          <button class="ps5-btn ps5-btn--fav" type="button" data-act="fav" aria-pressed="false">Favourite</button>
        </div>
      </aside>
      <div class="ps5-search" hidden role="dialog" aria-modal="true" aria-label="Search games">
        <div class="ps5-search-box">
          <input class="ps5-search-input" type="search" placeholder="Search games" autocomplete="off" spellcheck="false" aria-label="Search games">
          <button class="ps5-close" type="button" data-act="close" aria-label="Close search">&#10005;</button>
        </div>
        <div class="ps5-search-results" role="listbox"></div>
        <p class="ps5-search-empty" hidden>No games match that search.</p>
      </div>
      <div class="ps5-launch" hidden aria-live="polite">
        <div class="ps5-launch-art"></div>
        <div class="ps5-launch-copy">
          <p class="ps5-launch-kicker"></p>
          <h2 class="ps5-launch-title"></h2>
          <p class="ps5-launch-meta"></p>
          <div class="ps5-launch-bar"><span></span></div>
        </div>
      </div>
    </div>`;
}
