// The Wii Menu markup: channel grid, top bar with clock and Mii, round
// corner buttons, the glove hand pointer, and the light details and launch
// layers. Nothing is shared with the PlayStation environments.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const MII_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="24" r="22" fill="#f2f7fd" stroke="#c3d3e5" stroke-width="2"/>
  <circle cx="24" cy="24" r="15" fill="#f6d7bd"/>
  <path d="M12 22c1-8 5.5-12 12-12s11 4 12 12c-3.2-4.6-7.2-6.4-12-6.4S15.2 17.4 12 22z" fill="#4a3728"/>
  <circle cx="19" cy="24" r="1.6" fill="#33404f"/>
  <circle cx="29" cy="24" r="1.6" fill="#33404f"/>
  <path d="M20 29c1.4 1.6 2.7 2.3 4 2.3s2.6-.7 4-2.3" fill="none" stroke="#33404f" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

const DISC_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="wiiDiscGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef8ff"/>
      <stop offset="0.5" stop-color="#9cc8ee"/>
      <stop offset="1" stop-color="#dcf0ff"/>
    </linearGradient>
  </defs>
  <circle cx="32" cy="32" r="26" fill="url(#wiiDiscGrad)" stroke="#7aa7cf" stroke-width="2"/>
  <circle cx="32" cy="32" r="9" fill="#f8fcff" stroke="#7aa7cf" stroke-width="2"/>
  <circle cx="32" cy="32" r="3" fill="#7aa7cf"/>
  <path d="M18 20a20 20 0 0 1 14-8" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
</svg>`;

const MAIL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M4 7l8 6 8-6"/></svg>`;

// The Wii Options button carries a wrench, not the word "Wii" again.
const OPTIONS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.6 6.4a3.6 3.6 0 0 0-5 4.9L4 16.9 7.1 20l5.6-5.6a3.6 3.6 0 0 0 4.9-5l-2.2 2.2-2.5-.6-.6-2.5 2.3-2.1z"/></svg>`;

const HAND_SVG = `<svg viewBox="0 0 44 52" aria-hidden="true">
  <g fill="#ffffff" stroke="#4a5160" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <rect x="15" y="21" width="25" height="27" rx="12"/>
    <path d="M12 29C12 15 14.4 5 19 5c4.4 0 6 10 6 24z"/>
    <rect x="6" y="26" width="9" height="16" rx="4.5" transform="rotate(-22 10.5 34)"/>
    <path d="M29 31h8M29 37h8" fill="none" stroke-width="1.5"/>
  </g>
</svg>`;

function channelMarkup(channel, index, covers) {
  if (channel.kind === 'disc') {
    return `<button class="wii-channel wii-channel--disc" type="button" data-index="${index}" aria-label="Disc Channel">
      <span class="wii-channel-art wii-disc">${DISC_SVG}</span>
      <span class="wii-channel-name">Disc Channel</span>
    </button>`;
  }
  if (channel.kind === 'game') {
    return `<button class="wii-channel" type="button" data-index="${index}" aria-label="${esc(channel.label)}">
      <span class="wii-channel-art"><img src="${covers.get(channel.game.id)}" alt="" draggable="false"></span>
      <span class="wii-channel-name">${esc(channel.label)}</span>
    </button>`;
  }
  return `<button class="wii-channel wii-channel--empty" type="button" data-index="${index}" aria-label="Empty channel">
    <span class="wii-channel-art"><span class="wii-plus" aria-hidden="true">+</span></span>
    <span class="wii-channel-name">&nbsp;</span>
  </button>`;
}

export function wiiMarkup({ entry, channels, covers }) {
  return `
    <div class="wii" tabindex="-1">
      <div class="wii-bg" aria-hidden="true"></div>
      <header class="wii-top">
        <span class="wii-logo">Wii</span>
        <div class="wii-when">
          <time class="wii-clock"></time>
          <span class="wii-date"></span>
        </div>
        <div class="wii-profile">
          <span class="wii-mii" aria-hidden="true">${MII_SVG}</span>
          <span class="wii-user">Aigameria</span>
        </div>
      </header>
      <main class="wii-grid" aria-label="${esc(entry.name)} channels">
        ${channels.map((channel, index) => channelMarkup(channel, index, covers)).join('')}
      </main>
      <div class="wii-bottom">
        <button class="wii-round" type="button" data-act="options" aria-label="Wii Options">${OPTIONS_SVG}</button>
        <p class="wii-hints">Point, or arrows and D-pad &#183; Enter or &#9400; opens &#183; Esc or &#927; back</p>
        <button class="wii-round" type="button" data-act="mail" aria-label="Message Board">${MAIL_SVG}<span class="wii-mail-badge">1</span></button>
      </div>
      <div class="wii-hand" aria-hidden="true">${HAND_SVG}</div>
      <section class="wii-details" hidden aria-label="Channel details">
        <div class="wii-details-card">
          <div class="wii-details-art"><img alt="" draggable="false"></div>
          <div class="wii-details-text">
            <p class="wii-details-kicker"></p>
            <h2 class="wii-details-title"></h2>
            <p class="wii-details-meta"></p>
            <p class="wii-details-body"></p>
            <dl class="wii-details-grid"></dl>
            <div class="wii-details-actions">
              <button type="button" class="wii-btn wii-btn--go" data-act="start">Start</button>
              <button type="button" class="wii-btn wii-btn--gallery" data-act="gallery">Gallery</button>
              <button type="button" class="wii-btn wii-btn--stats" data-act="stats">Stats</button>
              <button type="button" class="wii-btn wii-btn--fav" data-act="fav" aria-pressed="false">Favourite</button>
              <button type="button" class="wii-btn" data-act="back">Back</button>
            </div>
          </div>
        </div>
      </section>
      <div class="wii-launch" hidden aria-live="polite">
        <div class="wii-launch-card">
          <img class="wii-launch-art" alt="" draggable="false">
          <p class="wii-launch-title"></p>
          <div class="wii-launch-bar"><span></span></div>
        </div>
      </div>
      <div class="wii-toast" hidden role="status"></div>
    </div>`;
}
