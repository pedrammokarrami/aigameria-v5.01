// The Console Authenticity & AAA Visual Quality Benchmark logic, tested on
// synthetic evidence and dossiers with no browser: the 53 dossiers cover the 53
// consoles, every score is bounded and backed by evidence, a colour-only
// palette change is a colour difference and not a layout difference, similar
// designs are detected, and the priority list holds ten independent plans.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const rubric = require('./console-benchmark/rubric.js');
const { DOSSIERS } = require('./console-benchmark/authenticity/dossiers.js');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(readFileSync(join(root, 'apps/web/console-catalog/catalog.json'), 'utf8'));

function emptySignals() {
  return {
    gradients: 0, radialGradients: 0, textures: 0, shadows: 0, coloredShadows: 0, backdropFilters: 0,
    filters: 0, blendModes: 0, borders: 0, radii: 0, roundedLarge: 0, transforms: 0, perspective: 0,
    zIndex: 0, pseudoLayers: 0, svgCount: 0, imgCount: 0, canvasCount: 0, iconMarks: 0, logoMarks: 0,
    emojis: 0, glowMarks: 0,
  };
}

function emptyEvidence() {
  return {
    viewport: { label: 'desktop', width: 1280, height: 800 },
    view: 'os|0',
    elementCount: 0,
    visibleCount: 0,
    marksText: '',
    classes: [],
    fonts: { families: [], declaredFamilies: [], sizes: [], weights: [], italicCount: 0, uppercaseCount: 0, letterSpacingCount: 0, textShadowCount: 0 },
    colors: { palette: [], distinctBackgrounds: 0 },
    signals: emptySignals(),
    buttons: { total: 0, withText: 0, ratio: 0 },
    layout: {},
    css: {
      rulesMatched: 0, transitionRules: 0, animationRules: 0, animationNames: [], keyframesUsed: 0,
      keyframesDeclared: 0, gradientRules: 0, backdropRules: 0, shadowRules: 0, radiusRules: 0,
      fontRules: 0, textShadowRules: 0, blendRules: 0, filterRules: 0, transformRules: 0,
      zIndexRules: 0, responsiveRules: 0, reducedMotionRules: 0, fontDeclaredFamilies: [],
    },
    responsive: { innerWidth: 390, innerHeight: 844, scrollWidth: 390, scrollHeight: 844, horizontalOverflow: false, offscreenCount: 0, smallTargets: 0, clippedText: 0, interactiveCount: 0, hasViewportMeta: true },
    errors: [],
  };
}

