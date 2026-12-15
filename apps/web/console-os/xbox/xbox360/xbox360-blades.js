// Xbox 360 Blades dashboard: vertical blades side by side. Left and right
// turn to another blade, up and down walk the open blade's items, and the
// Games blade holds the Xbox 360 library.

import { esc } from './xbox360-markup.js';

const BLADES = [
  {
    id: 'marketplace',
    label: 'Marketplace',
    items: [
      { label: 'Featured', note: 'This week on the store' },
      { label: 'Game Add-ons', note: 'Demos and extras' },
      { label: 'Themes', note: 'Dashboard themes' },
    ],
  },
  {
    id: 'live',
    label: 'Xbox Live',
    items: [
      { label: 'Friends', note: 'Three online' },
      { label: 'Messages', note: 'Two unread' },
      { label: 'Achievements', note: '12,480 G' },
    ],
  },
  { id: 'games', label: 'Games', games: true },
  {
    id: 'media',
    label: 'Media',
    items: [
      { label: 'Music', note: 'Play from the library' },
      { label: 'Photos', note: 'Slideshow' },
      { label: 'Video', note: 'Rental queue' },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { label: 'Console Settings', note: 'Display and sound' },
      { label: 'Family Settings', note: 'Ratings and timers' },
      { label: 'Turn Off Console', note: 'Back to the console wall' },
    ],
  },
];

export function createBlades({ host, games, covers, actions }) {
  const homeBlade = Math.max(0, BLADES.findIndex((blade) => blade.games));
  const state = { blade: homeBlade, item: 0 };

  host.innerHTML = `
    <div class="bl" role="group" aria-label="Xbox 360 Blades dashboard">
      <div class="bl-blades">
        ${BLADES.map(
          (blade, index) => `
          <section class="bl-blade" data-blade="${esc(blade.id)}" data-index="${index}">
            <button class="bl-blade-tab" type="button" data-index="${index}" aria-label="${esc(blade.label)}"><span>${esc(blade.label)}</span></button>
            <div class="bl-blade-body">
              <h2 class="bl-blade-title">${esc(blade.label)}</h2>
              <ul class="bl-items" role="list">
                ${
                  blade.games
                    ? games
                        .map(
                          (game, position) => `<li><button class="bl-item bl-item--game" type="button" data-index="${position}">
                            <span class="bl-item-art"><img src="${covers.get(game.id)}" alt="" draggable="false"></span>
                            <span class="bl-item-text"><strong>${esc(game.title)}</strong><em>${esc(game.genre)} \u00b7 ${game.year}</em></span>
                          </button></li>`
                        )
                        .join('')
                    : blade.items
                        .map(
                          (item, position) => `<li><button class="bl-item" type="button" data-index="${position}">
                            <span class="bl-item-box" aria-hidden="true"></span>
                            <span class="bl-item-text"><strong>${esc(item.label)}</strong><em>${esc(item.note)}</em></span>
                          </button></li>`
                        )
                        .join('')
                }
              </ul>
            </div>
          </section>`
        ).join('')}
      </div>
    </div>`;

  const root = host.querySelector('.bl');
  const bladeEls = Array.from(root.querySelectorAll('.bl-blade'));

  function itemCount(bladeIndex) {
    return BLADES[bladeIndex].games ? games.length : BLADES[bladeIndex].items.length;
  }

  function apply() {
    bladeEls.forEach((bladeEl, position) => {
      bladeEl.classList.toggle('is-active', position === state.blade);
    });
    const active = bladeEls[state.blade];
    if (!active) return;
    active.querySelectorAll('.bl-item').forEach((itemEl, position) => {
      const on = position === state.item;
      itemEl.classList.toggle('is-selected', on);
      itemEl.setAttribute('aria-current', on ? 'true' : 'false');
    });
    const selected = active.querySelector('.bl-item.is-selected');
    const list = active.querySelector('.bl-items');
    if (selected && list) {
      const top = selected.offsetTop;
      const bottom = top + selected.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
    }
  }

  function setBlade(index) {
    const next = Math.max(0, Math.min(BLADES.length - 1, index));
    if (next === state.blade) return;
    state.blade = next;
    state.item = 0;
    apply();
  }

  function setItem(index) {
    const next = Math.max(0, Math.min(itemCount(state.blade) - 1, index));
    if (next === state.item) return;
    state.item = next;
    apply();
  }

  function confirm() {
    const blade = BLADES[state.blade];
    if (!blade) return;
    if (blade.games) {
      const game = games[state.item];
      if (game) actions.openDetails(game);
      return;
    }
    const item = blade.items[state.item];
    if (item) actions.toast(`${item.label} \u2014 Blades shell preview`);
  }

  root.addEventListener('click', (event) => {
    const tab = event.target.closest('.bl-blade-tab');
    if (tab) {
      setBlade(Number(tab.dataset.index));
      return;
    }
    const itemEl = event.target.closest('.bl-item');
    if (!itemEl) return;
    const bladeEl = itemEl.closest('.bl-blade');
    const bladeIndex = Number(bladeEl.dataset.index);
    if (bladeIndex !== state.blade) setBlade(bladeIndex);
    const index = Number(itemEl.dataset.index);
    if (index === state.item) confirm();
    else setItem(index);
  });

  apply();

  return {
    move(direction) {
      if (direction === 'left') setBlade(state.blade - 1);
      else if (direction === 'right') setBlade(state.blade + 1);
      else if (direction === 'up') setItem(state.item - 1);
      else if (direction === 'down') setItem(state.item + 1);
    },
    confirm,
    back() {
      if (state.blade !== homeBlade) {
        setBlade(homeBlade);
        return true;
      }
      return false;
    },
    destroy() {},
  };
}
