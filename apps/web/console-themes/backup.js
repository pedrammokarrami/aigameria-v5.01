// One-file backup of everything the console remembers: settings, favourite
// games, per-console last games, recent games, keyboard and controller maps
// and every save slot. Import validates each section and restores only the
// entries it recognises, leaving anything malformed untouched.

import { resetMemory } from './memory.js';

const SETTING_KEYS = {
  mute: 'aigameria.console.mute',
  motion: 'aigameria.console.motion',
  touch: 'aigameria.console.touch',
  attract: 'aigameria.console.attract',
  ambience: 'aigameria.console.ambience',
};
const FAV_KEY = 'aigameria.console.favourites';
const RESUME_KEY = 'aigameria.console.resume';
const KEYS_KEY = 'aigameria.console.keys';
const PADMAP_KEY = 'aigameria.console.padmap';
const RECENT_PREFIX = 'aigameria.console.recent.';
const SAVE_PREFIX = 'aigameria.console.save.';

const PLAYER_ACTIONS = ['left', 'right', 'up', 'down', 'action', 'pause'];
const PAD_ACTIONS = ['up', 'down', 'left', 'right', 'a', 'b'];
const SETTING_VALUES = {
  mute: ['0', '1'],
  motion: ['reduce', 'full'],
  touch: ['0', '1'],
  attract: ['0', '1'],
};

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// Every setting has its own accepted shape; the player's ambience is a JSON
// record of its on state and level, the rest are short string values.
function validSetting(name, value) {
  if (typeof value !== 'string') return false;
  if (name === 'ambience') {
    try {
      const parsed = JSON.parse(value);
      return (
        isObject(parsed) &&
        typeof parsed.on === 'boolean' &&
        typeof parsed.level === 'number' &&
        Number.isFinite(parsed.level) &&
        parsed.level >= 0 &&
        parsed.level <= 1
      );
    } catch (error) {
      return false;
    }
  }
  return Array.isArray(SETTING_VALUES[name]) && SETTING_VALUES[name].includes(value);
}

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function keysWithPrefix(prefix) {
  const keys = [];
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && key.startsWith(prefix)) keys.push(key);
    }
  } catch (error) {
    /* nothing can be read */
  }
  return keys;
}

export function collectBackup() {
  const settings = {};
  Object.entries(SETTING_KEYS).forEach(([name, key]) => {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) settings[name] = value;
    } catch (error) {
      /* skip this setting */
    }
  });
  const recent = {};
  keysWithPrefix(RECENT_PREFIX).forEach((key) => {
    recent[key.slice(RECENT_PREFIX.length)] = readJson(key);
  });
  const saves = {};
  keysWithPrefix(SAVE_PREFIX).forEach((key) => {
    saves[key] = readJson(key);
  });
  return {
    app: 'aigameria-console',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    favourites: readJson(FAV_KEY),
    resume: readJson(RESUME_KEY),
    recent,
    keys: readJson(KEYS_KEY),
    padmap: readJson(PADMAP_KEY),
    saves,
  };
}

export function backupFileName() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `aigameria-console-backup-${now.getFullYear()}-${month}-${day}.json`;
}