function richEvidence() {
  const evidence = {
    viewport: { label: 'desktop', width: 1280, height: 800 },
    view: 'os|3',
    elementCount: 220,
    visibleCount: 140,
    marksText: 'xbox xbox 360 dashboard blades nxe metro library settings store memory xbox guide play details microsoft',
    classes: ['xbox-dashboard', 'xbox-tile', 'xbox-logo', 'xbox-bar', 'xbox-clock'],
    fonts: {
      families: [{ family: '"Segoe UI", sans-serif', count: 20 }, { family: '"Arial Black", sans-serif', count: 2 }],
      declaredFamilies: ['Segoe UI', 'Arial Black'],
      sizes: [11, 13, 16, 22, 34, 48],
      weights: ['400', '600', '700', '900'],
      italicCount: 1,
      uppercaseCount: 4,
      letterSpacingCount: 3,
      textShadowCount: 2,
    },
    colors: { palette: [{ hex: '#0b0f0e', count: 40 }], distinctBackgrounds: 5 },
    signals: {
      ...emptySignals(),
      gradients: 4, radialGradients: 2, textures: 2, shadows: 6, coloredShadows: 3, backdropFilters: 0,
      filters: 1, blendModes: 1, borders: 6, radii: 5, roundedLarge: 2, transforms: 3, perspective: 2,
      zIndex: 4, pseudoLayers: 3, svgCount: 5, imgCount: 3, iconMarks: 6, logoMarks: 2, glowMarks: 3,
    },
    buttons: { total: 12, withText: 11, ratio: 0.917 },
    layout: {
      hasNav: true, menuLike: true, sidebarLike: true, horizontalBar: true, gridLike: true, horizontalRow: true,
      listLike: true, channelGrid: false, bubbleHome: false, terminalLike: false, cartridgeLike: false,
      discListLike: false, memoryCardLike: true, dashboardLike: true, tabsLike: true, tileRowLike: true,
      tileGridLike: true, logoText: true, clockText: true,
    },
    css: {
      rulesMatched: 60, transitionRules: 6, animationRules: 4, animationNames: ['xboxSweep', 'xboxPulse'],
      keyframesUsed: 2, keyframesDeclared: 3, gradientRules: 5, backdropRules: 0, shadowRules: 7,
      radiusRules: 5, fontRules: 6, textShadowRules: 2, blendRules: 1, filterRules: 1, transformRules: 4,
      zIndexRules: 3, responsiveRules: 3, reducedMotionRules: 1, fontDeclaredFamilies: ['Segoe UI', 'Arial Black'],
    },
    responsive: { innerWidth: 390, innerHeight: 844, scrollWidth: 390, scrollHeight: 1800, horizontalOverflow: false, offscreenCount: 0, smallTargets: 0, clippedText: 0, interactiveCount: 12, hasViewportMeta: true },
    errors: [],
  };
  return evidence;
}

function richPalette() {
  const count = 1000;
  const hues = {};
  for (const family of rubric.HUE_FAMILIES) hues[family] = 0;
  hues.green = 0.2;
  hues.black = 0.5;
  hues.white = 0.15;
  hues.grey = 0.15;
  return { hues, luminanceMean: 40, sampled: count };
}

test('every console in the catalog has a complete authenticity dossier', () => {
  assert.equal(catalog.consoles.length, 53);
  assert.equal(Object.keys(DOSSIERS).length, 53);
  for (const entry of catalog.consoles) {
    const dossier = DOSSIERS[entry.id];
    assert.ok(dossier, `${entry.id} has a dossier`);
    for (const field of ['maker', 'generation', 'lineage', 'palette', 'paletteNote', 'menu', 'menuNote', 'typography', 'typographyNote', 'icons', 'iconsNote', 'background', 'backgroundNote', 'behavior', 'signature', 'unique', 'avoid', 'confidence', 'basis']) {
      assert.ok(dossier[field] !== undefined && dossier[field] !== '', `${entry.id} dossier has ${field}`);
    }
    assert.ok(Array.isArray(dossier.palette) && dossier.palette.length >= 2, `${entry.id} palette documented`);
    assert.ok(Array.isArray(dossier.unique) && dossier.unique.length >= 1, `${entry.id} has console-specific features`);
    assert.ok(Array.isArray(dossier.signature) && dossier.signature.length >= 1, `${entry.id} has signature features`);
    assert.ok(Array.isArray(dossier.avoid) && dossier.avoid.length >= 1, `${entry.id} has anti-patterns`);
    assert.ok(dossier.basis.length > 10, `${entry.id} documents the basis of the dossier`);
  }
});

test('the rubric publishes nine measured quality criteria and one authenticity rubric', () => {
  assert.equal(rubric.QUALITY_CRITERIA.length, 9);
  for (const criterion of rubric.QUALITY_CRITERIA) {
    assert.ok(rubric.QUALITY_LABELS[criterion], `${criterion} has a label`);
    assert.ok(rubric.QUALITY_RUBRIC[criterion], `${criterion} has a rubric`);
  }
  assert.deepEqual(Object.keys(rubric.AUTHENTICITY_RUBRIC), ['palette', 'typography', 'layout', 'icons', 'signature', 'avoid']);
});

