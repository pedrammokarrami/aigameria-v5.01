// The maker line: choosing a manufacturer filters the wall's left list, its
// order and its stage to that company's consoles and carries the company's
// mark into the top bar. With no maker chosen the wall shows the makers.

import { listMarkup, consoleOrder } from './wall-list.js';

export function createWallMakerLine({ wall, catalog, listHost, canStart, makerBack, brand }) {
  function bindChips() {
    listHost.querySelectorAll('.console-chip').forEach((chip) => {
      chip.addEventListener('click', () => wall.pick(chip.dataset.console));
    });
  }

  function show(maker) {
    wall.maker = maker || null;
    wall.screen = maker ? 'consoles' : 'makers';
    wall.root.dataset.screen = wall.screen;
    const allowed = maker ? new Set(maker.consoles) : null;
    listHost.innerHTML = listMarkup(catalog, allowed);
    wall.order = consoleOrder(catalog, allowed);
    bindChips();
    makerBack.hidden = !maker;
    brand.classList.toggle('wall-brand--mark', Boolean(maker));
    brand.innerHTML = maker ? maker.mark : 'Universal Console Wall';
  }

  function open(maker) {
    if (!maker || wall.busy) return;
    show(maker);
    const kept = wall.selected && maker.consoles.includes(wall.selected) ? wall.selected : null;
    const first = wall.order.find((id) => canStart(wall.entries.get(id))) || wall.order[0];
    const next = kept || first;
    if (next) wall.select(next);
  }

  function leave() {
    if (wall.busy || !wall.maker) return;
    const from = wall.maker.id;
    show(null);
    if (wall.makersView) wall.makersView.select(from);
  }

  // Keys and the pad while the manufacturers are on screen: the makers view
  // browses its marks, and the search shortcut opens the wall's search.
  function makersKey(event) {
    if (wall.makersView && wall.makersView.handleKey(event)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '/' || event.key.toLowerCase() === 's') {
      event.preventDefault();
      wall.openSearch();
    }
  }

  function makersPad(name) {
    if (wall.makersView && !wall.makersView.handlePad(name) && name === 'x') wall.openSearch();
  }

  return { show, open, leave, bindChips, makersKey, makersPad };
}
