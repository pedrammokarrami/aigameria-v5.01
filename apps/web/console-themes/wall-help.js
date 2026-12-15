// The wall's shortcut reference: a dark glass sheet with three columns —
// wall, console environments and player — listing keys and gamepad buttons
// as key caps, read live from the remap stores so it always matches the
// visitor's setup. The ? key or the ? button beside History opens it;
// Esc or ? closes it.

import { keymap, keyLabel } from '../game-player/keymap.js';
import { padKey, padMapFor, buttonLabel, PAD_DEFAULTS } from './padmap.js';

function currentPadMap() {
  try {
    if (typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads() || [];
      for (const pad of Array.from(pads)) {
        if (pad && pad.connected) return padMapFor(padKey(pad));
      }
    }
  } catch (error) {
    /* no pad readable */
  }
  return { ...PAD_DEFAULTS };
}

function keys(...labels) {
  return labels
    .filter(Boolean)
    .map((label) => `<kbd class="sr-key">${label}</kbd>`)
    .join('');
}

function pads(...labels) {
  return labels
    .filter(Boolean)
    .map((label) => `<span class="sr-pad-key">${label}</span>`)
    .join('');
}

function row(action, keyCaps, padCaps) {
  return `<li class="sr-row"><span class="sr-action">${action}</span><span class="sr-caps">${keyCaps}${padCaps}</span></li>`;
}

export function createWallHelp({ root, canOpen }) {
  let open = false;
  let lastFocus = null;

  const actions = root.querySelector('.wall-top-actions');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'wall-help-open';
  trigger.textContent = '?';
  trigger.title = 'Keyboard shortcuts';
  trigger.setAttribute('aria-label', 'Keyboard shortcuts');
  if (actions) {
    const history = actions.querySelector('.wall-history-open');
    if (history && history.nextSibling) actions.insertBefore(trigger, history.nextSibling);
    else actions.appendChild(trigger);
  } else {
    root.appendChild(trigger);
  }

  const overlay = document.createElement('div');
  overlay.className = 'wall-help';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wall-help-backdrop" data-sh="close"></div>
    <section class="wall-help-panel" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" tabindex="-1">
      <header class="sr-head">
        <div>
          <h2>Shortcuts</h2>
          <p class="sr-sub">Every key and button, read from your current mappings</p>
        </div>
        <button class="sr-close" type="button" data-sh="close" aria-label="Close shortcuts">Esc</button>
      </header>
      <div class="sr-cols">
        <section class="sr-col" aria-label="Wall">
          <h3>Wall</h3>
          <ul class="sr-list">
            ${row('Browse consoles', keys('\u2190', '\u2192', '\u2191', '\u2193'), pads('D-pad / Stick'))}
            ${row('Choose generation & model', keys('Enter', 'Space'), pads('A', 'Start'))}
            ${row('Search all consoles', keys('/'), pads('X'))}
            ${row('Play history', keys('H'), pads(''))}
            ${row('Shortcuts', keys('?'), pads(''))}
            ${row('Close overlays', keys('Esc'), pads('B'))}
          </ul>
        </section>
        <section class="sr-col" aria-label="Console environments">
          <h3>Console envs</h3>
          <ul class="sr-list">
            ${row('Move', keys('\u2190', '\u2192', '\u2191', '\u2193'), pads('D-pad / Stick'))}
            ${row('Select / details', keys('Enter'), pads('A'))}
            ${row('Search games', keys('/'), pads('X'))}
            ${row('Genre filter', keys('Tab'), pads('LB', 'RB'))}
            ${row('Cover gallery', keys('G'), pads('Y'))}
            ${row('Library stats', keys('S'), pads('LB'))}
            ${row('Back / power off', keys('Esc'), pads('B'))}
          </ul>
        </section>
        <section class="sr-col" aria-label="Player">
          <h3>Player</h3>
          <ul class="sr-list" id="sr-player-list"></ul>
        </section>
      </div>
    </section>`;
  root.appendChild(overlay);

  const panel = overlay.querySelector('.wall-help-panel');
  const playerList = overlay.querySelector('#sr-player-list');

  function renderPlayer() {
    const map = keymap();
    const padsMap = currentPadMap();
    const esc = (value) => String(value == null ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    playerList.innerHTML = [
      row(
        'Move',
        keys(esc(keyLabel(map.left)), esc(keyLabel(map.right)), esc(keyLabel(map.up)), esc(keyLabel(map.down))),
        pads(
          esc(buttonLabel(padsMap.up)),
          esc(buttonLabel(padsMap.left)),
          esc(buttonLabel(padsMap.down)),
          esc(buttonLabel(padsMap.right))
        )
      ),
      row('Action', keys(esc(keyLabel(map.action))), pads(esc(buttonLabel(padsMap.a)))),
      row('Pause', keys(esc(keyLabel(map.pause))), pads('B', 'Start')),
      row('Photo mode', keys('P'), pads('X')),
      row('Close panel / photo', keys('Esc'), pads(esc(buttonLabel(padsMap.b)))),
    ].join('');
  }

  function openPanel() {
    if (open) return;
    if (typeof canOpen === 'function' && !canOpen()) return;
    open = true;
    lastFocus = document.activeElement;
    renderPlayer();
    overlay.hidden = false;
    root.classList.add('wall--help');
    window.setTimeout(() => {
      if (!open) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function close() {
    if (!open) return;
    open = false;
    overlay.hidden = true;
    root.classList.remove('wall--help');
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      try {
        lastFocus.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }
    lastFocus = null;
  }

  function handlePad(name) {
    if (!open) return false;
    if (name === 'b' || name === 'back' || name === 'start') close();
    return true;
  }

  function onKeyDown(event) {
    if (!open) {
      if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target;
        if (target && (/^(INPUT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable)) return;
        if (typeof canOpen === 'function' && !canOpen()) return;
        event.preventDefault();
        event.stopPropagation();
        openPanel();
      }
      return;
    }
    if (event.key === 'Escape' || event.key === '?') {
      event.preventDefault();
      close();
    }
    event.stopPropagation();
  }

  trigger.addEventListener('click', () => openPanel());
  window.addEventListener('keydown', onKeyDown, true);

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('[data-sh="close"]')) close();
  });

  return {
    open: openPanel,
    close,
    handlePad,
    get isOpen() {
      return open;
    },
  };
}
