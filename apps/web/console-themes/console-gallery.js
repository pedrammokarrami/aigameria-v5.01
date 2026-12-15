// The cover gallery shared by every console: a full-screen dark screen in
// the console's own accent with one cover large on a lit frame and its
// neighbours peeking at the sides. G or a Gallery button opens it; Left and
// Right browse, Enter opens details, Esc or Back closes it.

export function createGallery({
  host,
  entry,
  games,
  covers,
  getIndex,
  onOpen,
  onDetails,
  onClose,
  topGap = false,
  openOnPad = true,
}) {
  let open = false;
  let index = 0;
  let destroyed = false;

  const el = document.createElement('div');
  el.className = `cg${topGap ? ' cg--gap' : ''}`;
  el.hidden = true;
  el.style.setProperty('--cg-accent', entry.accent || '#6fd4ff');
  el.innerHTML = `
    <div class="cg-backdrop" data-cg="close"></div>
    <div class="cg-body">
      <div class="cg-track">
        <button class="cg-side cg-side--prev" type="button" data-cg="prev" aria-label="Previous cover"><img class="cg-side-img" alt="" draggable="false"></button>
        <button class="cg-frame" type="button" data-cg="open" aria-label="Open details"><img class="cg-main" alt="" draggable="false"></button>
        <button class="cg-side cg-side--next" type="button" data-cg="next" aria-label="Next cover"><img class="cg-side-img" alt="" draggable="false"></button>
      </div>
      <div class="cg-caption">
        <h2 class="cg-title"></h2>
        <p class="cg-year"></p>
      </div>
      <p class="cg-hint">Left / Right browse &#183; Enter details &#183; G or Esc close</p>
    </div>`;
  host.appendChild(el);

  const imgPrev = el.querySelector('.cg-side--prev .cg-side-img');
  const imgNext = el.querySelector('.cg-side--next .cg-side-img');
  const imgMain = el.querySelector('.cg-main');
  const titleEl = el.querySelector('.cg-title');
  const yearEl = el.querySelector('.cg-year');

  function render() {
    const count = games.length;
    if (!count) return;
    const game = games[index];
    const prev = games[(index - 1 + count) % count];
    const next = games[(index + 1) % count];
    imgMain.src = covers.get(game.id) || '';
    imgPrev.src = covers.get(prev.id) || '';
    imgNext.src = covers.get(next.id) || '';
    imgMain.alt = `${game.title} cover`;
    titleEl.textContent = game.title;
    yearEl.textContent = game.year ? String(game.year) : '';
    el.classList.toggle('cg--single', count < 2);
  }

  function openAt() {
    if (destroyed || open || !games.length) return false;
    const requested = typeof getIndex === 'function' ? Number(getIndex()) : 0;
    index = Number.isFinite(requested) && requested >= 0 && requested < games.length ? Math.floor(requested) : 0;
    open = true;
    render();
    el.hidden = false;
    host.classList.add('cg-open');
    if (typeof onOpen === 'function') onOpen();
    return true;
  }

  function close(options = {}) {
    if (destroyed || !open) return;
    open = false;
    el.hidden = true;
    host.classList.remove('cg-open');
    if (options.notify !== false && typeof onClose === 'function') onClose();
  }

  function move(delta) {
    if (!open || games.length < 2) return;
    index = (index + delta + games.length) % games.length;
    render();
  }

  function details() {
    const game = games[index];
    if (!game) return;
    close({ notify: false });
    if (typeof onDetails === 'function') onDetails(game);
    else if (typeof onClose === 'function') onClose();
  }

  function handlePad(name) {
    if (destroyed) return false;
    if (!host.isConnected) {
      destroy();
      return false;
    }
    if (!open) {
      if (!openOnPad || name !== 'y') return false;
      return openAt();
    }
    if (name === 'left') move(-1);
    else if (name === 'right') move(1);
    else if (name === 'a' || name === 'start') details();
    else if (name === 'b' || name === 'back') close();
    return true;
  }

  function onKeyDown(event) {
    if (destroyed) return;
    if (!host.isConnected) {
      destroy();
      return;
    }
    if (!open) {
      if ((event.key === 'g' || event.key === 'G') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const target = event.target;
        if (target && (/^(INPUT|TEXTAREA)$/.test(target.tagName) || target.isContentEditable)) return;
        if (host.querySelector('.console-stats:not([hidden])')) return;
        if (host.querySelector('.store-shell:not([hidden])')) return;
        if (openAt()) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
      return;
    }
    const key = event.key;
    if (key === 'Escape' || key === 'Backspace' || key === 'g' || key === 'G') {
      event.preventDefault();
      close();
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      details();
    }
    event.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDown, true);

  el.addEventListener('click', (event) => {
    const target = event.target && event.target.closest ? event.target.closest('[data-cg]') : null;
    if (!target) return;
    const act = target.dataset.cg;
    if (act === 'prev') move(-1);
    else if (act === 'next') move(1);
    else if (act === 'open') details();
    else if (act === 'close') close();
  });

  host.addEventListener('click', (event) => {
    if (destroyed || !event.target || !event.target.closest) return;
    if (event.target.closest('[data-act="gallery"]')) {
      event.preventDefault();
      openAt();
      return;
    }
    if (open && event.target.closest('.env-search, [data-kit="search"]')) close({ notify: false });
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    open = false;
    window.removeEventListener('keydown', onKeyDown, true);
    el.remove();
  }

  return {
    open: openAt,
    close,
    handlePad,
    destroy,
    get isOpen() {
      return open;
    },
  };
}
