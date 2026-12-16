// The manufacturer's product wall: the company's mark at the top, its
// consoles in one focused row across the middle with the chosen product
// enlarged and dimmed neighbours at the sides, and the chosen console's
// facts line underneath. Enter or A (or a tap) opens the chosen console's
// generation and model popup; Esc or B goes back to the manufacturers.

import { escapeHtml, logoHtml } from '../console-catalog/logos.js';

export function createWallProducts({ root, entries, onPick, onLeave, onSearch, onSelect }) {
  const view = document.createElement('section');
  view.className = 'wall-products';
  view.hidden = true;
  root.appendChild(view);

  let list = [];
  let index = 0;
  let maker = null;

  function active() {
    return root.dataset.screen === 'products';
  }

  // The focused console is highlighted in the collection; the rest wait dimmer.
  function layout() {
    view.querySelectorAll('.product-mark').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
    });
  }

  function select(id) {
    const at = list.indexOf(id);
    if (at < 0) return;
    index = at;
    layout();
  }

  function open(nextMaker, consoleId = null) {
    if (!nextMaker) return;
    maker = nextMaker;
    list = maker.consoles.slice();
    view.innerHTML = `
      <div class="products-holo" aria-hidden="true"></div>
      <div class="products-head">
        <div class="products-mark">${maker.mark}</div>
      </div>
      <div class="products-ring" role="listbox" aria-label="${escapeHtml(maker.name)} consoles">
        ${list
          .map((id) => {
            const entry = entries.get(id);
            if (!entry) return '';
            return `<button class="product-mark" type="button" role="option" data-console="${escapeHtml(id)}" style="--product-accent:${escapeHtml(entry.accent)}" aria-label="${escapeHtml(entry.name)}">${logoHtml(entry)}</button>`;
          })
          .join('')}
      </div>`;
    view.style.setProperty('--product-accent', maker.accent);
    view.hidden = false;
    const at = consoleId ? list.indexOf(consoleId) : 0;
    index = at < 0 ? 0 : at;
    layout();
  }

  function close() {
    view.hidden = true;
    view.innerHTML = '';
    list = [];
    index = 0;
    maker = null;
  }

  function move(delta) {
    if (list.length < 2) return;
    const next = list[(index + delta + list.length) % list.length];
    if (typeof onSelect === 'function') onSelect(next);
    else select(next);
  }

  function pick(id = null) {
    const consoleId = id || list[index];
    if (consoleId && typeof onPick === 'function') onPick(consoleId);
  }

  function handleKey(event) {
    if (!active() || event.ctrlKey || event.metaKey || event.altKey) return false;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
      return true;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
      return true;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick();
      return true;
    }
    if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      if (typeof onLeave === 'function') onLeave();
      return true;
    }
    if (event.key === '/' || event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (typeof onSearch === 'function') onSearch();
      return true;
    }
    return false;
  }

  function handlePad(name) {
    if (!active()) return false;
    if (name === 'right' || name === 'down') {
      move(1);
      return true;
    }
    if (name === 'left' || name === 'up') {
      move(-1);
      return true;
    }
    if (name === 'a' || name === 'start') {
      pick();
      return true;
    }
    if (name === 'b') {
      if (typeof onLeave === 'function') onLeave();
      return true;
    }
    if (name === 'x') {
      if (typeof onSearch === 'function') onSearch();
      return true;
    }
    return false;
  }

  view.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('.product-mark') : null;
    if (!target) return;
    const id = target.dataset.console;
    if (typeof onSelect === 'function') onSelect(id);
    pick(id);
  });

  window.addEventListener('resize', () => {
    if (active() && list.length) layout();
  });

  return {
    open,
    close,
    select,
    move,
    pick,
    handleKey,
    handlePad,
    get isOpen() {
      return active();
    },
    get selected() {
      return list[index] || null;
    },
  };
}
