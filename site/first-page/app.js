// AIGAMERIA Interactive HUD Controller (Vanilla ES Module)

const STORAGE_KEYS = {
  initials: 'aigameria_hud_initials_v1',
  displayName: 'aigameria_hud_name_v1',
  bestScore: 'aigameria_hud_reflex_best_v1',
  squadPosts: 'aigameria_hud_squad_posts_v1',
  joinedArena: 'aigameria_hud_arena_joined_v1',
  coachLang: 'aigameria_hud_coach_lang_v1',
  reducedMotion: 'aigameria_hud_reduced_motion_v1',
};

const CATALOG_DATA = [
  { name: 'Cyber Horizon · Arcade', category: 'GAME SUB', meta: 'Translation Lab · EN / FA / JP' },
  { name: 'PlayStation 5 Spatial Shell', category: 'CONSOLE', meta: '9th Gen · 4K Adaptive Cards' },
  { name: 'Nintendo Switch Carousel', category: 'CONSOLE', meta: 'Handheld · Touch Grid' },
  { name: 'PS2 OSDSYS Monolith', category: 'CONSOLE', meta: '6th Gen · Classic Towers' },
  { name: 'Starlight Duel Qualifier', category: 'ARENA', meta: '1v1 Portal Bracket · 128 Players' },
  { name: 'Petros AI Coach · Strategy Room', category: 'COACH', meta: 'Real-time Companion Reader' },
];

const COACH_ROOMS = [
  { id: 'elden', title: 'Elden Strategy Room', hint: { EN: 'Boss phase pattern detected: roll inward on delayed swing.', FA: 'الگوی فاز باس شناسایی شد: روی ضربه تاخیری به سمت داخل جاخالی دهید.', JP: 'ボスの遅延攻撃パターンを検出：内側に回避してください。' } },
  { id: 'valor', title: 'Tactical Squad Briefing', hint: { EN: 'Flank corridor open on B-site; smoke mid archway.', FA: 'مسیر جانبی در سایت B باز است؛ دهانه میانی را اسموک کنید.', JP: 'Bサイトの側面ルートが開放中：中央アーチにスモーク展開。' } },
  { id: 'retro', title: 'Classic RPG Translator', hint: { EN: 'Dialogue translated & quest item location pinned.', FA: 'دیالوگ ترجمه شد و موقعیت آیتم ماموریت روی نقشه ثبت گردید.', JP: 'セリフ翻訳完了・クエストアイテムの位置をピン留めしました。' } },
];

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const state = {
  initials: localStorage.getItem(STORAGE_KEYS.initials) || 'HU',
  displayName: localStorage.getItem(STORAGE_KEYS.displayName) || 'Hamed User',
  bestScore: Number(localStorage.getItem(STORAGE_KEYS.bestScore) || '0'),
  reflexScore: 0,
  targetCell: 4,
  subLang: 'Persian (فارسی)',
  arenaFilter: 'All',
  joinedArenaIds: readJsonStorage(STORAGE_KEYS.joinedArena, ['m1']),
  squadStatus: 'Ready to Play',
  squadPosts: readJsonStorage(STORAGE_KEYS.squadPosts, [
    { author: 'Kian', text: 'Arena Portal Bracket opens in 10 minutes.', time: '8m ago' },
    { author: 'Aria', text: 'Coach AI translation sync feels super smooth.', time: '24m ago' },
  ]),
  coachLang: localStorage.getItem(STORAGE_KEYS.coachLang) || 'EN',
  activeCoachRoom: COACH_ROOMS[0].id,
  reducedMotion: localStorage.getItem(STORAGE_KEYS.reducedMotion) === 'true',
  activeModal: null,
};

// Elements
const bodyEl = document.body;
const brandBtn = document.getElementById('brand-replay-btn');
const notificationsBtn = document.getElementById('notifications-btn');
const notificationsPopover = document.getElementById('notifications-popover');
const closeNotifBtn = document.getElementById('close-notif-btn');
const bellUnreadDot = document.getElementById('bell-unread-dot');
const profileBtn = document.getElementById('profile-btn');
const avatarInitialsEl = document.getElementById('avatar-initials');

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('q');
const reticleSearchBtn = document.getElementById('reticle-search-btn');

