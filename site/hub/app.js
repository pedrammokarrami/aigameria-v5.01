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

export { openGlobalSearch };
