'use strict';

// The scoring rubric of the Console Authenticity & AAA Visual Quality Benchmark.
// Every score is computed from measured evidence (rendered DOM, computed CSS,
// screenshot pixels, module source) against the console's authenticity dossier
// and the published criteria below. Nothing is scored without its evidence, and
// every failed criterion carries a measured problem and a concrete suggestion.
//
// Visual quality criteria (0-10 each, nine of them):
//   material, lighting, typography, iconography, background, depth, animation,
//   responsive, identity.
// Authenticity (0-10): palette (2), typography (2), layout/menu (2), icons (2),
//   signature features (2), minus up to 1 point for anti-authenticity patterns.

const { luminance, normalise, edgeMap } = require('../console-home/compare.js');

const QUALITY_CRITERIA = [
  'material',
  'lighting',
  'typography',
  'iconography',
  'background',
  'depth',
  'animation',
  'responsive',
  'identity',
];

const QUALITY_LABELS = {
  material: 'Material Quality',
  lighting: 'Lighting & Reflections',
  typography: 'Typography',
  iconography: 'Iconography',
  background: 'Background & Environment',
  depth: 'Depth & Layering',
  animation: 'Animation & Transitions',
  responsive: 'Responsive Quality',
  identity: 'Visual Identity',
};

const QUALITY_RUBRIC = {
  material: '2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2)',
  lighting: '2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2)',
  typography: '2 two or more font families, 2 four or more sizes, 2 three or more weights, 2 tracking/uppercase/text-shadow, 2 distinct display/logo face (each 0-2)',
  iconography: '2 at least two custom icon marks, 2 two or more drawn svg/art marks, 2 zero emoji, 2 labelled controls, 2 logo/wordmark mark (each 0-2)',
  background: '2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2)',
  depth: '2 z-index/stacking, 2 layered shadows, 2 transform/perspective depth, 2 three or more surface tones, 2 blur/filter/overlay separation (each 0-2)',
  animation: '2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2)',
  responsive: 'mobile 390x844: 2 no horizontal overflow, 2 no off-screen controls, 2 no targets under 32px, 2 no clipped text, 2 console media-query rules (each 0-2)',
  identity: '3 authenticity score, 3 distinctiveness from other consoles, 2 palette hue richness, 2 logo/brand mark and maker name (all from measured evidence)',
};

const AUTHENTICITY_RUBRIC = {
  palette: '0-2: matched expected hue families in the rendered screenshot (each expected family counted once)',
  typography: '0-2: matched expected typography categories in computed/declared fonts and italic style',
  layout: '0-2: matched expected menu/layout signals in the rendered DOM and geometry',
  icons: '0-2: matched expected icon traits in the rendered icon/svg/text-label evidence',
  signature: '0-2: matched expected console signature keywords in rendered text, classes and aria labels',
  avoid: 'up to -1: anti-authenticity patterns detected in CSS/DOM (glassmorphism, neon glow, modern cards, generic dashboard, stock photo)',
};

const HUE_FAMILIES = [
  'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'indigo', 'violet', 'pink', 'brown', 'black', 'grey', 'white',
];

