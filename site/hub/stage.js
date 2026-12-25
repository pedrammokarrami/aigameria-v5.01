/*
 * AIGAMERIA — the adaptive spatial stage.
 *
 * The homepage is not six fixed cards. It is a grid the browser page builds
 * from module definitions: every app registers the shapes it can wear, the
 * access it needs and the weight of its own use. This file packs those shapes
 * like tetrominoes, ranks them by how the visitor really uses the world, and
 * re-flows them with FLIP so nothing jumps.
 *
 * Nothing here is invented content: the game archive is the AIGAMERIA server's
 * own list, the lock state is the account's own sign-in state, and a module
 * that is not registered is not drawn.
 *
 *   window.AIGAMERIA.stage.register({ ... })   add a module at runtime
 *   window.AIGAMERIA.stage.refresh()           ask for a re-pack
 *   <script type="application/json" data-stage-modules>[ ... ]</script>
 */
(function () {
  'use strict';

  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* The visitor's own history, kept on the device, read back on every visit. */
  var STORE_KEY = 'aigameria.stage.usage.v1';
  /* The account's own storage, the same keys site/account/account.js writes. */
  var TOKEN_KEY = 'aigameria.token';
  var USER_KEY = 'aigameria.user';

  var BREAKPOINTS = [
    { name: 'wide', min: 1180, cols: 12, row: 92, gap: 16 },
    { name: 'mid', min: 760, cols: 6, row: 88, gap: 14 },
    { name: 'phone', min: 0, cols: 2, row: 86, gap: 12 },
  ];

  /* ------------------------------------------------------------ module table -- */

  /* Every module is a definition: id, title, destination, the shapes it can
     wear at each width (leading, second, the rest), what access it needs, and
     its colour. Every module is a tetromino piece of the one modular spatial
     UI, never one repeated card: the piece that leads wears the bigger shape,
     the second wears its shape, all the others keep their own. A new app adds
     one of these; the engine never needs to know about it in advance. */
  var BUILTIN = [
    {
      id: 'games',
      title: 'Games',
      kicker: 'Discovery & living archive',
      lede: 'Search the whole archive, follow what is new, and step straight into the game room.',
      tag: 'section',
      content: 'games',
      accent: '0, 212, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'video', src: '/media/story-bg.mp4' },
      shapes: {
        wide: [[8, 4, 3], [7, 3, 3], [6, 3, 2]],
        mid: [[6, 3, 3], [6, 3, 2], [4, 3, 2]],
        phone: [[2, 5, 3], [2, 4, 2], [2, 4, 2]],
      },
      announce: true,
      cta: { label: 'Search', icon: '→', action: 'search' },
    },
    {
      id: 'petros',
      title: 'Petros AI',
      kicker: 'Intelligence core',
      lede: 'Gaming guidance, live coaching and a voice that answers — the core in its glass laboratory.',
      href: '/ai/',
      accent: '76, 232, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'lab' },
      shapes: {
        wide: [[5, 4, 3], [4, 4, 3], [2, 4, 2]],
        mid: [[4, 4, 3], [3, 3, 2], [2, 3, 2]],
        phone: [[2, 3, 3], [1, 3, 2], [1, 3, 2]],
      },
      cta: { label: 'Enter Petros AI', icon: '→' },
    },
    {
      id: 'console',
      title: 'Console',
      kicker: 'The hardware archive',
      lede: 'PlayStation, Xbox, Nintendo, SEGA, Atari and Steam — every generation, its stores and its games.',
      href: '/ai/console-tv.html',
      accent: '0, 212, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'gallery' },
      shapes: {
        wide: [[8, 3, 3], [6, 3, 2], [7, 2, 2]],
        mid: [[6, 2, 3], [4, 2, 2], [3, 2, 2]],
        phone: [[2, 3, 3], [2, 2, 2], [2, 2, 2]],
      },
      cta: { label: 'Enter the consoles', icon: '→' },
    },
    {
      id: 'game-sub',
      title: 'Game Sub',
      kicker: 'Translation laboratory',
      lede: 'In-game dialogue becomes a readable subtitle, line by line, as it is spoken.',
      /* Game Sub is served by Aigameria itself at /game-sub/ (the same page
         petrosub, built in site/game-sub) and reaches the Aigameria backend
         over the same origin. The room opens that page. */
      href: '/game-sub/',
      accent: '52, 245, 197',
      access: 'guest',
      weight: 1,
      media: { kind: 'sub' },
      shapes: {
        wide: [[7, 3, 3], [5, 3, 2], [5, 2, 2]],
        mid: [[4, 3, 3], [4, 2, 2], [3, 2, 2]],
        phone: [[2, 2, 3], [2, 1, 2], [2, 1, 2]],
      },
      cta: { label: 'Open Game Sub', icon: '→' },
    },
    {
      id: 'social',
      title: 'Social',
      kicker: 'Community lounge',
      lede: 'Rooms, players, clubs and posts from the AIGAMERIA social backend.',
      href: '/social/',
      accent: '139, 92, 246',
      access: 'member',
      weight: 1,
      media: { kind: 'lounge' },
      shapes: {
        wide: [[5, 4, 3], [4, 3, 2], [4, 2, 2]],
        mid: [[3, 3, 2], [3, 2, 2], [3, 2, 2]],
        phone: [[2, 2, 3], [1, 2, 2], [1, 2, 2]],
      },
      state: { member: 'Rooms, players and clubs', guest: 'Sign in to open' },
      cta: { label: 'Open Social', icon: '→', member: 'Open Social', guest: 'Sign in' },
    },
    {
      id: 'arena',
      title: 'Arena',
      kicker: 'Competition',
      lede: 'Matches, tournaments and rankings under one cinematic roof.',
      href: '/arena/',
      accent: '139, 92, 246',
      access: 'member',
      weight: 1,
      media: { kind: 'arena' },
      shapes: {
        wide: [[5, 4, 3], [3, 3, 2], [3, 2, 2]],
        mid: [[3, 3, 2], [3, 2, 2], [2, 2, 2]],
        phone: [[2, 2, 3], [2, 1, 2], [1, 1, 2]],
      },
      state: { member: 'Matches and tournaments', guest: 'Sign in to open' },
      cta: { label: 'Enter Arena', icon: '→', member: 'Enter Arena', guest: 'Sign in' },
    },
    {
      id: 'coach',
      title: 'Coach',
      kicker: 'Petros AI game rooms',
      lede: 'A game’s own coaching room: Petros AI reads the game with you, in your language.',
      href: '/coach/',
      accent: '0, 212, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'lab' },
      shapes: {
        wide: [[5, 4, 3], [4, 3, 2], [2, 2, 2]],
        mid: [[4, 3, 2], [3, 3, 2], [2, 2, 2]],
        phone: [[2, 3, 3], [1, 3, 2], [2, 3, 2]],
      },
      cta: { label: 'Enter the coach', icon: '→' },
    },
    {
      id: 'search',
      title: 'Search',
      kicker: 'The field over everything',
      lede: 'One field asks the archive, the rooms, the arena, the console catalog and Petros AI together.',
      href: '#top',
      open: 'search',
      accent: '76, 232, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'gallery' },
      shapes: {
        wide: [[5, 2, 2], [4, 2, 2], [3, 1, 1]],
        mid: [[3, 2, 2], [3, 2, 2], [3, 1, 1]],
        phone: [[2, 2, 2], [2, 1, 1], [1, 1, 2]],
      },
      state: { guest: 'The world’s own search' },
      cta: { label: 'Search', icon: '→' },
    },
    {
      id: 'profile',
      title: 'Profile',
      kicker: 'Account & wallet',
      lede: 'Your account, your ten game avatars, your wallet and your password, kept by AIGAMERIA.',
      tag: 'button',
      open: 'account',
      accent: '76, 232, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'lounge' },
      shapes: {
        wide: [[5, 2, 2], [4, 2, 2], [3, 1, 1]],
        mid: [[3, 2, 2], [3, 2, 2], [3, 1, 1]],
        phone: [[2, 2, 2], [2, 1, 1], [1, 2, 2]],
      },
      state: { member: 'Signed in', guest: 'Not signed in' },
      cta: { label: 'Your profile', icon: '→', member: 'Your profile', guest: 'Sign in' },
    },
  ];

  var defs = [];
  var mods = [];            /* live modules, in the order they were accepted */
  var built = 0;            /* each module arrives on its own beat of the entrance */
  /* The entrance timeline of the HUD: the key rooms arrive at their own beat
     (Step 04–07 of the sequence), the rest follow in the same order. */
  var ENTER_BEATS = { 'game-sub': 0.55, arena: 0.8, social: 1.05, search: 1.05, coach: 1.3 };
  function enterDelay(id, index) {
    if (ENTER_BEATS[id] != null) return ENTER_BEATS[id].toFixed(2) + 's';
    return Math.min(0.55 + index * 0.12, 1.45).toFixed(2) + 's';
  }
  function chevrons(side) {
    var box = el('span', 'cta-chevrons cta-chevrons--' + side);
    box.setAttribute('aria-hidden', 'true');
    for (var c = 0; c < 3; c += 1) box.appendChild(document.createElement('i'));
    return box;
  }
  var stageEl = null;
  var noteEl = null;        /* the one line that tells a visitor what re-arranged */
  var current = null;       /* the breakpoint in force */
  var lastPlan = '';
  var usage = readUsage();
  var authSig = '';

  /* ---------------------------------------------------------------- state -- */

  function clamp(value, low, high) {
    return Math.max(low, Math.min(high, value));
  }

  function readUsage() {
    var raw = null;
    try { raw = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}'); } catch (error) { raw = {}; }
    var clean = {};
    if (raw && typeof raw === 'object') {
      Object.keys(raw).forEach(function (id) {
        var record = raw[id];
        if (!record || typeof record !== 'object') return;
        clean[id] = {
          count: Math.max(0, Number(record.count) || 0),
          last: Math.max(0, Number(record.last) || 0),
        };
      });
    }
    return clean;
  }

  function writeUsage() {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(usage)); } catch (error) { /* storage off: the layout stays static */ }
  }

  function signedIn() {
    try {
      var token = window.localStorage.getItem(TOKEN_KEY) || '';
      var user = JSON.parse(window.localStorage.getItem(USER_KEY) || 'null');
      return !!(token && user && user.username);
    } catch (error) {
      return false;
    }
  }

  /* --------------------------------------------------------------- scoring -- */
  /*
   * A blend of three real signals, never one of them alone:
   *   recency  — the app used last is the one wanted next,
   *   frequency— what is used often earns a bigger pane over time,
   *   interest — a slow average, so a single tap never reshuffles the world.
   */
  function scoreOf(id, weight) {
    var record = usage[id] || { count: 0, last: 0 };
    var hours = record.last ? (Date.now() - record.last) / 36e5 : 1e4;
    var recency = 1 / (1 + hours / 26);
    var top = 1;
    Object.keys(usage).forEach(function (key) { top = Math.max(top, usage[key].count || 0); });
    var frequency = Math.log(1 + record.count) / Math.log(1 + top);
    var interest = record.count ? Math.min(1, record.count / 12) : 0;
    return (0.5 * recency + 0.35 * frequency + 0.15 * interest) * (weight || 1);
  }

  function ranked() {
    return mods
      .map(function (mod) {
        return { mod: mod, score: scoreOf(mod.def.id, mod.def.weight), index: mods.indexOf(mod) };
      })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.index - b.index;
      })
      .map(function (entry) { return entry.mod; });
  }

  /* ---------------------------------------------------------------- packing -- */
  /*
   * Each module's shape comes from its rank: the first gets the widest pane the
   * app offers, the last the smallest. The browser's own dense auto-flow then
   * fills the grid, which is what guarantees the two things that matter — no
   * two modules can ever overlap, and no row is left with a hole a reader would
   * take for a mistake. Nothing is positioned with fixed coordinates.
   */
  function shapes(cols) {
    return ranked().map(function (mod, rank) {
      var list = mod.def.shapes[current.name] || mod.def.shapes.wide;
      var shape = list[Math.min(rank, list.length - 1)];
      return {
        mod: mod,
        w: clamp(shape[0], 1, cols),
        h: Math.max(1, shape[1]),
        size: shape[2],
      };
    });
  }

  /* The order and the shapes a layout settles on, before any DOM is touched. */
  function plan() {
    var placed = shapes(current.cols);
    return {
      placed: placed,
      key: placed
        .map(function (cell) {
          return cell.mod.def.id + ':' + cell.w + 'x' + cell.h + '@' + cell.size;
        })
        .join('|'),
    };
  }

  /* ------------------------------------------------------------- rendering -- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* The page is never rearranged in silence: the line under the heading says
     what moved and why, so a re-flow is explained instead of noticed. */
  function announce(message) {
    if (!noteEl) noteEl = document.getElementById('stageNote');
    if (!noteEl) return;
    noteEl.textContent = message;
  }

  /* One line glyph for each piece: the piece is the room it opens. */
  var GLYPH = {
    games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.7" cy="10.7" r="6.3"/><path d="m15.5 15.5 4.4 4.4"/></svg>',
    petros: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-28 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(32 12 12)"/></svg>',
    console: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="11" rx="3"/><path d="M8 20h8M12 16.5V20M8.2 10h3M9.7 8.5v3M15.4 9.4h.01M17 11h.01"/></svg>',
    /* Game Sub: a gamepad and its access ticket (the localization lab) */
    'game-sub': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.4" y="8.6" width="10" height="6.8" rx="3.2"/><path d="M5.2 11.2h2.6M6.5 9.9v2.6M9.6 11.4h.01"/><path d="M14.2 9.2h6.8v2.1a1.4 1.4 0 0 0 0 2.5v2.1h-6.8v-2.1a1.4 1.4 0 0 0 0-2.5Z"/><path d="M16.2 12h2.8"/></svg>',
    /* Social: the room's people with their radio headsets */
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.2" cy="7.6" r="3"/><path d="M2.6 18.6a5.6 5.6 0 0 1 9-4.4"/><rect x="12.2" y="10.2" width="9" height="5.6" rx="2"/><path d="M15.2 12h1.2M17.8 12h1.2"/></svg>',
    /* Arena: the angled crossed neon swords */
    arena: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 4.8 13.6 13.6M19.2 4.8 10.4 13.6"/><path d="m12.2 13.4 5.2 5.2M11.8 13.4l-5.2 5.2"/><path d="m14.2 16.2 2-2M9.8 16.2l-2-2"/><path d="M18.6 18.6h.01M5.4 18.6h.01"/></svg>',
    /* Coach: the cybernetic headset over the neural matrix */
    coach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5V12a7 7 0 0 1 14 0v.5"/><rect x="3.4" y="12" width="3.4" height="6" rx="1.5"/><rect x="17.2" y="12" width="3.4" height="6" rx="1.5"/><path d="M19 18.4v.4a2.4 2.4 0 0 1-2.4 2.4H13"/><path d="M10.2 9.6c.9-.6 2.2-.2 2.4.9.8.2 1.2 1 1 1.8-.2.8-1 1.2-1.8 1.1M11.6 9.7v4.4"/></svg>',
    /* Search: the optical lens in its multi-stage crosshair */
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2.2v3.6M12 18.2v3.6M2.2 12h3.6M18.2 12h3.6"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/></svg>',
  };

  var MEDIA = {
    video: function (def, host) {
      var video = document.createElement('video');
      video.className = 'mod-video';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.setAttribute('disablepictureinpicture', '');
      video.dataset.src = def.media.src;
      video.dataset.lazyVideo = '1';
      video.addEventListener('error', function () { video.classList.add('is-hidden'); });
      var source = document.createElement('source');
      source.dataset.src = def.media.src;
      source.type = 'video/mp4';
      source.addEventListener('error', function () { video.classList.add('is-hidden'); });
      video.appendChild(source);
      host.appendChild(video);
    },
    lab: function (def, host) {
      var lab = el('div', 'scene-lab');
      lab.appendChild(el('div', 'floor'));
      var rings = el('div', 'rings');
      lab.appendChild(rings);
      lab.appendChild(el('div', 'core'));
      host.appendChild(lab);
    },
    lounge: function (def, host) {
      var lounge = el('div', 'scene-lounge');
      lounge.appendChild(el('div', 'orbit orbit--a'));
      lounge.appendChild(el('div', 'orbit orbit--b'));
      lounge.appendChild(el('div', 'glow'));
      lounge.appendChild(el('div', 'window'));
      lounge.appendChild(el('div', 'panel'));
      lounge.appendChild(el('div', 'panel panel--two'));
      host.appendChild(lounge);
    },
    arena: function (def, host) {
      var arena = el('div', 'scene-arena');
      arena.appendChild(el('div', 'beams'));
      arena.appendChild(el('div', 'floor'));
      host.appendChild(arena);
    },
    gallery: function (def, host) {
      var gallery = el('div', 'scene-gallery');
      gallery.appendChild(el('div', 'slab slab--a'));
      gallery.appendChild(el('div', 'slab slab--b'));
      gallery.appendChild(el('div', 'slab slab--c'));
      gallery.appendChild(el('div', 'line'));
      host.appendChild(gallery);
    },
    sub: function (def, host) {
      var sub = el('div', 'scene-sub');
      var panel = el('div', 'panel');
      var input = el('div', 'card');
      input.appendChild(el('span', 'tag', 'In-game dialogue'));
      var wave = el('span', 'wave');
      for (var i = 0; i < 5; i += 1) wave.appendChild(document.createElement('i'));
      input.appendChild(wave);
      panel.appendChild(input);
      var route = el('div', 'route');
      route.appendChild(document.createElement('span'));
      route.appendChild(document.createElement('i'));
      panel.appendChild(route);
      var output = el('div', 'card card--out');
      output.appendChild(el('span', 'tag', 'Live subtitle'));
      var lines = el('span', 'lines');
      lines.appendChild(document.createElement('i'));
      lines.appendChild(document.createElement('i'));
      output.appendChild(lines);
      panel.appendChild(output);
      sub.appendChild(panel);
      sub.appendChild(el('div', 'scan'));
      host.appendChild(sub);
    },
  };

  function buildGamesContent(def, cta) {
    var wrap = el('div', 'game-live');
    var form = document.createElement('form');
    form.className = 'games-search';
    form.setAttribute('role', 'search');
    form.setAttribute('aria-label', 'Search games');
    form.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.7" cy="10.7" r="6.3"/><path d="m15.5 15.5 4.4 4.4"/></svg>';
    var input = document.createElement('input');
    input.type = 'search';
    input.id = 'gameQuery';
    input.placeholder = 'Search games, consoles…';
    input.setAttribute('aria-label', 'Search AIGAMERIA across games, Petros AI, social, arena, consoles and Game Sub');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'search');
    form.appendChild(input);
    form.appendChild(cta);
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var value = String(input.value || '').trim();
      /* The world's search, not only the archive: the words narrow the games
         below and open the same six-destination answer the header field does. */
      archiveQuery = value.toLowerCase();
      renderGames();
      if (value.length >= 2 && window.agc && typeof window.agc.find === 'function') {
        window.agc.find(value);
      }
      touch(def.id);
    });
    wrap.appendChild(form);

    var head = el('div', 'game-live-head');
    head.appendChild(el('span', 'mini-label', 'New & popular'));
    var count = el('span', 'mini-note', 'Reading the server…');
    count.id = 'gameCount';
    count.setAttribute('aria-live', 'polite');
    head.appendChild(count);
    wrap.appendChild(head);

    var chips = el('div', 'game-chips');
    chips.id = 'gameChips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Game categories');
    wrap.appendChild(chips);

    var rail = el('div', 'game-rail');
    rail.id = 'gameRail';
    rail.setAttribute('role', 'list');
    rail.setAttribute('aria-label', 'Games from the AIGAMERIA server');
    for (var i = 0; i < 3; i += 1) {
      var skeleton = el('div', 'game-skeleton');
      skeleton.setAttribute('aria-hidden', 'true');
      skeleton.appendChild(document.createElement('span'));
      skeleton.appendChild(document.createElement('span'));
      skeleton.appendChild(document.createElement('span'));
      rail.appendChild(skeleton);
    }
    wrap.appendChild(rail);

    var note = el('p', 'game-note');
    note.id = 'gameNote';
    note.hidden = true;
    wrap.appendChild(note);

    loadGames({ rail: rail, chips: chips, count: count, note: note });
    return wrap;
  }

  function build(def) {
    var tag = def.tag || (def.href ? 'a' : 'section');
    var node = document.createElement(tag);
    node.className = 'mod';
    node.dataset.app = def.id;
    node.style.setProperty('--acc', def.accent || '0, 212, 255');
    built += 1;
    node.style.setProperty('--fade-delay', (((built - 1) % 9) * 0.7).toFixed(1) + 's');
    node.style.setProperty('--enter-delay', enterDelay(def.id, built - 1));
    if (tag === 'button') node.type = 'button';
    if (tag === 'a') {
      node.href = def.href;
      node.setAttribute('aria-label', def.cta && def.cta.label ? def.cta.label + ' — ' + def.title : def.title);
    }
    if (def.open === 'search') node.setAttribute('data-world-search', '');
    if (def.open === 'account') node.setAttribute('data-ag-profile', '');

    var media = el('div', 'mod-media');
    media.setAttribute('aria-hidden', 'true');
    var renderer = MEDIA[def.media && def.media.kind] || MEDIA.lab;
    renderer(def, media);
    node.appendChild(media);
    node.appendChild(el('div', def.media && def.media.kind === 'video' ? 'mod-veil' : 'mod-scrim'));

    var lock = el('div', 'mod-lock');
    lock.hidden = true;
    lock.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg><span>Sign in</span>';
    node.appendChild(lock);

    var rank = el('div', 'mod-rank', 'Your world');
    node.appendChild(rank);

    var tilt = el('div', 'mod-tilt');
    var body = el('div', 'mod-body');
    var kick = el('span', 'mod-kicker');
    var glyph = el('span', 'mod-glyph');
    glyph.innerHTML = GLYPH[def.id] || GLYPH.games;
    glyph.setAttribute('aria-hidden', 'true');
    kick.appendChild(glyph);
    kick.appendChild(document.createTextNode(def.kicker || def.title));
    body.appendChild(kick);

    if (def.open === 'account') {
      var face = el('span', 'mod-face', '?');
      face.setAttribute('aria-hidden', 'true');
      node.appendChild(face);
    }

    var copy = el('div', 'mod-copy');
    /* the hero level: the page's own title is the h1, so a module's name is
       never promoted to it */
    var title = document.createElement(def.announce ? 'h2' : 'h3');
    title.className = 'mod-title';
    title.textContent = def.title;
    copy.appendChild(title);
    if (def.lede) copy.appendChild(el('p', 'mod-lede', def.lede));
    if (def.state) {
      copy.appendChild(el('span', 'mod-state', def.state.guest || def.state.member || ''));
    }
    body.appendChild(copy);

    var ctaTag = def.content === 'games' ? 'button' : 'span';
    var cta = el(ctaTag, 'cta');
    if (ctaTag === 'button') cta.type = 'submit';
    /* the six-layer key: ambient glow and chassis are the button's own styles;
       here are its chevrons, its universal 3D icon, its label and its
       action indicator (the playhead). */
    cta.appendChild(chevrons('l'));
    var icon = el('span', 'cta-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = GLYPH[def.id] || GLYPH.games;
    cta.appendChild(icon);
    cta.appendChild(el('span', 'cta-label', (def.cta && def.cta.label) || 'Enter ' + def.title));
    cta.appendChild(chevrons('r'));
    var arrow = document.createElement('i');
    arrow.className = 'cta-action';
    arrow.setAttribute('aria-hidden', 'true');
    cta.appendChild(arrow);

    if (def.content !== 'games') {
      var slot = el('div', 'mod-cta');
      slot.appendChild(cta);
      body.appendChild(slot);
    }
    tilt.appendChild(body);
    node.appendChild(tilt);

    var mod = {
      def: def, el: node, cta: cta, lock: lock, rank: rank, body: body,
      state: node.querySelector('.mod-state'),
      face: node.querySelector('.mod-face'),
    };

    node.addEventListener('pointermove', function (event) {
      if (!FINE.matches || REDUCE.matches) return;
      var rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = (event.clientX - rect.left) / rect.width;
      var py = (event.clientY - rect.top) / rect.height;
      node.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      node.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      tilt.style.transform =
        'perspective(1200px) rotateY(' + ((px - 0.5) * 5).toFixed(2) + 'deg) rotateX(' +
        ((0.5 - py) * 4).toFixed(2) + 'deg) translateZ(0)';
    }, { passive: true });
    node.addEventListener('pointerleave', function () {
      tilt.style.transform = '';
      node.style.setProperty('--mx', '50%');
      node.style.setProperty('--my', '40%');
    });

    if (def.content === 'games') body.appendChild(buildGamesContent(def, cta));
    record(mod);
    return mod;
  }

  /* The module's own click: an <a> is the navigation, a section is not, so the
     usage is recorded once, from the module that was really opened. */
  function record(mod) {
    mod.el.addEventListener('click', function () { touch(mod.def.id); });
    mod.el.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (mod.def.content === 'games') return;
      touch(mod.def.id);
    });
  }

  /* ------------------------------------------------------------ game archive -- */

  var GAMES_API = '/api/v1/games';
  var allGames = [];
  var activeGenre = 'all';
  var archiveQuery = '';
  var gamesHost = null;

  function text(value) {
    return String(value == null ? '' : value).trim();
  }
  function words(value) {
    return text(value).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  }
  function gameId(game) { return text(game && (game.game_id || game.id)); }
  function gameName(game) { return text(game && (game.name || game.title)) || gameId(game); }
  function gameGenre(game) { return words(game && (game.realm || game.genre || game.category)); }
  function gameYear(game) {
    return text(game && (game.release_date || game.releaseDate || game.year)).slice(0, 4);
  }
  function gameRating(game) {
    return text(game && (game.rating_label || game.rating_value || game.rating));
  }
  function gameImage(game) {
    if (!game) return '';
    if (typeof game.cover === 'string' && game.cover) return game.cover;
    if (typeof game.cover_url === 'string' && game.cover_url) return game.cover_url;
    if (typeof game.image === 'string' && game.image) return game.image;
    if (Array.isArray(game.screenshots) && game.screenshots.length) return text(game.screenshots[0]);
    return '';
  }

  function monogram(art, name) {
    var mark = el('span', 'game-monogram', (text(name).charAt(0) || 'A').toUpperCase());
    mark.setAttribute('aria-hidden', 'true');
    art.appendChild(mark);
  }

  function gameTile(game) {
    var id = gameId(game);
    var name = gameName(game);
    var genre = gameGenre(game);
    var year = gameYear(game);
    var rating = gameRating(game);

    var tile = document.createElement('a');
    tile.className = 'game-tile';
    tile.setAttribute('role', 'listitem');
    tile.href = '/coach/?game=' + encodeURIComponent(id) + '&name=' + encodeURIComponent(name);
    tile.setAttribute('aria-label', 'Open the ' + name + ' game room');

    var art = el('div', 'game-art');
    var image = gameImage(game);
    if (image) {
      var img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = image;
      img.addEventListener('error', function () { img.remove(); monogram(art, name); });
      art.appendChild(img);
    } else {
      monogram(art, name);
    }
    tile.appendChild(art);

    var body = el('div', 'game-tile-body');
    if (genre) body.appendChild(el('span', 'game-tile-pill', genre));
    var title = document.createElement('h3');
    title.textContent = name;
    body.appendChild(title);
    var meta = [year, rating].filter(Boolean).join(' · ');
    if (meta) body.appendChild(el('p', null, meta));
    tile.appendChild(body);

    tile.addEventListener('click', function () { touch('games'); });
    return tile;
  }

  function renderChips(genres) {
    if (!gamesHost || !gamesHost.chips) return;
    var chips = gamesHost.chips;
    chips.replaceChildren();
    ['All'].concat(genres).forEach(function (name) {
      var key = name === 'All' ? 'all' : name;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'game-chip' + (key === activeGenre ? ' is-on' : '');
      chip.textContent = name;
      chip.setAttribute('aria-pressed', key === activeGenre ? 'true' : 'false');
      chip.addEventListener('click', function () {
        activeGenre = key;
        Array.prototype.forEach.call(chips.children, function (one) {
          var on = one === chip;
          one.classList.toggle('is-on', on);
          one.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderGames();
      });
      chips.appendChild(chip);
    });
  }

  function showNote(message) {
    if (!gamesHost || !gamesHost.note) return;
    gamesHost.note.hidden = !message;
    gamesHost.note.textContent = message || '';
  }

  function renderGames() {
    if (!gamesHost || !gamesHost.rail) return;
    var list = allGames.filter(function (game) {
      if (activeGenre !== 'all' && gameGenre(game) !== activeGenre) return false;
      if (!archiveQuery) return true;
      var line = [gameName(game), gameGenre(game), words(game.genre), text(game.publisher)]
        .join(' ').toLowerCase();
      return line.indexOf(archiveQuery) >= 0;
    });
    gamesHost.rail.replaceChildren();
    showNote('');
    if (!list.length) {
      if (gamesHost.count) gamesHost.count.textContent = '0 games';
      showNote(archiveQuery
        ? 'No game in the archive matches “' + archiveQuery + '”. The header search looks across all six destinations.'
        : 'No game on the AIGAMERIA server matches this category yet.');
      return;
    }
    list.slice(0, 12).forEach(function (game) { gamesHost.rail.appendChild(gameTile(game)); });
    if (gamesHost.count) {
      gamesHost.count.textContent = list.length === 1 ? '1 game' : list.length + ' games';
    }
    if (list.length > 12) showNote('Showing 12 of ' + list.length + ' games in this category.');
  }

  function sortGames(list) {
    return list.slice().sort(function (a, b) {
      var dA = Date.parse(text(a.release_date || a.releaseDate));
      var dB = Date.parse(text(b.release_date || b.releaseDate));
      dA = isFinite(dA) ? dA : 0;
      dB = isFinite(dB) ? dB : 0;
      if (dB !== dA) return dB - dA;
      var rA = Number(a.rating_value || a.rating || 0) || 0;
      var rB = Number(b.rating_value || b.rating || 0) || 0;
      return rB - rA;
    });
  }

  /* The server can keep one game under two ids ("dota-2" and "dota2", "…-2" and
     "…-ii"): a game is one game in the archive, so a title the list repeats is
     read once and the count on the rail is the count of games the archive
     really holds. A bracketed label ("Call of Duty (HQ)") is not a title. */
  function oneOfEach(list) {
    var seen = {};
    var out = [];
    list.forEach(function (game) {
      var name = text(game && (game.name || game.title || '')).toLowerCase()
        .replace(/\s*\([^)]*\)\s*$/, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
      var key = name || text(game && (game.game_id || game.id));
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(game);
    });
    return out;
  }

  function loadGames(host) {
    gamesHost = host;
    fetch(GAMES_API, { headers: { Accept: 'application/json' } })
      .then(function (answer) {
        if (!answer.ok) throw new Error('HTTP ' + answer.status);
        return answer.json();
      })
      .then(function (body) {
        var list = body && body.data && Array.isArray(body.data.games) ? body.data.games : null;
        if (!list) throw new Error('the answer held no game list');
        allGames = sortGames(oneOfEach(list).filter(function (game) { return game && gameId(game); }));
        if (!allGames.length) {
          host.rail.replaceChildren();
          if (host.count) host.count.textContent = '0 games';
          showNote('The AIGAMERIA server has no games in the archive yet.');
          return;
        }
        var counts = {};
        allGames.forEach(function (game) {
          var genre = gameGenre(game);
          if (!genre) return;
          counts[genre] = (counts[genre] || 0) + 1;
        });
        var genres = Object.keys(counts)
          .sort(function (a, b) { return (counts[b] - counts[a]) || a.localeCompare(b); })
          .slice(0, 8);
        renderChips(genres);
        renderGames();
      })
      .catch(function () {
        allGames = [];
        if (host.rail) host.rail.replaceChildren();
        if (host.count) host.count.textContent = 'Server unavailable';
        showNote('The AIGAMERIA server did not answer, so the live game list cannot be shown. Global search still opens.');
      });
  }

  /* ------------------------------------------------------------ auth state -- */

  function syncAuth() {
    var isIn = signedIn();
    mods.forEach(function (mod) {
      var locked = mod.def.access === 'member' && !isIn;
      /* always written as "1" or "0": an absent attribute is not "open" */
      var lockState = locked ? '1' : '0';
      if (mod.el.getAttribute('data-locked') !== lockState) mod.el.setAttribute('data-locked', lockState);
      if (mod.lock.hidden !== !locked) mod.lock.hidden = !locked;
      var label = mod.cta.querySelector('.cta-label');
      if (label) {
        var base = (mod.def.cta && mod.def.cta.label) || 'Enter ' + mod.def.title;
        var nextLabel = locked ? 'Sign in to open' : base;
        if (label.textContent !== nextLabel) label.textContent = nextLabel;
      }
      if (mod.state && mod.def.state) {
        var words = locked ? mod.def.state.guest : mod.def.state.member;
        if (!words) words = '';
        if (mod.state.textContent !== words) mod.state.textContent = words;
        if (mod.state.hidden !== !words) mod.state.hidden = !words;
      }
      if (mod.face) {
        if (mod.face.hidden) mod.face.hidden = false;
        if (!isIn && mod.face.textContent !== '?') mod.face.textContent = '?';
      }
      if (mod.el.classList.contains('is-locked') !== locked) mod.el.classList.toggle('is-locked', locked);
    });
    return isIn;
  }

  function authSignature() {
    try {
      return (window.localStorage.getItem(TOKEN_KEY) || '') + '|' + (window.localStorage.getItem(USER_KEY) || '');
    } catch (error) {
      return '';
    }
  }

  /* --------------------------------------------------------------- reflow --- */

  function breakpointFor(width) {
    for (var i = 0; i < BREAKPOINTS.length; i += 1) {
      if (width >= BREAKPOINTS[i].min) return BREAKPOINTS[i];
    }
    return BREAKPOINTS[BREAKPOINTS.length - 1];
  }

  function apply(animation) {
    var next = plan();
    if (next.key === lastPlan) { syncAuth(); return; }
    lastPlan = next.key;

    var first = new Map();
    if (animation && !REDUCE.matches) {
      mods.forEach(function (mod) {
        var rect = mod.el.getBoundingClientRect();
        first.set(mod.def.id, rect);
      });
    }

    /* the DOM order carries the priority, so it is the same reading order; the
       browser's dense flow places each pane from the span it was given */
    var seen = {};
    next.placed.forEach(function (cell, rank) {
      seen[cell.mod.def.id] = true;
      var node = cell.mod.el;
      node.style.gridColumn = 'span ' + cell.w;
      node.style.gridRow = 'span ' + cell.h;
      node.dataset.size = String(cell.size);
      node.dataset.span = cell.w + 'x' + cell.h;
      node.dataset.rank = String(rank);
      stageEl.appendChild(node);
    });
    mods.forEach(function (mod) {
      if (!seen[mod.def.id]) mod.el.remove();
    });

    syncAuth();
    updateRanks();

    if (animation && !REDUCE.matches) {
      next.placed.forEach(function (cell) {
        var before = first.get(cell.mod.def.id);
        if (!before) return;
        var after = cell.mod.el.getBoundingClientRect();
        var dx = before.left - after.left;
        var dy = before.top - after.top;
        var sx = after.width ? before.width / after.width : 1;
        var sy = after.height ? before.height / after.height : 1;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
        cell.mod.el.animate(
          [
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')' },
            { transform: 'none' },
          ],
          { duration: 620, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'none' }
        );
      });
    }
  }

  /* A module says it is the one the visitor opens most, once it really is. */
  function updateRanks() {
    var top = mods.length ? ranked()[0] : null;
    mods.forEach(function (mod) {
      var recent = false;
      if (top && top.def.id === mod.def.id) {
        var record = usage[mod.def.id];
        recent = !!(record && record.count > 1);
      }
      mod.el.dataset.recent = recent ? '1' : '0';
    });
  }

  /* --------------------------------------------------------------- usage ---- */

  function touch(id) {
    var record = usage[id] || { count: 0, last: 0 };
    record.count += 1;
    record.last = Date.now();
    usage[id] = record;
    writeUsage();
    /* A click that does not change the ranking changes nothing on screen: no
       reflow, no animation, no jump under the finger. */
    var before = lastPlan;
    apply(true);
    if (before !== lastPlan) {
      announce('Arranged by your own use: the destination you opened last now leads.');
    }
  }

  /* --------------------------------------------------------- registration --- */

  function normalise(def) {
    if (!def || typeof def !== 'object') return null;
    if (!def.id || !def.title) return null;
    if (!def.shapes || !def.shapes.wide || !def.shapes.wide.length) return null;
    if (!def.tag) def.tag = def.href ? 'a' : 'section';
    return def;
  }

  function register(def) {
    var clean = normalise(def);
    if (!clean) return false;
    if (defs.some(function (known) { return known.id === clean.id; })) return false;
    defs.push(clean);
    if (!stageEl) return true;
    var mod = build(clean);
    mods.push(mod);
    stageEl.appendChild(mod.el);
    apply(false);
    return true;
  }

  function modules() {
    return mods.map(function (mod) { return mod.def; });
  }

  /* An app that is no longer offered takes its module with it: the definition
     leaves, the node leaves, and the grid closes over the gap. */
  function unregister(id) {
    var known = false;
    defs = defs.filter(function (def) {
      if (def.id !== id) return true;
      known = true;
      return false;
    });
    if (!known) return false;
    mods = mods.filter(function (mod) {
      if (mod.def.id !== id) return true;
      if (mod.el.parentNode) mod.el.parentNode.removeChild(mod.el);
      return false;
    });
    delete usage[id];
    writeUsage();
    if (stageEl) {
      lastPlan = '';
      apply(false);
    }
    return true;
  }

  /* -------------------------------------------------------------- startup --- */

  function declarative() {
    var blocks = document.querySelectorAll('script[type="application/json"][data-stage-modules]');
    Array.prototype.forEach.call(blocks, function (block) {
      var list = null;
      try { list = JSON.parse(block.textContent || '[]'); } catch (error) { list = null; }
      if (!Array.isArray(list)) return;
      list.forEach(register);
    });
  }

  function start() {
    stageEl = document.getElementById('stage');
    if (!stageEl) return;

    current = breakpointFor(window.innerWidth);
    stageEl.style.setProperty('--cols', current.cols);
    stageEl.style.setProperty('--row-h', current.row + 'px');
    stageEl.style.setProperty('--gap', current.gap + 'px');
    stageEl.dataset.cols = String(current.cols);

    /* the built-in six are registrations like any other */
    BUILTIN.forEach(function (def) {
      var clean = normalise(def);
      if (!clean) return;
      defs.push(clean);
    });
    defs.forEach(function (def) {
      var mod = build(def);
      mods.push(mod);
      stageEl.appendChild(mod.el);
    });
    declarative();
    apply(false);

    authSig = authSignature();
    syncAuth();

    /* a resize that changes the number of columns re-packs, nothing else does */
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var next = breakpointFor(window.innerWidth);
        if (next.name === current.name) return;
        current = next;
        stageEl.style.setProperty('--cols', next.cols);
        stageEl.style.setProperty('--row-h', next.row + 'px');
        stageEl.style.setProperty('--gap', next.gap + 'px');
        stageEl.dataset.cols = String(next.cols);
        lastPlan = '';           /* the plan is new, not a re-flow of the old */
        apply(false);
      }, 120);
    }, { passive: true });

    /* sign-in, sign-out and another tab's change are all the same signal */
    function watchAuth() {
      var next = authSignature();
      if (next === authSig) return;
      authSig = next;
      apply(true);
    }
    window.addEventListener('storage', watchAuth);
    window.addEventListener('focus', watchAuth);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) watchAuth();
    });
    setInterval(watchAuth, 2000);

    /* the page exposes the engine so an app can add its own module */
    window.AIGAMERIA = window.AIGAMERIA || {};
    window.AIGAMERIA.stage = {
      register: register,
      unregister: unregister,
      refresh: function () { apply(true); },
      modules: modules,
      signedIn: signedIn,
      breakpoint: function () { return current ? current.name : null; },
      /* the weighting as it stands, so a page can show it or test it */
      usage: function () { return JSON.parse(JSON.stringify(usage)); },
      /* forget the weighting, keep nothing else: the declared order returns */
      reset: function () {
        usage = {};
        writeUsage();
        lastPlan = '';
        apply(true);
        announce('Your world is back in its declared order. Anything you open will lead it again.');
      },
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
