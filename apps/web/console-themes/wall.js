// The universal console wall: families on the two sides, a glass stage in
// the middle showing the selected console, and the collapse transition that
// carries the chosen logo into its startup sequence.

import { loadCatalog, familiesForSide } from '../console-catalog/catalog.js';
import { glyphFor, logoHtml, escapeHtml } from '../console-catalog/logos.js';
import { isMuted, toggleMuted } from '../console-boot/sound.js';
import { createGamepadNav } from './input.js';

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function railMarkup(groups) {
  return groups
    .map(
      ({ family, consoles }) => `
      <section class="family" data-family="${escapeHtml(family.id)}" aria-label="${escapeHtml(family.label)}">
        <h2 class="family-title">
          <span class="family-glyph" style="color:${escapeHtml(family.accent)}">${glyphFor(family.brand)}</span>
          <span>${escapeHtml(family.label)}</span>
        </h2>
        <div class="family-list">
          ${consoles
            .map(
              (entry) =>
                `<button class="console-chip" type="button" data-console="${escapeHtml(entry.id)}" style="--chip-accent:${escapeHtml(entry.accent)}" title="${escapeHtml(entry.name)} (${entry.year})">${logoHtml(entry, { compact: true })}</button>`
            )
            .join('')}
        </div>
      </section>`
    )
    .join('');
}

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
    this.active = false;
    this.busy = false;
    this.reduced = REDUCED();

    this.onKeyDown = this.handleKey.bind(this);
    this.nav = createGamepadNav((event) => {
      if (!this.active || this.busy || event.type !== 'press') return;
      if (event.name === 'left' || event.name === 'up') this.step(-1);
      else if (event.name === 'right' || event.name === 'down') this.step(1);
      else if (event.name === 'a' || event.name === 'start') this.powerOn();
      else if (event.name === 'b') this.onNotice('');
    });
  }

  async start() {
    this.catalog = await loadCatalog();
    const left = familiesForSide(this.catalog, 'left');
    const right = familiesForSide(this.catalog, 'right');
    const leftIds = left.flatMap((group) => group.consoles.map((entry) => entry.id));
    const rightIds = right.flatMap((group) => group.consoles.map((entry) => entry.id));
    this.order = [...leftIds, ...rightIds];
    this.catalog.consoles.forEach((entry) => this.entries.set(entry.id, entry));

    // As the site's main page the wall returns to the hub at /hub/; opened
    // beside the AI core page (or from a local serve) it returns to index.html.
    const here = window.location.pathname;
    const returnHref = here === '/' || here === '/index.html' ? '/hub/' : './index.html';

    this.root.innerHTML = `
      <header class="wall-top">
        <a class="wall-return" href="${returnHref}" aria-label="Back to Aigameria">
          <span aria-hidden="true">&#8592;</span> Aigameria
        </a>
        <p class="wall-brand">Universal Console Wall</p>
        <button class="wall-mute" type="button" aria-pressed="false">Sound on</button>
      </header>
      <nav class="wall-rail wall-rail--left" aria-label="PlayStation, Nintendo and handhelds">
        ${railMarkup(left)}
      </nav>
      <section class="wall-stage" aria-live="polite">
        <div class="stage-holo" aria-hidden="true"></div>
        <div class="stage-watermark" aria-hidden="true"></div>
        <div class="stage-card">
          <div class="stage-glyph" aria-hidden="true"></div>
          <div class="stage-logo"></div>
          <h1 class="stage-name"></h1>
          <p class="stage-facts"></p>
          <div class="stage-actions">
            <button class="stage-power" type="button">Power on</button>
          </div>
          <p class="stage-status"></p>
        </div>
        <p class="stage-hints">Arrows or D-pad to browse &#183; Enter or &#9400; to power on</p>
      </section>
      <nav class="wall-rail wall-rail--right" aria-label="Xbox, Sega, Steam, PC, Atari and other systems">
        ${railMarkup(right)}
      </nav>`;

    this.stage = this.root.querySelector('.wall-stage');
    this.stageLogo = this.root.querySelector('.stage-logo');
    this.stageGlyph = this.root.querySelector('.stage-glyph');
    this.stageName = this.root.querySelector('.stage-name');
    this.stageFacts = this.root.querySelector('.stage-facts');
    this.stageStatus = this.root.querySelector('.stage-status');
    this.watermark = this.root.querySelector('.stage-watermark');
    this.powerButton = this.root.querySelector('.stage-power');
    this.muteButton = this.root.querySelector('.wall-mute');

    this.root.querySelectorAll('.console-chip').forEach((chip) => {
      chip.addEventListener('click', () => this.pick(chip.dataset.console));
    });
    this.powerButton.addEventListener('click', () => this.powerOn());
    this.muteButton.addEventListener('click', () => this.toggleMute());
    window.addEventListener('keydown', this.onKeyDown);

    this.syncMute();
    const firstReady = this.catalog.consoles.find((entry) => this.canStart(entry)) || this.catalog.consoles[0];
    if (firstReady) this.select(firstReady.id);
    this.setActive(true);
  }

  syncMute() {
    if (!this.muteButton) return;
    const muted = isMuted();
    this.muteButton.textContent = muted ? 'Sound off' : 'Sound on';
    this.muteButton.setAttribute('aria-pressed', String(muted));
  }

  toggleMute() {
    toggleMuted();
    this.syncMute();
  }

  setActive(active) {
    this.active = active;
    if (active) this.nav.start();
    else this.nav.stop();
    this.root.classList.toggle('wall--paused', !active);
  }

  // Restores the wall after a console was turned off.
  restore(consoleId) {
    this.root.hidden = false;
    this.root.classList.remove('is-collapsing');
    this.setActive(true);
    if (consoleId && this.entries.has(consoleId)) this.select(consoleId);
  }

  handleKey(event) {
    if (!this.active || this.busy) return;
    if (event.target && /^(INPUT|TEXTAREA)$/.test(event.target.tagName)) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.step(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.step(-1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.powerOn();
    } else if (event.key === 'Home') {
      this.step(-this.order.length);
    } else if (event.key === 'End') {
      this.step(this.order.length);
    }
  }

  step(delta) {
    if (!this.selected) return;
    const current = this.order.indexOf(this.selected);
    const next = Math.max(0, Math.min(this.order.length - 1, current + delta));
    if (next === current) return;
    this.select(this.order[next]);
  }

  pick(id) {
    if (this.busy) return;
    if (id === this.selected) this.powerOn();
    else this.select(id);
  }

  select(id) {
    const entry = this.entries.get(id);
    if (!entry) return;
    this.selected = id;
    this.root.querySelectorAll('.console-chip').forEach((chip) => {
      const on = chip.dataset.console === id;
      chip.classList.toggle('is-selected', on);
      chip.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) {
        const group = chip.closest('.family');
        if (group) group.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        chip.scrollIntoView({ block: 'nearest', inline: 'center' });
      }
    });

    const ready = this.canStart(entry);
    this.stage.style.setProperty('--stage-accent', entry.accent);
    this.stage.dataset.brand = entry.brand;
    this.stage.classList.add('stage--swap');
    window.setTimeout(() => this.stage.classList.remove('stage--swap'), 260);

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

  async powerOn() {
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
    const chip = this.root.querySelector(`.console-chip[data-console="${entry.id}"]`);
    await this.collapse(chip);
    this.root.hidden = true;
    try {
      await this.onPower(entry);
    } finally {
      this.busy = false;
    }
  }

  // The chosen logo flies from its chip to the centre while the two rails
  // recede; the boot layer takes over underneath.
  collapse(chip) {
    if (!chip || this.reduced) {
      this.root.classList.add('is-collapsing');
      return new Promise((resolve) => setTimeout(resolve, this.reduced ? 40 : 620));
    }
    const source = chip.querySelector('.logo') || chip;
    const rect = source.getBoundingClientRect();
    const fly = source.cloneNode(true);
    fly.classList.add('collapse-fly');
    Object.assign(fly.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
    document.body.appendChild(fly);
    this.root.classList.add('is-collapsing');

    const targetX = window.innerWidth / 2 - (rect.left + rect.width / 2);
    const targetY = window.innerHeight / 2 - (rect.top + rect.height / 2);
    const scale = Math.max(2.4, Math.min(4, Math.min(window.innerWidth, window.innerHeight) / (rect.height * 6)));

    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fly.style.transform = `translate(${targetX}px, ${targetY}px) scale(${scale})`;
          fly.style.opacity = '0';
        });
      });
      window.setTimeout(() => {
        fly.remove();
        resolve();
      }, 680);
    });
  }
}
