// The maker line: choosing a manufacturer opens its product wall, the
// company's mark at the top and its consoles in one focused row across the
// middle. One click on a product opens its generation and model popup —
// which never boots the console by itself; choosing a model there does.
// Going back shows the manufacturers again.

import { consoleOrder } from './wall-list.js';
import { createWallProducts } from './wall-products.js';

export function createWallMakerLine({ wall, catalog, entries, canStart, makerBack, brand }) {
  const products = createWallProducts({
    root: wall.root,
    entries,
    onSelect: (consoleId) => wall.select(consoleId),
    onPick: (consoleId) => { wall.select(consoleId); wall.openChooser(consoleId); },
    onLeave: () => leave(),
    onSearch: () => wall.openSearch(),
  });

  function show(maker, consoleId = null) {
    wall.maker = maker || null;
    wall.screen = maker ? 'products' : 'makers';
    wall.root.dataset.screen = wall.screen;
    makerBack.hidden = !maker;
    brand.classList.toggle('wall-brand--mark', Boolean(maker));
    brand.innerHTML = maker ? maker.mark : 'Universal Console Wall';
    if (maker) {
      wall.order = consoleOrder(catalog, new Set(maker.consoles));
      products.open(maker, consoleId);
    } else {
      wall.order = consoleOrder(catalog);
      products.close();
    }
  }

  function open(maker, consoleId = null) {
    if (!maker || wall.busy) return;
    const kept = consoleId || (wall.selected && maker.consoles.includes(wall.selected) ? wall.selected : null);
    show(maker, kept);
    const first = kept || wall.order.find((id) => canStart(entries.get(id))) || wall.order[0];
    if (first) wall.select(first);
  }

  function leave() {
    if (wall.busy || !wall.maker) return;
    const from = wall.maker.id;
    show(null);
    if (wall.makersView) wall.makersView.select(from);
  }

  // Keys and the pad off the console line: the makers view browses its
  // marks, the product wall browses its row, and search still opens.
  function keys(event) {
    if (wall.screen === 'products') {
      products.handleKey(event);
      return;
    }
    if (wall.makersView && wall.makersView.handleKey(event)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '/' || event.key.toLowerCase() === 's') {
      event.preventDefault();
      wall.openSearch();
    }
  }

  function pad(name) {
    if (wall.screen === 'products') {
      products.handlePad(name);
      return;
    }
    if (wall.makersView && !wall.makersView.handlePad(name) && name === 'x') wall.openSearch();
  }

  return { show, open, leave, keys, pad, products };
}
