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

  function layout() {
    const slot = window.innerWidth < 700
      ? Math.max(128, window.innerWidth * 0.34)
      : Math.max(120, Math.min(220, window.innerWidth * 0.165));
    view.querySelectorAll('.product-mark').forEach((button, position) => {
      let offset = position - index;
      if (offset > list.length / 2) offset -= list.length;
      if (offset < -list.length / 2) offset += list.length;
      const distance = Math.abs(offset);
      const on = offset === 0;
      const scale = on ? 1.26 : Math.max(0.44, 0.72 - Math.max(0, distance - 1) * 0.1);
      const dim = on ? 1 : Math.max(0.12, 0.5 - Math.max(0, distance - 1) * 0.12);
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
      button.style.transform = `translate(-50%, -50%) translateX(${offset * slot}px) scale(${scale})`;
      button.style.opacity = String(dim);
      button.style.zIndex = String(20 - distance);
    });
  }

  function facts(id) {
    const entry = entries.get(id);
    const line = view.querySelector('.products-facts');
    if (!entry || !line) return;
    view.style.setProperty('--product-accent', entry.accent);
    line.textContent = [entry.name, entry.maker, entry.year, entry.familyLabel].join(' \u00b7 ');
  }

  function select(id) {
    const at = list.indexOf(id);
    if (at < 0) return;
    index = at;
    layout();
    facts(id);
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
      </div>
      <p class="products-facts" aria-live="polite"></p>
      <p class="products-hint">Left or right to browse &#183; Enter or &#9400; to choose generation and model &#183; Esc goes back</p>`;
    view.style.setProperty('--product-accent', maker.accent);
    view.hidden = false;
    const at = consoleId ? list.indexOf(consoleId) : 0;
    index = at < 0 ? 0 : at;
    layout();
    facts(list[index]);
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
