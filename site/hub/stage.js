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
    { name: 'wide', min: 1180, cols: 12, row: 190, gap: 16 },
    { name: 'mid', min: 760, cols: 6, row: 178, gap: 14 },
    { name: 'phone', min: 0, cols: 2, row: 176, gap: 12 },
  ];

  /* ------------------------------------------------------------ module table -- */

  /* Every module is a definition: id, title, destination, the shapes it can
     wear at each width, what access it needs, and its colour. A new app adds
     one of these; the engine never needs to know about it in advance. */
  var BUILTIN = [
    {
      id: 'games',
      title: 'Games',
      kicker: 'Discovery & living archive',
      lede: 'Search the whole archive, follow what is new, and step straight into the game room.',
      tag: 'section',
      content: 'games',
      accent: '143, 220, 255',
      access: 'guest',
      weight: 1.2,
      media: { kind: 'video', src: '/media/story-bg.mp4' },
      shapes: {
        wide: [[12, 3, 3], [12, 2, 2]],
        mid: [[6, 3, 3], [6, 2, 2]],
        phone: [[2, 3, 3], [2, 3, 2]],
      },
      announce: true,
      cta: { label: 'Search the world', icon: '→', action: 'search' },
    },
    {
      id: 'petros',
      title: 'Petros AI',
      kicker: 'Intelligence core',
      lede: 'Gaming guidance, live coaching and a voice that answers — the core in its glass laboratory.',
      href: '/ai/',
      accent: '143, 220, 255',
      access: 'guest',
      weight: 1.05,
      media: { kind: 'lab' },
      shapes: {
        wide: [[7, 3, 3], [6, 3, 2], [6, 2, 1]],
        mid: [[6, 2, 2], [3, 2, 1]],
        phone: [[2, 3, 2], [2, 2, 1]],
      },
      cta: { label: 'Enter Petros AI', icon: '→' },
    },
    {
      id: 'social',
      title: 'Social',
      kicker: 'Community lounge',
      lede: 'Rooms, players, clubs and posts from the AIGAMERIA social backend.',
      href: '/social/',
      accent: '197, 166, 255',
      access: 'member',
      weight: 1,
      media: { kind: 'lounge' },
      shapes: {
        wide: [[5, 2, 1], [4, 2, 1], [3, 2, 0]],
        mid: [[3, 2, 1], [6, 1, 0]],
        phone: [[2, 2, 1], [2, 1, 0]],
      },
      cta: { label: 'Open Social', icon: '→' },
    },
    {
      id: 'arena',
      title: 'Arena',
      kicker: 'Competition',
      lede: 'Competitions, battles, tournaments and rankings under one cinematic roof.',
      href: '/arena/',
      accent: '255, 189, 114',
      access: 'member',
      weight: 1,
      media: { kind: 'arena' },
      shapes: {
        wide: [[5, 2, 1], [4, 2, 1], [3, 2, 0]],
        mid: [[3, 2, 1], [6, 1, 0]],
        phone: [[2, 2, 1], [2, 1, 0]],
      },
      cta: { label: 'Enter Arena', icon: '→' },
    },
    {
      id: 'console',
      title: 'Console',
      kicker: 'The hardware archive',
      lede: 'PlayStation, Xbox, Nintendo, SEGA, Atari and Steam — every generation, still switched on.',
      href: '/ai/console.html',
      accent: '143, 220, 255',
      access: 'guest',
      weight: 1,
      media: { kind: 'gallery' },
      shapes: {
        wide: [[6, 2, 2], [4, 2, 1], [4, 2, 0]],
        mid: [[6, 2, 1], [3, 2, 0]],
        phone: [[2, 2, 1], [2, 1, 0]],
      },
      cta: { label: 'Enter the console wall', icon: '→' },
    },
    {
      id: 'game-sub',
      title: 'Game Sub',
      kicker: 'Translation laboratory',
      lede: 'In-game dialogue becomes a readable subtitle, line by line, as it is spoken.',
      href: '#game-sub',
      open: 'game-sub',
      accent: '143, 243, 196',
      access: 'guest',
      weight: 1,
      media: { kind: 'sub' },
      shapes: {
        wide: [[6, 2, 2], [4, 2, 1], [4, 2, 0]],
        mid: [[6, 2, 1], [3, 2, 0]],
        phone: [[2, 2, 1], [2, 1, 0]],
      },
      cta: { label: 'Open Game Sub', icon: '→' },
    },
  ];

  var defs = [];
  var mods = [];            /* live modules, in the order they were accepted */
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
   * First-fit packing over a cells table: each module takes the first free
   * place wide and tall enough for its shape, scanning left to right and top
   * to bottom. Two modules therefore can never overlap, whatever shapes an app
   * registers, and the browser is told the column and row to start at.
   */
  function pack(entries, cols) {
    var occupied = [];
    function free(row, col, w, h) {
      for (var y = row; y < row + h; y += 1) {
        var line = occupied[y];
        for (var x = col; x < col + w; x += 1) {
          if (!line || !line[x]) continue;
          return false;
        }
      }
      return true;
    }
    function take(row, col, w, h) {
      for (var y = row; y < row + h; y += 1) {
        if (!occupied[y]) occupied[y] = [];
        for (var x = col; x < col + w; x += 1) occupied[y][x] = 1;
      }
    }
    return entries.map(function (entry) {
      var w = clamp(entry.shape[0], 1, cols);
      var h = Math.max(1, entry.shape[1]);
      for (var row = 0; row < 500; row += 1) {
        for (var col = 0; col + w <= cols; col += 1) {
          if (!free(row, col, w, h)) continue;
          take(row, col, w, h);
          return { mod: entry.mod, row: row, col: col, w: w, h: h, size: entry.shape[2] };
        }
      }
      return { mod: entry.mod, row: 0, col: 0, w: w, h: h, size: entry.shape[2] };
    });
  }

  /* The order and the shapes a layout settles on, before any DOM is touched. */
  function plan() {
    var order = ranked();
    var entries = order.map(function (mod, rank) {
      var list = mod.def.shapes[current.name] || mod.def.shapes.wide;
      var choice = list[Math.min(rank, list.length - 1)];
      return { mod: mod, shape: choice };
    });
    var placed = pack(entries, current.cols);
    return { placed: placed, key: placed.map(function (p) {
      return p.mod.def.id + ':' + p.col + ',' + p.row + ',' + p.w + ',' + p.h + ',' + p.size;
    }).join('|') };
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
    input.placeholder = 'Search games, consoles, players, AI…';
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
    node.style.setProperty('--acc', def.accent || '143, 220, 255');
    if (tag === 'a') {
      node.href = def.href;
      node.setAttribute('aria-label', def.cta && def.cta.label ? def.cta.label + ' — ' + def.title : def.title);
    }
    if (def.open === 'game-sub') {
      node.href = '#game-sub';
      node.setAttribute('data-open-game-sub', '');
    }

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
    body.appendChild(el('span', 'mod-kicker', def.kicker || def.title));

    var copy = el('div', 'mod-copy');
    /* the hero level: the page's own title is the h1, so a module's name is
       never promoted to it */
    var title = document.createElement(def.announce ? 'h2' : 'h3');
    title.className = 'mod-title';
    title.textContent = def.title;
    copy.appendChild(title);
    if (def.lede) copy.appendChild(el('p', 'mod-lede', def.lede));
    body.appendChild(copy);

    var ctaTag = def.content === 'games' ? 'button' : 'span';
    var cta = el(ctaTag, 'cta');
    if (ctaTag === 'button') cta.type = 'submit';
    cta.appendChild(el('span', 'cta-label', (def.cta && def.cta.label) || 'Enter ' + def.title));
    var arrow = document.createElement('i');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = (def.cta && def.cta.icon) || '→';
    cta.appendChild(arrow);

    if (def.content !== 'games') {
      var slot = el('div', 'mod-cta');
      slot.appendChild(cta);
      body.appendChild(slot);
    }
    tilt.appendChild(body);
    node.appendChild(tilt);

    var mod = { def: def, el: node, cta: cta, lock: lock, rank: rank, body: body };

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
        allGames = sortGames(list.filter(function (game) { return game && gameId(game); }));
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
      mod.el.dataset.locked = locked ? '1' : '0';
      mod.lock.hidden = !locked;
      var label = mod.cta.querySelector('.cta-label');
      if (label) {
        var base = (mod.def.cta && mod.def.cta.label) || 'Enter ' + mod.def.title;
        label.textContent = locked ? 'Sign in to open' : base;
      }
      if (locked) mod.el.setAttribute('data-locked', '1');
      else mod.el.removeAttribute('data-locked');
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

    /* the DOM order carries the priority, so it is the same reading order */
    var seen = {};
    next.placed.forEach(function (cell) {
      seen[cell.mod.def.id] = true;
      var node = cell.mod.el;
      node.style.gridColumn = (cell.col + 1) + ' / span ' + cell.w;
      node.style.gridRow = (cell.row + 1) + ' / span ' + cell.h;
      node.dataset.size = String(cell.size);
      node.dataset.rank = String(next.placed.indexOf(cell));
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
