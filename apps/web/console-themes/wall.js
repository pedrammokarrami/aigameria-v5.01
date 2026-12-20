// The universal console wall: the gaming manufacturers first, then a company's
// consoles in a scrollable list on the left, a glass stage in the centre, the
// chooser popup for generation and model, and the collapse into the startup.

import { loadCatalog } from '../console-catalog/catalog.js';
import { glyphFor, logoHtml } from '../console-catalog/logos.js';
import { makerOfConsole } from '../console-catalog/makers.js';
import { findGame } from '../game-library/catalog-source.js';
import { coverFor } from '../game-library/cover-art.js';
import {
  isSoundMuted,
  toggleSoundMuted,
  loadConsoleSounds,
  playEvent as playConsoleSound,
  preload as preloadConsoleSound,
} from '../console-boot/console-audio.js';
import { createGamepadNav } from './input.js';
import { createWallSearch } from './wall-search.js';
import { createWallSettings } from './wall-settings.js';
import { createPadTest } from './pad-test.js';
import { createWallFavourites } from './wall-favourites.js';
import { createWallAttract } from './wall-attract.js';
import { createWallHistory } from './wall-history.js';
import { createWallChooser } from './wall-chooser.js';
import { createWallMakers } from './wall-makers.js';
import { createWallMakerLine } from './wall-maker-line.js';
import { listMarkup, consoleOrder } from './wall-list.js';
import { collapseWall } from './wall-collapse.js';
import { reducedMotion, attractModeOn, applySettings } from './settings.js';
import { lastConsole, lastGame, resumeState } from './memory.js';

export class ConsoleWall {
  constructor({ root, canStart, onPower, onNotice }) {
    this.root = root;
    this.canStart = canStart;
    this.onPower = onPower;
    this.onNotice = onNotice || (() => {});
    this.catalog = null;
    this.entries = new Map();
    this.order = [];
    this.selected = null;
    this.screen = 'makers';
    this.maker = null;
    this.active = false;
    this.busy = false;
    this.reduced = reducedMotion();

    this.onKeyDown = this.handleKey.bind(this);
    this.nav = createGamepadNav((event) => {
      if (!this.active || this.busy || event.type !== 'press') return;
      if (this.attract && typeof this.attract.isActive === 'function' && this.attract.isActive()) return this.attract.wake();
      if (this.chooser && this.chooser.isOpen) return this.chooser.handlePad(event.name);
      if (this.history && this.history.handlePad(event.name)) return;
      if (this.help && this.help.handlePad(event.name)) return;
      if (this.padTest && this.padTest.isOpen) return;
      if (this.settings && this.settings.isOpen) return this.settings.handlePad(event.name);
      if (this.search && this.search.isOpen) return this.search.handlePad(event.name);
      if (this.screen !== 'consoles') {
        this.line.pad(event.name);
        return;
      }
      if (event.name === 'left' || event.name === 'up') this.step(-1);
      else if (event.name === 'right' || event.name === 'down') this.step(1);
      else if (event.name === 'a' || event.name === 'start') this.openChooser(this.selected);
      else if (event.name === 'x') this.openSearch();
      else if (event.name === 'b') { if (this.maker) this.line.leave(); else this.onNotice(''); }
    });
  }