test('no score is issued without evidence: empty evidence scores zero and lists gaps', () => {
  const dossier = DOSSIERS.ps1;
  const authenticity = rubric.evaluateAuthenticity(dossier, emptyEvidence(), { hues: {}, luminanceMean: 0 });
  assert.equal(authenticity.score, 0);
  assert.ok(authenticity.gaps.length >= 4);
  assert.equal(authenticity.criteria.palette.score, 0);
  assert.equal(authenticity.criteria.layout.score, 0);
  const quality = rubric.evaluateQuality({
    evidence: emptyEvidence(),
    mobileEvidence: emptyEvidence(),
    sourceText: '',
    dossier,
    authenticity,
    similarity: { maxSimilarity: 1, mostSimilarTo: 'ps2' },
    palette: { hues: {}, luminanceMean: 0 },
  });
  for (const criterion of rubric.QUALITY_CRITERIA) {
    assert.ok(quality.criteria[criterion].score >= 0 && quality.criteria[criterion].score <= 10);
  }
  assert.equal(quality.criteria.material.score, 0);
  assert.equal(quality.criteria.responsive.score, 0);
  assert.ok(quality.average < 3, 'empty evidence cannot score high');
  assert.ok(quality.problems.length >= 6);
  assert.ok(quality.suggestions.length >= 6);
});

test('rich measured evidence scores high and every criterion carries its evidence', () => {
  const dossier = DOSSIERS.xbox360;
  const palette = richPalette();
  const authenticity = rubric.evaluateAuthenticity(dossier, richEvidence(), palette);
  assert.ok(authenticity.score >= 7, `rich evidence authenticity ${authenticity.score}`);
  assert.equal(authenticity.criteria.palette.score > 0, true);
  assert.equal(authenticity.criteria.typography.score > 0, true);
  assert.equal(authenticity.criteria.layout.score > 0, true);
  assert.equal(authenticity.criteria.icons.score > 0, true);
  assert.equal(authenticity.criteria.signature.score > 0, true);
  const quality = rubric.evaluateQuality({
    evidence: richEvidence(),
    mobileEvidence: richEvidence(),
    sourceText: 'createGamepadNav({ keydown: true, reducedMotion });',
    dossier,
    authenticity,
    similarity: { maxSimilarity: 0.42, mostSimilarTo: 'xbox' },
    palette,
  });
  for (const criterion of rubric.QUALITY_CRITERIA) {
    assert.ok(quality.criteria[criterion].score >= 0 && quality.criteria[criterion].score <= 10);
    assert.ok(quality.criteria[criterion].evidence, `${criterion} keeps its evidence`);
  }
  assert.ok(quality.average >= 8, `rich evidence AAA ${quality.average}`);
  assert.equal(quality.aaa_gap, Math.round((10 - quality.average) * 100) / 100);
  const again = rubric.evaluateQuality({
    evidence: richEvidence(),
    mobileEvidence: richEvidence(),
    sourceText: 'createGamepadNav({ keydown: true, reducedMotion });',
    dossier,
    authenticity,
    similarity: { maxSimilarity: 0.42, mostSimilarTo: 'xbox' },
    palette,
  });
  assert.deepEqual(again.criteria, quality.criteria, 'the rubric is deterministic');
});

test('anti-authenticity patterns cost authenticity points', () => {
  const dossier = { ...DOSSIERS.ps1, avoid: ['glassmorphism'] };
  const evidence = richEvidence();
  evidence.signals.backdropFilters = 3;
  evidence.css.backdropRules = 2;
  const clean = rubric.evaluateAuthenticity(dossier, richEvidence(), richPalette());
  const glassy = rubric.evaluateAuthenticity(dossier, evidence, richPalette());
  assert.ok(glassy.violations.some((item) => item.startsWith('glassmorphism')));
  assert.ok(glassy.score < clean.score);
  assert.equal(glassy.penalty, 0.5);
});

