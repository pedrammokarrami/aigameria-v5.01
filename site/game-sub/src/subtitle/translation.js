/**
 * Context-aware gaming translation polish.
 *
 * The backend keyless chain translates the sentence, but a game line often
 * carries a different sense from general text ("Reload" is the magazine, not the
 * webpage). The page knows the game, the previous line and the next cue, so the
 * real backend answer is corrected with a small deterministic gaming glossary.
 * Nothing here invents a translation on its own: a rule only rewrites wording
 * the backend produced when the source and its context call for the gaming
 * sense. Pure functions: no DOM, no network, no storage.
 */

export const GAMING_GLOSSARY = [
  {
    term: 'reload',
    senses: {
      weapon: { fa: 'خشاب را عوض کن', note: 'reload a magazine / weapon' },
      page: { fa: 'بارگذاری مجدد', note: 'reload a page when the source names a page/browser' },
    },
  },
  {
    term: 'fire',
    senses: {
      weapon: { fa: 'شلیک', note: 'fire a weapon; burning fire keeps آتش' },
    },
  },
  {
    term: 'shoot',
    senses: {
      weapon: { fa: 'شلیک کردن', note: 'shoot a weapon; camera photos keep عکس گرفتن' },
    },
  },
  { term: 'cover', senses: { combat: { fa: 'سنگر', note: 'take cover in combat; book/album cover keeps جلد' } } },
  { term: 'down', senses: { combat: { fa: 'از پا درآمده', note: 'enemy down; direction down keeps پایین' } } },
  { term: 'charge', senses: { combat: { fa: 'حمله', note: 'charge the enemy; charging a phone keeps شارژ' } } },
  {
    term: 'save',
    senses: {
      game: { fa: 'ذخیره', note: 'save a game/progress' },
      rescue: { fa: 'نجات', note: 'save a person/city' },
    },
  },
  { term: 'kill', senses: { weapon: { fa: 'کشتن', note: 'kill in combat' } } },
  { term: 'target', senses: { combat: { fa: 'هدف', note: 'aim at a target; destination keeps مقصد' } } },
  { term: 'switch', senses: { game: { fa: 'عوض کن', note: 'switch weapon/character; electrical switch keeps کلید' } } },
];

const GAME_WORDS =
  /(?:gun|pistol|rifle|shotgun|smg|weapon|ammo|magazine|clip|bullet|shoot|fire|enemy|target|cover|reload|battle|fight|wave|boss|soldier|health|shield|ability|dash|melee)/i;

