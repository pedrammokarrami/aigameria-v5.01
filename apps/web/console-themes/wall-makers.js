// The wall's first view: the gaming manufacturers themselves, their marks
// set around a lit glass centre stage. The focused mark is enlarged with its
// glow and the others dim to the sides; arrows or the D-pad move the focus,
// Enter or A (or a tap) carries the mark into the company's console line.

import { escapeHtml } from '../console-catalog/logos.js';
import { makersFor } from '../console-catalog/makers.js';
import { reducedMotion } from './settings.js';

export function createWallMakers({ root, catalog, onPick }) {
  const makers = makersFor(catalog);
  const view = document.createElement('section');
  view.className = 'wall-makers';
  view.setAttribute('aria-label', 'Manufacturers');
  view.innerHTML = `
    <div class="makers-holo" aria-hidden="true"></div>
    <div class="makers-ring" role="listbox" aria-label="Gaming manufacturers">
      ${makers
        .map(
          (maker) =>
            `<button class="maker-mark" type="button" role="option" data-maker="${escapeHtml(maker.id)}" style="--maker-accent:${escapeHtml(maker.accent)}" aria-label="${escapeHtml(maker.name)}">${maker.mark}</button>`
        )
        .join('')}
    </div>
    <p class="makers-hint">Arrows or D-pad to browse &#183; Enter or &#9400; to open the company's consoles</p>`;
  root.appendChild(view);

  let index = 0;

  function active() {
    return root.dataset.screen === 'makers';
  }

  function select(id) {
    const at = makers.findIndex((maker) => maker.id === id);
    if (at < 0) return;
    index = at;
    view.style.setProperty('--maker-accent', makers[index].accent);
    view.querySelectorAll('.maker-mark').forEach((button, position) => {
      const on = position === index;
      button.classList.toggle('is-selected', on);
      button.setAttribute('aria-selected', String(on));
      if (on) {
        button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
    });
  }

  function move(delta) {
    if (!makers.length) return;
    select(makers[(index + delta + makers.length) % makers.length].id);
  }

  function pick(id) {
    const maker = id ? makers.find((item) => item.id === id) : makers[index];
    if (maker && typeof onPick === 'function') onPick(maker);
  }

  function handleKey(event) {
    if (!active()) return false;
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
    if (event.key === 'Home') {
      event.preventDefault();
      select(makers[0].id);
      return true;
    }
    if (event.key === 'End') {
      event.preventDefault();
      select(makers[makers.length - 1].id);
      return true;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick();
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
    return false;
  }

  view.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('.maker-mark') : null;
    if (!target) return;
    select(target.dataset.maker);
    pick(target.dataset.maker);
  });

  const initial = makers.findIndex((maker) => maker.id === 'sony');
  select(makers[initial < 0 ? 0 : initial].id);

  return {
    select,
    move,
    pick,
    handleKey,
    handlePad,
    get selected() {
      return makers[index] ? makers[index].id : null;
    },
    get isOpen() {
      return active();
    },
  };
}
