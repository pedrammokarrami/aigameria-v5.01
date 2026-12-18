/*
 * AIGAMERIA — ONE LIVING WORLD.
 *
 * This is the page: the entrance film, the boot line, the six modules' arrival
 * as the visitor scrolls, the search that opens js/agc.js, the scroll-aware
 * depth, and the two services that keep the page honest — the lazy films, which
 * load only what is on screen, and the stage's own reset.
 *
 * The modules themselves, their order, their shapes and their lock state are
 * js/stage.js. No game, room or match is written here by hand: every one of them
 * is read from the AIGAMERIA server, and a failed read is shown as it is.
 */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.classList.add('reveal-active');

let booted = false;

/* the boot line leaves as soon as the page answers */
function doneBoot() {
  if (booted) return;
  booted = true;
  const boot = $('#boot');
  if (boot) boot.classList.add('is-done');
  document.body.classList.add('is-ready');
}
setTimeout(doneBoot, 2200);
window.addEventListener('load', () => setTimeout(doneBoot, 350));

/* ------------------------------------------------------------- entrance -- */

/* The hero's own copy arrives in order, then the stage answers the scroll. */
function heroIn() {
  const hero = $('.hero');
  if (hero) hero.classList.add('is-in');
}

requestAnimationFrame(() => {
  const hero = $('.hero');
  if (hero) hero.classList.add('is-in');
  setTimeout(heroIn, 60);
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

  /* the engine adds or reorders modules later: new ones are watched too */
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

/* ------------------------------------------------------------- global search -- */

/* The header's field is the world's search: agc.js asks every destination's own
   source (the API's search, the game archive, the social rooms, the arena's
   matches and the console catalog) and shows one answer. */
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

/* ------------------------------------------------------- glass reflection -- */

/* The lit spot on a module follows the pointer on a real mouse only; a touch
   leaves it where it was, so nothing flickers under a finger. */
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (finePointer.matches && !reduceMotion.matches) {
  $$('.mod').forEach((mod) => {
    mod.addEventListener(
      'pointermove',
      (event) => {
        const rect = mod.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        mod.style.setProperty('--mx', (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
        mod.style.setProperty('--my', (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
      },
      { passive: true }
    );
  });
}

/* ---------------------------------------------------------- depth parallax -- */

/* Only the hero drifts: a module's own reflow already owns its transform, and
   two owners of one property is what makes a layout stutter. */
if (!reduceMotion.matches) {
  const heroMedia = $('.hero-media');
  let ticking = false;
  const drift = () => {
    ticking = false;
    if (!heroMedia) return;
    const offset = window.scrollY || window.pageYOffset || 0;
    if (offset > window.innerHeight * 1.4) return;
    heroMedia.style.transform = 'translate3d(0,' + (offset * -0.08).toFixed(2) + 'px,0)';
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(drift);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  drift();
}

/* --------------------------------------------------------------- stage tools -- */

/* "Arrange for me" forgets the weighting, never a visit: the page settles back
   to its declared order and says so, rather than silently rearranging. */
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

/* the engine draws its modules on its own script's turn, so their videos are
   picked up here, once they exist */
document.addEventListener('DOMContentLoaded', () => watchVideos(document));
watchStage();
const stageEl = $('#stage');
if (stageEl) {
  const stageWatch = new MutationObserver(() => {
    watchVideos(stageEl);
  });
  stageWatch.observe(stageEl, { childList: true, subtree: true });
}

/* The reveal is decoration, never a gate: if anything about the observer keeps a
   pane from arriving — a browser that never fires it, a module drawn after the
   first scroll — the stage is shown whole rather than left blank. */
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

/* code-studio: the service worker is always checked, never served from a cache */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((registration) => registration.update())
    .catch(() => {});
}

/* ------------------------------------------------------- the living world -- */

/* The homepage's own readings and scroll: the four true facts under the hero,
   the module line read from what the engine registered, the scroll-fill rule,
   the pinned three depths, the door state and the doors' own light. None of it
   invents a number or a game: the account is the account's, the archive count
   is the server's own line, and the doors read their state from them.
   The motion patterns are original AIGAMERIA code, adapted from MIT templates
   named in docs/homepage/SOURCES.md (Lumen, VOLT Arc) and from the scroll
   choreography of adrianhajdin/gsap_macbook_landing. */
(function worldHome() {
  const worldReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const worldFine = window.matchMedia('(hover: hover) and (pointer: fine)');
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

  /* ---- local time, read from the device and nothing else ---- */
  function paintClock() {
    const el = $('#worldClock');
    if (!el) return;
    const now = new Date();
    const text = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (el.textContent !== text) el.textContent = text;
  }
  paintClock();
  window.setInterval(paintClock, 30_000);

  /* ---- access and doors: guest, member and the account's own face ---- */
  function paintAccess() {
    const account = accountNow();
    const access = $('#worldAccess');
    if (access) access.textContent = account ? account.name : 'Guest';

    const profile = $('.door[data-door="profile"]');
    if (profile) {
      const state = $('.door-state', profile);
      const label = $('.door-cta-label', profile);
      const face = $('.door-face', profile);
      if (state) state.textContent = account ? (state.dataset.member || 'Signed in') : (state.dataset.guest || 'Not signed in');
      if (label) label.textContent = account ? (label.dataset.member || 'Open your profile') : (label.dataset.guest || 'Sign in');
      if (face) face.textContent = account ? account.initial : '?';
      profile.classList.toggle('is-locked', !account);
    }

    ['social', 'arena'].forEach((id) => {
      const door = $('.door[data-door="' + id + '"]');
      if (!door) return;
      const state = $('.door-state', door);
      const label = $('.door-cta-label', door);
      const link = $('.door-link', door);
      const locked = !account;
      door.classList.toggle('is-locked', locked);
      if (link) link.setAttribute('data-locked', locked ? '1' : '0');
      if (state) state.textContent = locked ? (state.dataset.guest || 'Sign in to open') : (state.dataset.member || state.textContent);
      if (label) label.textContent = locked ? (label.dataset.guest || 'Sign in') : (label.dataset.member || label.textContent);
    });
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

  /* ---- the facts: real counts that exist on this page ---- */
  function paintDoorsFact() {
    const el = $('#worldDoors');
    if (!el) return;
    const count = $$('.door').length;
    el.textContent = count ? String(count).padStart(2, '0') : '--';
  }
  paintDoorsFact();

  /* ---- the world line: the modules' real titles, read once more ---- */
  const worldlineBox = $('#worldlineBox');
  function paintWorldline() {
    const track = $('#worldline');
    if (!worldlineBox || !track) return;
    const titles = $$('.mod .mod-title')
      .map((title) => String(title.textContent || '').trim())
      .filter(Boolean);
    if (!titles.length) {
      if (!worldlineBox.hidden) worldlineBox.hidden = true;
      return;
    }
    worldlineBox.hidden = false;
    const key = titles.join('|');
    if (track.dataset.key === key) return;
    track.dataset.key = key;
    track.replaceChildren();
    [false, true].forEach((repeat) => {
      const group = document.createElement('span');
      group.className = 'worldline-group';
      if (repeat) group.setAttribute('aria-hidden', 'true');
      titles.forEach((title, place) => {
        if (place) {
          const dot = document.createElement('i');
          dot.className = 'worldline-dot';
          dot.setAttribute('aria-hidden', 'true');
          group.appendChild(dot);
        }
        const word = document.createElement('span');
        word.className = 'worldline-word';
        word.textContent = title;
        group.appendChild(word);
      });
      track.appendChild(group);
    });
  }
  paintWorldline();

  /* ---- the archive's own line, mirrored into the facts and search door ---- */
  function paintServer() {
    const count = document.getElementById('gameCount');
    const text = count ? String(count.textContent || '').trim() : '';
    const server = $('#worldServer');
    if (server) server.textContent = text || 'Reading the server…';
    const searchState = $('#doorSearchState');
    if (searchState) searchState.textContent = text || "The world's own search";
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
      paintDoorsFact();
      paintWorldline();
    });
    stageWatch.observe(stageBox, { childList: true, subtree: true });
  }

  /* ---- the page's readings: header, scroll-fill rule and the three depths ---- */
  const fillLines = $$('[data-fill]');
  const depthSection = document.getElementById('depths');
  const depthStages = $$('.depth');
  const depthNodes = $$('.depth-node');
  const depthNumber = document.getElementById('depthNum');
  const depthBar = document.getElementById('depthBar');
  const headerBar = $('.hdr');
  let depthInForce = 0;
  let worldFrame = 0;

  function paintHeaderState() {
    if (!headerBar) return;
    headerBar.classList.toggle('is-solid', (window.scrollY || window.pageYOffset || 0) > 24);
  }

  /* The rule fills line by line as the reader's scroll passes it. A page that
     has not scrolled keeps every line written (the CSS default), so a capture
     or a reader without script never sees a dim page. */
  function paintRule() {
    if (!fillLines.length || worldReduce.matches) {
      fillLines.forEach((line) => line.style.setProperty('--fill', '0%'));
      return;
    }
    const vh = window.innerHeight || 1;
    const start = vh * 0.84;
    const end = vh * 0.44;
    const total = Math.max(1, start - end);
    fillLines.forEach((line) => {
      const rect = line.getBoundingClientRect();
      const progress = clampUnit((start - rect.top) / total);
      const next = Math.round((1 - progress) * 100) + '%';
      if (line.style.getPropertyValue('--fill') !== next) line.style.setProperty('--fill', next);
    });
  }

  /* Lumen's hold map, written natively: dwell at each depth, travel between. */
  function depthMap(progress) {
    if (progress < 0.14) return 0;
    if (progress < 0.42) return (progress - 0.14) / 0.28;
    if (progress < 0.58) return 1;
    if (progress < 0.86) return 1 + (progress - 0.58) / 0.28;
    return 2;
  }

  function paintDepths() {
    if (!depthSection || !depthStages.length) return;
    depthSection.classList.remove('is-pinned');
    if (worldReduce.matches) {
      depthStages.forEach((stage) => {
        stage.classList.add('is-on');
        stage.setAttribute('aria-hidden', 'false');
      });
      depthNodes.forEach((node) => node.classList.add('is-on'));
      return;
    }
    const rect = depthSection.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const travel = depthSection.offsetHeight - viewport;
    if (rect.top <= 0 && rect.bottom > 0) depthSection.classList.add('is-pinned');
    const progress = travel > 0 ? clampUnit(-rect.top / travel) : 0;
    const mapped = depthMap(progress);
    const index = mapped < 0.5 ? 0 : mapped < 1.5 ? 1 : 2;
    if (index === depthInForce) return;
    depthInForce = index;
    depthStages.forEach((stage, place) => {
      const on = place === index;
      stage.classList.toggle('is-on', on);
      stage.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    depthNodes.forEach((node) => node.classList.toggle('is-on', Number(node.dataset.hud) === index));
    if (depthNumber) depthNumber.textContent = String(index + 1).padStart(2, '0');
    if (depthBar) depthBar.style.transform = 'scaleX(' + ((index + 1) / depthStages.length).toFixed(3) + ')';
  }

  function paintWorldFrame() {
    worldFrame = 0;
    paintHeaderState();
    paintRule();
    paintDepths();
  }
  function askWorldFrame() {
    if (worldFrame) return;
    worldFrame = window.requestAnimationFrame(paintWorldFrame);
  }
  window.addEventListener('scroll', askWorldFrame, { passive: true });
  window.addEventListener('resize', askWorldFrame);
  askWorldFrame();

  /* ---- the search door: the header field is the world's search ---- */
  document.addEventListener('click', (event) => {
    const hit = event.target && event.target.closest ? event.target.closest('[data-world-search]') : null;
    if (!hit) return;
    event.preventDefault();
    openGlobalSearch('');
    const field = document.getElementById('q');
    if (field) window.setTimeout(() => field.focus({ preventScroll: true }), 60);
  });

  /* ---- the doors' own light: a fine pointer lights the room it is over ---- */
  if (worldFine.matches) {
    $$('.door').forEach((door) => {
      door.addEventListener('pointermove', (event) => {
        if (worldReduce.matches) return;
        const rect = door.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = clampUnit((event.clientX - rect.left) / rect.width);
        const py = clampUnit((event.clientY - rect.top) / rect.height);
        door.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        door.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        door.style.setProperty('--tilt-x', ((0.5 - py) * 2.4).toFixed(2) + 'deg');
        door.style.setProperty('--tilt-y', ((px - 0.5) * 2.8).toFixed(2) + 'deg');
      }, { passive: true });
      door.addEventListener('pointerleave', () => {
        door.style.setProperty('--mx', '50%');
        door.style.setProperty('--my', '40%');
        door.style.setProperty('--tilt-x', '0deg');
        door.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
})();

export { openGlobalSearch };
