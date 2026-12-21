'use strict';

// Captures every console home at the desktop and mobile viewports and collects
// the DOM/CSS evidence the benchmark scores against the authenticity dossiers.
// Everything that could make a capture differ between runs is pinned: frozen
// clock, UTC, en-US, reduced motion, fresh localStorage, no intro film and no
// external network. The reference images of tests/console-home are only read,
// never written here.

const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const PROJECT = path.resolve(__dirname, '..', '..');

async function loadMakers() {
  const file = path.join(PROJECT, 'apps/web/console-catalog/makers.js');
  const source = await fs.readFile(file, 'utf8');
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(source, 'utf8').toString('base64')}`;
  const loaded = await import(moduleUrl);
  return loaded.MAKERS || [];
}

async function loadConsoles() {
  const file = path.join(PROJECT, 'apps/web/console-catalog/catalog.json');
  const catalog = JSON.parse(await fs.readFile(file, 'utf8'));
  return (catalog.consoles || []).map((entry) => ({
    id: entry.id,
    name: entry.name,
    family: entry.family,
    year: entry.year,
    maker: entry.maker,
  }));
}

function initScript({ fixedTime }) {
  const fixed = Date.parse(fixedTime);
  const RealDate = Date;
  class FrozenDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(fixed);
      else super(...args);
    }
    static now() {
      return fixed;
    }
  }
  window.Date = FrozenDate;
  try {
    localStorage.clear();
  } catch (error) {
    /* storage can be blocked; the capture still runs */
  }
  const realPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this && this.id === 'tvVideo') {
      return Promise.reject(new Error('intro film skipped for the benchmark capture'));
    }
    return realPlay.apply(this, arguments);
  };
}

async function waitForHome(page, id) {
  await page.waitForFunction(
    (wanted) => {
      const tv = window.__consoleTV;
      if (!tv || tv.consoleId !== wanted) return false;
      return tv.view === 'os' || tv.view === 'collection';
    },
    id,
    { timeout: 30_000 }
  );
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const pending = [...document.images].filter((image) => !image.complete);
    await Promise.all(
      pending.map(
        (image) =>
          new Promise((resolve) => {
            const done = () => resolve();
            image.addEventListener('load', done, { once: true });
            image.addEventListener('error', done, { once: true });
            setTimeout(done, 2500);
          })
      )
    );
  });
  await page.waitForTimeout(250);
}

async function collectEvidence(page, label) {
  return page.evaluate((viewportLabel) => {
    const os = document.getElementById('tvOs');
    const games = document.getElementById('tvGames');
    const host = os && !os.hidden && os.childElementCount ? os : games && !games.hidden ? games : document.body;

    function parseColor(value) {
      if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return null;
      const match = String(value).match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(/[, /]+/).map((number) => parseFloat(number));
      if (parts.length >= 4 && parts[3] === 0) return null;
      const rgb = parts.slice(0, 3).map((number) => Math.max(0, Math.min(255, Math.round(Number.isFinite(number) ? number : 0))));
      return '#' + rgb.map((number) => number.toString(16).padStart(2, '0')).join('');
    }

    function hasOwnText(element) {
      for (const node of element.childNodes) {
        if (node.nodeType === 3 && String(node.textContent || '').trim()) return true;
      }
      return false;
    }

    const all = [host, ...host.querySelectorAll('*')];
    const visible = [];
    for (const element of all) {
      if (element.hidden) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
      visible.push({ element, rect, style });
    }

    const classTokens = new Set();
    for (const element of [host, ...visible.map((item) => item.element)]) {
      for (const token of element.classList || []) classTokens.add(token);
    }

    const signals = {
      gradients: 0,
      radialGradients: 0,
      textures: 0,
      shadows: 0,
      coloredShadows: 0,
      backdropFilters: 0,
      filters: 0,
      blendModes: 0,
      borders: 0,
      radii: 0,
      roundedLarge: 0,
      transforms: 0,
      perspective: 0,
      zIndex: 0,
      pseudoLayers: 0,
      svgCount: host.querySelectorAll('svg').length,
      imgCount: host.querySelectorAll('img').length,
      canvasCount: host.querySelectorAll('canvas').length,
      iconMarks: 0,
      logoMarks: 0,
      emojis: 0,
      glowMarks: 0,
    };
    const fontFamilies = new Map();
    const fontSizes = new Set();
    const fontWeights = new Set();
    let italicCount = 0;
    let uppercaseCount = 0;
    let letterSpacingCount = 0;
    let textShadowCount = 0;
    const colorCounts = new Map();
    const backgroundColors = new Set();
    let buttons = 0;
    let buttonsWithText = 0;
    let interactive = 0;
    let offscreen = 0;
    let smallTargets = 0;
    let clippedText = 0;
    const rects = [];
    const classPrefix = classTokens;

    function addColor(value) {
      const hex = parseColor(value);
      if (!hex) return;
      colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
      if (hex !== '#000000' && hex !== '#ffffff') backgroundColors.add(hex);
    }

    function isClippedByAncestor(element) {
      let parent = element.parentElement;
      while (parent && parent !== host && parent !== document.body) {
        const style = getComputedStyle(parent);
        if (/(hidden|auto|scroll|clip)/.test(style.overflowX) || /(hidden|auto|scroll|clip)/.test(style.overflow)) return true;
        parent = parent.parentElement;
      }
      return false;
    }

    const pseudoLimit = Math.min(visible.length, 350);
    for (let index = 0; index < visible.length; index += 1) {
      const { element, rect, style } = visible[index];
      if (style.backgroundImage && style.backgroundImage !== 'none') {
        if (style.backgroundImage.includes('gradient')) {
          signals.gradients += 1;
          if (style.backgroundImage.includes('radial-gradient') || style.backgroundImage.includes('conic-gradient')) {
            signals.radialGradients += 1;
          }
        }
        if (style.backgroundImage.includes('url(') || style.backgroundImage.includes('repeating-')) {
          signals.textures += 1;
        }
      }
      if (style.boxShadow && style.boxShadow !== 'none') {
        signals.shadows += 1;
        const shadows = String(style.boxShadow);
        if (/rgba?\(\s*(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-5])/.test(shadows)) signals.coloredShadows += 1;
      }
      if (style.backdropFilter && style.backdropFilter !== 'none') signals.backdropFilters += 1;
      if (style.filter && style.filter !== 'none') signals.filters += 1;
      if (style.mixBlendMode && style.mixBlendMode !== 'normal') signals.blendModes += 1;
      if (parseFloat(style.borderTopWidth) > 0 || parseFloat(style.borderBottomWidth) > 0) signals.borders += 1;
      const radius = parseFloat(style.borderTopLeftRadius) || 0;
      if (radius > 0) signals.radii += 1;
      if (radius >= 12) signals.roundedLarge += 1;
      if (style.transform && style.transform !== 'none') signals.transforms += 1;
      if ((style.perspective && style.perspective !== 'none') || /matrix3d|perspective/.test(style.transform || '')) {
        signals.perspective += 1;
      }
      if (style.zIndex && style.zIndex !== 'auto') signals.zIndex += 1;
      addColor(style.backgroundColor);
      addColor(style.color);
      addColor(style.borderTopColor);
      const tag = element.tagName.toLowerCase();
      const cls = String(element.className && element.className.baseVal !== undefined ? element.className.baseVal : element.className || '');
      if (tag === 'svg' || element.getAttribute('aria-hidden') === 'true' || /icon|glyph|symbol|picto|badge|mark/i.test(cls)) {
        signals.iconMarks += 1;
      }
      if (/logo|wordmark|brand/i.test(cls) || /logo|wordmark|brand/i.test(element.id || '')) signals.logoMarks += 1;
      if (/glow|light|shine|highlight|reflection|specular|beam|ray|aura|halo/i.test(cls)) signals.glowMarks += 1;
      if (hasOwnText(element)) {
        const text = String(element.textContent || '').trim();
        if (text) {
          const family = style.fontFamily || '';
          fontFamilies.set(family, (fontFamilies.get(family) || 0) + 1);
          const size = Math.round(parseFloat(style.fontSize) * 2) / 2;
          if (Number.isFinite(size) && size > 0) fontSizes.add(size);
          const weight = String(style.fontWeight || '400');
          fontWeights.add(weight);
          if (style.fontStyle === 'italic' || style.fontStyle === 'oblique') italicCount += 1;
          if (String(style.textTransform) === 'uppercase') uppercaseCount += 1;
          if (style.letterSpacing && style.letterSpacing !== 'normal' && parseFloat(style.letterSpacing) !== 0) letterSpacingCount += 1;
          if (style.textShadow && style.textShadow !== 'none') textShadowCount += 1;
          const emoji = text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
          if (emoji) signals.emojis += emoji.length;
        }
      }
      if (tag === 'button' || tag === 'a' || tag === 'input' || element.getAttribute('role') === 'button') {
        buttons += 1;
        const label = String(element.textContent || element.getAttribute('aria-label') || element.getAttribute('title') || '').trim();
        if (label) buttonsWithText += 1;
        interactive += 1;
        rects.push({ element, rect, cls });
        if (rect.width < 32 || rect.height < 32) smallTargets += 1;
        if (!isClippedByAncestor(element) && (rect.right > window.innerWidth + 4 || rect.left < -4)) offscreen += 1;
      }
      if (hasOwnText(element) && String(element.textContent || '').trim().length > 0) {
        if (element.scrollWidth > element.clientWidth + 4 && /(hidden|clip|ellipsis)/.test(`${style.overflow} ${style.overflowX} ${style.textOverflow}`)) {
          clippedText += 1;
        }
      }
      if (index < pseudoLimit) {
        for (const pseudo of ['::before', '::after']) {
          const pseudoStyle = getComputedStyle(element, pseudo);
          if (
            (pseudoStyle.content && pseudoStyle.content !== 'none' && pseudoStyle.content !== 'normal') ||
            (pseudoStyle.backgroundImage && pseudoStyle.backgroundImage !== 'none') ||
            (pseudoStyle.boxShadow && pseudoStyle.boxShadow !== 'none') ||
            parseFloat(pseudoStyle.borderTopWidth) > 0
          ) {
            signals.pseudoLayers += 1;
            if (pseudoStyle.backgroundImage && pseudoStyle.backgroundImage.includes('gradient')) signals.gradients += 1;
            if (pseudoStyle.boxShadow && pseudoStyle.boxShadow !== 'none') signals.shadows += 1;
            break;
          }
        }
      }
    }

    // Layout signals from geometry and class names.
    const rows = new Map();
    for (const item of rects) {
      const key = Math.round(item.rect.top / 8);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push(item);
    }
    let horizontalRow = false;
    for (const row of rows.values()) {
      if (row.length >= 3) {
        const minLeft = Math.min(...row.map((item) => item.rect.left));
        const maxRight = Math.max(...row.map((item) => item.rect.right));
        if (maxRight - minLeft > window.innerWidth * 0.4) horizontalRow = true;
      }
    }
    const classText = [...classTokens].join(' ').toLowerCase();
    const marksText = `${String(host.innerText || host.textContent || '')} ${classText}`.toLowerCase();
    const attributes = visible
      .slice(0, 260)
      .map(({ element }) =>
        ['aria-label', 'title', 'placeholder', 'data-label']
          .map((attribute) => element.getAttribute(attribute) || '')
          .join(' ')
      )
      .join(' ')
      .toLowerCase();
    const allMarks = `${marksText} ${attributes}`.slice(0, 40000);

    const layout = {
      hasNav: Boolean(host.querySelector('nav')),
      menuLike: /menu|sidebar|rail/.test(classText) || Boolean(host.querySelector('nav')),
      sidebarLike: visible.some(
        (item) =>
          /menu|sidebar|rail/.test(String(item.element.className || '')) &&
          item.rect.left < window.innerWidth * 0.45 &&
          item.rect.height > window.innerHeight * 0.25
      ),
      horizontalBar: /bar|track|category|categor|tab|xmb/.test(classText) || horizontalRow,
      gridLike: /tile|grid|channel|bubble|card/.test(classText),
      horizontalRow,
      listLike: /list|row|item|disc/.test(classText),
      channelGrid: /channel/.test(classText),
      bubbleHome: /bubble|livearea|orb/.test(classText) ||
        visible.filter((item) => {
          const radius = parseFloat(item.style.borderTopLeftRadius) || 0;
          return radius >= Math.min(item.rect.width, item.rect.height) / 2 - 1 && item.rect.width >= 30;
        }).length >= 2,
      terminalLike: /terminal|basic|crt|console|prompt|screen-text/.test(classText) || Boolean(host.querySelector('pre,code')) || /ready\.|basic/.test(allMarks),
      cartridgeLike: /cart|cartridge|hucard/.test(classText) || /cartridge/.test(allMarks),
      discListLike: /disc|cd-player|cdplayer/.test(classText) || /cd player|disc/.test(allMarks),
      memoryCardLike: /memory card|mem-card|memcard/.test(allMarks) || /memory-card/.test(classText),
      dashboardLike: /dashboard|panel|widget/.test(classText),
      tabsLike: host.querySelectorAll('[role="tab"]').length >= 2 || /tab|category/.test(classText),
      tileRowLike: horizontalRow && /tile|game|channel|card/.test(classText),
      tileGridLike: /tile|grid|channel|card/.test(classText) && !horizontalRow,
      logoText: /logo|wordmark|brand/.test(classText),
      clockText: /clock|time/.test(classText),
    };

    // CSS rules that belong to this console (matched by its own class tokens).
    const generic = new Set([
      'is-selected', 'is-active', 'is-on', 'is-open', 'is-visible', 'is-hidden', 'is-leaving',
      'is-entering', 'is-powering', 'is-disabled', 'hidden', 'selected', 'active', 'focused',
      'disabled', 'show', 'open', 'close', 'loading', 'has-focus', 'is-focused', 'is-playing',
    ]);
    const uniqueTokens = [...classTokens].filter((token) => token.length >= 4 && !generic.has(token) && !/^\d/.test(token));
    const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const selectorRegex = uniqueTokens.length
      ? new RegExp(`\\.(?:${uniqueTokens.slice(0, 260).map(escape).join('|')})(?![\\w-])`)
      : null;
    const css = {
      rulesMatched: 0,
      transitionRules: 0,
      animationRules: 0,
      animationNames: [],
      keyframesUsed: 0,
      keyframesDeclared: 0,
      gradientRules: 0,
      backdropRules: 0,
      shadowRules: 0,
      radiusRules: 0,
      fontRules: 0,
      textShadowRules: 0,
      blendRules: 0,
      filterRules: 0,
      transformRules: 0,
      zIndexRules: 0,
      responsiveRules: 0,
      reducedMotionRules: 0,
      fontDeclaredFamilies: [],
    };
    const animationNames = new Set();
    const fontDeclared = new Set();
    const keyframeNames = new Set();
    function walkRules(rules, inResponsive, inReduced) {
      if (!rules) return;
      // CSSRuleList is array-like rather than iterable in Chromium, so walk
      // it by index. A CSSStyleRule can also expose an (often empty)
      // cssRules list for CSS nesting, so read the rule itself before
      // recursing into any nested rules.
      for (let index = 0; index < rules.length; index += 1) {
        const rule = rules[index];
        if (rule.constructor && rule.constructor.name === 'CSSKeyframesRule') {
          if (rule.name) keyframeNames.add(rule.name);
          continue;
        }
        if (rule.selectorText && rule.style) {
          if (selectorRegex && selectorRegex.test(rule.selectorText)) {
            css.rulesMatched += 1;
            if (inResponsive) css.responsiveRules += 1;
            if (inReduced) css.reducedMotionRules += 1;
            const style = rule.style;
            const transition = style.transition || style.transitionDuration || '';
            if (transition && !/^0s$/.test(String(transition).trim())) css.transitionRules += 1;
            const animation = style.animationName && style.animationName !== 'none' ? style.animationName : style.animation || '';
            if (animation && animation !== 'none') {
              css.animationRules += 1;
              for (const part of String(animation).split(',')) {
                const name = part.trim().split(/\s+/)[0];
                if (name && !/^[\d.]+m?s$/.test(name)) animationNames.add(name);
              }
            }
            if ((style.backgroundImage || style.background || '').includes('gradient')) css.gradientRules += 1;
            if (style.backdropFilter || style.webkitBackdropFilter) css.backdropRules += 1;
            if (style.boxShadow) css.shadowRules += 1;
            if (style.borderRadius) css.radiusRules += 1;
            if (style.fontFamily) {
              css.fontRules += 1;
              for (const family of String(style.fontFamily).split(',')) fontDeclared.add(family.trim());
            }
            if (style.textShadow) css.textShadowRules += 1;
            if (style.mixBlendMode && style.mixBlendMode !== 'normal') css.blendRules += 1;
            if (style.filter && style.filter !== 'none') css.filterRules += 1;
            if (style.transform && style.transform !== 'none') css.transformRules += 1;
            if (style.zIndex && style.zIndex !== 'auto') css.zIndexRules += 1;
          }
          if (rule.cssRules && rule.cssRules.length) {
            walkRules(rule.cssRules, inResponsive, inReduced);
          }
          continue;
        }
        if (rule.cssRules) {
          const condition = String(rule.conditionText || (rule.media && rule.media.mediaText) || '');
          const responsive = inResponsive || /max-width|min-width/.test(condition) || (rule.media && rule.media.length > 0);
          const reduced = inReduced || /prefers-reduced-motion/.test(condition);
          walkRules(rule.cssRules, responsive, reduced);
        }
      }
    }
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        walkRules(sheet.cssRules, false, false);
      } catch (error) {
        /* a cross-origin sheet cannot be read; all local sheets are readable */
      }
    }
    for (const name of animationNames) if (keyframeNames.has(name)) css.keyframesUsed += 1;
    css.animationNames = [...animationNames].slice(0, 20);
    css.keyframesDeclared = keyframeNames.size;
    css.fontDeclaredFamilies = [...fontDeclared].slice(0, 20);

    const palette = [...colorCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([hex, count]) => ({ hex, count }));

    const topFonts = [...fontFamilies.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([family, count]) => ({ family, count }));

    const viewState = window.__consoleTV ? `${window.__consoleTV.view}|${window.__consoleTV.games}` : 'missing';

    return {
      viewport: {
        label: viewportLabel,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      view: viewState,
      elementCount: all.length,
      visibleCount: visible.length,
      marksText: allMarks,
      classes: [...classTokens].slice(0, 300),
      fonts: {
        families: topFonts,
        declaredFamilies: css.fontDeclaredFamilies,
        sizes: [...fontSizes].sort((a, b) => a - b),
        weights: [...fontWeights],
        italicCount,
        uppercaseCount,
        letterSpacingCount,
        textShadowCount,
      },
      colors: {
        palette,
        distinctBackgrounds: backgroundColors.size,
      },
      signals,
      buttons: {
        total: buttons,
        withText: buttonsWithText,
        ratio: buttons ? Math.round((buttonsWithText / buttons) * 1000) / 1000 : 0,
      },
      layout,
      css,
      responsive: {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        offscreenCount: offscreen,
        smallTargets,
        clippedText,
        interactiveCount: interactive,
        hasViewportMeta: Boolean(document.querySelector('meta[name="viewport"]')),
      },
    };
  }, label);
}

async function captureAt(page, serverUrl, entry, makerId, label) {
  const errors = [];
  const onError = (error) => errors.push(String((error && error.message) || error));
  page.on('pageerror', onError);
  try {
    await page.goto(`${serverUrl}/console-tv.html`, { waitUntil: 'domcontentloaded', timeout: 25_000 });
    await page.locator(`.tv-card[data-maker="${makerId}"]`).waitFor({ state: 'visible', timeout: 25_000 });
    await page.locator(`.tv-card[data-maker="${makerId}"]`).click();
    await page.locator(`.tv-card[data-console="${entry.id}"]`).waitFor({ state: 'visible', timeout: 15_000 });
    await page.locator(`.tv-card[data-console="${entry.id}"]`).click();
    await waitForHome(page, entry.id);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(200);
    const view = await page.evaluate(() => {
      const tv = window.__consoleTV;
      return tv ? `${tv.view}|${tv.games}` : 'missing';
    });
    const evidence = await collectEvidence(page, label);
    const buffer = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
    return { ok: true, view, buffer, evidence, errors };
  } catch (error) {
    let buffer = null;
    let evidence = null;
    try {
      buffer = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
    } catch (shotError) {
      buffer = null;
    }
    return {
      ok: false,
      view: 'failed',
      buffer,
      evidence,
      errors: [...errors, String((error && error.message) || error)],
    };
  } finally {
    page.off('pageerror', onError);
  }
}

async function captureAll(options = {}) {
  const serverUrl = String(options.serverUrl || '').replace(/\/+$/, '');
  if (!serverUrl) throw new Error('captureAll needs the local server URL');
  const config = options.config || {};
  const onProgress = options.onProgress || (() => {});
  const consoles = await loadConsoles();
  const onlyList = Array.isArray(options.only) ? options.only : options.only ? String(options.only).split(',') : null;
  const only = onlyList ? new Set(onlyList.map((id) => String(id).trim()).filter(Boolean)) : null;
  const wanted = only ? consoles.filter((entry) => only.has(entry.id)) : consoles;
  if (!wanted.length) throw new Error('captureAll matched no console to capture');
  const makers = await loadMakers();
  const makerOf = new Map();
  for (const maker of makers) for (const id of maker.consoles || []) makerOf.set(id, maker.id);
  const browser = await chromium.launch({
    args: ['--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb', '--hide-scrollbars'],
  });
  const results = [];
  const makeContext = async (viewport, deviceScaleFactor) => {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: Number(deviceScaleFactor || 1),
      locale: String(config.locale || 'en-US'),
      timezoneId: String(config.timezone || 'UTC'),
      colorScheme: 'dark',
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    await context.addInitScript(initScript, { fixedTime: String(config.fixedTime) });
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(serverUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    return { context, page };
  };
  try {
    const desktop = await makeContext(config.desktop.viewport, config.desktop.deviceScaleFactor || 1);
    const mobile = await makeContext(config.mobile.viewport, config.mobile.deviceScaleFactor || 1);
    for (let index = 0; index < wanted.length; index += 1) {
      const entry = wanted[index];
      const makerId = makerOf.get(entry.id) || '';
      onProgress(`capture ${index + 1}/${wanted.length} ${entry.id}`);
      if (!makerId) {
        const failed = { ok: false, view: 'missing', buffer: null, evidence: null, errors: [`no manufacturer lists ${entry.id}`] };
        results.push({ id: entry.id, name: entry.name, maker: '', makerId: '', desktop: failed, mobile: failed });
        continue;
      }
      const desktopCapture = await captureAt(desktop.page, serverUrl, entry, makerId, 'desktop');
      const mobileCapture = await captureAt(mobile.page, serverUrl, entry, makerId, 'mobile');
      results.push({
        id: entry.id,
        name: entry.name,
        maker: entry.maker || '',
        makerId,
        desktop: desktopCapture,
        mobile: mobileCapture,
      });
    }
    await desktop.context.close();
    await mobile.context.close();
  } finally {
    await browser.close();
  }
  return results;
}

module.exports = { PROJECT, captureAll, loadConsoles, loadMakers };
