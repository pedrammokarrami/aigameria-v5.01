/*
 * AIGAMERIA — mobile HUD (UE 5.3 reference).
 *
 * Layout: the corridor backdrop fills the whole viewport; the 360-wide design
 * stage stretches to the viewport height and is scaled uniformly, so there is
 * no browser frame, and the bottom nav sits above the safe area — the COACH
 * key and the <<< >>> chevrons are never clipped.
 *
 * Intro: one sequential timeline with transforms and opacity only (GPU):
 *   0.00s backdrop → 0.15s header → 0.35s search → 0.55s Game Sub →
 *   0.80s Arena → 1.05s Social + staggered Search → 1.30s Coach + orb + nav.
 * Every beat uses cubic-bezier(0.22, 1, 0.36, 1).
 * Reduced motion: html.anim is never set and the end state shows at once.
 */
(function () {
  'use strict';

  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  var stage = document.getElementById('stage');
  var root = document.documentElement;
  var designH = 712;

  /* ---------------------------------------------------------------- layout -- */

  function measureSafe() {
    var probe = document.getElementById('safeProbe');
    if (!probe) return 0;
    var value = parseFloat(window.getComputedStyle(probe).height);
    return isFinite(value) ? value : 0;
  }

  function fit() {
    if (!stage) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    if (!vw || !vh) return;

    /* 712 design px = the 640 HUD plus the full 100px nav key and its margin */
    var scale = Math.min(vw / 360, vh / 712);
    if (!isFinite(scale) || scale <= 0) scale = 1;

    designH = Math.max(712, vh / scale);
    stage.style.height = designH + 'px';
    stage.style.transform = 'scale(' + scale + ')';

    /* the home indicator inset, converted to design px */
    var safe = Math.round(measureSafe() / scale);
    stage.style.setProperty('--safe-b', safe + 'px');
  }

  fit();
  window.addEventListener('resize', fit, { passive: true });
  window.addEventListener('orientationchange', fit, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fit, { passive: true });
  }
  window.addEventListener('load', fit, { once: true });

  /* -------------------------------------------------------------- ambient -- */

  function spawnEmbers() {
    var host = document.getElementById('ambient');
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 16; i += 1) {
      var dot = document.createElement('span');
      dot.className = 'ember';
      var left = i % 2 === 0;
      var x = left ? 4 + Math.random() * 62 : 294 + Math.random() * 62;
      var y = designH - 40 - Math.random() * 150;
      var size = 2 + Math.random() * 1.6;
      dot.style.left = x.toFixed(1) + 'px';
      dot.style.top = y.toFixed(1) + 'px';
      dot.style.width = size.toFixed(1) + 'px';
      dot.style.height = size.toFixed(1) + 'px';
      dot.style.setProperty('--dx', ((left ? 1 : -1) * (4 + Math.random() * 12)).toFixed(1) + 'px');
      dot.style.setProperty('--rise', (60 + Math.random() * 90).toFixed(1) + 'px');
      dot.style.animationDuration = (5 + Math.random() * 5).toFixed(2) + 's';
      dot.style.animationDelay = (-Math.random() * 10).toFixed(2) + 's';
      frag.appendChild(dot);
    }
    host.appendChild(frag);
  }

  /* ------------------------------------------------------------- timeline -- */

  var animations = [];

  function play(el, from, to, duration, delay) {
    if (!el) return;
    animations.push(el.animate([from, to], {
      duration: duration,
      delay: delay,
      easing: EASE,
      fill: 'both',
    }));
  }

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function runIntro() {
    var q = function (sel) { return document.querySelector(sel); };

    /* 0.00s — the backdrop corridor settles in */
    play(q('.corridor'),
      { opacity: 0, transform: 'scale(1.04)' },
      { opacity: 1, transform: 'scale(1)' },
      300, 0);

    /* 0.15s — header: planet, wordmark, bell, avatar */
    all('[data-a="header"]').forEach(function (el) {
      play(el,
        { opacity: 0, transform: 'translateY(-16px)' },
        { opacity: 1, transform: 'translateY(0)' },
        350, 150);
    });

    /* 0.35s — search frame grows from a thin line, its contents follow */
    play(q('[data-a="searchframe"]'),
      { opacity: 0, transform: 'scaleX(.1)' },
      { opacity: 1, transform: 'scaleX(1)' },
      350, 350);
    all('[data-a="searchcontent"]').forEach(function (el) {
      play(el,
        { opacity: 0, transform: 'scale(.96)' },
        { opacity: 1, transform: 'scale(1)' },
        200, 440);
    });

    /* 0.55s — Game Sub card */
    play(q('[data-a="card-game"]'),
      { opacity: 0, transform: 'translateX(-30px)' },
      { opacity: 1, transform: 'translateX(0)' },
      400, 550);

    /* 0.80s — Arena card */
    play(q('[data-a="card-arena"]'),
      { opacity: 0, transform: 'translateX(-26px)' },
      { opacity: 1, transform: 'translateX(0)' },
      400, 800);

    /* 1.05s — Social and Search, staggered by 120 ms */
    play(q('[data-a="card-social"]'),
      { opacity: 0, transform: 'translateX(-30px)' },
      { opacity: 1, transform: 'translateX(0)' },
      400, 1050);
    play(q('[data-a="card-search"]'),
      { opacity: 0, transform: 'translateX(30px)' },
      { opacity: 1, transform: 'translateX(0)' },
      400, 1170);

    /* 1.30s — Coach card, its orb, and the bottom nav */
    play(q('[data-a="card-coach"]'),
      { opacity: 0, transform: 'translate(0, 26px) scale(.96)' },
      { opacity: 1, transform: 'translate(0, 0) scale(1)' },
      550, 1300);
    play(q('[data-a="orb"]'),
      { opacity: 0, transform: 'scale(.55)' },
      { opacity: 1, transform: 'scale(1)' },
      550, 1300);
    play(q('[data-a="nav"]'),
      { opacity: 0, transform: 'translateY(40px)' },
      { opacity: 1, transform: 'translateY(0)' },
      550, 1300);

    /* once the sequence has settled (1.85 s) the page rests in its own styles */
    window.setTimeout(function () {
      root.classList.remove('anim');
      animations.forEach(function (anim) {
        try { anim.cancel(); } catch (e) {}
      });
    }, 2200);
  }

  /* ------------------------------------------------------------ wiring ---- */

  function wire() {
    spawnEmbers();

    var form = document.getElementById('searchForm');
    var input = document.getElementById('q');
    var target = document.querySelector('.target');

    if (form && input) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        input.blur();
      });
    }

    /* the reticle drifts a couple of pixels with the pointer inside the field */
    if (form && target && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      form.addEventListener('pointermove', function (event) {
        var rect = form.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        target.style.transform = 'translate(' + (px * 4).toFixed(1) + 'px,' + (py * 3).toFixed(1) + 'px)';
      }, { passive: true });
      form.addEventListener('pointerleave', function () {
        target.style.transform = '';
      });
    }

    var searchCard = document.querySelector('.card--search');
    if (searchCard && input) {
      searchCard.addEventListener('click', function () {
        input.focus();
      });
    }

    var bell = document.querySelector('.bell');
    if (bell) {
      bell.addEventListener('click', function () {
        window.location.href = '/social/?tab=alerts';
      });
    }
  }

  function begin() {
    var started = false;
    function go() {
      if (started) return;
      started = true;
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(runIntro);
      });
      /* rAF can be throttled to nothing (background tab, static paint): the
         timeline still starts on a timer, and a fail-safe shows the end
         state if nothing ever began. */
      window.setTimeout(function () {
        if (!animations.length) runIntro();
      }, 400);
    }
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (resolve) { window.setTimeout(resolve, 450); });
    Promise.race([fonts, cap]).then(go, go);
    window.setTimeout(function () {
      if (!started) go();
    }, 1200);
  }

  function start() {
    fit();
    wire();
    if (root.classList.contains('anim')) begin();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
