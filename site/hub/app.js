/*
 * AIGAMERIA — ONE WORLD OF WORKING ROOMS.
 *
 * This is the page: the boot line, the modules the engine packs into one
 * modular spatial UI, the search that opens js/agc.js, the lazy films, and the
 * live readings of the account and the archive. Nothing here is invented: the
 * account is the account's own, the game list is the server's own, and every
 * room opens its real destination.
 *
 * The modules themselves, their shapes, their order, their lock state and
 * their smooth re-flow are js/stage.js.
 */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.classList.add('reveal-active');

/* The boot line leaves as soon as the rooms are on the stage: the page's own
   critical start is the engine packing its modules, never a fixed wait. A slow
   start still has a ceiling, and a page whose own script throws is let out at
   once, so no visitor is ever left behind the boot line. */
let booted = false;
function doneBoot() {
  if (booted) return;
  booted = true;
  const boot = $('#boot');
  if (boot) boot.classList.add('is-done');
  document.body.classList.add('is-ready');
  document.documentElement.classList.add('booted');
}
function roomsPacked() {
  return !!document.querySelector('#stage .mod');
}
function bootWhenReady() {
  if (roomsPacked()) {
    window.requestAnimationFrame(doneBoot);
    return;
  }
  const stage = $('#stage');
  if (!stage) {
    window.requestAnimationFrame(doneBoot);
    return;
  }
  const watcher = new MutationObserver(() => {
    if (!roomsPacked()) return;
    watcher.disconnect();
    window.requestAnimationFrame(doneBoot);
  });
  watcher.observe(stage, { childList: true });
  // A stage that never packs — the engine itself failed — still opens the page.
  window.setTimeout(() => {
    watcher.disconnect();
    doneBoot();
  }, 900);
}
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootWhenReady, { once: true });
} else {
  bootWhenReady();
}
window.addEventListener('load', () => bootWhenReady(), { once: true });
window.addEventListener('error', doneBoot);
window.addEventListener('unhandledrejection', doneBoot);

/* ------------------------------------------------------------- entrance -- */

requestAnimationFrame(() => {
  document.body.classList.add('is-ready');
});

/* Modules are revealed as they come into view. A module that is already on
   screen on a short phone is revealed at once, never left invisible, and a
   browser without an observer — or a visitor who asked for less motion — gets
   the whole stage, not an empty page. */
function watchStage() {
  const stage = $('#stage');
  if (!stage) return;

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    $$('.mod', stage).forEach((mod) => mod.classList.add('is-in'));
    return;
  }

  const seen = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
  );
  $$('.mod', stage).forEach((mod) => seen.observe(mod));

  const added = new MutationObserver(() => {
    $$('.mod:not(.is-in)', stage).forEach((mod) => seen.observe(mod));
  });
  added.observe(stage, { childList: true });
}

/* -------------------------------------------------------- background film -- */

const lazyVideos = $$('video[data-lazy-video]');

function saveData() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return !!(connection && connection.saveData);
}

function loadVideo(video) {
  const source = video.querySelector('source[data-src]');
  if (!source || source.getAttribute('src')) return;
  source.setAttribute('src', source.getAttribute('data-src'));
  video.load();
}

function startVideo(video) {
  if (reduceMotion.matches || saveData()) return;
  loadVideo(video);
  video.dataset.playing = '1';
  const started = video.play();
  if (started && typeof started.catch === 'function') started.catch(() => {});
}

function stopVideo(video) {
  if (!video.paused) video.pause();
}

function watchVideos(root) {
  const videos = $$('video[data-lazy-video]', root || document);
  videos.forEach((video) => {
    if (video.dataset.watched === '1') return;
    video.dataset.watched = '1';
    const source = video.querySelector('source[data-src]');
    if (source) source.addEventListener('error', () => video.classList.add('is-hidden'));
    video.addEventListener('error', () => video.classList.add('is-hidden'));
  });
  if (!('IntersectionObserver' in window)) {
    videos.forEach((video) => startVideo(video));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        video.dataset.inView = entry.isIntersecting ? '1' : '0';
        if (entry.isIntersecting) startVideo(video);
        else stopVideo(video);
      });
    },
    { rootMargin: '240px 0px', threshold: 0.04 }
  );
  videos.forEach((video) => {
    if (video.dataset.observed === '1') return;
    video.dataset.observed = '1';
    observer.observe(video);
  });
}

