// The XMB's categories and their items. Game is the only category whose
// items are real games, and they are the PS3's own library; the rest are
// the shell a Cross Media Bar is made of.

// The XMB takes its colour from the month, as the console's did.
export const MONTH_HUES = [78, 196, 170, 132, 96, 44, 24, 280, 212, 20, 188, 228];

export function buildCategories(games) {
  return [
    { id: 'users', label: 'Users', glyph: 'users', items: [{ id: 'user-aigameria', label: 'Aigameria', glyph: 'user' }] },
    {
      id: 'settings',
      label: 'Settings',
      glyph: 'settings',
      items: [
        { id: 'settings-display', label: 'Display Settings', glyph: 'display' },
        { id: 'settings-sound', label: 'Sound Settings', glyph: 'music' },
        { id: 'settings-system', label: 'System Settings', glyph: 'settings' },
      ],
    },
    { id: 'photo', label: 'Photo', glyph: 'photo', items: [{ id: 'photo-album', label: 'Photo Album', glyph: 'photo' }] },
    { id: 'music', label: 'Music', glyph: 'music', items: [{ id: 'music-library', label: 'Music Library', glyph: 'music' }] },
    { id: 'video', label: 'Video', glyph: 'video', items: [{ id: 'video-library', label: 'Video Library', glyph: 'video' }] },
    {
      id: 'game',
      label: 'Game',
      glyph: 'game',
      items: [
        { id: 'game-search', label: 'Search', glyph: 'search', search: true },
        ...games.map((game) => ({ id: game.id, label: game.title, game })),
      ],
    },
    { id: 'network', label: 'Network', glyph: 'network', items: [{ id: 'network-browser', label: 'Internet Browser', glyph: 'network' }] },
    { id: 'psn', label: 'PlayStation Network', glyph: 'psn', items: [{ id: 'psn-store', label: 'PlayStation Store', glyph: 'psn' }] },
    { id: 'friends', label: 'Friends', glyph: 'friends', items: [{ id: 'friends-list', label: 'Friends List', glyph: 'users' }] },
  ];
}
