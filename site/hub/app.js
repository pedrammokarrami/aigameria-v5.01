/*
 * AIGAMERIA — ONE LIVING WORLD.
 *
 * The homepage is one continuous page: its depth layer, the search that opens
 * js/agc.js, the six destinations, lazy background films, scroll reveals and
 * the live game archive. Every card and count comes from the AIGAMERIA server;
 * a failed read is shown honestly, never filled with invented games.
 */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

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

/* ------------------------------------------------------------- reveals -- */

const worlds = $$('.world');

function reveal(world) {
  if (world) world.classList.add('is-visible');
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  worlds.forEach((world) => {
    if (world.classList.contains('is-visible')) return;
    revealObserver.observe(world);
  });
} else {
  worlds.forEach(reveal);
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

lazyVideos.forEach((video) => {
  const source = video.querySelector('source[data-src]');
  if (source) source.addEventListener('error', () => video.classList.add('is-hidden'));
  video.addEventListener('error', () => video.classList.add('is-hidden'));
});

if ('IntersectionObserver' in window && lazyVideos.length) {
  const videoObserver = new IntersectionObserver(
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
  lazyVideos.forEach((video) => videoObserver.observe(video));
} else {
  lazyVideos.forEach((video) => startVideo(video));
}

document.addEventListener('visibilitychange', () => {
  lazyVideos.forEach((video) => {
    if (document.hidden) stopVideo(video);
    else if (video.dataset.inView === '1') startVideo(video);
  });
});

/* ----------------------------------------------------------- game archive -- */

const GAMES_API = '/api/v1/games';
const gameRail = $('#gameRail');
const gameChips = $('#gameChips');
const gameCount = $('#gameCount');
const gameNote = $('#gameNote');
const gameForm = $('#gameSearchForm');
const gameQuery = $('#gameQuery');

let allGames = [];
let activeGenre = 'all';

function text(value) {
  return String(value == null ? '' : value).trim();
}

function words(value) {
  return text(value).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
}

function gameId(game) {
  return text(game && (game.game_id || game.id));
}

function gameName(game) {
  return text(game && (game.name || game.title)) || gameId(game);
}

function gameGenre(game) {
  return words(game && (game.realm || game.genre || game.category));
}

function gameYear(game) {
  const date = text(game && (game.release_date || game.releaseDate || game.year));
  return date.slice(0, 4);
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
  const mark = document.createElement('span');
  mark.className = 'game-monogram';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = (text(name).charAt(0) || 'A').toUpperCase();
  art.appendChild(mark);
}

function gameTile(game) {
  const id = gameId(game);
  const name = gameName(game);
  const genre = gameGenre(game);
  const year = gameYear(game);
  const rating = gameRating(game);

  const tile = document.createElement('a');
  tile.className = 'game-tile';
  tile.setAttribute('role', 'listitem');
  tile.href = '/coach/?game=' + encodeURIComponent(id) + '&name=' + encodeURIComponent(name);
  tile.setAttribute('aria-label', 'Open the ' + name + ' game room');

  const art = document.createElement('div');
  art.className = 'game-art';
  const image = gameImage(game);
  if (image) {
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = image;
    img.addEventListener('error', () => {
      img.remove();
      monogram(art, name);
    });
    art.appendChild(img);
  } else {
    monogram(art, name);
  }
  tile.appendChild(art);

  const body = document.createElement('div');
  body.className = 'game-tile-body';
  if (genre) {
    const pill = document.createElement('span');
    pill.className = 'game-tile-pill';
    pill.textContent = genre;
    body.appendChild(pill);
  }
  const title = document.createElement('h3');
  title.textContent = name;
  body.appendChild(title);

  const meta = [year, rating].filter(Boolean).join(' · ');
  if (meta) {
    const line = document.createElement('p');
    line.textContent = meta;
    body.appendChild(line);
  }
  tile.appendChild(body);
  return tile;
}

function renderChips(genres) {
  if (!gameChips) return;
  gameChips.replaceChildren();
  const options = ['All'].concat(genres);
  options.forEach((name) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'game-chip' + ((name === 'All' ? 'all' : name) === activeGenre ? ' is-on' : '');
    chip.textContent = name;
    chip.setAttribute('aria-pressed', (name === 'All' ? 'all' : name) === activeGenre ? 'true' : 'false');
    chip.addEventListener('click', () => {
      activeGenre = name === 'All' ? 'all' : name;
      $$('.game-chip', gameChips).forEach((one) => {
        const on = one === chip;
        one.classList.toggle('is-on', on);
        one.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderGames();
    });
    gameChips.appendChild(chip);
  });
}

function showNote(message) {
  if (!gameNote) return;
  if (!message) {
    gameNote.hidden = true;
    gameNote.textContent = '';
    return;
  }
  gameNote.hidden = false;
  gameNote.textContent = message;
}

function renderGames() {
  if (!gameRail) return;
  const list = allGames.filter((game) => activeGenre === 'all' || gameGenre(game) === activeGenre);
  gameRail.replaceChildren();
  showNote('');
  if (!list.length) {
    if (gameCount) gameCount.textContent = '0 games';
    showNote('No game on the AIGAMERIA server matches this category yet.');
    return;
  }
  list.slice(0, 12).forEach((game) => gameRail.appendChild(gameTile(game)));
  if (gameCount) {
    gameCount.textContent = list.length === 1 ? '1 game' : list.length + ' games';
  }
  if (list.length > 12) {
    showNote('Showing 12 of ' + list.length + ' games in this category.');
  }
}

function sortGames(list) {
  return list.slice().sort((a, b) => {
    const dateA = Date.parse(text(a.release_date || a.releaseDate));
    const dateB = Date.parse(text(b.release_date || b.releaseDate));
    const dA = isFinite(dateA) ? dateA : 0;
    const dB = isFinite(dateB) ? dateB : 0;
    if (dB !== dA) return dB - dA;
    const rA = Number(a.rating_value || a.rating || 0) || 0;
    const rB = Number(b.rating_value || b.rating || 0) || 0;
    return rB - rA;
  });
}

function loadGames() {
  if (!gameRail) return;
  fetch(GAMES_API, { headers: { Accept: 'application/json' } })
    .then((answer) => {
      if (!answer.ok) throw new Error('HTTP ' + answer.status);
      return answer.json();
    })
    .then((body) => {
      const list = body && body.data && Array.isArray(body.data.games) ? body.data.games : null;
      if (!list) throw new Error('the answer held no game list');
      allGames = sortGames(list.filter((game) => game && gameId(game)));
      if (!allGames.length) {
        gameRail.replaceChildren();
        if (gameCount) gameCount.textContent = '0 games';
        showNote('The AIGAMERIA server has no games in the archive yet.');
        return;
      }

      const counts = new Map();
      allGames.forEach((game) => {
        const genre = gameGenre(game);
        if (!genre) return;
        counts.set(genre, (counts.get(genre) || 0) + 1);
      });
      const genres = Array.from(counts.keys())
        .sort((a, b) => (counts.get(b) - counts.get(a)) || a.localeCompare(b))
        .slice(0, 8);
      renderChips(genres);
      renderGames();
    })
    .catch(() => {
      allGames = [];
      if (gameRail) gameRail.replaceChildren();
      if (gameCount) gameCount.textContent = 'Server unavailable';
      showNote('The AIGAMERIA server did not answer, so the live game list cannot be shown. Global search still opens.');
    });
}

if (gameRail) loadGames();

/* ------------------------------------------------------------- global search -- */

function openGlobalSearch(value) {
  const query = text(value);
  const input = $('#q');
  if (!input) return;
  input.value = query;
  const clear = document.getElementById('clear');
  if (clear) clear.hidden = !query;
  input.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  if (window.agc && typeof window.agc.find === 'function') {
    window.agc.find(query);
  } else {
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

if (gameForm && gameQuery) {
  gameForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = text(gameQuery.value);
    if (value.length < 2) {
      gameQuery.focus();
      return;
    }
    openGlobalSearch(value);
  });
}

/* the Game Sub surface opens the existing panel bound by account.js */
document.addEventListener('click', (event) => {
  if (!event.target || !event.target.closest) return;
  const trigger = event.target.closest('[data-open-game-sub]');
  if (!trigger || trigger.getAttribute('data-game-sub-bound') === '1') return;
  event.preventDefault();
  if (window.AigameriaGameSub && typeof window.AigameriaGameSub.open === 'function') {
    window.AigameriaGameSub.open();
    return;
  }
  const legacy = document.querySelector('[data-game-sub]');
  if (legacy) legacy.click();
});

/* ------------------------------------------------------- glass reflection -- */

if (finePointer.matches) {
  worlds.forEach((world) => {
    world.addEventListener(
      'pointermove',
      (event) => {
        const rect = world.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        world.style.setProperty('--mx', (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
        world.style.setProperty('--my', (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
      },
      { passive: true }
    );
    world.addEventListener('pointerleave', () => {
      world.style.setProperty('--mx', '50%');
      world.style.setProperty('--my', '45%');
    });
  });
}

/* ---------------------------------------------------------- depth parallax -- */

if (!reduceMotion.matches) {
  let ticking = false;
  const parallax = () => {
    ticking = false;
    const height = window.innerHeight || 1;
    worlds.forEach((world) => {
      if (!world.classList.contains('is-visible')) return;
      const rect = world.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > height + 120) return;
      const centre = rect.top + rect.height / 2;
      const offset = ((centre - height / 2) / height) * -16;
      world.style.setProperty('--parallax', offset.toFixed(2));
    });
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(parallax);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  parallax();
}

/* code-studio: the service worker is always checked, never served from a cache */
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((registration) => registration.update())
    .catch(() => {});
}