test('palette hue statistics measure the rendered image, not the dossier', () => {
  const width = 8;
  const height = 8;
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const p = i * 4;
    rgba[p] = 200;
    rgba[p + 1] = 30;
    rgba[p + 2] = 30;
    rgba[p + 3] = 255;
  }
  const stats = rubric.paletteStatsFromRgba(rgba, width, height);
  assert.ok(stats.hues.red > 0.9);
  assert.equal(stats.hues.blue, 0);
  assert.ok(stats.luminanceMean > 0);
});

test('similarity flags identical homes and keeps same-lineage pairs separate', () => {
  const same = { edges: new Float32Array([1, 0, 1, 1, 0, 1]), blocks: new Float32Array([0.5, 0.2, 0.4, 0.1]), hues: new Float32Array([0.2, 0, 0, 0, 0, 0.8]) };
  const other = { edges: new Float32Array([0, 1, 0, 0, 1, 0]), blocks: new Float32Array([0.1, 0.9, 0.0, 0.8]), hues: new Float32Array([0, 0.9, 0, 0, 0.1, 0]) };
  assert.equal(rubric.compareDescriptors(same, same), 1);
  assert.ok(rubric.compareDescriptors(same, other) < 0.85);
  const similarity = rubric.buildSimilarity(
    [
      { id: 'genesis', lineage: 'sega-console', descriptor: same },
      { id: 'megadrive', lineage: 'sega-console', descriptor: same },
      { id: 'ps5', lineage: 'playstation', descriptor: same },
      { id: 'atari2600', lineage: 'atari', descriptor: other },
    ],
    { threshold: 0.85 }
  );
  assert.equal(similarity.flagged.length, 3);
  assert.equal(similarity.sameLineageSimilar.length, 1);
  assert.equal(similarity.unrelatedOverlySimilar.length, 2);
  assert.equal(similarity.pairsEvaluated, 6);
});

test('the priority list picks the ten lowest AAA pages and gives each an independent plan', () => {
  const dossier = DOSSIERS.ps1;
  const entries = [];
  for (let index = 0; index < 13; index += 1) {
    const score = 4 + index * 0.4;
    const criteria = {};
    for (const criterion of rubric.QUALITY_CRITERIA) {
      criteria[criterion] = { score: index === 0 ? 2 : 8, evidence: { synthetic: index } };
    }
    entries.push({
      id: `console-${index}`,
      name: `Console ${index}`,
      maker: 'Test',
      lineage: dossier.lineage,
      dossier,
      quality: {
        average: score,
        aaa_gap: Math.round((10 - score) * 100) / 100,
        weakest: index === 0 ? ['material', 'lighting', 'typography'] : ['identity', 'responsive', 'depth'],
        criteria,
        problems: index === 0 ? ['Material Quality 2/10: flat', 'Lighting & Reflections 2/10: none', 'Typography 2/10: one font'] : [],
        suggestions: index === 0 ? ['Rework material system', 'Build lighting', 'Build typography scale'] : [],
      },
      authenticity: { score: index === 0 ? 4 : 8, gaps: index === 0 ? ['misses signature'] : [], suggestions: index === 0 ? ['Add CD Player vocabulary'] : [], criteria: {}, violations: [] },
      mobile: { responsive: { horizontalOverflow: index === 0, scrollWidth: 500, innerWidth: 390 } },
      regression: { desktop: { status: 'match' } },
    });
  }
  const priority = rubric.buildPriority(entries, { priorityCount: 10 });
  assert.equal(priority.plans.length, 10);
  assert.equal(priority.plans[0].id, 'console-0');
  assert.equal(priority.plans[9].id, 'console-9');
  const first = priority.plans[0];
  assert.ok(first.plan.length >= 3);
  assert.ok(first.plan.every((step) => step.problem && step.action && step.acceptance));
  assert.ok(first.guardrails.some((line) => /colours only/i.test(line)));
  assert.ok(first.plan.some((step) => step.criterion === 'respons' || step.criterion === 'responsive'));
  assert.ok(first.dossier.menuNote.length > 0);
});