  async start() {
    this.catalog = await loadCatalog();
    this.order = consoleOrder(this.catalog);
    this.catalog.consoles.forEach((entry) => this.entries.set(entry.id, entry));

    // Served beside the AI core page (at /ai/console.html) the wall returns
    // to the site's hub at /; from a local serve it returns to index.html.
    const here = window.location.pathname;
    const returnHref = here.startsWith('/ai/') ? '/' : './index.html';

    this.root.innerHTML = `
      <header class="wall-top">
        <a class="wall-return" href="${returnHref}" aria-label="Back to Aigameria">
          <span aria-hidden="true">&#8592;</span> Aigameria
        </a>
        <button class="wall-maker-back" type="button" hidden>Makers</button>
        <p class="wall-brand">Universal Console Wall</p>
        <div class="wall-top-actions">
          <a class="wall-sound-open" href="./sound-lab.html">Sound</a>
          <button class="wall-search-open" type="button">Search</button>
          <button class="wall-history-open" type="button">History</button>
          <button class="wall-settings-open" type="button">Settings</button>
          <button class="wall-mute" type="button" aria-pressed="false">Sound on</button>
        </div>
      </header>
      <nav class="wall-list" aria-label="Every console">
        ${listMarkup(this.catalog)}
      </nav>
      <section class="wall-stage" aria-live="polite">
        <div class="stage-holo" aria-hidden="true"></div>
        <div class="stage-watermark" aria-hidden="true"></div>
        <div class="stage-card">
          <button class="stage-continue" type="button" hidden>
            <img class="stage-continue-art" alt="" draggable="false">
            <span class="stage-continue-text">
              <em class="stage-continue-kicker"></em>
              <strong class="stage-continue-name"></strong>
            </span>
          </button>
          <div class="stage-glyph" aria-hidden="true"></div>
          <div class="stage-logo"></div>
          <h1 class="stage-name"></h1>
          <p class="stage-facts"></p>
          <div class="stage-actions">
            <button class="stage-power" type="button">Power on</button>
          </div>
          <p class="stage-status"></p>
        </div>
        <section class="stage-favourites" hidden aria-label="Favourite games">
          <div class="stage-fav-head">
            <span class="stage-fav-label">Favourites</span>
            <span class="stage-fav-hint">Enter plays the highlighted one in its console</span>
          </div>
          <div class="stage-fav-row" role="list"></div>
          <p class="stage-fav-title" aria-live="polite"></p>
        </section>
        <p class="stage-hints">Arrows or D-pad to browse &#183; Enter or &#9400; to choose and power on &#183; Search finds every console's games</p>
      </section>`;

    this.root.dataset.screen = 'makers';
    this.brand = this.root.querySelector('.wall-brand');
    this.makerBack = this.root.querySelector('.wall-maker-back');
    this.stage = this.root.querySelector('.wall-stage');
    this.stageLogo = this.root.querySelector('.stage-logo');
    this.stageGlyph = this.root.querySelector('.stage-glyph');
    this.stageName = this.root.querySelector('.stage-name');
    this.stageFacts = this.root.querySelector('.stage-facts');
    this.stageStatus = this.root.querySelector('.stage-status');
    this.watermark = this.root.querySelector('.stage-watermark');
    this.powerButton = this.root.querySelector('.stage-power');
    this.muteButton = this.root.querySelector('.wall-mute');
    this.searchButton = this.root.querySelector('.wall-search-open');
    this.settingsButton = this.root.querySelector('.wall-settings-open');
    this.continueButton = this.root.querySelector('.stage-continue');
    this.continueArt = this.root.querySelector('.stage-continue-art');
    this.continueKicker = this.root.querySelector('.stage-continue-kicker');
    this.continueName = this.root.querySelector('.stage-continue-name');
    this.continue = null;
    this.search = createWallSearch({
      root: this.root,
      catalog: this.catalog,
      canStart: this.canStart,
      onPick: (entry, game) => this.openFromSearch(entry, game),
      onNotice: (text) => this.onNotice(text),
    });
    this.settings = createWallSettings({
      root: this.root,
      onChange: (name) => {
        if (name === 'sound') this.syncMute();
        else if (name === 'motion') this.reduced = reducedMotion();
        else if (name === 'attract' && this.attract) this.attract.wake();
      },
      onTestPad: () => this.openPadTest(),
      onRestore: () => { applySettings(); this.reduced = reducedMotion(); this.syncMute(); this.showContinue(); this.favouritesCard.refresh(); },
    });
    this.padTest = createPadTest({ root: this.root });
    this.favouritesCard = createWallFavourites({
      root: this.root,
      entries: this.entries,
      onPick: (entry, game) => this.openFromSearch(entry, game),
    });
    this.attract = createWallAttract({ root: this.root, wall: this, enabled: attractModeOn });
    this.history = createWallHistory({
      root: this.root, catalog: this.catalog, entries: this.entries, onPick: (entry, game) => this.openFromSearch(entry, game),
      canOpen: () => this.active && !this.busy && !(this.search && this.search.isOpen) && !(this.settings && this.settings.isOpen) && !(this.padTest && this.padTest.isOpen) && !(this.chooser && this.chooser.isOpen),
    });
    this.chooser = createWallChooser({
      root: this.root,
      catalog: this.catalog,
      entries: this.entries,
      canStart: (entry) => this.canStart(entry),
      onPick: (entry) => this.select(entry.id),
      onConfirm: (entry) => this.confirmChoice(entry),
      onOpen: () => this.closeOverlays(),
    });

    this.line = createWallMakerLine({
      wall: this, catalog: this.catalog, entries: this.entries, canStart: (entry) => this.canStart(entry),
      makerBack: this.makerBack, brand: this.brand,
    });
    this.makersView = createWallMakers({
      root: this.root, catalog: this.catalog, onPick: (maker) => this.line.open(maker),
    });
    this.makerBack.addEventListener('click', () => this.line.leave());
    this.powerButton.addEventListener('click', () => this.openChooser(this.selected));
    this.muteButton.addEventListener('click', () => this.toggleMute());
    this.searchButton.addEventListener('click', () => this.openSearch());
    this.settingsButton.addEventListener('click', () => this.openSettings());
    this.continueButton.addEventListener('click', () => this.resumeContinue());
    window.addEventListener('keydown', this.onKeyDown);

    this.syncMute();
    loadConsoleSounds().catch(() => { /* the wall works silently without them */ });
    const firstReady = this.catalog.consoles.find((entry) => this.canStart(entry)) || this.catalog.consoles[0];
    // Restore the console that was last opened; a stored id the catalog no
    // longer has falls back to the default selection.
    const storedId = lastConsole();
    const restored = storedId && this.entries.has(storedId) ? storedId : null;
    if (restored) this.select(restored);
    else if (firstReady) this.select(firstReady.id);
    this.setActive(true);
    this.showContinue();
    this.favouritesCard.refresh();
    this.bindSounds();
  }

