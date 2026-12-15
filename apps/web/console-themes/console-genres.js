// Genre filter chips for the console kit's search overlay: one row built
// from the genres of that console's games, with All first. Choosing a chip
// narrows the results alongside the typed query; the row uses the kit's own
// --ck-* variables so every console keeps its palette.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function attr(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

export function createGenreFilter({ games, row, onChange }) {
  const present = [];
  games.forEach((game) => {
    const genre = String(game.genre || '').trim();
    if (genre && !present.includes(genre)) present.push(genre);
  });
  present.sort((a, b) => a.localeCompare(b));
  const options = ['All', ...present];
  let active = 'All';

  function paint() {
    row.querySelectorAll('.ck-genre').forEach((button) => {
      const on = button.dataset.genre === active;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function render() {
    row.innerHTML = options
      .map(
        (genre) =>
          `<button class="ck-genre${genre === active ? ' is-on' : ''}" type="button" data-genre="${attr(genre)}" aria-pressed="${genre === active}">${attr(genre)}</button>`
      )
      .join('');
  }

  function set(genre, notify = true) {
    const next = options.includes(genre) ? genre : 'All';
    if (next === active) return;
    active = next;
    paint();
    if (notify && typeof onChange === 'function') onChange(active);
  }

  function step(delta) {
    const index = options.indexOf(active);
    const next = options[(index + delta + options.length) % options.length];
    set(next);
  }

  function reset(notify = false) {
    const changed = active !== 'All';
    active = 'All';
    paint();
    if (changed && notify && typeof onChange === 'function') onChange(active);
  }

  function matches(game) {
    return active === 'All' || String(game.genre || '').trim() === active;
  }

  row.addEventListener('click', (event) => {
    const button = event.target && event.target.closest ? event.target.closest('.ck-genre') : null;
    if (button) set(button.dataset.genre);
  });

  render();

  return {
    matches,
    set,
    step,
    reset,
    isAll() {
      return active === 'All';
    },
    get active() {
      return active;
    },
  };
}
