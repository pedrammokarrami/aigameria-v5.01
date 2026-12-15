// Procedural cover art: every game gets its own original SVG cover built
// from its palette, motif and title, drawn into a data URI. No image files
// and no external requests are involved.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>]/g, (character) => ESCAPES[character]);
}

function wrapTitle(text, max = 13) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line) line = word;
    else if ((line + ' ' + word).length <= max) line += ' ' + word;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function hashOf(text) {
  let hash = 7;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) % 100000;
  return hash;
}

function motifMarkup(kind, accent) {
  const stroke = `fill="none" stroke="${accent}" stroke-linecap="round"`;
  switch (kind) {
    case 'rings':
      return `<g ${stroke} stroke-width="12" opacity=".62">
        <circle cx="430" cy="200" r="132"/><circle cx="430" cy="200" r="86"/><circle cx="430" cy="200" r="40"/>
      </g>`;
    case 'orbit':
      return `<g ${stroke} stroke-width="10" opacity=".6">
        <ellipse cx="300" cy="220" rx="220" ry="86" transform="rotate(-18 300 220)"/>
        <circle cx="300" cy="220" r="64" fill="${accent}" opacity=".35" stroke="none"/>
      </g>`;
    case 'ridge':
      return `<g opacity=".55">
        <path d="M0 420 L150 250 L260 360 L380 210 L520 380 L600 300 L600 520 L0 520 Z" fill="${accent}" opacity=".28"/>
        <path d="M0 470 L120 330 L240 430 L360 300 L500 440 L600 380" ${stroke} stroke-width="8"/>
      </g>`;
    case 'shards':
      return `<g opacity=".6">
        <path d="M90 120 L230 60 L180 250 Z" fill="${accent}" opacity=".4"/>
        <path d="M330 80 L520 140 L400 290 Z" fill="${accent}" opacity=".22"/>
        <path d="M170 300 L300 170 L350 330 Z" fill="${accent}" opacity=".3"/>
      </g>`;
    case 'grid':
      return `<g ${stroke} stroke-width="6" opacity=".38">
        <path d="M420 40 V420 M500 40 V420 M580 40 V420 M340 100 H600 M340 200 H600 M340 300 H600 M340 400 H600"/>
      </g>`;
    default:
      return `<g opacity=".5">
        <circle cx="450" cy="230" r="120" fill="${accent}" opacity=".28"/>
        <path d="M0 340 H600" ${stroke} stroke-width="6" opacity=".6"/>
      </g>`;
  }
}

export function coverFor(game, entry) {
  const palette = game.palette || ['#081226', '#3d7dff', '#9be7ff'];
  const [deep, accent, light] = palette;
  const seed = hashOf(game.id || game.title || 'game');
  const angle = 20 + (seed % 50);
  const lines = wrapTitle(game.title);
  const titleLines = lines
    .map(
      (line, index) =>
        `<text x="46" y="${648 + index * 54}" font-family="Helvetica, Arial, sans-serif" font-size="46" font-weight="700" fill="${light}">${esc(line)}</text>`
    )
    .join('');
  const platform = entry ? (entry.label || entry.name || '').toUpperCase() : '';
  const footer = [platform, game.year ? String(game.year) : ''].filter(Boolean).join(' \u00b7 ');
  const glyph = motifMarkup(game.motif || 'horizon', accent);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${deep}"/>
        <stop offset="0.6" stop-color="${accent}" stop-opacity="0.55"/>
        <stop offset="1" stop-color="${deep}"/>
      </linearGradient>
      <radialGradient id="glow" cx="${30 + (seed % 40)}%" cy="28%" r="72%">
        <stop offset="0" stop-color="${accent}" stop-opacity="0.65"/>
        <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="800" fill="${deep}"/>
    <rect width="600" height="800" fill="url(#bg)"/>
    <rect width="600" height="500" fill="url(#glow)"/>
    <g transform="rotate(${angle} 300 250)">${glyph}</g>
    <rect y="560" width="600" height="240" fill="${deep}" opacity="0.72"/>
    <rect x="46" y="52" width="52" height="5" rx="2.5" fill="${light}" opacity="0.85"/>
    ${titleLines}
    <text x="46" y="752" font-family="Helvetica, Arial, sans-serif" font-size="19" letter-spacing="4" fill="${light}" opacity="0.72">${esc(footer)}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
