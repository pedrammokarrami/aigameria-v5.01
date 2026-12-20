// The words a genre is shown by.
//
// Genre, developer, publisher, platform and store category are five different
// things: this file only names a genre, and a store category is that same genre
// label — never the game's realm (story, shooter, sports_court), which is the
// coaching room's own grouping, not a shelf a visitor browses.
//
// Every genre token the catalog holds has its own label here, so a shelf never
// prints a machine word ("sports_football_us") as it was stored.

const LABELS = {
  '2d_sandbox': '2D Sandbox',
  '4x_strategy': '4X Strategy',
  action: 'Action',
  action_adventure: 'Action Adventure',
  action_rpg: 'Action RPG',
  arcade: 'Arcade',
  arena_fighter: 'Arena Fighter',
  arena_fps: 'Arena FPS',
  auto_battler: 'Auto Battler',
  battle_royale: 'Battle Royale',
  card_game: 'Card Game',
  casual: 'Casual',
  city_builder: 'City Builder',
  classic_strategy: 'Classic Strategy',
  coop_adventure: 'Co-op Adventure',
  coop_heist: 'Co-op Heist',
  coop_horror: 'Co-op Horror',
  coop_shooter: 'Co-op Shooter',
  crpg: 'CRPG',
  deckbuilder: 'Deckbuilder',
  destruction_shooter: 'Destruction Shooter',
  extraction_shooter: 'Extraction Shooter',
  fantasy_rpg: 'Fantasy RPG',
  fighting: 'Fighting',
  fps: 'FPS',
  grand_strategy: 'Grand Strategy',
  hero_shooter: 'Hero Shooter',
  horror: 'Horror',
  jrpg: 'JRPG',
  kart_racing: 'Kart Racing',
  life_sim: 'Life Sim',
  looter_shooter: 'Looter Shooter',
  martial_arts: 'Martial Arts',
  mecha_action: 'Mecha Action',
  medieval_rpg: 'Medieval RPG',
  metaverse_sandbox: 'Metaverse Sandbox',
  metroidvania: 'Metroidvania',
  mmo: 'MMO',
  mmorpg: 'MMORPG',
  moba: 'MOBA',
  moba_shooter: 'MOBA Shooter',
  mobile_action: 'Mobile Action',
  mobile_competitive: 'Mobile Competitive',
  mobile_moba: 'Mobile MOBA',
  mobile_strategy: 'Mobile Strategy',
  mobile_tactical: 'Mobile Tactical',
  open_world: 'Open World',
  open_world_arpg: 'Open World ARPG',
  open_world_rpg: 'Open World RPG',
  party_royale: 'Party Royale',
  pirate_adventure: 'Pirate Adventure',
  platform_fighter: 'Platform Fighter',
  platformer: 'Platformer',
  poker_roguelike: 'Poker Roguelike',
  psychological_horror: 'Psychological Horror',
  racing: 'Racing',
  racing_sim: 'Racing Sim',
  rhythm: 'Rhythm',
  roguelike: 'Roguelike',
  roguelike_deckbuilder: 'Roguelike Deckbuilder',
  rpg: 'RPG',
  sandbox: 'Sandbox',
  sci_fi_fps: 'Sci-Fi FPS',
  sci_fi_horror: 'Sci-Fi Horror',
  sci_fi_rpg: 'Sci-Fi RPG',
  shooter: 'Shooter',
  simulation: 'Simulation',
  social: 'Social',
  social_deduction: 'Social Deduction',
  soulslike: 'Soulslike',
  space_4x: 'Space 4X',
  space_exploration: 'Space Exploration',
  sports: 'Sports',
  sports_football_us: 'Sports Football (US)',
  sports_golf: 'Sports Golf',
  sports_hockey: 'Sports Hockey',
  sports_wrestling: 'Sports Wrestling',
  survival: 'Survival',
  survival_adventure: 'Survival Adventure',
  survival_crafting: 'Survival Crafting',
  survival_fps: 'Survival FPS',
  survival_horror: 'Survival Horror',
  survival_mmo: 'Survival MMO',
  survival_rpg: 'Survival RPG',
  tactical_fps: 'Tactical FPS',
  tactical_shooter: 'Tactical Shooter',
  turn_based_rpg: 'Turn-Based RPG',
  urban_action_rpg: 'Urban Action RPG',
  vehicle_combat: 'Vehicle Combat',
  viking_survival: 'Viking Survival',
  zombie_shooter: 'Zombie Shooter',
};

const ACRONYMS = ['fps', 'rpg', 'jrpg', 'crpg', 'mmo', 'mmorpg', 'moba', 'rts', '4x', '2d', '3d', 'us', 'fov', 'nba', 'nfl', 'wwe', 'mlb', 'nhl', 'pga', 'f1'];

// A genre as it is shown: the catalog's own label when the genre is known,
// otherwise its words with acronyms kept whole. Empty stays empty.
export function genreLabel(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  const key = text.toLowerCase().replace(/[\s-]+/g, '_');
  if (LABELS[key]) return LABELS[key];
  return text.split(/[_\-\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.includes(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export { LABELS as GENRE_LABELS };