export function downloadBackup() {
  const name = backupFileName();
  const blob = new Blob([JSON.stringify(collectBackup(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return name;
}

export function applyBackup(raw) {
  if (!isObject(raw) || (raw.app && raw.app !== 'aigameria-console')) {
    return { ok: false, restored: 0, skipped: 0, error: 'That file is not an Aigameria backup.' };
  }
  let restored = 0;
  let skipped = 0;

  const write = (key, text) => {
    try {
      localStorage.setItem(key, text);
      return true;
    } catch (error) {
      skipped += 1;
      return false;
    }
  };

  if (raw.settings !== undefined) {
    if (!isObject(raw.settings)) skipped += 1;
    else {
      Object.entries(SETTING_KEYS).forEach(([name, key]) => {
        if (!Object.prototype.hasOwnProperty.call(raw.settings, name)) return;
        const value = raw.settings[name];
        if (validSetting(name, value)) {
          if (write(key, value)) restored += 1;
        } else skipped += 1;
      });
    }
  }

  if (raw.favourites !== undefined) {
    if (!Array.isArray(raw.favourites)) skipped += 1;
    else {
      const list = [];
      raw.favourites.forEach((item) => {
        if (item && typeof item.platform === 'string' && item.platform && typeof item.gameId === 'string' && item.gameId) {
          list.push({ platform: item.platform, gameId: item.gameId });
        } else skipped += 1;
      });
      if (write(FAV_KEY, JSON.stringify(list))) restored += list.length;
    }
  }

  if (raw.resume !== undefined) {
    if (!isObject(raw.resume)) skipped += 1;
    else {
      const games = {};
      Object.keys(isObject(raw.resume.games) ? raw.resume.games : {}).forEach((id) => {
        const value = raw.resume.games[id];
        if (typeof value === 'string' && value) games[id] = value;
      });
      const clean = {
        console: typeof raw.resume.console === 'string' ? raw.resume.console : null,
        focus: typeof raw.resume.focus === 'string' ? raw.resume.focus : null,
        games,
      };
      if (write(RESUME_KEY, JSON.stringify(clean))) restored += 1;
    }
  }

  if (raw.recent !== undefined) {
    if (!isObject(raw.recent)) skipped += 1;
    else {
      Object.entries(raw.recent).forEach(([platform, list]) => {
        if (!platform || !Array.isArray(list)) {
          skipped += 1;
          return;
        }
        const ids = list.filter((id) => typeof id === 'string' && id);
        if (write(RECENT_PREFIX + platform, JSON.stringify(ids))) restored += 1;
      });
    }
  }

  if (raw.keys !== undefined) {
    if (!isObject(raw.keys)) skipped += 1;
    else {
      const map = {};
      Object.entries(raw.keys).forEach(([action, code]) => {
        if (PLAYER_ACTIONS.includes(action) && typeof code === 'string' && code) map[action] = code;
        else skipped += 1;
      });
      if (Object.keys(map).length && write(KEYS_KEY, JSON.stringify(map))) restored += Object.keys(map).length;
    }
  }

  if (raw.padmap !== undefined) {
    if (!isObject(raw.padmap)) skipped += 1;
    else {
      const all = {};
      Object.entries(raw.padmap).forEach(([padId, map]) => {
        if (!isObject(map)) {
          skipped += 1;
          return;
        }
        const clean = {};
        PAD_ACTIONS.forEach((action) => {
          const value = map[action];
          if (Number.isInteger(value) && value >= 0 && value < 32) clean[action] = value;
        });
        if (Object.keys(clean).length) all[padId] = clean;
        else skipped += 1;
      });
      if (Object.keys(all).length && write(PADMAP_KEY, JSON.stringify(all))) restored += Object.keys(all).length;
    }
  }

  if (raw.saves !== undefined) {
    if (!isObject(raw.saves)) skipped += 1;
    else {
      Object.entries(raw.saves).forEach(([key, value]) => {
        if (!key.startsWith(SAVE_PREFIX) || !isObject(value) || !isObject(value.state) || typeof value.savedAt !== 'number') {
          skipped += 1;
          return;
        }
        if (write(key, JSON.stringify(value))) restored += 1;
      });
    }
  }

  resetMemory();
  return { ok: true, restored, skipped };
}

export function readBackupFile(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ ok: false, restored: 0, skipped: 0, error: 'No file chosen.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = null;
      try {
        parsed = JSON.parse(String(reader.result || ''));
      } catch (error) {
        resolve({ ok: false, restored: 0, skipped: 0, error: 'That file is not valid JSON.' });
        return;
      }
      resolve(applyBackup(parsed));
    };
    reader.onerror = () => resolve({ ok: false, restored: 0, skipped: 0, error: 'That file could not be read.' });
    reader.readAsText(file);
  });
}