watchVideos(document);

document.addEventListener('visibilitychange', () => {
  $$('video[data-lazy-video]').forEach((video) => {
    if (document.hidden) stopVideo(video);
    else if (video.dataset.inView === '1') startVideo(video);
  });
});

/* -------------------------------------------------------------- search -- */

/* The header field is the world's search: agc.js asks every room's own source
   (the API search, the game archive, the social rooms, the arena matches and
   the console catalog) and shows one answer. */
function openGlobalSearch(value) {
  const input = $('#q');
  if (!input) return;
  input.value = String(value || '').trim();
  const clear = document.getElementById('clear');
  if (clear) clear.hidden = !input.value;
  input.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  if (window.agc && typeof window.agc.find === 'function') {
    if (input.value.length >= 2) window.agc.find(input.value);
    else window.agc.hide();
  }
}

/* ------------------------------------------------------------- stage tools -- */

/* "Arrange for me" forgets the weighting, never a visit: the page settles back
   to its declared order and says so. */
const resetStage = $('#resetStage');
if (resetStage) {
  resetStage.addEventListener('click', () => {
    try {
      window.localStorage.removeItem('aigameria.stage.usage.v1');
    } catch (error) { /* storage off: nothing was stored to forget */ }
    if (window.AIGAMERIA && window.AIGAMERIA.stage) {
      window.AIGAMERIA.stage.reset();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => watchVideos(document));
watchStage();
const stageEl = $('#stage');
if (stageEl) {
  const stageWatch = new MutationObserver(() => {
    watchVideos(stageEl);
  });
  stageWatch.observe(stageEl, { childList: true, subtree: true });
}

/* The reveal is decoration, never a gate: if anything about the observer keeps
   a pane from arriving, the stage is shown whole rather than left blank. */
setTimeout(() => {
  const stage = $('#stage');
  if (!stage) return;
  const missed = $$('.mod:not(.is-in)', stage).filter((mod) => {
    const rect = mod.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  if (!missed.length) return;
  document.documentElement.classList.add('reveal-fallback');
}, 3000);

/* The entrance timeline belongs to the first arrival only: once the rooms
   have settled, a room that scrolls into view later is simply revealed. */
window.setTimeout(() => {
  document.documentElement.classList.add('entered');
}, 2600);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((registration) => registration.update())
    .catch(() => {});
}

/* ---------------------------------------------------------- the live page -- */

(function worldHome() {
  const worldReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clampUnit = (value) => Math.max(0, Math.min(1, value));

  function accountNow() {
    try {
      const token = window.localStorage.getItem('aigameria.token') || '';
      const raw = window.localStorage.getItem('aigameria.user') || 'null';
      const user = JSON.parse(raw);
      if (token && user && user.username) {
        const username = String(user.username);
        const shown = String(user.display_name || username).trim() || username;
        return { name: shown, initial: shown.slice(0, 1).toUpperCase() || '?' };
      }
    } catch (error) { /* a private page has no account */ }
    return null;
  }

  function paintClock() {
    const el = $('#worldClock');
    if (!el) return;
    const now = new Date();
    const text = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (el.textContent !== text) el.textContent = text;
  }
  paintClock();
  window.setInterval(paintClock, 30_000);

  /* The account's own state: the access line, the profile piece's face,
     state and label. The member pieces' lock state is stage.js's. */
  function paintAccess() {
    if (document.hidden) return;
    const account = accountNow();
    const access = $('#worldAccess');
    const accessText = account ? account.name : 'Guest';
    if (access && access.textContent !== accessText) access.textContent = accessText;

    const profile = $('.mod[data-app="profile"]');
    if (profile) {
      const face = $('.mod-face', profile);
      const state = $('.mod-state', profile);
      const label = $('.cta-label', profile);
      const signed = !!account;
      if (profile.classList.contains('is-signed') !== signed) profile.classList.toggle('is-signed', signed);
      const faceText = account ? account.initial : '?';
      if (face && face.textContent !== faceText) face.textContent = faceText;
      const stateText = account ? (account.name || 'Signed in') : 'Not signed in';
      if (state && state.textContent !== stateText) state.textContent = stateText;
      const labelText = account ? 'Your profile' : 'Sign in';
      if (label && label.textContent !== labelText) label.textContent = labelText;
    }
  }
  paintAccess();
  window.addEventListener('focus', paintAccess);
  window.addEventListener('storage', paintAccess);
  const avatarButton = $('.avatar');
  if (avatarButton) {
    new MutationObserver(paintAccess).observe(avatarButton, {
      attributes: true,
      attributeFilter: ['data-signed', 'aria-label'],
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
  window.setInterval(paintAccess, 1500);

  /* the rooms fact: the real number of modules the engine registered */
  function paintRoomsFact() {
    const el = $('#worldDoors');
    if (!el) return;
    const count = $$('.mod').length;
    const text = count ? String(count).padStart(2, '0') : '--';
    if (el.textContent !== text) el.textContent = text;
  }
  paintRoomsFact();

  /* the archive's own line, mirrored into the fact strip */
  function paintServer() {
    const count = document.getElementById('gameCount');
    const text = count ? String(count.textContent || '').trim() : '';
    const server = $('#worldServer');
    if (server) {
      const next = text || 'Reading the server…';
      if (server.textContent !== next) server.textContent = next;
    }
  }
  function watchServer() {
    const count = document.getElementById('gameCount');
    if (count) {
      new MutationObserver(paintServer).observe(count, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      paintServer();
      return;
    }
    const stageBox = document.getElementById('stage');
    if (!stageBox) {
      paintServer();
      return;
    }
    const waiter = new MutationObserver(() => {
      if (document.getElementById('gameCount')) {
        waiter.disconnect();
        watchServer();
      }
    });
    waiter.observe(stageBox, { childList: true, subtree: true });
  }
  watchServer();

  const stageBox = document.getElementById('stage');
  if (stageBox) {
    const stageWatch = new MutationObserver(() => {
      paintRoomsFact();
      paintAccess();
    });
    stageWatch.observe(stageBox, { childList: true, subtree: true });
  }

  /* the header reads the scroll: floating over the entrance, solid once the
     page has moved */
  const headerBar = $('.hdr');
  let worldFrame = 0;
  function paintHeaderState() {
    if (!headerBar) return;
    headerBar.classList.toggle('is-solid', (window.scrollY || window.pageYOffset || 0) > 24);
  }
  function paintWorldFrame() {
    worldFrame = 0;
    paintHeaderState();
  }
  function askWorldFrame() {
    if (worldFrame) return;
    worldFrame = window.requestAnimationFrame(paintWorldFrame);
  }
  window.addEventListener('scroll', askWorldFrame, { passive: true });
  window.addEventListener('resize', askWorldFrame);
  askWorldFrame();

  /* the bell's count: the notification centre's unread records. It is the same
     store the Alerts view lists, so the number on the bell is never a number the
     room it opens cannot show. */
  function paintNoticeBadge() {
    if (document.hidden) return;
    const badge = $('#notifBadge');
    if (!badge) return;
    const centre = window.AIGAMERIA_NOTIFY;
    const waiting = centre ? centre.unread() : 0;
    badge.hidden = waiting === 0;
    badge.textContent = waiting > 99 ? '99+' : String(waiting);
  }
  paintNoticeBadge();
  if (window.AIGAMERIA_NOTIFY) window.AIGAMERIA_NOTIFY.subscribe(paintNoticeBadge);
  window.addEventListener('storage', paintNoticeBadge);
  window.setInterval(paintNoticeBadge, 4000);

  /* An address that names the account (/account/, or ?account=1) opens the hub
     with the account sheet open: the profile is the hub's own sheet, so a
     shared link to it lands on it rather than on the page it sits in. */
  function openAccountFromAddress() {
    let named = false;
    try {
      const query = new URLSearchParams(location.search);
      named = query.get('account') === '1' || location.hash === '#account';
    } catch (error) {
      named = false;
    }
    if (!named) return;
    const door = document.querySelector('[data-ag-profile]');
    if (door) window.setTimeout(() => door.click(), 60);
  }
  openAccountFromAddress();

  /* the search piece: the header field is the world's search */
  document.addEventListener('click', (event) => {
    const hit = event.target && event.target.closest ? event.target.closest('[data-world-search]') : null;
    if (!hit) return;
    event.preventDefault();
    openGlobalSearch('');
    const field = document.getElementById('q');
    if (field) window.setTimeout(() => field.focus({ preventScroll: true }), 60);
  });

  /* the pieces' own light: a fine pointer lights the room it is over */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', (event) => {
      if (worldReduce.matches) return;
      const mod = event.target && event.target.closest ? event.target.closest('.mod') : null;
      if (!mod) return;
      const rect = mod.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mod.style.setProperty('--mx', (clampUnit((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
      mod.style.setProperty('--my', (clampUnit((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  /* ------------------------------------------------- return to the page -- */

  /* On Back the browser restores this page. By then the stage may have
     re-packed its rooms (the room just opened leads by use) and the entrance
     observer may not fire again for the restored layout, so rooms on screen
     could stay unseen and the restored scroll offset could land on another
     room. Remember the room at the top of the view before leaving; on return
     put that same room back at the same distance from the top, and reveal
     everything on screen and just below it. */
  const RETURN_KEY = 'aigameria.home.return.v1';

  function roomAtTop() {
    const stage = $('#stage');
    if (!stage) return null;
    let best = null;
    $$('.mod', stage).forEach((mod) => {
      const rect = mod.getBoundingClientRect();
      if (!rect.height) return;
      const visibleTop = Math.max(rect.top, 0);
      if (visibleTop > window.innerHeight) return;
      if (!best || visibleTop < best.visibleTop) best = { mod: mod, visibleTop: visibleTop, top: rect.top };
    });
    return best;
  }

  function revealInView() {
    const stage = $('#stage');
    if (!stage) return;
    const limit = window.innerHeight * 1.25;
    $$('.mod:not(.is-in)', stage).forEach((mod) => {
      const rect = mod.getBoundingClientRect();
      if (rect.top < limit && rect.bottom > -40) mod.classList.add('is-in');
    });
  }

  function restoreReturn() {
    revealInView();
    let saved = null;
    try { saved = JSON.parse(window.sessionStorage.getItem(RETURN_KEY) || 'null'); } catch (error) { saved = null; }
    if (!saved || !saved.id) return;
    const node = document.querySelector('.mod[data-app="' + String(saved.id).replace(/"/g, '') + '"]');
    if (!node) return;
    const delta = node.getBoundingClientRect().top - Number(saved.top || 0);
    if (Math.abs(delta) < 2) return;
    const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const current = window.scrollY || window.pageYOffset || 0;
    const next = Math.min(limit, Math.max(0, current + delta));
    if (Math.abs(next - current) >= 2) window.scrollTo({ top: next, left: 0, behavior: 'auto' });
  }

  window.addEventListener('pagehide', () => {
    const room = roomAtTop();
    if (!room) return;
    try {
      window.sessionStorage.setItem(RETURN_KEY, JSON.stringify({ id: room.mod.dataset.app, top: room.top }));
    } catch (error) { /* storage off: the browser's own restore stands */ }
  });

  window.addEventListener('pageshow', () => {
    window.requestAnimationFrame(() => {
      restoreReturn();
      paintAccess();
      paintNoticeBadge();
      paintRoomsFact();
      askWorldFrame();
    });
    // Fonts and the archive rail can settle a moment after the restored page:
    // reveal again, without moving the scroll twice.
    window.setTimeout(revealInView, 320);
  });
})();

export { openGlobalSearch };
