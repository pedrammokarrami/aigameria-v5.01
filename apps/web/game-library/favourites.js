// Favourite games, kept in localStorage with the newest first, and the
// helpers that paint the Favourite toggle inside every console's details
// card. The wall reads the same list for its Favourites card and search.

const KEY = 'aigameria.console.favourites';
const LIMIT = 60;

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.platform === 'string' && typeof item.gameId === 'string'
    );
  } catch (error) {
    return [];
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, LIMIT)));
  } catch (error) {
    /* private mode: favourites simply do not persist */
  }
}

// [{ platform, gameId }], most recently favourited first.
export function favouriteList() {
  return readAll();
}

export function isFavourite(platform, gameId) {
  if (!platform || !gameId) return false;
  return readAll().some((item) => item.platform === platform && item.gameId === gameId);
}

export function toggleFavourite(platform, gameId) {
  if (!platform || !gameId) return false;
  const list = readAll();
  const index = list.findIndex((item) => item.platform === platform && item.gameId === gameId);
  if (index >= 0) {
    list.splice(index, 1);
    writeAll(list);
    return false;
  }
  list.unshift({ platform, gameId });
  writeAll(list);
  return true;
}

export function favouriteLabel() {
  return 'Favourite';
}

export function paintFavouriteButton(button, platform, gameId) {
  if (!button) return;
  const on = isFavourite(platform, gameId);
  button.dataset.platform = platform || '';
  button.dataset.game = gameId || '';
  button.textContent = favouriteLabel();
  button.setAttribute('aria-pressed', String(on));
  button.classList.toggle('is-fav', on);
}

// Paints the Favourite button of a details card for the game it shows.
export function paintFavourite(scope, platform, gameId) {
  if (!scope || typeof scope.querySelector !== 'function') return;
  paintFavouriteButton(scope.querySelector('[data-act="fav"], [data-ck="fav"]'), platform, gameId);
}

// Toggles the favourite of the game the button was painted for.
export function toggleFavouriteButton(button) {
  if (!button) return false;
  const platform = button.dataset.platform || '';
  const gameId = button.dataset.game || '';
  if (!platform || !gameId) return false;
  const on = toggleFavourite(platform, gameId);
  paintFavouriteButton(button, platform, gameId);
  return on;
}