const cards = Array.from(document.querySelectorAll('.hud-card'));
const dockPrevBtn = document.getElementById('dock-prev-btn');
const dockCoachBtn = document.getElementById('dock-coach-btn');
const dockNextBtn = document.getElementById('dock-next-btn');

const modalBackdrop = document.getElementById('hud-modal-backdrop');
const modalKicker = document.getElementById('hud-modal-kicker');
const modalTitle = document.getElementById('hud-modal-title');
const modalBody = document.getElementById('hud-modal-body');
const modalCloseBtn = document.getElementById('hud-modal-close');

function syncGlobalPreferences() {
  // The account sheet (js/account.js) owns the avatar's initials once it runs.
  if (!profileBtn || !profileBtn.hasAttribute('data-ag-profile')) {
    avatarInitialsEl.textContent = state.initials;
  }
  document.documentElement.setAttribute(
    'data-reduced-motion',
    state.reducedMotion ? 'true' : 'false'
  );
}

// 1. Replay Entrance Choreography cleanly
// The entrance choreography runs 0–2850 ms and every animated element starts at
// opacity 0 while .is-animating is on. A tab held in the background (or a slow
// device) can keep the animation at its first frame, so the page paints as an
// empty backdrop. A timer ends the choreography no matter what: dropping the
// class puts every element back at its natural, fully drawn styles.
const ENTRANCE_SETTLE_MS = 3000;
let settleTimer = null;
function settleEntrance() {
  if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
  bodyEl.classList.remove('is-animating');
}
function replayEntrance() {
  settleEntrance();
  if (state.reducedMotion) return;
  // Force style recalc before re-attaching entrance class
  void bodyEl.offsetWidth;
  requestAnimationFrame(() => {
    bodyEl.classList.add('is-animating');
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(settleEntrance, ENTRANCE_SETTLE_MS);
  });
}
settleTimer = setTimeout(settleEntrance, ENTRANCE_SETTLE_MS);

// 2. Pointer-tracked Specular Glass Sheen on Cards
cards.forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || state.reducedMotion) return;
    const rect = card.getBoundingClientRect();
    const x = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const y = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    card.style.setProperty('--mx', `${x}%`);
    card.style.setProperty('--my', `${y}%`);
  });

  card.addEventListener('click', (e) => {
    const mod = card.getAttribute('data-module');
    // The four room cards are real links to their rooms; only the SEARCH
    // pocket opens the site-wide search field, as the hub's search did.
    if (mod === 'search') {
      e.preventDefault();
      clearAndOpenSearch();
    }
  });
});

// The site-wide suggestions (js/agc.js) read the same field and form.
function openSiteSearch() {
  searchInput.focus({ preventScroll: true });
  const query = searchInput.value.trim();
  if (window.agc && typeof window.agc.find === 'function') {
    if (query.length >= 2) window.agc.find(query);
    else if (typeof window.agc.hide === 'function') window.agc.hide();
  }
}

function clearAndOpenSearch() {
  searchInput.value = '';
  searchInput.dispatchEvent(new Event('input'));
  openSiteSearch();
}

// 3. Notifications Popover
function toggleNotifications(forceOpen) {
  const isHidden = notificationsPopover.hasAttribute('hidden');
  const nextOpen = forceOpen !== undefined ? forceOpen : isHidden;

  if (nextOpen) {
    notificationsPopover.removeAttribute('hidden');
    notificationsPopover.classList.add('is-open');
    notificationsBtn.setAttribute('aria-expanded', 'true');
    bellUnreadDot.classList.add('is-read');
  } else {
    notificationsPopover.setAttribute('hidden', '');
    notificationsPopover.classList.remove('is-open');
    notificationsBtn.setAttribute('aria-expanded', 'false');
  }
}

closeNotifBtn.addEventListener('click', () => toggleNotifications(false));

document.addEventListener('click', (e) => {
  if (
    !notificationsPopover.hasAttribute('hidden') &&
    !notificationsPopover.contains(e.target) &&
    !notificationsBtn.contains(e.target)
  ) {
    toggleNotifications(false);
  }
});

// 4. Live Search Filter + Index Submission
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  cards.forEach((card) => {
    if (!q) {
      card.classList.remove('is-search-dimmed', 'is-search-match');
      return;
    }
    const terms = (card.getAttribute('data-search-terms') || '').toLowerCase();
    if (terms.includes(q)) {
      card.classList.remove('is-search-dimmed');
      card.classList.add('is-search-match');
    } else {
      card.classList.add('is-search-dimmed');
      card.classList.remove('is-search-match');
    }
  });
});

