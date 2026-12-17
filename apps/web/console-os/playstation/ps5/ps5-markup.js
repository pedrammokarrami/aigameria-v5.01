// The PlayStation 5 environment's markup, kept apart from its behaviour.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 L21 21"/></svg>';
const POWER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 3 V11"/><path d="M6.2 7.4 A8 8 0 1 0 17.8 7.4"/></svg>';
const MIC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5 A6.5 6.5 0 0 0 18.5 11.5"/><path d="M12 18 V21"/></svg>';
const BAG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8 H19 L20 21 H4 Z"/><path d="M8.5 8 V6.5 A3.5 3.5 0 0 1 15.5 6.5 V8"/></svg>';
const COMPASS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 L13.4 13.4 L8.5 15.5 L10.6 10.6 Z"/></svg>';
const GRID_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';
const GALLERY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17 L9.5 12 L13 15 L16 12.5 L20 17"/></svg>';
const GEAR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5 V5.5 M12 18.5 V20.5 M3.5 12 H5.5 M18.5 12 H20.5 M6 6 L7.4 7.4 M16.6 16.6 L18 18 M18 6 L16.6 7.4 M7.4 16.6 L6 18"/></svg>';
const PS_MARK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.4 4.2 V19.4 L12.4 20.2 V8.1 L15.6 9 C16.6 9.3 16.9 10 16.9 11 C16.9 12.2 16.3 12.8 15.2 12.5 L12.4 11.7 V14.1 L15.6 14.9 C17.9 15.4 19 14.1 19 12 C19 9.8 17.7 8.4 15.4 7.8 L9.4 6.1 Z"/><path d="M6.6 16.7 C5.1 17.2 4.8 17.8 6.3 18.2 C7.9 18.6 10.4 18.4 11.9 17.9 L11.9 16.3 C10.7 16.7 8.9 17 7.4 16.9 C6.8 16.8 6.7 17 6.6 16.7 Z"/></svg>';

// The installed mark on a downloaded game: the PS logo and "Installed".
export function installedMarkup(installed) {
  return installed
    ? '<span class="ps5-installed">Installed<span class="ps5-installed-ps" aria-hidden="true">' + PS_MARK + '</span></span>'
    : '';
}

export function priceMarkup(game) {
  const price = game && game.price ? String(game.price) : '';
  return price ? '<span class="ps5-price">' + esc(price) + '</span>' : '';
}

export function tileMarkup(game, cover) {
  return `<button class="ps5-tile" type="button" data-game="${esc(game.id)}" aria-label="${esc(game.title)}">
    <span class="ps5-tile-art"><img src="${cover}" alt="" draggable="false"></span>
    <span class="ps5-tile-copy"><strong>${esc(game.title)}</strong><em>PS5</em></span>
  </button>`;
}

export function storeCardMarkup(game, cover, { installed = false, headingLevel = false } = {}) {
  const genre = game.genre || game.category || '';
  return `<button class="ps5-store-card" type="button" data-game="${esc(game.id)}" aria-label="${esc(game.title)}">
    <span class="ps5-store-art">
      <img src="${cover}" alt="" draggable="false">
      <span class="ps5-store-tag">PS5</span>
      ${game.ratingLabel ? `<span class="ps5-store-rate">${esc(game.ratingLabel)}</span>` : ''}
    </span>
    <span class="ps5-store-foot">${installedMarkup(installed)}${priceMarkup(game)}</span>
    ${headingLevel ? `<span class="ps5-store-name">${esc(game.title)}</span>` : ''}
    ${!headingLevel && genre ? `<span class="ps5-store-genre">${esc(genre)}</span>` : ''}
  </button>`;
}