  // The wall's console chips and product marks play the chosen console's hover
  // and selection cues. Only its own clips are preloaded, and the first gesture
  // unlocks sound before any of them starts.
  bindSounds() {
    const consoleIdOf = (target) => {
      const node = target && target.closest ? target.closest('[data-console]') : null;
      return node ? node.getAttribute('data-console') || '' : '';
    };
    this.root.addEventListener('pointerover', (event) => {
      const id = consoleIdOf(event.target);
      if (!id) return;
      if (event.relatedTarget && event.target.contains(event.relatedTarget)) return;
      playConsoleSound(id, 'hover');
    });
    this.root.addEventListener('focusin', (event) => {
      const id = consoleIdOf(event.target);
      if (id) playConsoleSound(id, 'hover');
    });
  }

  syncMute() {
    if (!this.muteButton) return; const muted = isSoundMuted();
    this.muteButton.textContent = muted ? 'Sound off' : 'Sound on';
    this.muteButton.setAttribute('aria-pressed', String(muted));
  }

  toggleMute() {
    toggleSoundMuted();
    this.syncMute();
  }

  // Every other overlay closes as soon as one of them opens, so only the
  // chooser popup or the search, settings, history, shortcuts or pad test is
  // ever on the wall at a time.
  closeOverlays() {
    if (this.attract) this.attract.wake();
    if (this.search && this.search.isOpen) this.search.close();
    if (this.settings && this.settings.isOpen) this.settings.close();
    if (this.padTest && this.padTest.isOpen) this.padTest.close();
    if (this.history && this.history.isOpen) this.history.close();
    if (this.help && this.help.isOpen) this.help.close();
  }

  openSearch() {
    if (this.busy || !this.search) return;
    if (this.chooser && this.chooser.isOpen) this.chooser.close();
    if (this.settings && this.settings.isOpen) this.settings.close(); if (this.history && this.history.isOpen) this.history.close();
    if (this.selected) playConsoleSound(this.selected, 'menu_open');
    this.search.open();
  }

