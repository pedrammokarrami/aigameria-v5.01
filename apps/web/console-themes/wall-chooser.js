// The wall's chooser popup: opened by one click on a console in the product
// row, it lets the visitor pick that console's generation (another system of
// its family) and its model before powering it on. Opening it never boots a
// console by itself. Choosing a model boots it at once — one step, no second
// confirmation; Power on boots the highlighted model from the keyboard or pad.
// The chosen model is kept in localStorage per console, so the popup reopens
// on what was last chosen.

import { escapeHtml, glyphFor, logoHtml } from '../console-catalog/logos.js';
import { modelsFor, generationsFor } from '../console-catalog/models.js';

const KEY = 'aigameria.console.model';

function readChosen() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const chosen = {};
    if (parsed && typeof parsed === 'object') {
      Object.keys(parsed).forEach((id) => {
        if (typeof parsed[id] === 'string' && parsed[id]) chosen[id] = parsed[id];
      });
    }
    return chosen;
  } catch (error) {
    return {};
  }
}

function rememberChosen(consoleId, model) {
  if (typeof consoleId !== 'string' || !consoleId) return;
  if (typeof model !== 'string' || !model) return;
  try {
    const chosen = readChosen();
    chosen[consoleId] = model;
    localStorage.setItem(KEY, JSON.stringify(chosen));
  } catch (error) {
    /* private mode: the choice is simply not remembered */
  }
}