export function ps5Markup(entry) {
  return `
    <div class="ps5" tabindex="-1">
      <div class="ps5-ambient" aria-hidden="true">
        <div class="ps5-ambient-art ps5-ambient-art--a"></div>
        <div class="ps5-ambient-art ps5-ambient-art--b"></div>
        <div class="ps5-ambient-glow"></div>
        <div class="ps5-ambient-orbs"></div>
      </div>

      <header class="ps5-top">
        <div class="ps5-profile">
          <span class="ps5-avatar" aria-hidden="true">A</span>
          <span class="ps5-user">Aigameria</span>
        </div>
        <div class="ps5-top-right">
          <button class="ps5-storebtn" type="button" data-act="store" aria-label="Open the PlayStation Store">Store</button>
          <time class="ps5-clock"></time>
          <button class="ps5-iconbtn" type="button" data-act="search" aria-label="Search the Store" title="Search">${SEARCH_ICON}</button>
          <button class="ps5-iconbtn" type="button" data-act="power" aria-label="Power off and return to the console selection" title="Power off">${POWER_ICON}</button>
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
          <button class="ps5-btn ps5-btn--back" type="button" data-act="back" aria-label="Back to the console selection">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 L8 12 L15 19"/></svg>
          </button>
          <button class="ps5-btn ps5-btn--play" type="button" data-act="play"><span aria-hidden="true">&#9654;</span> Play</button>
          <button class="ps5-btn ps5-btn--details" type="button" data-act="details">Details</button>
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

      <section class="ps5-storeview" hidden aria-label="PlayStation Store">
        <header class="ps5-store-top">
          <nav class="ps5-store-tabs" role="tablist" aria-label="Store sections">
            <button type="button" role="tab" data-storetab="games" aria-selected="true">Games</button>
            <button type="button" role="tab" data-storetab="media" aria-selected="false">Media</button>
            <button type="button" role="tab" data-storetab="players" aria-selected="false">Players</button>
          </nav>
          <div class="ps5-store-tools">
            <button class="ps5-storetool" type="button" data-act="search" aria-label="Search the PlayStation Store">${SEARCH_ICON}</button>
            <button class="ps5-storetool" type="button" data-act="details" aria-label="Details of the selected game">${GEAR_ICON}</button>
            <span class="ps5-avatar ps5-avatar--sm" aria-hidden="true">A</span>
            <time class="ps5-store-clock"></time>
          </div>
        </header>
        <div class="ps5-store-apps" id="ps5Apps"></div>
        <div class="ps5-store-panel" data-storepanel="games">
          <article class="ps5-hero">
            <div class="ps5-hero-live" aria-hidden="true"></div>
            <div class="ps5-hero-copy">
              <p class="ps5-hero-kicker"></p>
              <h2 class="ps5-hero-title"></h2>
              <p class="ps5-hero-text"></p>
            </div>
            <div class="ps5-hero-row" id="ps5HeroRow"></div>
          </article>
          <section class="ps5-store-shelf" aria-label="PlayStation 5 games">
            <h3 class="ps5-store-section">PlayStation 5 games</h3>
            <div class="ps5-store-grid" id="ps5StoreGrid"></div>
          </section>
        </div>
        <div class="ps5-store-panel ps5-store-empty" data-storepanel="media" hidden>
          <strong>No media on the AIGAMERIA server yet.</strong>
          <span>Music, films and photo rows appear here only when the server holds them.</span>
        </div>
        <div class="ps5-store-panel ps5-store-empty" data-storepanel="players" hidden>
          <div class="ps5-me"><span class="ps5-avatar" aria-hidden="true">A</span><strong>Aigameria</strong><span>Player · this device</span></div>
          <span>Profiles and friends stay on this device in the console wall.</span>
        </div>
      </section>

      <div class="ps5-search" hidden role="dialog" aria-modal="true" aria-label="PlayStation Store search">
        <header class="ps5-search-tabs" aria-hidden="true">
          <span class="is-on">Games</span><span>Media</span><span>Players</span>
        </header>
        <div class="ps5-search-box">
          <span class="ps5-search-icon" aria-hidden="true">${SEARCH_ICON}</span>
          <input class="ps5-search-input" type="search" placeholder="Search games" autocomplete="off" spellcheck="false" aria-label="Search PlayStation Store games">
          <button class="ps5-mic" type="button" data-act="voice" aria-label="Search by voice">${MIC_ICON}</button>
          <button class="ps5-close" type="button" data-act="close" aria-label="Close search">&#10005;</button>
        </div>
        <p class="ps5-search-note" role="status" aria-live="polite" hidden></p>
        <div class="ps5-search-results" role="listbox" aria-label="PlayStation Store results"></div>
        <div class="ps5-search-addons" hidden></div>
        <p class="ps5-search-empty" hidden>No PlayStation 5 games match that search.</p>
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

export const PS5_APPS = [
  { id: 'store', label: 'PS Store', icon: BAG_ICON, act: 'search' },
  { id: 'explore', label: 'Explore', icon: COMPASS_ICON, act: 'explore' },
  { id: 'games', label: 'Games', icon: GRID_ICON, act: 'library' },
  { id: 'gallery', label: 'Gallery', icon: GALLERY_ICON, act: 'gallery' },
];