const HUE_ALIASES = {
  dark: ['black', 'grey'],
  light: ['white', 'grey'],
  silver: ['grey'],
  gold: ['yellow'],
  pink: ['pink', 'violet'],
  purple: ['violet', 'indigo'],
  violet: ['violet'],
  indigo: ['indigo'],
  lightblue: ['cyan', 'blue'],
  wood: ['brown'],
  brown: ['brown'],
  white: ['white'],
  black: ['black'],
  grey: ['grey'],
  red: ['red'],
  orange: ['orange'],
  yellow: ['yellow'],
  green: ['green'],
  cyan: ['cyan'],
  blue: ['blue'],
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function round(value, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function normaliseText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

function hueFamilyOf(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (l < 0.06) return 'black';
  if (l > 0.94 && s < 0.16) return 'white';
  if (s < 0.09) {
    if (l < 0.18) return 'black';
    if (l > 0.86) return 'white';
    return 'grey';
  }
  if (h >= 15 && h < 50 && s >= 0.2 && s <= 0.85 && l < 0.55) return 'brown';
  if (h < 15 || h >= 345) return 'red';
  if (h < 40) return 'orange';
  if (h < 65) return 'yellow';
  if (h < 160) return 'green';
  if (h < 200) return 'cyan';
  if (h < 250) return 'blue';
  if (h < 285) return 'indigo';
  if (h < 320) return 'violet';
  return 'pink';
}

function paletteStatsFromRgba(rgba, width, height) {
  const counts = Object.fromEntries(HUE_FAMILIES.map((family) => [family, 0]));
  let sampled = 0;
  let lumaSum = 0;
  const step = Math.max(1, Math.floor((width * height) / 120000));
  for (let i = 0, p = 0; i < width * height; i += step, p += 4 * step) {
    if (p + 2 >= rgba.length) break;
    const r = rgba[p];
    const g = rgba[p + 1];
    const b = rgba[p + 2];
    counts[hueFamilyOf(r, g, b)] += 1;
    lumaSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sampled += 1;
  }
  const hues = {};
  for (const family of HUE_FAMILIES) hues[family] = sampled ? round(counts[family] / sampled, 4) : 0;
  return {
    hues,
    luminanceMean: sampled ? round(lumaSum / sampled, 1) : 0,
    sampled,
  };
}

function fontCategories(evidence) {
  const families = [
    ...((evidence.fonts && evidence.fonts.families) || []).map((entry) => entry.family || entry),
    ...((evidence.fonts && evidence.fonts.declaredFamilies) || []),
    ...((evidence.css && evidence.css.fontDeclaredFamilies) || []),
  ].filter(Boolean);
  const categories = new Set();
  const matchedFamilies = {};
  for (const family of families) {
    const lower = String(family).toLowerCase();
    let category = null;
    if (/pixel|press start|vt323|silkscreen|bitmap|8-?bit|16-?bit/.test(lower)) category = 'pixel';
    else if (/mono|courier|lucida console|consolas|menlo|fixed/.test(lower)) category = 'mono';
    else if (/rounded|comic|maru|nunito|quicksand|baloo/.test(lower)) category = 'rounded';
    else if (/inter|segoe|system-ui|-apple-system|roboto|sf pro|ui-sans/.test(lower)) category = 'modern-sans';
    else if (/trebuchet|arial black|impact|helvetica|arial|tahoma|verdana|geneva|lucida grande/.test(lower)) category = 'retro-sans';
    else if (/georgia|times|serif/.test(lower)) category = 'serif';
    else if (/sans-serif/.test(lower)) category = 'modern-sans';
    if (category) {
      categories.add(category);
      if (!matchedFamilies[category]) matchedFamilies[category] = family;
    }
  }
  if (evidence.fonts && evidence.fonts.italicCount > 0) categories.add('display-italic');
  return { categories, matchedFamilies };
}

function layoutSignal(token, layout = {}) {
  switch (token) {
    case 'side-menu':
      return Boolean(layout.menuLike || layout.sidebarLike || layout.hasNav);
    case 'list':
      return Boolean(layout.listLike || layout.discListLike);
    case 'memory-card':
      return Boolean(layout.memoryCardLike);
    case 'disc-list':
      return Boolean(layout.discListLike);
    case 'cartridge':
      return Boolean(layout.cartridgeLike);
    case 'tile-grid':
      return Boolean(layout.tileGridLike || layout.channelGrid);
    case 'channel-grid':
      return Boolean(layout.channelGrid);
    case 'tile-row':
      return Boolean(layout.tileRowLike || layout.horizontalRow);
    case 'horizontal-bar':
      return Boolean(layout.horizontalBar);
    case 'bubble-home':
      return Boolean(layout.bubbleHome);
    case 'dashboard':
      return Boolean(layout.dashboardLike);
    case 'tabs':
      return Boolean(layout.tabsLike);
    case 'terminal':
      return Boolean(layout.terminalLike);
    case 'fullscreen-text':
      return Boolean(layout.terminalLike || layout.listLike);
    default:
      return false;
  }
}

function iconSignal(token, evidence, fonts) {
  const signals = evidence.signals || {};
  const buttons = evidence.buttons || {};
  switch (token) {
    case 'drawn-mark':
      return signals.logoMarks >= 1 || signals.svgCount >= 1;
    case 'pictograms':
      return signals.iconMarks >= 2 || signals.svgCount >= 2;
    case 'pixel-icons':
      return signals.iconMarks >= 2 && (fonts.categories.has('pixel') || fonts.categories.has('mono'));
    case 'minimal-glyphs':
      return signals.iconMarks >= 1 || signals.svgCount >= 1;
    case 'text-labels':
      return buttons.total >= 1 && buttons.ratio >= 0.5;
    default:
      return false;
  }
}

function backgroundSignal(token, evidence, palette) {
  const signals = evidence.signals || {};
  const css = evidence.css || {};
  const marks = String(evidence.marksText || '').toLowerCase();
  const hues = (palette && palette.hues) || {};
  switch (token) {
    case 'dark':
      return (palette && palette.luminanceMean < 105) || (hues.black || 0) + (hues.grey || 0) >= 0.45;
    case 'light':
      return (palette && palette.luminanceMean >= 105) || (hues.white || 0) + (hues.grey || 0) >= 0.45;
    case 'solid':
      return signals.gradients === 0 && signals.textures === 0;
    case 'gradient':
      return signals.gradients > 0 || css.gradientRules > 0;
    case 'radial-glow':
      return signals.radialGradients > 0 || signals.glowMarks > 0 || signals.coloredShadows > 0;
    case 'grid':
      return /grid|scanline/.test(marks) || signals.textures > 0;
    case 'wave':
      return /wave|ribbon|xmb/.test(marks) || (css.animationNames || []).some((name) => /wave|ribbon/i.test(name));
    case 'pattern':
      return signals.textures > 0 || /pattern|repeating|scanline|checker/.test(marks);
    case 'texture':
      return signals.textures > 0;
    case 'noise':
      return /noise|grain/.test(marks);
    case 'wood':
      return (hues.brown || 0) >= 0.05 || /wood|woodgrain/.test(marks);
    case 'stars':
      return /star|starfield/.test(marks);
    case 'scene':
      return signals.gradients >= 2 || signals.textures >= 1 || signals.pseudoLayers >= 2;
    default:
      return false;
  }
}

function antiPatternViolations(dossier, evidence) {
  const signals = evidence.signals || {};
  const css = evidence.css || {};
  const classes = String((evidence.classes || []).join(' ')).toLowerCase();
  const violations = [];
  for (const avoid of dossier.avoid || []) {
    if (avoid === 'glassmorphism' && (signals.backdropFilters > 0 || css.backdropRules > 0)) {
      violations.push(`glassmorphism: backdrop-filter is used on ${signals.backdropFilters} element(s)`);
    } else if (avoid === 'neon-glow' && (signals.glowMarks > 1 || signals.coloredShadows > 6)) {
      violations.push(`neon-glow: ${signals.glowMarks} glow markers and ${signals.coloredShadows} coloured shadows`);
    } else if (avoid === 'modern-cards' && (signals.roundedLarge >= 4 || /\bcard\b/.test(classes))) {
      violations.push(`modern-cards: ${signals.roundedLarge} large-radius surfaces or card classes`);
    } else if (avoid === 'generic-dashboard' && /\bdashboard|widget-grid|kpi\b/.test(classes)) {
      violations.push('generic-dashboard: dashboard widget classes are present');
    } else if (avoid === 'modern-settings-app' && /settings-sheet|settings-app|preferences-panel/.test(classes)) {
      violations.push('modern-settings-app: settings-app class vocabulary is present');
    } else if (avoid === 'stock-photo' && signals.imgCount > 0 && /https?:\/\//.test(String(evidence.marksText || ''))) {
      violations.push('stock-photo: external image URLs are present');
    }
  }
  return violations;
}

function evaluateAuthenticity(dossier, evidence, palette) {
  const gaps = [];
  const suggestions = [];

  // Palette 0-2.
  const expectedPalette = dossier.palette || [];
  const hueShares = (palette && palette.hues) || {};
  const paletteHits = [];
  const paletteMisses = [];
  for (const token of expectedPalette) {
    const families = HUE_ALIASES[token] || [token];
    const share = Math.max(...families.map((family) => hueShares[family] || 0));
    if (share >= 0.003) paletteHits.push({ token, share: round(share, 4) });
    else paletteMisses.push({ token, share: round(share, 4) });
  }
  const paletteScore = expectedPalette.length
    ? round((2 * paletteHits.length) / expectedPalette.length, 2)
    : 0;
  if (paletteMisses.length) {
    gaps.push(`Palette misses ${paletteMisses.map((item) => item.token).join(', ')} (measured share ${paletteMisses.map((item) => item.share).join(', ')})`);
    suggestions.push(`Bring the expected palette hues (${paletteMisses.map((item) => item.token).join(', ')}) into the home's surfaces: ${dossier.paletteNote}`);
  }

  // Typography 0-2.
  const fonts = fontCategories(evidence);
  const expectedTypography = dossier.typography || [];
  const typographyHits = expectedTypography.filter((token) => fonts.categories.has(token));
  const typographyMisses = expectedTypography.filter((token) => !fonts.categories.has(token));
  const typographyScore = expectedTypography.length ? round((2 * typographyHits.length) / expectedTypography.length, 2) : 0;
  if (typographyMisses.length) {
    gaps.push(`Typography misses ${typographyMisses.join(', ')}; measured categories: ${[...fonts.categories].join(', ') || 'none'}`);
    suggestions.push(`Set the console's authentic type voice (${typographyMisses.join(', ')}): ${dossier.typographyNote}`);
  }

  // Layout / menu 0-2.
  const expectedMenu = dossier.menu || [];
  const layoutHits = expectedMenu.filter((token) => layoutSignal(token, evidence.layout));
  const layoutMisses = expectedMenu.filter((token) => !layoutSignal(token, evidence.layout));
  const layoutScore = expectedMenu.length ? round((2 * layoutHits.length) / expectedMenu.length, 2) : 0;
  if (layoutMisses.length) {
    gaps.push(`Menu/layout misses ${layoutMisses.join(', ')}; dossier expects: ${dossier.menuNote}`);
    suggestions.push(`Restructure the home so the menu carries ${layoutMisses.join(', ')}: ${dossier.menuNote}`);
  }

  // Icons 0-2.
  const expectedIcons = dossier.icons || [];
  const iconHits = expectedIcons.filter((token) => iconSignal(token, evidence, fonts));
  const iconMisses = expectedIcons.filter((token) => !iconSignal(token, evidence, fonts));
  const iconScore = expectedIcons.length ? round((2 * iconHits.length) / expectedIcons.length, 2) : 0;
  if (iconMisses.length) {
    gaps.push(`Iconography misses ${iconMisses.join(', ')} (${(evidence.signals && evidence.signals.iconMarks) || 0} icon marks, ${(evidence.signals && evidence.signals.svgCount) || 0} svg, ${(evidence.signals && evidence.signals.emojis) || 0} emoji)`);
    suggestions.push(`Draw the console's own icon language (${iconMisses.join(', ')}): ${dossier.iconsNote}`);
  }

  // Signature features 0-2.
  const expectedSignature = dossier.signature || [];
  const marks = normaliseText(evidence.marksText);
  const signatureHits = expectedSignature.filter((keyword) => marks.includes(normaliseText(keyword)));
  const signatureMisses = expectedSignature.filter((keyword) => !marks.includes(normaliseText(keyword)));
  const signatureScore = expectedSignature.length ? round((2 * signatureHits.length) / expectedSignature.length, 2) : 0;
  if (signatureMisses.length) {
    gaps.push(`Signature features missing from the rendered home: ${signatureMisses.join(', ')}`);
    suggestions.push(`Add the console-specific elements ${signatureMisses.join(', ')}; unique traits for this console: ${(dossier.unique || []).join('; ')}`);
  }

  const violations = antiPatternViolations(dossier, evidence);
  const penalty = Math.min(1, violations.length * 0.5);
  if (violations.length) {
    gaps.push(`Anti-authenticity patterns: ${violations.join('; ')}`);
    suggestions.push(`Remove the patterns this console never had (${dossier.avoid.join(', ')}); keep the dossier's own vocabulary.`);
  }
  const raw = paletteScore + typographyScore + layoutScore + iconScore + signatureScore - penalty;
  const score = round(clamp(raw, 0, 10), 2);
  return {
    score,
    criteria: {
      palette: { score: paletteScore, max: 2, hits: paletteHits, misses: paletteMisses },
      typography: { score: typographyScore, max: 2, hits: typographyHits, misses: typographyMisses, detected: [...fonts.categories], matchedFamilies: fonts.matchedFamilies },
      layout: { score: layoutScore, max: 2, hits: layoutHits, misses: layoutMisses, signals: evidence.layout },
      icons: { score: iconScore, max: 2, hits: iconHits, misses: iconMisses, iconMarks: (evidence.signals && evidence.signals.iconMarks) || 0, svgCount: (evidence.signals && evidence.signals.svgCount) || 0 },
      signature: { score: signatureScore, max: 2, hits: signatureHits, misses: signatureMisses },
    },
    violations,
    penalty,
    gaps,
    suggestions,
    rubric: AUTHENTICITY_RUBRIC,
    palette: palette || null,
  };
}

function scorePoints(value, full, half) {
  if (value >= full) return 2;
  if (value >= half) return 1;
  return 0;
}

function evaluateQuality(context) {
  const { evidence, mobileEvidence, sourceText = '', authenticity, similarity } = context;
  const signals = evidence.signals || {};
  const css = evidence.css || {};
  const fonts = evidence.fonts || {};
  const layoutInfo = evidence.layout || {};
  const response = (mobileEvidence && mobileEvidence.responsive) || {};
  const mobileCss = (mobileEvidence && mobileEvidence.css) || {};
  const palette = context.palette || null;
  const criteria = {};
  const problems = [];
  const suggestions = [];
  const source = String(sourceText || '');
  const marksLower = String(evidence.marksText || '').toLowerCase();

  const fontCats = fontCategories(evidence);
  const familyCount = new Set([
    ...((fonts.families || []).map((entry) => entry.family || entry)),
    ...((fonts.declaredFamilies || [])),
  ]).size;
  const sizeCount = (fonts.sizes || []).length;
  const weightCount = (fonts.weights || []).length;
  const typeFlavour = (fonts.letterSpacingCount || 0) + (fonts.uppercaseCount || 0) + (fonts.textShadowCount || 0);
  const logoDifferent = (() => {
    if (!(signals.logoMarks >= 1)) return false;
    const families = (fonts.families || []).map((entry) => entry.family || entry);
    return families.length >= 1 || fonts.italicCount > 0 || (weightCount >= 2);
  })();

  // 1. Material Quality
  {
    let score = 0;
    score += scorePoints(signals.gradients + css.gradientRules, 3, 1);
    score += scorePoints(signals.shadows + css.shadowRules, 3, 1);
    score += signals.borders > 0 && signals.radii > 0 ? 2 : signals.borders > 0 || signals.radii > 0 ? 1 : 0;
    score += signals.backdropFilters + signals.filters + signals.blendModes + css.backdropRules + css.blendRules > 0 ? 2 : 0;
    score += signals.textures + signals.pseudoLayers > 0 ? 2 : 0;
    score = clamp(score, 0, 10);
    criteria.material = { score, rubric: QUALITY_RUBRIC.material, evidence: { gradients: signals.gradients, gradientRules: css.gradientRules, shadows: signals.shadows, shadowRules: css.shadowRules, borders: signals.borders, radii: signals.radii, backdropFilters: signals.backdropFilters, filters: signals.filters, blendModes: signals.blendModes, textures: signals.textures, pseudoLayers: signals.pseudoLayers } };
    if (score < 7) {
      problems.push(`Material Quality ${score}/10: surfaces are thin (${signals.gradients} gradients, ${signals.shadows} shadows, ${signals.borders} borders, ${signals.radii} radii, ${signals.textures} textures)`);
      suggestions.push(`Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: ${context.dossier.paletteNote}`);
    }
  }

  // 2. Lighting & Reflections
  {
    let score = 0;
    score += signals.radialGradients + css.gradientRules > 0 && signals.radialGradients > 0 ? 2 : signals.gradients > 0 ? 1 : 0;
    score += signals.coloredShadows > 0 || css.shadowRules > 0 ? 2 : 0;
    score += scorePoints(signals.glowMarks, 2, 1);
    score += signals.blendModes + signals.filters + css.blendRules + css.filterRules > 0 ? 2 : 0;
    score += signals.gradients >= 2 || signals.textures >= 1 ? 2 : signals.gradients >= 1 ? 1 : 0;
    score = clamp(score, 0, 10);
    criteria.lighting = { score, rubric: QUALITY_RUBRIC.lighting, evidence: { radialGradients: signals.radialGradients, coloredShadows: signals.coloredShadows, glowMarks: signals.glowMarks, blendModes: signals.blendModes, filters: signals.filters, gradients: signals.gradients, textures: signals.textures } };
    if (score < 7) {
      problems.push(`Lighting & Reflections ${score}/10: ${signals.radialGradients} radial gradients, ${signals.coloredShadows} coloured shadows, ${signals.glowMarks} glow/reflection markers`);
      suggestions.push(`Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: ${context.dossier.backgroundNote}`);
    }
  }

  // 3. Typography
  {
    let score = 0;
    score += scorePoints(familyCount, 2, 1);
    score += scorePoints(sizeCount, 4, 2);
    score += scorePoints(weightCount, 3, 2);
    score += scorePoints(typeFlavour, 2, 1);
    score += logoDifferent ? 2 : 0;
    score = clamp(score, 0, 10);
    criteria.typography = { score, rubric: QUALITY_RUBRIC.typography, evidence: { familyCount, families: (fonts.families || []).map((entry) => entry.family || entry).slice(0, 6), sizeCount, weightCount, letterSpacingCount: fonts.letterSpacingCount || 0, uppercaseCount: fonts.uppercaseCount || 0, textShadowCount: fonts.textShadowCount || 0, italicCount: fonts.italicCount || 0, categories: [...fontCats.categories] } };
    if (score < 7) {
      problems.push(`Typography ${score}/10: ${familyCount} family, ${sizeCount} sizes, ${weightCount} weights, ${fonts.letterSpacingCount || 0} tracked / ${fonts.uppercaseCount || 0} uppercase text elements`);
      suggestions.push(`Build a type scale with the console's authentic voice and a distinct logo face: ${context.dossier.typographyNote}`);
    }
  }

  // 4. Iconography
  {
    let score = 0;
    score += scorePoints(signals.iconMarks, 2, 1);
    score += scorePoints(signals.svgCount + signals.imgCount, 2, 1);
    score += signals.emojis === 0 ? 2 : 0;
    score += scorePoints((evidence.buttons && evidence.buttons.ratio) || 0, 0.6, 0.3);
    score += signals.logoMarks >= 1 ? 2 : 0;
    score = clamp(score, 0, 10);
    criteria.iconography = { score, rubric: QUALITY_RUBRIC.iconography, evidence: { iconMarks: signals.iconMarks, svgCount: signals.svgCount, imgCount: signals.imgCount, emojis: signals.emojis, buttonsWithTextRatio: (evidence.buttons && evidence.buttons.ratio) || 0, logoMarks: signals.logoMarks } };
    if (score < 7) {
      problems.push(`Iconography ${score}/10: ${signals.iconMarks} custom icon marks, ${signals.svgCount} inline svg, ${signals.logoMarks} logo marks, ${signals.emojis} emoji`);
      suggestions.push(`Replace generic glyphs with the console's own drawn iconography: ${context.dossier.iconsNote}`);
    }
  }

  // 5. Background & Environment
  {
    const bgLayers = signals.gradients + signals.textures;
    let score = 0;
    score += scorePoints(bgLayers, 2, 1);
    score += signals.radialGradients > 0 || signals.glowMarks > 0 ? 2 : 0;
    score += signals.textures > 0 || /pattern|grid|scanline|noise|wave/.test(marksLower) ? 2 : 0;
    score += scorePoints(signals.pseudoLayers + (layoutInfo.clockText ? 1 : 0), 2, 1);
    const hueCount = palette ? Object.values(palette.hues || {}).filter((share) => share >= 0.02).length : 0;
    score += hueCount >= 3 ? 2 : hueCount === 2 ? 1 : 0;
    score = clamp(score, 0, 10);
    criteria.background = { score, rubric: QUALITY_RUBRIC.background, evidence: { backgroundLayers: bgLayers, radialGradients: signals.radialGradients, textures: signals.textures, pseudoLayers: signals.pseudoLayers, hueFamilies: hueCount } };
    if (score < 7) {
      problems.push(`Background & Environment ${score}/10: ${bgLayers} background layers, ${signals.radialGradients} radial light, ${signals.textures} textures, ${hueCount} hue families`);
      suggestions.push(`Build a convincing environment behind the menu: ${context.dossier.backgroundNote}`);
    }
  }

  // 6. Depth & Layering
  {
    let score = 0;
    score += signals.zIndex + css.zIndexRules > 0 ? 2 : 0;
    score += scorePoints(signals.shadows + css.shadowRules, 2, 1);
    score += signals.transforms + signals.perspective + css.transformRules > 0 ? 2 : 0;
    score += scorePoints(evidence.colors ? evidence.colors.distinctBackgrounds : 0, 3, 2);
    score += signals.backdropFilters + signals.filters + signals.pseudoLayers + css.backdropRules + css.filterRules > 0 ? 2 : 0;
    score = clamp(score, 0, 10);
    criteria.depth = { score, rubric: QUALITY_RUBRIC.depth, evidence: { zIndex: signals.zIndex + css.zIndexRules, shadows: signals.shadows, transforms: signals.transforms, perspective: signals.perspective, distinctBackgrounds: (evidence.colors && evidence.colors.distinctBackgrounds) || 0, overlays: signals.backdropFilters + signals.filters + signals.pseudoLayers } };
    if (score < 7) {
      problems.push(`Depth & Layering ${score}/10: z-index ${signals.zIndex}, shadows ${signals.shadows}, transforms ${signals.transforms}, surface tones ${(evidence.colors && evidence.colors.distinctBackgrounds) || 0}`);
      suggestions.push('Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.');
    }
  }

  // 7. Animation & Transitions
  {
    let score = 0;
    score += scorePoints(css.transitionRules, 3, 1);
    score += css.animationRules > 0 ? 2 : 0;
    score += css.keyframesUsed > 0 || css.animationNames.length > 0 ? 2 : 0;
    score += css.reducedMotionRules > 0 || /prefers-reduced-motion|reducedMotion/.test(source) ? 2 : 0;
    score += /keydown|pointerdown|gamepad|createGamepadNav|console-kit/.test(source) ? 2 : 0;
    score = clamp(score, 0, 10);
    criteria.animation = { score, rubric: QUALITY_RUBRIC.animation, evidence: { transitionRules: css.transitionRules, animationRules: css.animationRules, keyframesUsed: css.keyframesUsed, keyframesDeclared: css.keyframesDeclared, animationNames: css.animationNames || [], reducedMotionRules: css.reducedMotionRules, interactionCode: /keydown|pointerdown|gamepad|createGamepadNav|console-kit/.test(source) } };
    if (score < 7) {
      problems.push(`Animation & Transitions ${score}/10: ${css.transitionRules} transition rules, ${css.animationRules} animation rules, ${css.keyframesUsed} used keyframes, reduced-motion ${css.reducedMotionRules > 0 ? 'yes' : 'no'}`);
      suggestions.push(`Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.`);
    }
  }

  // 8. Responsive Quality (from the mobile viewport capture)
  {
    const overflow = Boolean(response.horizontalOverflow);
    const offscreen = Number(response.offscreenCount || 0);
    const small = Number(response.smallTargets || 0);
    const clipped = Number(response.clippedText || 0);
    const responsiveRules = Number(mobileCss.responsiveRules || css.responsiveRules || 0);
    const mobileReady = Boolean(
      mobileEvidence &&
        mobileEvidence.responsive &&
        mobileEvidence.responsive.interactiveCount > 0 &&
        mobileEvidence.visibleCount > 0 &&
        !(mobileEvidence.errors && mobileEvidence.errors.length)
    );
    let score = 0;
    if (mobileReady) {
      score += overflow ? 0 : 2;
      score += offscreen === 0 ? 2 : offscreen <= 2 ? 1 : 0;
      score += small === 0 ? 2 : small <= 3 ? 1 : 0;
      score += clipped === 0 ? 2 : clipped <= 2 ? 1 : 0;
      score += responsiveRules > 0 ? 2 : 0;
    }
    score = clamp(score, 0, 10);
    criteria.responsive = { score, rubric: QUALITY_RUBRIC.responsive, evidence: { mobileReady, horizontalOverflow: overflow, scrollWidth: response.scrollWidth || 0, innerWidth: response.innerWidth || 0, offscreenCount: offscreen, smallTargets: small, clippedText: clipped, interactiveCount: response.interactiveCount || 0, responsiveRules } };
    if (score < 7) {
      problems.push(`Responsive Quality ${score}/10 (mobile ${response.innerWidth || 390}x${response.innerHeight || 844}): ${mobileReady ? `overflow ${overflow ? 'yes' : 'no'}, ${offscreen} off-screen, ${small} small targets, ${clipped} clipped text, ${responsiveRules} console media rules` : 'no usable mobile capture evidence'}`);
      suggestions.push('Rebuild the mobile composition at 390x844: a single-column hierarchy with 44px touch targets, no clipped labels and console-specific mobile rules rather than a squeezed desktop layout.');
    }
  }

  // 9. Visual Identity
  {
    const authScore = authenticity ? authenticity.score : 0;
    const maxSim = similarity && typeof similarity.maxSimilarity === 'number' ? similarity.maxSimilarity : 0;
    const hueCount = palette ? Object.values(palette.hues || {}).filter((share) => share >= 0.02).length : 0;
    const brandText = normaliseText(`${context.dossier.maker || ''}`);
    const brandWord = brandText.split(' ')[0] || '';
    const brandPresent = signals.logoMarks >= 1 && brandWord && marksLower.includes(brandWord);
    let score = 0;
    score += authScore >= 8 ? 3 : authScore >= 6 ? 2 : authScore >= 4 ? 1 : 0;
    score += maxSim <= 0.7 ? 3 : maxSim <= 0.8 ? 2 : maxSim <= 0.88 ? 1 : 0;
    score += hueCount >= 3 ? 2 : hueCount === 2 ? 1 : 0;
    score += brandPresent ? 2 : signals.logoMarks >= 1 ? 1 : 0;
    score = clamp(score, 0, 10);
    criteria.identity = { score, rubric: QUALITY_RUBRIC.identity, evidence: { authenticityScore: authScore, maxSimilarity: round(maxSim, 4), mostSimilarTo: similarity ? similarity.mostSimilarTo : null, hueFamilies: hueCount, logoMarks: signals.logoMarks, brandPresent } };
    if (score < 7) {
      problems.push(`Visual Identity ${score}/10: authenticity ${authScore}/10, closest console similarity ${round(maxSim, 2)}${similarity && similarity.mostSimilarTo ? ` (${similarity.mostSimilarTo})` : ''}, ${hueCount} hue families`);
      suggestions.push(`Sharpen this console's own identity: ${context.dossier.menuNote}; signature elements ${(context.dossier.unique || []).join(', ')}`);
    }
  }

  for (const criterion of QUALITY_CRITERIA) criteria[criterion].label = QUALITY_LABELS[criterion];
  const total = QUALITY_CRITERIA.reduce((sum, key) => sum + criteria[key].score, 0);
  const average = round(total / QUALITY_CRITERIA.length, 2);
  const weakest = QUALITY_CRITERIA.slice()
    .sort((a, b) => criteria[a].score - criteria[b].score || a.localeCompare(b))
    .slice(0, 3);
  return {
    criteria,
    total,
    average,
    aaa_gap: round(10 - average, 2),
    weakest,
    problems,
    suggestions,
    rubric: QUALITY_RUBRIC,
  };
}

// --------------------------------------------------------------- similarity

const SIM_HUE_BINS = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'indigo', 'violet', 'pink', 'brown', 'black', 'neutral'];

function downscaleRgba(rgba, width, height, targetWidth, targetHeight) {
  const out = new Uint8Array(targetWidth * targetHeight * 4);
  const scaleX = width / targetWidth;
  const scaleY = height / targetHeight;
  for (let y = 0; y < targetHeight; y += 1) {
    for (let x = 0; x < targetWidth; x += 1) {
      const x0 = Math.floor(x * scaleX);
      const y0 = Math.floor(y * scaleY);
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      const x1 = Math.min(width, Math.max(x0 + 1, Math.floor((x + 1) * scaleX)));
      const y1 = Math.min(height, Math.max(y0 + 1, Math.floor((y + 1) * scaleY)));
      for (let py = y0; py < y1; py += 1) {
        for (let px = x0; px < x1; px += 1) {
          const p = (py * width + px) * 4;
          r += rgba[p];
          g += rgba[p + 1];
          b += rgba[p + 2];
          count += 1;
        }
      }
      const q = (y * targetWidth + x) * 4;
      out[q] = Math.round(r / Math.max(1, count));
      out[q + 1] = Math.round(g / Math.max(1, count));
      out[q + 2] = Math.round(b / Math.max(1, count));
      out[q + 3] = 255;
    }
  }
  return out;
}

function similarityDescriptor(rgba, width, height) {
  const W = 160;
  const H = 100;
  const small = downscaleRgba(rgba, width, height, W, H);
  const luma = normalise(luminance(small, W, H));
  const edges = edgeMap(luma, W, H, 24);
  const blocks = new Float32Array(16 * 10);
  for (let by = 0; by < 10; by += 1) {
    for (let bx = 0; bx < 16; bx += 1) {
      let count = 0;
      for (let y = by * 10; y < by * 10 + 10; y += 1) {
        for (let x = bx * 10; x < bx * 10 + 10; x += 1) {
          count += edges[y * W + x];
        }
      }
      blocks[by * 16 + bx] = count / 100;
    }
  }
  const hues = new Float32Array(SIM_HUE_BINS.length);
  for (let i = 0, p = 0; i < W * H; i += 1, p += 4) {
    const family = hueFamilyOf(small[p], small[p + 1], small[p + 2]);
    const bin = family === 'grey' || family === 'white' ? 'neutral' : family;
    const at = SIM_HUE_BINS.indexOf(bin);
    if (at >= 0) hues[at] += 1;
  }
  for (let i = 0; i < hues.length; i += 1) hues[i] /= W * H;
  return { edges, blocks, hues };
}

function cosine(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 && nb === 0) return 1;
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

function compareDescriptors(a, b) {
  const edgeCos = cosine(a.edges, b.edges);
  const blockCos = cosine(a.blocks, b.blocks);
  const hueCos = cosine(a.hues, b.hues);
  return round(0.5 * edgeCos + 0.3 * blockCos + 0.2 * hueCos, 4);
}

function buildSimilarity(entries, options = {}) {
  const threshold = Number(options.threshold ?? 0.85);
  const pairs = [];
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i];
      const b = entries[j];
      if (!a.descriptor || !b.descriptor) continue;
      const score = compareDescriptors(a.descriptor, b.descriptor);
      pairs.push({
        a: a.id,
        b: b.id,
        score,
        sameLineage: Boolean(a.lineage && a.lineage === b.lineage),
        flagged: score >= threshold,
      });
    }
  }
  pairs.sort((x, y) => y.score - x.score);
  const best = new Map();
  for (const pair of pairs) {
    if (!best.has(pair.a) || pair.score > best.get(pair.a).score) {
      best.set(pair.a, { id: pair.b, score: pair.score, sameLineage: pair.sameLineage });
    }
    if (!best.has(pair.b) || pair.score > best.get(pair.b).score) {
      best.set(pair.b, { id: pair.a, score: pair.score, sameLineage: pair.sameLineage });
    }
  }
  const flagged = pairs.filter((pair) => pair.flagged);
  return {
    schema: 'aigameria.console-benchmark-similarity/1',
    threshold,
    pairsEvaluated: pairs.length,
    flagged,
    unrelatedOverlySimilar: flagged.filter((pair) => !pair.sameLineage),
    sameLineageSimilar: flagged.filter((pair) => pair.sameLineage),
    top: pairs.slice(0, 25),
    best,
  };
}