export function normalizeGamingPunctuation(value) {
  return String(value ?? '')
    .replace(/\s+([،.!؟:;])/g, '$1')
    .replace(/؟\?+/g, '؟')
    .replace(/\?؟+/g, '؟')
    .replace(/([،.!؟])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function has(source, words) {
  return words.test(source);
}

/**
 * Corrects the backend's line for the gaming sense the source and its
 * neighbours point at. `context` is `{ target, game, previous, next }`.
 */
export function contextualizeTranslation(source, translated, context = {}) {
  let text = normalizeGamingPunctuation(translated);
  if (!text) return text;
  const target = String(context.target || 'fa').toLowerCase();
  if (target !== 'fa' && !target.startsWith('fa-')) return text;

  const src = String(source || '');
  const previous = String(context.previous || '');
  const next = String(context.next || '');
  const near = `${src} ${previous} ${next}`;
  const lower = src.toLowerCase();
  const nearLower = near.toLowerCase();
  const combat = has(nearLower, GAME_WORDS);

  if (/\breload(?:ing|ed|s)?\b/i.test(src)) {
    const page = /\b(?:page|browser|tab|window|site|website|app)\b/i.test(lower);
    if (!page) {
      text = text
        .replace(/دوباره\s+(?:بارگذاری|بارگیری)(?:\s+کنید)?/g, 'خشاب را عوض کن')
        .replace(/(?:بارگذاری|بارگیری)\s+مجدد/g, 'خشاب را عوض کن')
        .replace(/(?:بارگذاری|بارگیری)(?:\s+کنید)?/g, 'خشاب را عوض کن');
      if (!/خشاب/.test(text) && /\breload\b/i.test(lower)) {
        text = text.replace(/(?:دوباره\s+)?(?:بارگذاری|بارگیری)(?:\s+کنید)?/i, 'خشاب را عوض کن');
      }
    } else if (/خشاب/.test(text)) {
      text = text.replace(/خشاب(?:\s+را\s+عوض\s+کن)?/g, 'بارگذاری مجدد');
    }
  }

  if (/\bfire\b/i.test(src) && !/\b(?:campfire|fireplace|firewood|on fire|fire department|fire truck|fire alarm|fire exit)\b/i.test(lower)) {
    if (combat || /\b(?:shoot|gun|pistol|rifle|weapon|enemy|target|open fire)\b/i.test(lower)) {
      text = text
        .replace(/(?:آتش\s+گشودن|آتش\s+گشایید)/g, 'شلیک کردن')
        .replace(/(?<![\u0600-\u06FF])آتش(?=[\s!.,،؟]|$)/g, 'شلیک');
    }
  }

  if (/\bshoot(?:ing|s)?\b/i.test(src)) {
    if (!/\b(?:photo|camera|picture|film|movie|scene|video)\b/i.test(lower)) {
      text = text.replace(/عکس\s+گرفتن|عکس\s+بگیر|فیلم\s+گرفتن/g, 'شلیک کردن');
    }
  }

  if (/\bcover\b/i.test(src) && !/\b(?:book|album|art|letter|insurance|song|magazine cover)\b/i.test(lower)) {
    if (/\b(?:take|stay|get|behind|enemy|shoot|fire|cover me|under)\b/i.test(nearLower) || combat) {
      text = text.replace(/پوشش|جلد|کاور/g, 'سنگر');
    }
  }

  if (/\bdown\b/i.test(src)) {
    const direction = /\b(?:stairs|road|street|down\s+the|go\s+down|put\s+down|calm\s+down|slow\s+down|sit\s+down|lie\s+down)\b/i.test(lower);
    if (!direction && /\b(?:enemy|target|man|knock|take\s+\w+\s+down|is\s+down|are\s+down|down\s*!|goes\s+down)\b/i.test(lower)) {
      text = text.replace(/پایین/g, 'از پا درآمده').replace(/زمین(?=[!.،؟]?$)/g, 'از پا درآمده');
    }
  }

  if (/\bcharge\b/i.test(src)) {
    if (/\b(?:enemy|attack|battle|fight|bull|rush|charge\s+the)\b/i.test(lower)) {
      text = text.replace(/شارژ/g, 'حمله');
    } else if (/\b(?:phone|battery|power|beacon|ability|energy|charging station)\b/i.test(lower)) {
      text = text.replace(/حمله/g, 'شارژ');
    }
  }

  if (/\bsave\b/i.test(src)) {
    const saveGame = /\b(?:game|progress|slot|point|file|data|checkpoint|state)\b/i.test(lower);
    if (saveGame) {
      text = text.replace(/نجات/g, 'ذخیره');
    } else if (/\b(?:him|her|them|us|me|city|world|everyone|girl|boy|people|yourself|himself|herself)\b/i.test(lower)) {
      text = text.replace(/ذخیره/g, 'نجات');
    }
  }

  if (/\bkill/i.test(src)) {
    text = text.replace(/قتل|کشتار/g, 'کشتن');
  }

  if (/\btarget\b/i.test(src) && (combat || /\b(?:enemy|aim|lock|shoot|hit|destroy)\b/i.test(lower))) {
    text = text.replace(/مقصد/g, 'هدف');
  }

  if (/\bswitch\b/i.test(src) && (combat || /\b(?:weapon|gun|character|hero|team|to|weapons|loadout|mode|view|target)\b/i.test(lower))) {
    text = text.replace(/کلید|سوئیچ/g, 'عوض کن');
  }

  // Word order the keyless engines commonly invert for these short game orders.
  if (/\bfire\s+at\s+(?:the\s+)?[^.!?]+/i.test(src)) {
    text = text.replace(/^(?:شلیک|آتش)\s+در\s+(.+?)([.!؟]?)$/u, (match, target, end) => `به ${target} شلیک کن${end || '!'}`);
  }
  if (/\bshoot\s+(?:the\s+|a\s+|an\s+)?[^.!?]+/i.test(src)) {
    text = text.replace(/^شلیک\s+به\s+(.+?)([.!؟]?)$/u, (match, target, end) => `به ${target} شلیک کن${end || '!'}`);
  }
  if (/\bcharge\s+(?:the\s+|a\s+|an\s+)?[^.!?]+/i.test(src)) {
    text = text.replace(/^(.+?)\s+را\s+(?:شارژ|حمله)\s+کنید\s*([.!؟]?)$/u, (match, target, end) => `به ${target} حمله کنید${end || '!'}`);
  }

  return normalizeGamingPunctuation(text);
}

/** The context object sent with a subtitle line: game, previous and next cues. */
export function translationContext({ game = '', previous = '', next = '', target = 'fa' } = {}) {
  return {
    target: String(target || 'fa'),
    game: String(game || ''),
    previous: String(previous || ''),
    next: String(next || ''),
  };
}
