// Nintendo Wii environment: the channel menu. A grid of channel tiles sits
// on the pale checkered Wii background, a white glove hand pointer follows
// the pointer or the d-pad, and the clock, Mii and disc channel give it the
// Wii's own character. Nothing here resembles PS5 or PS3 layouts.

import { coverFor } from '../../../game-library/cover-art.js';
import { paintFavourite } from '../../../game-library/favourites.js';
import { createGallery } from '../../../console-themes/console-gallery.js';
import { createStats } from '../../../console-themes/console-stats.js';
import { createConsoleStore } from '../../../console-store/console-store.js';
import { createGamepadNav } from '../../../console-themes/input.js';
import { playLabelFor, playDisabledFor, statusTextFor, requirementTextFor, notesTextFor } from '../../../game-library/play-status.js';
import { esc, wiiMarkup } from './wii-markup.js';

const TILE_COUNT = 12;

export function mountWii({ root, entry, games, onLaunch, onExit }) {
  const covers = new Map(games.map((game) => [game.id, coverFor(game, entry)]));
  const slots = [{ kind: 'disc', label: 'Disc Channel' }];
  games.forEach((game) => slots.push({ kind: 'game', game, label: game.title }));
  while (slots.length < TILE_COUNT) slots.push({ kind: 'empty', label: '' });

  const state = {
    focus: 0,
    overlay: null,
    live: true,
    destroyed: false,
    launching: false,
  };
  let detailsGame = null;
  let launchGame = null;
  let launchTimer = 0;
  let clockTimer = 0;
  let toastTimer = 0;
  let handOver = false;

  root.innerHTML = wiiMarkup({ entry, channels: slots, covers });

  const wii = root.querySelector('.wii');
  const el = {
    clock: root.querySelector('.wii-clock'),
    date: root.querySelector('.wii-date'),
    grid: root.querySelector('.wii-grid'),
    hand: root.querySelector('.wii-hand'),
    details: root.querySelector('.wii-details'),
    detailsArt: root.querySelector('.wii-details-art img'),
    detailsKicker: root.querySelector('.wii-details-kicker'),
    detailsTitle: root.querySelector('.wii-details-title'),
    detailsMeta: root.querySelector('.wii-details-meta'),
    detailsBody: root.querySelector('.wii-details-body'),
    detailsGrid: root.querySelector('.wii-details-grid'),
    launch: root.querySelector('.wii-launch'),
    launchArt: root.querySelector('.wii-launch-art'),
    launchTitle: root.querySelector('.wii-launch-title'),
    toast: root.querySelector('.wii-toast'),
  };

  // ------------------------------------------------------- channels & hand

  function columns() {
    return window.innerWidth <= 560 ? 3 : 4;
  }

  function tileAt(index) {
    return el.grid.querySelector(`.wii-channel[data-index="${index}"]`);
  }

  function setHand(x, y) {
    el.hand.style.transform = `translate3d(${Math.round(x - 20)}px, ${Math.round(y - 5)}px, 0)`;
  }

  function setHandOver(over) {
    if (over === handOver) return;
    handOver = over;
    el.hand.classList.toggle('is-over', over);
  }

  function moveHandToTile(tile) {
    if (!tile) return;
    const rect = tile.getBoundingClientRect();
    const base = wii.getBoundingClientRect();
    setHand(rect.left - base.left + rect.width / 2, rect.top - base.top + rect.height / 2);
  }

  function setFocus(index, { hand = true } = {}) {
    const next = Math.max(0, Math.min(slots.length - 1, index));
    if (next === state.focus && !hand) return;
    state.focus = next;
    el.grid.querySelectorAll('.wii-channel').forEach((tile, position) => {
      const on = position === next;
      tile.classList.toggle('is-active', on);
      tile.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (hand) moveHandToTile(tileAt(next));
  }

  function stepHorizontal(delta) {
    const cols = columns();
    const row = Math.floor(state.focus / cols);
    const col = state.focus % cols;
    const nextCol = Math.max(0, Math.min(cols - 1, col + delta));
    const next = Math.min(slots.length - 1, row * cols + nextCol);
    if (next !== state.focus) setFocus(next);
  }

  function stepVertical(delta) {
    const next = state.focus + delta * columns();
    if (next >= 0 && next < slots.length) setFocus(next);
  }

  function pointerAt(event) {
    if (!state.live || state.destroyed || state.overlay) return;
    const base = wii.getBoundingClientRect();
    setHand(event.clientX - base.left, event.clientY - base.top);
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const tile = target && target.closest ? target.closest('.wii-channel') : null;
    setHandOver(Boolean(tile));
    if (tile) {
      const index = Number(tile.dataset.index);
      if (Number.isFinite(index)) setFocus(index, { hand: false });
    }
  }

  function onPointerUp() {
    setHandOver(false);
  }

  wii.addEventListener('pointermove', pointerAt);
  wii.addEventListener('pointerdown', pointerAt);
  window.addEventListener('pointerup', onPointerUp);

  // -------------------------------------------------------------- overlays

  function toast(text) {
    el.toast.textContent = text;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.hidden = true;
    }, 1700);
  }

  function closeOverlay() {
    state.overlay = null;
    delete wii.dataset.overlay;
    el.details.hidden = true;
  }

  function openDetails(game) {
    detailsGame = game;
    paintFavourite(el.details, entry.id, game.id);
    state.overlay = 'details';
    wii.dataset.overlay = 'details';
    el.detailsArt.src = covers.get(game.id);
    el.detailsKicker.textContent = game.genre;
    el.detailsTitle.textContent = game.title;
    el.detailsMeta.textContent = `${game.developer} \u00b7 ${game.year}`;
    el.detailsBody.textContent = game.description;
    el.detailsGrid.innerHTML = [
      ['Status', statusTextFor(game)],
      ['Publisher', game.publisher],
      ['Players', game.players],
      ['Size', game.size],
      ['Platform', entry.name],
      ['Needs', requirementTextFor(game)],
      ['Notes', notesTextFor(game)],
    ]
      .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
      .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
      .join('');
    const playButton = el.details.querySelector('[data-act="start"]');
    if (playButton) {
      playButton.textContent = playLabelFor(game);
      const off = playDisabledFor(game);
      playButton.disabled = off;
      playButton.setAttribute('aria-disabled', off ? 'true' : 'false');
    }
    el.details.hidden = false;
  }

  function openChannel(index) {
    const channel = slots[index];
    if (!channel) return;
    if (state.overlay) return;
    if (channel.kind === 'disc') {
      toast('Disc Channel \u2014 no disc inserted');
      return;
    }
    if (channel.kind === 'empty') {
      toast('Empty channel');
      return;
    }
    openDetails(channel.game);
  }

  function startLaunch() {
    if (state.launching) return;
    const game = detailsGame || (slots[state.focus] && slots[state.focus].game);
    if (!game || playDisabledFor(game)) return;
    launchGame = game;
    state.overlay = 'launch';
    state.launching = true;
    wii.dataset.overlay = 'launch';
    el.details.hidden = true;
    el.launchArt.src = covers.get(game.id);
    el.launchTitle.textContent = game.title;
    el.launch.hidden = false;
    el.launch.classList.remove('is-running');
    void el.launch.offsetWidth;
    el.launch.classList.add('is-running');
    launchTimer = window.setTimeout(finishLaunch, 1400);
  }

  function finishLaunch() {
    if (!state.launching || !launchGame) return;
    clearTimeout(launchTimer);
    onLaunch(entry, launchGame);
  }

  // ---------------------------------------------------------------- input

  function onKeyDown(event) {
    if (!state.live || state.destroyed) return;
    if (state.overlay === 'details') {
      if (event.key === 'Escape' || event.key === 'Backspace') {
        event.preventDefault();
        closeOverlay();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        startLaunch();
      }
      return;
    }
    if (state.overlay === 'launch') {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
        event.preventDefault();
        finishLaunch();
      }
      return;
    }
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        stepHorizontal(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        stepHorizontal(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        stepVertical(-1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        stepVertical(1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        openChannel(state.focus);
        break;
      case 'Escape':
      case 'Backspace':
        event.preventDefault();
        onExit();
        break;
      default:
        break;
    }
  }

  wii.addEventListener('click', (event) => {
    const action = event.target.closest('[data-act]');
    if (action) {
      const act = action.dataset.act;
      if (act === 'start') startLaunch();
      else if (act === 'back') closeOverlay();
      else if (act === 'options') toast('Wii Options \u2014 shell preview');
      else if (act === 'mail') toast('Message Board \u2014 one welcome message');
      return;
    }
    const tile = event.target.closest('.wii-channel');
    if (!tile || state.overlay) return;
    const index = Number(tile.dataset.index);
    if (!Number.isFinite(index)) return;
    if (index !== state.focus) {
      setFocus(index);
      return;
    }
    openChannel(index);
  });

  const nav = createGamepadNav((event) => {
    if (!state.live || state.destroyed || event.type !== 'press') return;
    const name = event.name;
    if (store.handlePad(name)) return;
    if (gallery.handlePad(name) || stats.handlePad(name)) return;
    if (state.overlay === 'details') {
      if (name === 'a' || name === 'start') startLaunch();
      else if (name === 'b') closeOverlay();
      return;
    }
    if (state.overlay === 'launch') {
      if (name === 'a' || name === 'b') finishLaunch();
      return;
    }
    if (name === 'left') stepHorizontal(-1);
    else if (name === 'right') stepHorizontal(1);
    else if (name === 'up') stepVertical(-1);
    else if (name === 'down') stepVertical(1);
    else if (name === 'a') openChannel(state.focus);
    else if (name === 'b' || name === 'back') onExit();
  });

  // --------------------------------------------------------------- startup

  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    el.clock.textContent = `${hours}:${minutes}`;
    el.date.textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function onResize() {
    moveHandToTile(tileAt(state.focus));
  }

  updateClock();
  clockTimer = window.setInterval(updateClock, 20000);
  const gallery = createGallery({
    host: wii,
    entry,
    games,
    covers,
    onDetails: (game) => openDetails(game),
    getIndex: () => Math.max(0, games.indexOf(detailsGame)),
    topGap: true,
  });

  const stats = createStats({ host: wii, entry, games, covers });
  const store = createConsoleStore({ host: wii, entry, games, covers, onDetails: (game) => openDetails(game), onPlay: (game) => { openDetails(game); startLaunch(); } });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  setFocus(0, { hand: true });
  nav.start();

  return {
    setActive(active) {
      state.live = active;
      if (active) nav.start();
      else nav.stop();
    },
    refocus() {
      state.launching = false;
      launchGame = null;
      detailsGame = null;
      closeOverlay();
      el.launch.hidden = true;
      state.live = true;
      nav.start();
      setFocus(state.focus, { hand: true });
    },
    destroy() {
      state.destroyed = true;
      nav.stop();
      clearInterval(clockTimer);
      clearTimeout(launchTimer);
      clearTimeout(toastTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerup', onPointerUp);
      root.innerHTML = '';
    },
  };
}