export function createWallChooser({ root, catalog, entries, canStart, onPick, onConfirm, onOpen }) {
  const host = document.createElement('div');
  host.className = 'wall-chooser';
  host.hidden = true;
  root.appendChild(host);

  let current = null;
  let model = null;
  let chosen = {};

  function panelMarkup(entry) {
    const ready = canStart(entry);
    const family = catalog.families.find((item) => item.id === entry.family);
    const facts = [entry.maker, entry.year, family ? family.label : ''].filter(Boolean).join(' \u00b7 ');
    const generations = generationsFor(entry, catalog)
      .map((other) => {
        const on = other.id === entry.id;
        return `<button class="chooser-chip${on ? ' is-on' : ''}" type="button" data-generation="${escapeHtml(other.id)}" aria-pressed="${on}">${escapeHtml(other.label || other.name)}</button>`;
      })
      .join('');
    const models = modelsFor(entry)
      .map((name) => {
        const on = name === model;
        return `<button class="chooser-chip${on ? ' is-on' : ''}" type="button" data-model="${escapeHtml(name)}" aria-pressed="${on}">${escapeHtml(name)}</button>`;
      })
      .join('');
    return `
      <div class="chooser-backdrop" data-close></div>
      <section class="chooser-panel" role="dialog" aria-modal="true" aria-label="Choose the generation and model of ${escapeHtml(entry.name)}">
        <header class="chooser-head">
          <span class="chooser-mark" aria-hidden="true">${glyphFor(entry.brand)}</span>
          <div class="chooser-title">
            <p class="chooser-kicker">Choose generation and model</p>
            <div class="chooser-logo">${logoHtml(entry)}</div>
            <p class="chooser-facts">${escapeHtml(entry.name)} \u00b7 ${escapeHtml(facts)}</p>
          </div>
          <button class="chooser-close" type="button" data-close aria-label="Close">&#10005;</button>
        </header>
        <div class="chooser-group" role="group" aria-label="Generation">
          <p class="chooser-label">Generation</p>
          <div class="chooser-chips chooser-chips--generation">${generations}</div>
        </div>
        <div class="chooser-group" role="group" aria-label="Model">
          <p class="chooser-label">Model</p>
          <div class="chooser-chips chooser-chips--model">${models}</div>
        </div>
        <p class="chooser-status">${ready ? 'Environment ready' : 'Interface in development'}</p>
        <footer class="chooser-actions">
          <button class="chooser-power" type="button"${ready ? '' : ' disabled'}>Power on</button>
          <button class="chooser-cancel" type="button" data-close>Cancel</button>
        </footer>
      </section>`;
  }

  function render(focus) {
    if (!current) return;
    const entry = current;
    const models = modelsFor(entry);
    if (!models.includes(model)) {
      const remembered = chosen[entry.id];
      model = remembered && models.includes(remembered) ? remembered : models[0] || entry.name;
    }
    host.style.setProperty('--chooser-accent', entry.accent || '#6fd4ff');
    host.innerHTML = panelMarkup(entry);
    host.hidden = false;
    if (!focus) return;
    const chips = host.querySelectorAll(`[data-${focus.group}]`);
    for (const chip of Array.from(chips)) {
      if (chip.dataset[focus.group] === focus.value) {
        chip.focus({ preventScroll: true });
        break;
      }
    }
  }

  function focusFirst(candidates) {
    for (const candidate of candidates) {
      if (candidate && typeof candidate.focus === 'function' && !candidate.disabled) {
        candidate.focus({ preventScroll: true });
        return;
      }
    }
  }

  function open(entry) {
    if (!entry) return;
    if (typeof onOpen === 'function') onOpen();
    current = entry;
    chosen = readChosen();
    model = null;
    render();
    focusFirst([host.querySelector('.chooser-power'), host.querySelector('.chooser-chip.is-on')]);
  }

  function close() {
    if (host.hidden) return;
    const hadFocus = host.contains(document.activeElement);
    host.hidden = true;
    host.innerHTML = '';
    current = null;
    model = null;
    if (!hadFocus) return;
    const chip = root.querySelector('.console-chip.is-selected');
    if (chip && typeof chip.focus === 'function') chip.focus({ preventScroll: true });
  }

  function cycleModel(delta) {
    const models = modelsFor(current);
    if (models.length < 2) return;
    const index = Math.max(0, models.indexOf(model));
    const name = models[(index + delta + models.length) % models.length];
    model = name;
    chosen[current.id] = name;
    rememberChosen(current.id, name);
    render({ group: 'model', value: name });
  }

  // Choosing a model is the one and only confirmation: it boots the console
  // with that model at once, with no further step.
  function chooseModel(name) {
    if (!current) return;
    const models = modelsFor(current);
    if (!models.includes(name)) return;
    model = name;
    chosen[current.id] = name;
    rememberChosen(current.id, name);
    confirm();
  }

  function pickGeneration(id, refocus) {
    const entry = entries.get(id);
    if (!entry || !current || entry.id === current.id) return;
    current = entry;
    model = null;
    if (typeof onPick === 'function') onPick(entry);
    render(refocus ? { group: 'generation', value: entry.id } : null);
  }

  function cycleGeneration(delta) {
    const list = generationsFor(current, catalog);
    if (list.length < 2) return;
    const index = Math.max(0, list.findIndex((other) => other.id === current.id));
    pickGeneration(list[(index + delta + list.length) % list.length].id, true);
  }

  function confirm() {
    if (!current) return;
    const entry = current;
    const chosenModelName = model;
    rememberChosen(entry.id, chosenModelName);
    close();
    if (typeof onConfirm === 'function') onConfirm(entry, chosenModelName);
  }

  host.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-close]')) {
      close();
      return;
    }
    const generation = target.closest('[data-generation]');
    if (generation) {
      pickGeneration(generation.dataset.generation, true);
      return;
    }
    const chip = target.closest('[data-model]');
    if (chip) {
      chooseModel(chip.dataset.model, true);
      return;
    }
    if (target.closest('.chooser-power')) confirm();
  });

  function handleKey(event) {
    if (host.hidden || !current) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      cycleModel(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      cycleGeneration(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const focused = event.target && event.target.closest ? event.target.closest('button') : null;
      if (focused && host.contains(focused)) return;
      event.preventDefault();
      confirm();
    }
  }

  function handlePad(name) {
    if (host.hidden || !current) return false;
    if (name === 'left' || name === 'right') {
      cycleModel(name === 'right' ? 1 : -1);
      return true;
    }
    if (name === 'up' || name === 'down') {
      cycleGeneration(name === 'down' ? 1 : -1);
      return true;
    }
    if (name === 'a' || name === 'start') {
      confirm();
      return true;
    }
    if (name === 'b') {
      close();
      return true;
    }
    return false;
  }

  return {
    open,
    close,
    handleKey,
    handlePad,
    get isOpen() {
      return !host.hidden;
    },
  };
}