  openSettings() {
    if (this.busy || !this.settings) return;
    if (this.chooser && this.chooser.isOpen) this.chooser.close();
    if (this.search && this.search.isOpen) this.search.close(); if (this.history && this.history.isOpen) this.history.close();
    this.settings.open();
  }

  openPadTest() {
    if (this.busy || !this.padTest) return; if (this.search && this.search.isOpen) this.search.close();
    if (this.settings && this.settings.isOpen) this.settings.close(); if (this.history && this.history.isOpen) this.history.close();
    if (this.chooser && this.chooser.isOpen) this.chooser.close();
    this.padTest.open();
  }

  // A console picked in the left list (or the stage's Power on) opens the
  // chooser popup: its generation and model are chosen there before it starts.
  openChooser(id) {
    if (this.busy || !this.chooser) return;
    const entry = this.entries.get(typeof id === 'string' ? id : this.selected);
    if (!entry) return;
    this.select(entry.id);
    playConsoleSound(entry.id, 'select');
    this.chooser.open(entry);
  }

  confirmChoice(entry) {
    if (this.busy || !entry) return;
    this.select(entry.id);
    this.powerOn();
  }

  // Chosen in the wall's search: select its console and power on straight
  // into that game.
  openFromSearch(entry, game) {
    if (this.busy) return;
    this.select(entry.id);
    this.powerOn(game.id);
  }

  // The small Continue card: the last console opened and the game that was
  // focused or played there.
  async showContinue() {
    if (!this.continueButton) return;
    const state = resumeState();
    const entry = state.console ? this.entries.get(state.console) : null;
    const gameId = entry ? state.focus || lastGame(entry.id) : null;
    let game = null;
    if (entry && gameId) {
      try {
        game = await findGame(entry, gameId);
      } catch (error) {
        game = null;
      }
    }
    if (!entry || !game) {
      this.continue = null;
      this.continueButton.hidden = true;
      return;
    }
    this.continue = { entry, game };
    this.continueArt.src = coverFor(game, entry);
    this.continueKicker.textContent = `Continue \u00b7 ${entry.label || entry.name}`;
    this.continueName.textContent = game.title;
    this.continueButton.setAttribute('aria-label', `Continue ${game.title} on ${entry.name}`);
    this.continueButton.hidden = false;
  }

  resumeContinue() {
    if (!this.continue || this.busy) return;
    const { entry, game } = this.continue;
    this.select(entry.id);
    this.powerOn(game.id);
  }

  setActive(active) {
    this.active = active; if (this.attract) this.attract.wake();
    if (active) this.nav.start();
    else this.nav.stop();
    this.root.classList.toggle('wall--paused', !active);
  }

  // Restores the wall after a console was turned off.
  restore(consoleId) {
    if (this.search) this.search.close();
    if (this.settings) this.settings.close();
    if (this.padTest) this.padTest.close();
    if (this.history) this.history.close();
    if (this.chooser) this.chooser.close();
    if (consoleId && this.entries.has(consoleId)) this.line.show(makerOfConsole(consoleId));
    this.root.hidden = false;
    this.root.classList.remove('is-collapsing');
    this.setActive(true);
    if (consoleId && this.entries.has(consoleId)) this.select(consoleId);
    this.showContinue();
    this.favouritesCard.refresh();
  }

