// Console identities for the wall: a wordmark set in each family's own
// typography (see console-themes/logos.css) and a small drawn glyph.
// The glyphs are original line drawings, not copied brand artwork.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

const GLYPHS = {
  sony: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M32 7 L41 22 H23 Z"/>
    <rect x="43" y="8" width="14" height="14" rx="1.5"/>
    <circle cx="18" cy="44" r="8.5"/>
    <path d="M39 38 L54 53 M54 38 L39 53"/>
  </svg>`,
  nintendo: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" aria-hidden="true">
    <rect x="10" y="10" width="44" height="44" rx="11"/>
    <path d="M32 10 V54"/>
    <circle cx="21" cy="25" r="3" fill="currentColor" stroke="none"/>
    <circle cx="43" cy="25" r="3" fill="currentColor" stroke="none"/>
  </svg>`,
  xbox: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true">
    <circle cx="32" cy="32" r="22"/>
    <path d="M21 19 C27 26 30 31 32 34 C34 37 37 42 43 47"/>
    <path d="M43 19 C37 26 34 31 32 34 C30 37 25 42 21 47"/>
  </svg>`,
  sega: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true">
    <path d="M50 21 A22 22 0 1 0 54 39"/>
    <path d="M32 25 A8 8 0 1 1 26 36"/>
  </svg>`,
  atari: `<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
    <path d="M14 12 H22 L26 52 H20 Z"/>
    <path d="M28 6 H36 L37 52 H27 Z"/>
    <path d="M42 12 H50 L44 52 H38 Z"/>
  </svg>`,
  steam: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true">
    <circle cx="32" cy="32" r="22"/>
    <circle cx="41" cy="24" r="6"/>
    <path d="M22 43 L35 30"/>
    <circle cx="22" cy="43" r="4" fill="currentColor"/>
  </svg>`,
  pc: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="10" y="12" width="44" height="30" rx="4"/>
    <path d="M26 52 H38 M32 42 V52"/>
  </svg>`,
  other: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 10 H46 V54 H18 Z"/>
    <path d="M24 18 H40 V30 H24 Z"/>
    <circle cx="32" cy="44" r="4"/>
  </svg>`,
};

export function glyphFor(brand) {
  return GLYPHS[brand] || GLYPHS.other;
}

// compact: the short wordmark used on a wall chip.
// Otherwise: the full wordmark and its badge, as the stage shows it.
export function logoHtml(entry, { compact = false } = {}) {
  const style = entry.style || 'other';
  const text = compact ? entry.label : entry.wordmark || entry.name;
  const badge = !compact && entry.badge ? `<span class="logo-badge">${escapeHtml(entry.badge)}</span>` : '';
  return `<span class="logo logo--${escapeHtml(style)}"><span class="logo-word">${escapeHtml(text)}</span>${badge}</span>`;
}
