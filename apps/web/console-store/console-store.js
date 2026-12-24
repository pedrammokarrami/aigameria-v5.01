// The store bridge: every console opens its platform's own store from a Store
// item beside its clock. Each platform keeps its own store module, layout,
// styles and navigation; this bridge only loads the catalog through the game
// catalog adapter, mounts that platform's store, and routes the Store item,
// the keys and the pad to it.

import { loadStore, storeKindFor, brandTitleFor } from '../game-library/store-adapter.js';
import {
  loadConsoleSounds,
  playEvent as playConsoleSound,
  preload as preloadConsoleSound,
} from '../console-boot/console-audio.js';
import { createPlayStationStore } from './playstation-store.js';
import { createXboxStore } from './xbox-store.js';
import { createNintendoEshop } from './nintendo-eshop.js';
import { createSteamStore } from './steam-store.js';
import { createSegaLegacy } from './sega-legacy.js';

// SEGA, Atari and every historical platform keep the same catalogue layout,
// each under its own manufacturer's name — never another company's.
const STORES = {
  playstation: createPlayStationStore,
  xbox: createXboxStore,
  nintendo: createNintendoEshop,
  steam: createSteamStore,
  sega: createSegaLegacy,
  atari: createSegaLegacy,
  legacy: createSegaLegacy,
};

export function createConsoleStore({ host, entry, games, covers, onOpen, onClose, onDetails, onPlay }) {
  let store = null;
  let open = false;
  let destroyed = false;
  const consoleId = entry && entry.id ? entry.id : null;

  function sound(event) {
    playConsoleSound(consoleId, event);
  }

  const shell = document.createElement('div');
  shell.className = 'store-shell';
  shell.hidden = true;
  host.appendChild(shell);

  // The Store item sits in the console's own top bar, beside its clock.
  const clock = host.querySelector('time[class$="-clock"], time.env-clock');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'env-store';
  button.textContent = 'Store';
  button.setAttribute('aria-label', 'Open the store');
  if (clock && clock.parentNode) clock.parentNode.insertBefore(button, clock);
  else host.insertBefore(button, host.firstChild);

  function placeShell() {
    const bar = clock ? clock.closest('header') || clock.closest('.env-top-side') || clock.parentElement : null;
    const bottom = bar ? bar.getBoundingClientRect().bottom : 0;
    shell.style.top = `${Math.max(0, Math.round(bottom))}px`;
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
    else sound('menu_open');
    open = true;
    placeShell();
    shell.innerHTML = '<p class="store-loading">Loading the store\u2026</p>';
    shell.hidden = false;
    loadConsoleSounds()
      .then(() => preloadConsoleSound(consoleId))
      .catch(() => { /* the store works silently without its sounds */ });
    const catalog = await loadStore(entry);
    if (!open || destroyed) return;
    const create = STORES[storeKindFor(entry)] || createSegaLegacy;
    store = create({
      root: shell,
      entry,
      catalog,
      brandTitle: brandTitleFor(entry),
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
    // A dialog's own hidden attribute is not enough: the stats dialog lives
    // inside a hidden .console-stats wrapper and the gallery inside a hidden
    // .cg wrapper, so only a dialog that is actually rendered blocks RB.
    const overlays = [...host.querySelectorAll('[role="dialog"], .cg, .cs')];
    return !overlays.some((node) => !node.hidden && node.getClientRects().length > 0);
  }

  function handlePad(name) {
    if (!open) {
      if (name === 'rb' && canOpen()) { openStore(); return true; }
      return false;
    }
    if (name === 'left' || name === 'right' || name === 'up' || name === 'down' || name === 'lb' || name === 'rb') {
      sound('navigation');
    } else if (name === 'a' || name === 'start') {
      sound('confirm');
    } else if (name === 'b' || name === 'back') {
      sound('back');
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
      if (store && typeof store.back === 'function' && store.back()) {
        sound('back');
        return;
      }
      close();
      return;
    }
    if (typing) return;
    if (event.key.indexOf('Arrow') === 0 || event.key === 'Tab') sound('navigation');
    else if (event.key === 'Enter' || event.key === ' ') sound('confirm');
    if (store) store.handleKey(event);
    event.stopPropagation();
  }

  // The store's own buttons and tiles play the chosen console's sounds too:
  // hover on focus or a pointer, select on a button, back on its back buttons.
  shell.addEventListener('pointerover', (event) => {
    const target = event.target && event.target.closest ? event.target.closest('button, [role="tab"], [role="option"]') : null;
    if (!target) return;
    if (event.relatedTarget && target.contains(event.relatedTarget)) return;
    sound('hover');
  });
  shell.addEventListener('focusin', (event) => {
    const target = event.target && event.target.closest ? event.target.closest('button, [role="tab"], [role="option"], input') : null;
    if (target) sound('hover');
  });
  shell.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-psn-back], [data-xbs-back], [data-esh-back], [data-st-back], [data-slc-back]')) {
      sound('back');
      return;
    }
    if (target.closest('[data-psn-play], [data-xbs-play], [data-esh-play], [data-st-play], [data-slc-play]')) {
      sound('confirm');
      return;
    }
    if (target.closest('[data-psn-close], [data-xbs-close], [data-esh-close], [data-st-close], [data-slc-close]')) {
      // Closing the store is the console's menu_close, played by the console kit.
      return;
    }
    if (target.closest('button, [role="tab"], [role="option"]')) sound('select');
  });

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