searchForm.addEventListener('submit', (e) => {
  // agc.js (the site's own search) reads this same form and field: it rewrites
  // the address to /?q=… and opens the suggestions, so a search has its own
  // shareable URL. The submit itself stays on this page.
  e.preventDefault();
});

reticleSearchBtn.addEventListener('click', () => {
  openSiteSearch();
});

// 5. Header brand and dock are real links to their rooms (/ , /game-sub/,
// /coach/, /arena/); the header bell goes to /social/?tab=alerts and the
// avatar opens the account sheet (js/account.js), as the hub's header did.

// An address that names the account (/account/, or ?account=1) opens the
// account sheet on this page too: /account/ redirects here with ?account=1.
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

// 6. Modal System
function openModuleModal(moduleKey) {
  state.activeModal = moduleKey;
  toggleNotifications(false);
  renderModalContent(moduleKey);
  modalBackdrop.removeAttribute('hidden');
  modalBackdrop.classList.add('is-open');
}

function closeModal() {
  state.activeModal = null;
  modalBackdrop.setAttribute('hidden', '');
  modalBackdrop.classList.remove('is-open');
}

modalCloseBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    toggleNotifications(false);
    if (state.activeModal) closeModal();
  }
});

function renderModalContent(moduleKey) {
  if (moduleKey === 'gamesub') {
    modalKicker.textContent = 'YOUR WORLD · TRANSLATION LABORATORY';
    modalTitle.textContent = 'GAME SUB';
    modalBody.innerHTML = `
      <div class="hud-list-item">
        <div>
          <strong>Live Subtitle & UI Language</strong>
          <div id="sub-lang-label">${state.subLang}</div>
        </div>
        <div class="hud-tabs" id="sub-lang-tabs">
          ${['Persian (فارسی)', 'English', 'Japanese'].map(
            (lang) => `<button type="button" class="hud-tab ${state.subLang === lang ? 'is-active' : ''}" data-lang="${lang}">${lang}</button>`
          ).join('')}
        </div>
      </div>
      <div class="hud-list-item">
        <span>Reflex Pulse Mini-Game · Score: <strong id="reflex-score">${state.reflexScore}</strong></span>
        <span>Best: <strong id="reflex-best">${state.bestScore}</strong></span>
      </div>
      <div class="reflex-grid" id="reflex-grid">
        ${Array.from({ length: 9 }, (_, i) => `
          <button type="button" class="reflex-cell ${i === state.targetCell ? 'is-target' : ''}" data-cell="${i}">
            ${i === state.targetCell ? '▶' : i + 1}
          </button>
        `).join('')}
      </div>
    `;

    modalBody.querySelectorAll('#sub-lang-tabs .hud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.subLang = btn.getAttribute('data-lang');
        renderModalContent('gamesub');
      });
    });

    modalBody.querySelectorAll('.reflex-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        const idx = Number(cell.getAttribute('data-cell'));
        if (idx === state.targetCell) {
          state.reflexScore += 10;
          if (state.reflexScore > state.bestScore) {
            state.bestScore = state.reflexScore;
            localStorage.setItem(STORAGE_KEYS.bestScore, String(state.bestScore));
          }
          state.targetCell = (idx + Math.floor(Math.random() * 8) + 1) % 9;
        } else {
          state.reflexScore = 0;
        }
        renderModalContent('gamesub');
      });
    });
    return;
  }

  if (moduleKey === 'arena') {
    const matches = [
      { id: 'm1', title: 'Stargate Velocity Bracket', mode: 'Solo', prize: '1,200 XP' },
      { id: 'm2', title: 'Cross-Blade Squad Clash', mode: 'Team', prize: '2,500 XP' },
      { id: 'm3', title: 'Cyber Reflex Qualifier', mode: 'Solo', prize: '750 XP' },
    ].filter((m) => state.arenaFilter === 'All' || m.mode === state.arenaFilter);

    modalKicker.textContent = 'COMPETITIVE PORTAL';
    modalTitle.textContent = 'ARENA';
    modalBody.innerHTML = `
      <div class="hud-tabs" id="arena-filter-tabs">
        ${['All', 'Solo', 'Team'].map(
          (f) => `<button type="button" class="hud-tab ${state.arenaFilter === f ? 'is-active' : ''}" data-filter="${f}">${f}</button>`
        ).join('')}
      </div>
      <div class="hud-list">
        ${matches.map((m) => {
          const joined = state.joinedArenaIds.includes(m.id);
          return `
            <div class="hud-list-item">
              <div>
                <strong>${m.title}</strong>
                <div>${m.mode} · Reward: ${m.prize}</div>
              </div>
              <button type="button" class="hud-btn-primary ${joined ? 'is-joined' : ''}" data-join-id="${m.id}">
                ${joined ? 'Joined' : 'Enter Portal'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    modalBody.querySelectorAll('#arena-filter-tabs .hud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.arenaFilter = btn.getAttribute('data-filter');
        renderModalContent('arena');
      });
    });

    modalBody.querySelectorAll('[data-join-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-join-id');
        if (state.joinedArenaIds.includes(id)) {
          state.joinedArenaIds = state.joinedArenaIds.filter((x) => x !== id);
        } else {
          state.joinedArenaIds.push(id);
        }
        localStorage.setItem(STORAGE_KEYS.joinedArena, JSON.stringify(state.joinedArenaIds));
        renderModalContent('arena');
      });
    });
    return;
  }

  if (moduleKey === 'social') {
    modalKicker.textContent = 'ROOMS, PLAYERS AND CLUBS';
    modalTitle.textContent = 'SOCIAL';
    modalBody.innerHTML = `
      <div class="hud-tabs" id="social-status-tabs">
        ${['Ready to Play', 'In Squad', 'Reviewing'].map(
          (st) => `<button type="button" class="hud-tab ${state.squadStatus === st ? 'is-active' : ''}" data-status="${st}">${st}</button>`
        ).join('')}
      </div>
      <form class="hud-form-row" id="social-post-form">
        <input type="text" id="social-post-input" class="hud-text-input" placeholder="Send message to your squad..." />
        <button type="submit" class="hud-btn-primary">Send</button>
      </form>
      <div class="hud-list">
        ${state.squadPosts.map(
          (p) => `
            <div class="hud-list-item">
              <div>
                <strong>${escapeHtml(p.author)}</strong>
                <div>${escapeHtml(p.text)}</div>
              </div>
              <span>${escapeHtml(p.time)}</span>
            </div>
          `
        ).join('')}
      </div>
    `;

    modalBody.querySelectorAll('#social-status-tabs .hud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.squadStatus = btn.getAttribute('data-status');
        renderModalContent('social');
      });
    });

    const postForm = document.getElementById('social-post-form');
    const postInput = document.getElementById('social-post-input');
    postForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = postInput.value.trim();
      if (!val) return;
      state.squadPosts.unshift({ author: state.displayName, text: val, time: 'Just now' });
      localStorage.setItem(STORAGE_KEYS.squadPosts, JSON.stringify(state.squadPosts));
      renderModalContent('social');
    });
    return;
  }

  if (moduleKey === 'search') {
    const q = searchInput.value.trim().toLowerCase();
    const results = CATALOG_DATA.filter(
      (item) =>
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );

    modalKicker.textContent = 'TACTICAL INDEX';
    modalTitle.textContent = 'SEARCH';
    modalBody.innerHTML = `
      <div class="hud-form-row">
        <input type="text" id="modal-search-box" class="hud-text-input" value="${escapeHtml(searchInput.value)}" placeholder="Filter games, consoles, rooms..." />
      </div>
      <div class="hud-list">
        ${results.length === 0
          ? '<div class="hud-list-item">No matching entries found.</div>'
          : results.map(
              (r) => `
                <div class="hud-list-item">
                  <div>
                    <strong>${r.name}</strong>
                    <div>${r.category} · ${r.meta}</div>
                  </div>
                  <button type="button" class="hud-btn-primary" data-launch-cat="${r.category}">Open</button>
                </div>
              `
            ).join('')}
      </div>
    `;

    const box = document.getElementById('modal-search-box');
    box.addEventListener('input', () => {
      searchInput.value = box.value;
      searchInput.dispatchEvent(new Event('input'));
      renderModalContent('search');
      const refocused = document.getElementById('modal-search-box');
      if (refocused) {
        refocused.focus();
        refocused.setSelectionRange(refocused.value.length, refocused.value.length);
      }
    });

    modalBody.querySelectorAll('[data-launch-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-launch-cat');
        if (cat === 'ARENA') openModuleModal('arena');
        else if (cat === 'COACH') openModuleModal('coach');
        else openModuleModal('gamesub');
      });
    });
    return;
  }

  if (moduleKey === 'coach') {
    const activeRoom = COACH_ROOMS.find((r) => r.id === state.activeCoachRoom) || COACH_ROOMS[0];
    modalKicker.textContent = 'PETROS AI GAME ROOMS';
    modalTitle.textContent = 'COACH';
    modalBody.innerHTML = `
      <div class="hud-tabs" id="coach-lang-tabs">
        ${['EN', 'FA', 'JP'].map(
          (l) => `<button type="button" class="hud-tab ${state.coachLang === l ? 'is-active' : ''}" data-clang="${l}">${l === 'EN' ? 'English' : l === 'FA' ? 'فارسی' : '日本語'}</button>`
        ).join('')}
      </div>
      <div class="hud-list">
        ${COACH_ROOMS.map(
          (room) => `
            <button type="button" class="hud-list-item ${room.id === activeRoom.id ? 'is-active' : ''}" data-coach-room="${room.id}" style="text-align:left;cursor:pointer;${room.id === activeRoom.id ? 'border-color:rgba(103,232,249,0.65);background:rgba(50,110,134,0.3)' : ''}">
              <div>
                <strong>${room.title}</strong>
                <div>${room.hint[state.coachLang]}</div>
              </div>
              <span>${room.id === activeRoom.id ? 'ACTIVE' : 'SELECT'}</span>
            </button>
          `
        ).join('')}
      </div>
    `;

    modalBody.querySelectorAll('#coach-lang-tabs .hud-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.coachLang = btn.getAttribute('data-clang');
        localStorage.setItem(STORAGE_KEYS.coachLang, state.coachLang);
        renderModalContent('coach');
      });
    });

    modalBody.querySelectorAll('[data-coach-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCoachRoom = btn.getAttribute('data-coach-room');
        renderModalContent('coach');
      });
    });
    return;
  }

  if (moduleKey === 'profile') {
    modalKicker.textContent = 'PLAYER SHELL & MOTION';
    modalTitle.textContent = `PROFILE · ${state.initials}`;
    modalBody.innerHTML = `
      <form class="hud-list" id="profile-form">
        <label style="display:flex;flex-direction:column;gap:6px;">
          <span>Display Name</span>
          <input type="text" id="profile-name-input" class="hud-text-input" value="${escapeHtml(state.displayName)}" />
        </label>
        <label style="display:flex;flex-direction:column;gap:6px;">
          <span>Orbital Ring Initials (2 chars)</span>
          <input type="text" id="profile-initials-input" maxlength="2" class="hud-text-input" value="${escapeHtml(state.initials)}" />
        </label>
        <div class="hud-list-item">
          <span>Reduced Motion Accessibility</span>
          <button type="button" class="hud-tab ${state.reducedMotion ? 'is-active' : ''}" id="toggle-motion-btn">
            ${state.reducedMotion ? 'Reduced: ON' : 'Full Motion'}
          </button>
        </div>
        <button type="submit" class="hud-btn-primary">Save HUD Identity</button>
      </form>
    `;

    document.getElementById('toggle-motion-btn').addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      localStorage.setItem(STORAGE_KEYS.reducedMotion, String(state.reducedMotion));
      syncGlobalPreferences();
      renderModalContent('profile');
    });

    document.getElementById('profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('profile-name-input').value.trim();
      const initVal = document.getElementById('profile-initials-input').value.trim().toUpperCase();
      if (nameVal) {
        state.displayName = nameVal;
        localStorage.setItem(STORAGE_KEYS.displayName, nameVal);
      }
      if (initVal) {
        state.initials = initVal.slice(0, 2);
        localStorage.setItem(STORAGE_KEYS.initials, state.initials);
      }
      syncGlobalPreferences();
      closeModal();
    });
  }
}

syncGlobalPreferences();

// The page starts like the app it is: the site's service worker is
// network-first (a fresh build always wins) and keeps an offline start,
// and the push channel the hub already listens for covers this page too.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* the page still runs without the offline shell */
    });
  });
}
