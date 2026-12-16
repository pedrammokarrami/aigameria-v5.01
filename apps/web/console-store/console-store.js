// The store bridge: every console opens its platform's own store from a Store
// item beside its clock. Each platform keeps its own store module, layout,
// styles and navigation; this bridge only loads the catalog through the game
// catalog adapter, mounts that platform's store, and routes the Store item,
// the keys and the pad to it.

import { loadStore, storeKindFor, retryStore } from '../game-library/store-adapter.js';
import { createPlayStationStore } from './playstation-store.js';
import { createXboxStore } from './xbox-store.js';
import { createNintendoEshop } from './nintendo-eshop.js';
import { createSteamStore } from './steam-store.js';
import { createSegaLegacy } from './sega-legacy.js';

const STORES = {
  playstation: createPlayStationStore,
  xbox: createXboxStore,
  nintendo: createNintendoEshop,
  steam: createSteamStore,
  sega: createSegaLegacy,
};

export function createConsoleStore({ host, entry, games, covers, onOpen, onClose, onDetails, onPlay }) {
  let store = null;
  let open = false;
  let destroyed = false;

  const shell = document.createElement('div');
  shell.className = 'store-shell';
  shell.hidden = true;
  host.appendChild(shell);

  // Try again in an empty or failed store asks the server once more.
  shell.addEventListener('click', (event) => {
    const again = event.target && event.target.closest ? event.target.closest('[data-store-retry]') : null;
    if (!again || !open) return;
    retryStore();
    close(false);
    openStore();
  });

  // The Store item sits in the console's own top bar, beside its clock.
  const clock = host.querySelector('time[class$="-clock"], time.env-clock');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'env-store';
  button.textContent = 'Store';
  button.setAttribute('aria-label', 'Open the store');
  if (clock && clock.parentNode) clock.parentNode.insertBefore(button, clock);
  else host.insertBefore(button, host.firstChild);

  // The store leaves whichever bar holds the clock in view. A top bar pushes
  // the store down under it; a bottom bar — the PC taskbar, the 3DS bottom bar
  // — lifts the store's bottom edge above it. Previously the shell's top was
  // set to the bottom of the clock's bar whatever its position, so on pcdesktop
  // the store started at 800px in an 800px console and collapsed to no height
  // at all: the store never appeared.
  function placeShell() {
    const bar = clock ? clock.closest('header') || clock.closest('.env-top-side') || clock.parentElement : null;
    const box = host.getBoundingClientRect();
    const barRect = bar ? bar.getBoundingClientRect() : null;
    let top = 0;
    let bottom = 0;
    if (barRect && box.height > 0) {
      const middle = (barRect.top + barRect.bottom) / 2 - box.top;
      if (middle <= box.height / 2) top = Math.max(0, Math.round(barRect.bottom - box.top));
      else bottom = Math.max(0, Math.round(box.bottom - barRect.top));
    }
    // Never squeeze the store below a usable height: if the bar would, the
    // store simply fills the console.
    if (box.height - top - bottom < 120) {
      top = 0;
      bottom = 0;
    }
    shell.style.top = `${top}px`;
    shell.style.bottom = `${bottom}px`;
  }

  function close(notify = true) {
    if (!open) return;
    open = false;
    shell.hidden = true;
    shell.innerHTML = '';
    if (store && typeof store.destroy === 'function') store.destroy();
    store = null;
    if (notify && typeof onClose === 'function') onClose();
  }

  async function openStore() {
    if (open || destroyed) return;
    if (typeof onOpen === 'function') onOpen();
    open = true;
    placeShell();
    shell.innerHTML = '<p class="store-loading">Loading the store\u2026</p>';
    shell.hidden = false;
    const catalog = await loadStore(entry);
    if (!open || destroyed) return;
    const create = STORES[storeKindFor(entry)] || createSegaLegacy;
    store = create({
      root: shell,
      entry,
      catalog,
      onClose: () => close(),
      onDetails: (game) => {
        close(false);
        if (typeof onClose === 'function') onClose();
        if (typeof onDetails === 'function') onDetails(game);
      },
      onPlay: (game) => {
        close(false);
        if (typeof onClose === 'function') onClose();
        if (typeof onPlay === 'function') onPlay(game);
      },
    });
  }

  function canOpen() {
    if (open || destroyed) return false;
    return !host.querySelector('[role="dialog"]:not([hidden]), .cg:not([hidden]), .cs:not([hidden])');
  }

  function handlePad(name) {
    if (!open) {
      if (name === 'rb' && canOpen()) { openStore(); return true; }
      return false;
    }
    if (store) store.handlePad(name);
    return true;
  }

  function onKeyDown(event) {
    if (destroyed) return;
    if (!host.isConnected) { destroy(); return; }
    if (!open) return;
    const target = event.target;
    const typing = Boolean(target && (/^(INPUT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable));
    if (event.key === 'Escape' || (!typing && event.key === 'Backspace')) {
      event.preventDefault();
      event.stopPropagation();
      if (store && typeof store.back === 'function' && store.back()) return;
      close();
      return;
    }
    if (typing) return;
    if (store) store.handleKey(event);
    event.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('resize', () => { if (open) placeShell(); });

  host.addEventListener('click', (event) => {
    if (destroyed || !event.target || !event.target.closest) return;
    if (event.target.closest('.env-store')) {
      event.preventDefault();
      openStore();
      return;
    }
    if (open && event.target.closest('[data-kit="search"], [data-act="search"], .env-search')) close(false);
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    open = false;
    window.removeEventListener('keydown', onKeyDown, true);
    if (store && typeof store.destroy === 'function') store.destroy();
    store = null;
    shell.remove();
    button.remove();
  }

  return {
    open: openStore,
    close,
    handlePad,
    destroy,
    get isOpen() {
      return open;
    },
  };
}