  handleKey(event) {
    if (!this.active || this.busy) return;
    if (this.chooser && this.chooser.isOpen) return this.chooser.handleKey(event);
    if (this.padTest && this.padTest.isOpen) return this.padTest.handleKey(event);
    if (this.settings && this.settings.isOpen) return this.settings.handleKey(event);
    if (this.search && this.search.isOpen) return this.search.handleKey(event);
    if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
    if (this.screen !== 'consoles') {
      this.line.keys(event);
      return;
    }
    if (event.target && event.target.closest && event.target.closest('.stage-favourites')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.step(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.step(-1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openChooser(this.selected);
    } else if (event.key === 'Escape' && this.maker) {
      event.preventDefault();
      if (this.selected) playConsoleSound(this.selected, 'back');
      this.line.leave();
    } else if (event.key === 'Home') {
      this.step(-this.order.length);
    } else if (event.key === 'End') {
      this.step(this.order.length);
    } else if (!event.ctrlKey && !event.metaKey && !event.altKey && (event.key === '/' || event.key.toLowerCase() === 's')) {
      event.preventDefault();
      this.openSearch();
    }
  }

  step(delta) {
    if (!this.selected) return;
    const current = this.order.indexOf(this.selected);
    const next = Math.max(0, Math.min(this.order.length - 1, current + delta));
    if (next === current) return;
    const id = this.order[next];
    this.select(id);
    playConsoleSound(id, 'navigation');
  }

  pick(id) {
    if (this.busy) return;
    this.openChooser(id);
  }

  select(id) {
    const entry = this.entries.get(id);
    if (!entry) return;
    this.selected = id;
    loadConsoleSounds()
      .then(() => {
        if (this.selected === id) preloadConsoleSound(id);
      })
      .catch(() => { /* the wall works silently without them */ });
    if (this.line && this.line.products.isOpen) this.line.products.select(id);
    this.root.querySelectorAll('.console-chip').forEach((chip) => {
      const on = chip.dataset.console === id;
      chip.classList.toggle('is-selected', on);
      chip.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) {
        const group = chip.closest('.family');
        if (group) group.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    const ready = this.canStart(entry);
    this.stage.style.setProperty('--stage-accent', entry.accent);
    this.stage.dataset.brand = entry.brand;
    this.stage.classList.add('stage--swap');
    const swapMs = this.attract && typeof this.attract.isActive === 'function' && this.attract.isActive() ? 900 : 260;
    window.setTimeout(() => this.stage.classList.remove('stage--swap'), swapMs);

    this.stageGlyph.innerHTML = glyphFor(entry.brand);
    this.watermark.innerHTML = glyphFor(entry.brand);
    this.stageLogo.innerHTML = logoHtml(entry);
    this.stageName.textContent = entry.name;
    this.stageFacts.textContent = [entry.maker, entry.year, entry.familyLabel].join(' \u00b7 ');
    this.stageStatus.textContent = ready ? 'Environment ready' : 'Interface in development';
    this.powerButton.disabled = !ready;
    this.powerButton.textContent = ready ? 'Power on' : 'Startup not built yet';
    this.powerButton.setAttribute('aria-label', ready ? `Power on ${entry.name}` : `${entry.name} startup is not built yet`);
  }

  async powerOn(startGameId = null) {
    if (this.busy || !this.selected) return;
    const entry = this.entries.get(this.selected);
    if (!entry) return;
    if (!this.canStart(entry)) {
      this.onNotice(`${entry.name} is in the catalog, but its interface is still in development.`);
      this.root.classList.remove('chip-shake');
      void this.root.offsetWidth;
      this.root.classList.add('chip-shake');
      return;
    }
    this.busy = true;
    this.setActive(false);
    const lineMaker = makerOfConsole(entry.id);
    if (lineMaker && (this.screen !== 'products' || !this.maker || this.maker.id !== lineMaker.id)) {
      this.line.show(lineMaker, entry.id);
    }
    // Powering on with no game chosen resumes the console's last selected
    // game, so Enter on the restored console picks up where you stopped.
    const remembered = typeof startGameId === 'string' && startGameId ? startGameId : lastGame(entry.id);
    const chip = this.root.querySelector(`.product-mark[data-console="${entry.id}"], .console-chip[data-console="${entry.id}"]`);
    await this.collapse(chip);
    this.root.hidden = true;
    try {
      await this.onPower(entry, remembered);
    } finally {
      this.busy = false;
    }
  }

  // The chosen logo flies from its row in the left list to the centre while
  // the list recedes; the boot layer takes over underneath.
  collapse(chip) {
    return collapseWall({ root: this.root, chip, reduced: this.reduced });
  }
}