// ------------------------------------------------------------------ priority

function buildPriority(entries, config = {}) {
  const count = Number(config.priorityCount || 10);
  const ranked = entries
    .slice()
    .sort(
      (a, b) =>
        a.quality.average - b.quality.average ||
        a.authenticity.score - b.authenticity.score ||
        a.id.localeCompare(b.id)
    )
    .slice(0, count);

  function specificAction(entry, criterion, criterionResult) {
    const dossier = entry.dossier;
    const measured = criterionResult.evidence || {};
    switch (criterion) {
      case 'material':
        return `Build a layered material system for ${entry.name}: ${dossier.paletteNote}; surfaces must carry ${dossier.backgroundNote} and the unique ${(dossier.unique || [])[0] || dossier.menuNote}. Replace flat panels with gradients, shadows, borders/pseudo-texture and a tactile focus plate. Measured: ${measured.gradients || 0} gradients, ${measured.shadows || 0} shadows, ${measured.borders || 0} borders, ${measured.radii || 0} radii, ${measured.textures || 0} textures.`;
      case 'lighting':
        return `Light the ${entry.name} home as ${dossier.backgroundNote} using the ${dossier.maker} palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: ${measured.radialGradients || 0} radial gradients, ${measured.coloredShadows || 0} coloured shadows, ${measured.glowMarks || 0} reflection/glow markers.`;
      case 'typography':
        return `Set ${entry.name}'s type system to ${dossier.typographyNote}: a distinct display/logo face, at least 3 weights and 4 sizes, tracked labels, readable at 390px. Measured: ${measured.familyCount || 0} families, ${measured.sizeCount || 0} sizes, ${measured.weightCount || 0} weights, ${measured.letterSpacingCount || 0} tracked text elements.`;
      case 'background':
        return `Rebuild the background of ${entry.name} as ${dossier.backgroundNote}, with layered environment depth (${(dossier.unique || [])[0] || dossier.menuNote}) rather than a flat single colour. Measured: ${measured.backgroundLayers || 0} background layers, ${measured.radialGradients || 0} radial light, ${measured.textures || 0} textures, ${measured.hueFamilies || 0} hue families.`;
      case 'depth':
        return `Structure ${entry.name} in three visible planes (ambient background, menu focus, details) using ${dossier.menuNote}; add elevation shadows, z-index order and perspective depth. Measured: ${measured.zIndex || 0} z-index, ${measured.shadows || 0} shadows, ${measured.transforms || 0} transforms, ${measured.distinctBackgrounds || 0} surface tones.`;
      case 'animation':
        return `Give ${entry.name} its own motion grammar in ${dossier.behavior}: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: ${measured.transitionRules || 0} transition rules, ${measured.animationRules || 0} animation rules, ${measured.keyframesUsed || 0} used keyframes, ${measured.reducedMotionRules || 0} reduced-motion rules). No generic fade.`;
      case 'responsive':
        return `Rebuild ${entry.name} for 390x844 as the mobile form of ${dossier.menuNote}: single-column hierarchy, 44px touch targets, no clipped labels and console-specific @media rules. Measured: ${entry.mobile && entry.mobile.responsive ? `overflow=${entry.mobile.responsive.horizontalOverflow}, offscreen=${entry.mobile.responsive.offscreenCount}, small=${entry.mobile.responsive.smallTargets}, clipped=${entry.mobile.responsive.clippedText}` : 'mobile evidence incomplete'}.`;
      case 'identity':
        return `Raise ${entry.name}'s visual identity by expressing ${(dossier.unique || []).join('; ')} inside the home (${dossier.menuNote}) and removing ${(dossier.avoid || []).join(', ') || 'generic patterns'}. Closest console: ${entry.similarity ? `${entry.similarity.mostSimilarTo} (${entry.similarity.max_similarity})` : 'n/a'}.`;
      default:
        return `Rework ${QUALITY_LABELS[criterion]} from its measured evidence.`;
    }
  }

  const plans = ranked.map((entry, index) => {
    const dossier = entry.dossier;
    const weakest = entry.quality.weakest.map((criterion) => ({
      criterion,
      label: QUALITY_LABELS[criterion],
      score: entry.quality.criteria[criterion].score,
      evidence: entry.quality.criteria[criterion].evidence,
    }));
    const steps = [];
    let stepNumber = 1;
    for (const weak of entry.quality.weakest) {
      const criterion = entry.quality.criteria[weak];
      steps.push({
        step: stepNumber++,
        criterion: weak,
        label: QUALITY_LABELS[weak],
        current_score: criterion.score,
        problem: entry.quality.problems.find((problem) => problem.startsWith(`${QUALITY_LABELS[weak]} `)) || `${QUALITY_LABELS[weak]} scored ${criterion.score}/10`,
        action:
          criterion.score < 7
            ? `${specificAction(entry, weak, criterion)} Acceptance criteria: ${QUALITY_RUBRIC[weak]}.`
            : `Protect the current strength while raising the others: keep ${QUALITY_LABELS[weak]} at ${criterion.score}/10 and express ${(dossier.unique || [])[0] || dossier.menuNote}.`,
        evidence: criterion.evidence,
        acceptance: `${QUALITY_LABELS[weak]} >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.`,
      });
    }
    if (entry.authenticity.gaps.length) {
      steps.push({
        step: stepNumber++,
        criterion: 'authenticity',
        label: 'Authenticity',
        current_score: entry.authenticity.score,
        problem: entry.authenticity.gaps.join('; '),
        action: `Align the page with the dossier: ${entry.authenticity.suggestions.join(' ')} Console-specific traits to express: ${(dossier.unique || []).join('; ')}.`,
        evidence: { authenticity: entry.authenticity.criteria, violations: entry.authenticity.violations },
        acceptance: `Authenticity >= 8/10 with no anti-pattern violations (${(dossier.avoid || []).join(', ') || 'none'}).`,
      });
    }
    if (entry.mobile && entry.mobile.responsive && entry.mobile.responsive.horizontalOverflow) {
      steps.push({
        step: stepNumber++,
        criterion: 'responsive',
        label: 'Responsive Quality (mobile overflow)',
        current_score: entry.quality.criteria.responsive.score,
        problem: `Mobile 390x844 horizontal overflow: scrollWidth ${entry.mobile.responsive.scrollWidth} > ${entry.mobile.responsive.innerWidth}`,
        action: 'Constrain the home to the mobile viewport with a single-column composition and console-specific media rules; do not hide the console identity to fix overflow.',
        evidence: entry.mobile.responsive,
        acceptance: 'scrollWidth <= innerWidth at 390x844 and 360x800; touch targets >= 44px; layout drift on the desktop reference stays 0.',
      });
    }
    return {
      rank: index + 1,
      id: entry.id,
      name: entry.name,
      maker: entry.maker,
      lineage: dossier.lineage,
      overall_score: entry.quality.average,
      gap_to_aaa: entry.quality.aaa_gap,
      authenticity_score: entry.authenticity.score,
      regression_status: entry.regression ? entry.regression.desktop.status : 'unknown',
      weakest_criteria: weakest,
      authenticity_gaps: entry.authenticity.gaps,
      dossier: {
        paletteNote: dossier.paletteNote,
        menuNote: dossier.menuNote,
        typographyNote: dossier.typographyNote,
        iconsNote: dossier.iconsNote,
        backgroundNote: dossier.backgroundNote,
        behavior: dossier.behavior,
        unique: dossier.unique,
        avoid: dossier.avoid,
      },
      plan: steps,
      guardrails: [
        'Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.',
        `Keep the console's authentic vocabulary: ${dossier.menuNote}.`,
        'Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.',
      ],
      verification: 'Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.',
    };
  });
  return {
    schema: 'aigameria.console-benchmark-priority/1',
    count: plans.length,
    selection: 'ten lowest AAA quality averages (tie: lower authenticity, then id)',
    plans,
  };
}

module.exports = {
  QUALITY_CRITERIA,
  QUALITY_LABELS,
  QUALITY_RUBRIC,
  AUTHENTICITY_RUBRIC,
  HUE_FAMILIES,
  paletteStatsFromRgba,
  evaluateAuthenticity,
  evaluateQuality,
  similarityDescriptor,
  compareDescriptors,
  buildSimilarity,
  buildPriority,
  hueFamilyOf,
  fontCategories,
  downscaleRgba,
};
