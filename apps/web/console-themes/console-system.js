// Per-console system menu: media and system-setting rows where the real
// hardware had them, plus the visitor's local profile and the save slots the
// player already writes. Everything stays in localStorage; nothing here talks
// to the network or claims to change console hardware.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (character) => ESCAPES[character]);
}

const PROFILE_PREFIX = 'aigameria.console.profile.';
const SETTINGS_PREFIX = 'aigameria.console.system.';
const SAVE_PREFIX = 'aigameria.console.save.';

const AVATARS = [
  { id: 'disc', label: 'Disc' },
  { id: 'star', label: 'Star' },
  { id: 'cart', label: 'Cartridge' },
  { id: 'pad', label: 'Controller' },
];

const SYSTEM = {
  ps1: { media: ['CD Player'], settings: ['Sound', 'Memory Card'], profileLabel: 'Player', storageLabel: 'Memory Card' },
  ps2: { media: [], settings: ['Screen Size', 'Sound', 'Clock', 'Memory Card'], profileLabel: 'Player', storageLabel: 'Memory Card' },
  ps3: { media: ['Photo', 'Music', 'Video'], settings: ['Display Settings', 'Sound Settings', 'Memory Card Utility'], profileLabel: 'User', storageLabel: 'Memory Card Utility' },
  ps4: { media: ['TV & Video', 'Music', 'Capture Gallery'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'User', storageLabel: 'Save Data' },
  ps5: { media: ['Media Gallery'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'Profile', storageLabel: 'Save Data' },
  psp: { media: ['Photo', 'Music', 'Video'], settings: ['Display', 'Sound', 'Memory Stick'], profileLabel: 'Player', storageLabel: 'Memory Stick Duo' },
  psvita: { media: ['Photos', 'Music', 'Videos'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Player', storageLabel: 'Memory Card' },
  wii: { media: ['Photo Channel'], settings: ['Wii Settings', 'SD Card'], profileLabel: 'Mii', storageLabel: 'SD Card' },
  wiiu: { media: ['TV'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Mii', storageLabel: 'Save Data' },
  switch: { media: ['Album'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'User', storageLabel: 'System Memory / microSD' },
  switch2: { media: ['Album'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'User', storageLabel: 'System Memory / microSD' },
  '3ds': { media: ['Camera', 'Music'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Mii', storageLabel: 'SD Card' },
  ds: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  n64: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Controller Pak' },
  gamecube: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Memory Card' },
  gameboy: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Battery Save' },
  gbc: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Battery Save' },
  gba: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Battery Save' },
  nes: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  snes: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  xbox: { media: ['Music'], settings: ['Display', 'Sound', 'Memory'], profileLabel: 'Gamertag', storageLabel: 'Memory Unit' },
  xbox360: { media: ['Music', 'Pictures', 'Video'], settings: ['Display', 'Sound', 'Memory', 'System'], profileLabel: 'Gamertag', storageLabel: 'Memory Unit / Hard Drive' },
  xboxone: { media: ['Media Player'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'Gamertag', storageLabel: 'Storage' },
  xboxseries: { media: ['Media Player'], settings: ['Display', 'Sound', 'Storage', 'System'], profileLabel: 'Gamertag', storageLabel: 'Storage' },
  steam: { media: ['Screenshots'], settings: ['Display', 'Sound', 'Downloads', 'Storage'], profileLabel: 'Steam Profile', storageLabel: 'Steam Cloud' },
  steamdeck: { media: ['Screenshots'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Steam Profile', storageLabel: 'Steam Cloud / microSD' },
  steambigpicture: { media: ['Screenshots'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Steam Profile', storageLabel: 'Steam Cloud' },
  gog: { media: ['Screenshots'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'GOG Profile', storageLabel: 'Save Data' },
  epicgames: { media: [], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'Epic Profile', storageLabel: 'Save Data' },
  pcdesktop: { media: ['Pictures', 'Music', 'Videos'], settings: ['Display', 'Sound', 'Storage'], profileLabel: 'User', storageLabel: 'Save Data' },
  dreamcast: { media: ['CD Player'], settings: ['Display', 'Sound', 'Clock'], profileLabel: 'Player', storageLabel: 'VMU' },
  saturn: { media: ['CD Player'], settings: ['Display', 'Sound'], profileLabel: 'Player', storageLabel: 'Memory Cartridge' },
  segacd: { media: ['CD Player'], settings: [], profileLabel: 'Player', storageLabel: 'Internal RAM' },
  pcengine: { media: ['CD Player'], settings: [], profileLabel: 'Player', storageLabel: 'Backup RAM' },
  turbografx16: { media: ['CD Player'], settings: [], profileLabel: 'Player', storageLabel: 'Backup RAM' },
  neogeo: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Memory Card' },
  neogeopocket: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  '3do': { media: ['Photo CD'], settings: [], profileLabel: 'Player', storageLabel: 'Memory Unit' },
  amiga: { media: [], settings: [], profileLabel: 'User', storageLabel: 'Floppy Disk' },
  c64: { media: [], settings: [], profileLabel: 'User', storageLabel: 'Disk' },
  msx: { media: [], settings: [], profileLabel: 'User', storageLabel: 'Cartridge' },
  atari2600: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  atari5200: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  atari7800: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  lynx: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  jaguar: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
  wonderswan: { media: [], settings: [], profileLabel: 'Player', storageLabel: 'Save Data' },
};

const DEFAULT_SYSTEM = {
  media: [],
  settings: [],
  profileLabel: 'Player',
  storageLabel: 'Save Data',
};

export function consoleSystemFor(entry) {
  const id = entry && entry.id ? String(entry.id) : '';
  const specific = SYSTEM[id] || {};
  return {
    id,
    name: entry && entry.name ? String(entry.name) : id,
    accent: entry && entry.accent ? String(entry.accent) : '#6fd4ff',
    media: Array.isArray(specific.media) ? specific.media : DEFAULT_SYSTEM.media,
    settings: Array.isArray(specific.settings) ? specific.settings : DEFAULT_SYSTEM.settings,
    profileLabel: specific.profileLabel || DEFAULT_SYSTEM.profileLabel,
    storageLabel: specific.storageLabel || DEFAULT_SYSTEM.storageLabel,
    hasMediaRows: Array.isArray(specific.media) && specific.media.length > 0,
    hasSettingsRows: Array.isArray(specific.settings) && specific.settings.length > 0,
  };
}

function read(prefix, id) {
  try {
    const raw = localStorage.getItem(prefix + id);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function write(prefix, id, value) {
  try {
    localStorage.setItem(prefix + id, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

export function readConsoleProfile(consoleId) {
  const stored = read(PROFILE_PREFIX, consoleId);
  const avatar = stored && AVATARS.some((one) => one.id === stored.avatar) ? stored.avatar : AVATARS[0].id;
  const name = stored && typeof stored.name === 'string' ? stored.name.slice(0, 32) : '';
  return { name, avatar };
}

export function writeConsoleProfile(consoleId, profile) {
  const next = readConsoleProfile(consoleId);
  if (profile && typeof profile.name === 'string') next.name = profile.name.slice(0, 32);
  if (profile && AVATARS.some((one) => one.id === profile.avatar)) next.avatar = profile.avatar;
  write(PROFILE_PREFIX, consoleId, next);
  return next;
}

export function consoleSettings(consoleId, labels) {
  const stored = read(SETTINGS_PREFIX, consoleId);
  const values = {};
  for (const label of labels || []) {
    values[label] = stored && typeof stored[label] === 'boolean' ? stored[label] : false;
  }
  return values;
}

export function setConsoleSetting(consoleId, label, on, labels) {
  const values = consoleSettings(consoleId, labels);
  values[label] = Boolean(on);
  write(SETTINGS_PREFIX, consoleId, values);
  return values;
}

export function parseSaveKey(key) {
  if (typeof key !== 'string' || !key.startsWith(SAVE_PREFIX)) return null;
  const parts = key.slice(SAVE_PREFIX.length).split('.');
  if (parts.length < 3) return null;
  const slot = Number(parts[parts.length - 1]);
  const consoleId = parts[0];
  const gameId = parts.slice(1, -1).join('.');
  if (!consoleId || !gameId || !Number.isInteger(slot) || slot < 1) return null;
  return { consoleId, gameId, slot };
}

export function consoleSaveRecords(consoleId, games) {
  const byId = new Map((games || []).map((game) => [game.id, game]));
  const prefix = `${SAVE_PREFIX}${consoleId}.`;
  const rows = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(prefix)) continue;
      const parsed = parseSaveKey(key);
      if (!parsed || parsed.consoleId !== consoleId) continue;
      const gameId = byId.has(parsed.gameId) ? parsed.gameId : '';
      if (!gameId) continue;
      let saved = null;
      try {
        saved = JSON.parse(localStorage.getItem(key) || 'null');
      } catch (error) {
        saved = null;
      }
      const savedAt = saved && typeof saved.savedAt === 'number' ? saved.savedAt : null;
      rows.push({
        key,
        gameId,
        title: (byId.get(gameId) && byId.get(gameId).title) || gameId,
        slot: parsed.slot,
        savedAt,
        valid: Boolean(saved && saved.state && savedAt !== null),
      });
    }
  } catch (error) {
    return [];
  }
  return rows.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0) || a.gameId.localeCompare(b.gameId) || a.slot - b.slot);
}

export function deleteConsoleSave(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    return false;
  }
}

export function copyConsoleSave(consoleId, gameId, fromSlot, toSlot) {
  if (!consoleId || !gameId || fromSlot === toSlot || !Number.isInteger(fromSlot) || !Number.isInteger(toSlot)) return false;
  if (fromSlot < 1 || toSlot < 1) return false;
  try {
    const sourceKey = `${SAVE_PREFIX}${consoleId}.${gameId}.${fromSlot}`;
    const raw = localStorage.getItem(sourceKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.state) return false;
    localStorage.setItem(`${SAVE_PREFIX}${consoleId}.${gameId}.${toSlot}`, JSON.stringify(parsed));
    return true;
  } catch (error) {
    return false;
  }
}

function formatDate(at) {
  if (!at) return 'Date unknown';
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return 'Date unknown';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.toLocaleDateString()} ${hours}:${minutes}`;
}

function avatarSvg(id) {
  if (id === 'star') return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor"/></svg>';
  if (id === 'cart') return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 3h14l2 5v13H3V8zM8 3v6h8V3M7 13h10v5H7z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  if (id === 'pad') return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M3 8h18l2 9h-6l-2-3h-6l-2 3H1z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 11v3M5.5 12.5h3M15 11.5h1M17 11.5h1" stroke="currentColor" stroke-width="2"/></svg>';
  return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>';
}

function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById('console-system-style')) return;
  const style = document.createElement('style');
  style.id = 'console-system-style';
  style.textContent = `
    .csys { position: fixed; inset: 0; z-index: 85; display: grid; place-items: center; padding: clamp(12px, 3vw, 36px); background: rgba(2, 4, 8, 0.78); backdrop-filter: blur(8px); color: #eef6ff; font-family: inherit; }
    .csys[hidden] { display: none; }
    .csys__backdrop { position: absolute; inset: 0; }
    .csys__panel { position: relative; width: min(860px, 100%); max-height: min(88vh, 820px); overflow: auto; padding: clamp(16px, 2.4vw, 28px); border: 1px solid color-mix(in srgb, var(--csys-accent, #6fd4ff) 45%, transparent); border-radius: 6px; background: linear-gradient(160deg, rgba(12, 18, 30, 0.97), rgba(4, 8, 14, 0.98)); box-shadow: 0 22px 60px rgba(0, 0, 0, 0.55); }
    .csys__head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(160, 210, 255, 0.18); }
    .csys__eyebrow { margin: 0 0 4px; color: var(--csys-accent, #6fd4ff); font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; }
    .csys__title { margin: 0; font-size: clamp(22px, 3vw, 32px); font-weight: 700; letter-spacing: 0.03em; }
    .csys__sub { margin: 5px 0 0; color: rgba(215, 230, 245, 0.65); font-size: 12px; }
    .csys__close { min-height: 38px; padding: 0 14px; border: 1px solid rgba(160, 210, 255, 0.3); border-radius: 4px; background: rgba(20, 32, 48, 0.7); color: inherit; font: inherit; cursor: pointer; }
    .csys__section { padding-top: 16px; }
    .csys__section + .csys__section { margin-top: 16px; border-top: 1px solid rgba(160, 210, 255, 0.12); }
    .csys__section h3 { margin: 0 0 10px; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(220, 236, 250, 0.78); }
    .csys__profile { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: center; }
    .csys__avatar { display: grid; place-items: center; width: 62px; height: 62px; border: 1px solid color-mix(in srgb, var(--csys-accent, #6fd4ff) 55%, transparent); border-radius: 50%; color: var(--csys-accent, #6fd4ff); background: rgba(10, 20, 32, 0.8); }
    .csys__field { display: grid; gap: 5px; min-width: 0; }
    .csys__field span { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(210, 228, 244, 0.6); }
    .csys__input { width: 100%; min-height: 42px; padding: 0 12px; border: 1px solid rgba(160, 210, 255, 0.26); border-radius: 4px; background: rgba(5, 12, 22, 0.85); color: inherit; font: inherit; }
    .csys__avatars { display: flex; flex-wrap: wrap; gap: 8px; }
    .csys__avatar-btn { display: grid; place-items: center; width: 42px; height: 42px; border: 1px solid rgba(160, 210, 255, 0.24); border-radius: 50%; background: rgba(10, 20, 32, 0.6); color: rgba(215, 232, 248, 0.72); cursor: pointer; }
    .csys__avatar-btn[aria-pressed="true"] { color: var(--csys-accent, #6fd4ff); border-color: var(--csys-accent, #6fd4ff); background: rgba(20, 46, 66, 0.75); }
    .csys__rows { display: grid; gap: 8px; }
    .csys__row { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid rgba(160, 210, 255, 0.18); border-radius: 4px; background: rgba(10, 20, 32, 0.5); color: inherit; font: inherit; text-align: left; }
    .csys__row strong { display: block; font-size: 14px; }
    .csys__row em { display: block; margin-top: 2px; font-style: normal; font-size: 11px; color: rgba(205, 224, 242, 0.6); }
    .csys__row[aria-pressed="true"] { border-color: var(--csys-accent, #6fd4ff); color: var(--csys-accent, #6fd4ff); }
    .csys__saves { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
    .csys__save { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 12px; border: 1px solid rgba(160, 210, 255, 0.16); border-radius: 4px; background: rgba(8, 16, 28, 0.55); }
    .csys__save strong { display: block; font-size: 14px; }
    .csys__save span { display: block; margin-top: 2px; font-size: 11px; color: rgba(205, 224, 242, 0.62); }
    .csys__actions { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; align-items: center; }
    .csys__action { min-height: 34px; padding: 0 10px; border: 1px solid rgba(160, 210, 255, 0.24); border-radius: 4px; background: rgba(16, 28, 44, 0.7); color: inherit; font: inherit; font-size: 12px; cursor: pointer; }
    .csys__action:disabled { opacity: 0.4; cursor: default; }
    .csys__action[data-csys-act="delete"] { color: #ffb3b3; border-color: rgba(255, 150, 150, 0.3); }
    .csys__empty { margin: 0; color: rgba(205, 224, 242, 0.62); font-size: 12px; line-height: 1.5; }
    .csys__note { margin: 8px 0 0; color: rgba(205, 224, 242, 0.52); font-size: 11px; line-height: 1.5; }
    @media (max-width: 700px) {
      .csys__profile { grid-template-columns: auto minmax(0, 1fr); }
      .csys__avatars { grid-column: 1 / -1; }
      .csys__save { grid-template-columns: minmax(0, 1fr); }
      .csys__actions { justify-content: flex-start; }
    }
  `;
  document.head.appendChild(style);
}

export function createConsoleSystem({ host, entry, games, covers, canOpen, onOpen, onClose }) {
  injectStyles();
  let open = false;
  let destroyed = false;
  let activeSetting = '';
  let toastTimer = 0;

  const meta = consoleSystemFor(entry);
  const saves = [];
  const el = document.createElement('div');
  el.className = 'csys';
  el.hidden = true;
  el.style.setProperty('--csys-accent', meta.accent);
  el.innerHTML = `
    <div class="csys__backdrop" data-csys="close"></div>
    <section class="csys__panel" role="dialog" aria-modal="true" aria-label="Console system" tabindex="-1">
      <header class="csys__head">
        <div>
          <p class="csys__eyebrow">Console System</p>
          <h2 class="csys__title"></h2>
          <p class="csys__sub"></p>
        </div>
        <button class="csys__close" type="button" data-csys="close">Esc</button>
      </header>
      <div class="csys__body"></div>
    </section>`;
  host.appendChild(el);

  const panel = el.querySelector('.csys__panel');
  const titleEl = el.querySelector('.csys__title');
  const subEl = el.querySelector('.csys__sub');
  const bodyEl = el.querySelector('.csys__body');

  function toast(message) {
    subEl.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (!open) return;
      subEl.textContent = `${meta.name} · ${meta.profileLabel} and storage stay on this device`;
    }, 2600);
  }

  function settings() {
    return consoleSettings(meta.id, meta.settings);
  }

  function saveRows() {
    const rows = consoleSaveRecords(meta.id, games);
    if (!rows.length) {
      return `<p class="csys__empty">No saved games on this ${esc(meta.storageLabel)} yet. The player writes a save slot when you choose Save in a game.</p>`;
    }
    return `<ul class="csys__saves">${rows.map((row) => {
      const month = row.savedAt ? formatDate(row.savedAt) : 'Date unknown';
      const targets = [1, 2, 3].filter((slot) => slot !== row.slot);
      const target = targets[0] || 1;
      const copyLabel = targets.includes(target) ? `Copy to slot ${target}` : 'No other slot';
      return `<li class="csys__save" data-csys-save="${esc(row.key)}">
        <div><strong>${esc(row.title)}</strong><span>Slot ${row.slot} · ${esc(month)} · ${esc(row.valid ? 'saved game state' : 'unreadable record')}</span></div>
        <div class="csys__actions">
          <button class="csys__action" type="button" data-csys-act="copy" data-csys-key="${esc(row.key)}" data-csys-slot="${target}"${row.valid ? '' : ' disabled'}>${esc(copyLabel)}</button>
          <button class="csys__action" type="button" data-csys-act="delete" data-csys-key="${esc(row.key)}">Delete</button>
        </div>
      </li>`;
    }).join('')}</ul>`;
  }

  function render() {
    const profile = readConsoleProfile(meta.id);
    const values = settings();
    const mediaRows = meta.media.map((label) => `<div class="csys__row" data-csys-media="${esc(label)}"><span><strong>${esc(label)}</strong><em>${esc(meta.name)} media row</em></span><span aria-hidden="true">▸</span></div>`).join('');
    const settingRows = meta.settings.map((label) => `<button class="csys__row" type="button" data-csys-setting="${esc(label)}" aria-pressed="${values[label] ? 'true' : 'false'}"><span><strong>${esc(label)}</strong><em>${values[label] ? 'On in this local profile' : 'Off in this local profile'}</em></span><span>${values[label] ? 'On' : 'Off'}</span></button>`).join('');
    titleEl.textContent = meta.name;
    subEl.textContent = `${meta.name} · ${meta.profileLabel} and storage stay on this device`;
    bodyEl.innerHTML = `
      <section class="csys__section" aria-label="Profile">
        <h3>${esc(meta.profileLabel)}</h3>
        <div class="csys__profile">
          <div class="csys__avatar">${avatarSvg(profile.avatar)}</div>
          <label class="csys__field"><span>Name</span><input class="csys__input" type="text" maxlength="32" value="${esc(profile.name)}" placeholder="Enter a name" autocomplete="off" spellcheck="false" data-csys-name></label>
          <div class="csys__avatars" role="group" aria-label="Choose an avatar">${AVATARS.map((avatar) => `<button class="csys__avatar-btn" type="button" data-csys-avatar="${esc(avatar.id)}" aria-label="${esc(avatar.label)}" aria-pressed="${profile.avatar === avatar.id ? 'true' : 'false'}">${avatarSvg(avatar.id)}</button>`).join('')}</div>
        </div>
        <p class="csys__note">This profile is stored only in this browser; it is not an account.</p>
      </section>
      ${meta.hasMediaRows || meta.hasSettingsRows ? `<section class="csys__section" aria-label="Media and settings rows">
        <h3>Rows</h3>
        <div class="csys__rows">${mediaRows}${settingRows}</div>
        ${meta.hasSettingsRows ? '<p class="csys__note">These are the system options this console exposed. Choices are kept locally as preferences and do not change the console hardware.</p>' : ''}
      </section>` : ''}
      <section class="csys__section" aria-label="${esc(meta.storageLabel)}">
        <h3>${esc(meta.storageLabel)}</h3>
        ${saveRows()}
        <p class="csys__note">Saves are the same three slots the player writes. Delete removes one slot; Copy duplicates a slot on this device.</p>
      </section>`;
  }

  function openSystem() {
    if (destroyed || open) return false;
    if (typeof canOpen === 'function' && !canOpen()) return false;
    render();
    open = true;
    el.hidden = false;
    host.classList.add('csys-open');
    if (typeof onOpen === 'function') onOpen();
    window.setTimeout(() => {
      if (!open) return;
      try { panel.focus(); } catch (error) { /* focus stays where it was */ }
    }, 30);
    return true;
  }

  function close(options = {}) {
    if (destroyed || !open) return;
    open = false;
    el.hidden = true;
    host.classList.remove('csys-open');
    if (options.notify !== false && typeof onClose === 'function') onClose();
  }

  function handleKey(event) {
    if (destroyed) return false;
    if (!host.isConnected) { destroy(); return false; }
    if (!open) return false;
    if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      close();
    }
    event.stopPropagation();
    return true;
  }

  function handlePad(name) {
    if (destroyed) return false;
    if (!open) return false;
    if (name === 'b' || name === 'back' || name === 'start') close();
    return true;
  }

  function onPanelClick(event) {
    const target = event.target && event.target.closest ? event.target.closest('[data-csys], [data-csys-avatar], [data-csys-setting], [data-csys-act], [data-csys-media]') : null;
    if (!target) return;
    if (target.dataset.csys === 'close') {
      close();
      return;
    }
    if (target.dataset.csysAvatar) {
      const profile = readConsoleProfile(meta.id);
      writeConsoleProfile(meta.id, { ...profile, avatar: target.dataset.csysAvatar });
      render();
      toast(`${meta.profileLabel} avatar saved`);
      return;
    }
    if (target.dataset.csysSetting) {
      const label = target.dataset.csysSetting;
      const values = settings();
      setConsoleSetting(meta.id, label, !values[label], meta.settings);
      render();
      toast(`${label} saved for this device`);
      return;
    }
    if (target.dataset.csysMedia) {
      toast(`${target.dataset.csysMedia} row · ${meta.name} media stays in the console's own menu`);
      return;
    }
    if (target.dataset.csysAct === 'delete') {
      const key = target.dataset.csysKey || '';
      if (deleteConsoleSave(key)) {
        render();
        toast('Save slot deleted');
      }
      return;
    }
    if (target.dataset.csysAct === 'copy') {
      const key = target.dataset.csysKey || '';
      const parsed = parseSaveKey(key);
      const toSlot = Number(target.dataset.csysSlot);
      if (parsed && Number.isInteger(toSlot)) {
        const ok = copyConsoleSave(meta.id, parsed.gameId, parsed.slot, toSlot);
        render();
        toast(ok ? `Copied to slot ${toSlot}` : 'That save could not be copied');
      }
    }
  }

  function onInput(event) {
    if (!event.target || !event.target.matches || !event.target.matches('[data-csys-name]')) return;
    const profile = readConsoleProfile(meta.id);
    writeConsoleProfile(meta.id, { ...profile, name: event.target.value });
  }

  el.addEventListener('click', onPanelClick);
  el.addEventListener('input', onInput);
  window.addEventListener('keydown', handleKey, true);

  const api = {
    open: openSystem,
    close,
    handleKey,
    handlePad,
    toast,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      open = false;
      window.removeEventListener('keydown', handleKey, true);
      clearTimeout(toastTimer);
      el.remove();
    },
    get isOpen() {
      return open;
    },
  };
  saves.push(api);
  return api;
}

export { AVATARS, PROFILE_PREFIX, SETTINGS_PREFIX, SAVE_PREFIX };
