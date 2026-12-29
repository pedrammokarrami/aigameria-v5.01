/**
 * The setup, as one state machine and nothing else.
 *
 * One question at a time: which language the application speaks, where the game
 * runs, how the picture reaches this device, what to translate into, where the
 * subtitle appears and where the voice is heard. Every option carries its own
 * truth — `works`, `needs setup` or `not possible in a browser` — so the screen
 * never offers something the implementation cannot do, and the platform picked in
 * one stage decides what the later stages may offer.
 *
 * No DOM, no storage, no network: the whole flow is testable on its own.
 */

/** The stages in the order a person walks them; `ready` is the finish. */
export const STAGES = ['language', 'platform', 'connection', 'target', 'subtitle', 'voice', 'ready'];
/** The stages that ask something; the rail counts these. */
export const QUESTIONS = STAGES.slice(0, -1);

/**
 * Every language the world writes (ISO 639-1), each in its own name. English
 * and Persian interface words are written in ./i18n.js; any other language's
 * words are translated by the Aigameria backend the first time it is chosen,
 * and read in English where the backend does not answer.
 */
export const UI_LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'fa', name: 'فارسی' },
  { id: 'aa', name: 'Afar' },
  { id: 'ab', name: 'Аҧсуа' },
  { id: 'ae', name: 'Avestan' },
  { id: 'af', name: 'Afrikaans' },
  { id: 'ak', name: 'Akan' },
  { id: 'am', name: 'አማርኛ' },
  { id: 'an', name: 'Aragonés' },
  { id: 'ar', name: 'العربية' },
  { id: 'as', name: 'অসমীয়া' },
  { id: 'av', name: 'Авар мацӀ' },
  { id: 'ay', name: 'Aymar aru' },
  { id: 'az', name: 'Azərbaycan' },
  { id: 'ba', name: 'Башҡорт теле' },
  { id: 'be', name: 'Беларуская' },
  { id: 'bg', name: 'Български' },
  { id: 'bi', name: 'Bislama' },
  { id: 'bm', name: 'Bamanankan' },
  { id: 'bn', name: 'বাংলা' },
  { id: 'bo', name: 'བོད་སྐད་' },
  { id: 'br', name: 'Brezhoneg' },
  { id: 'bs', name: 'Bosanski' },
  { id: 'ca', name: 'Català' },
  { id: 'ce', name: 'Нохчийн мотт' },
  { id: 'ch', name: 'Chamoru' },
  { id: 'co', name: 'Corsu' },
  { id: 'cr', name: 'ᓀᐦᐃᔭᐍᐏᐣ' },
  { id: 'cs', name: 'Čeština' },
  { id: 'cu', name: 'Словѣньскъ' },
  { id: 'cv', name: 'Чӑваш чӗлхи' },
  { id: 'cy', name: 'Cymraeg' },
  { id: 'da', name: 'Dansk' },
  { id: 'de', name: 'Deutsch' },
  { id: 'dv', name: 'ދިވެހި' },
  { id: 'dz', name: 'རྫོང་ཁ' },
  { id: 'ee', name: 'Eʋegbe' },
  { id: 'el', name: 'Ελληνικά' },
  { id: 'eo', name: 'Esperanto' },
  { id: 'es', name: 'Español' },
  { id: 'et', name: 'Eesti' },
  { id: 'eu', name: 'Euskara' },
  { id: 'ff', name: 'Fulfulde' },
  { id: 'fi', name: 'Suomi' },
  { id: 'fj', name: 'Vosa Vakaviti' },
  { id: 'fo', name: 'Føroyskt' },
  { id: 'fr', name: 'Français' },
  { id: 'fy', name: 'Frysk' },
  { id: 'ga', name: 'Gaeilge' },
  { id: 'gd', name: 'Gàidhlig' },
  { id: 'gl', name: 'Galego' },
  { id: 'gn', name: 'Avañe’ẽ' },
  { id: 'gu', name: 'ગુજરાતી' },
  { id: 'gv', name: 'Gaelg' },
  { id: 'ha', name: 'Hausa' },
  { id: 'he', name: 'עברית' },
  { id: 'hi', name: 'हिन्दी' },
  { id: 'ho', name: 'Hiri Motu' },
  { id: 'hr', name: 'Hrvatski' },
  { id: 'ht', name: 'Kreyòl ayisyen' },
  { id: 'hu', name: 'Magyar' },
  { id: 'hy', name: 'Հայերեն' },
  { id: 'hz', name: 'Otjiherero' },
  { id: 'ia', name: 'Interlingua' },
  { id: 'id', name: 'Bahasa Indonesia' },
  { id: 'ie', name: 'Interlingue' },
  { id: 'ig', name: 'Igbo' },
  { id: 'ii', name: 'ꆈꌠꉙ' },
  { id: 'ik', name: 'Iñupiaq' },
  { id: 'io', name: 'Ido' },
  { id: 'is', name: 'Íslenska' },
  { id: 'it', name: 'Italiano' },
  { id: 'iu', name: 'ᐃᓄᒃᑎᑐᑦ' },
  { id: 'ja', name: '日本語' },
  { id: 'jv', name: 'Basa Jawa' },
  { id: 'ka', name: 'ქართული' },
  { id: 'kg', name: 'Kikongo' },
  { id: 'ki', name: 'Gĩkũyũ' },
  { id: 'kj', name: 'Kuanyama' },
  { id: 'kk', name: 'Қазақ тілі' },
  { id: 'kl', name: 'Kalaallisut' },
  { id: 'km', name: 'ខ្មែរ' },
  { id: 'kn', name: 'ಕನ್ನಡ' },
  { id: 'ko', name: '한국어' },
  { id: 'kr', name: 'Kanuri' },
  { id: 'ks', name: 'कॉशुर' },
  { id: 'ku', name: 'Kurdî' },
  { id: 'kv', name: 'Коми кыв' },
  { id: 'kw', name: 'Kernewek' },
  { id: 'ky', name: 'Кыргызча' },
  { id: 'la', name: 'Latina' },
  { id: 'lb', name: 'Lëtzebuergesch' },
  { id: 'lg', name: 'Luganda' },
  { id: 'li', name: 'Limburgs' },
  { id: 'ln', name: 'Lingála' },
  { id: 'lo', name: 'ລາວ' },
  { id: 'lt', name: 'Lietuvių' },
  { id: 'lu', name: 'Tshiluba' },
  { id: 'lv', name: 'Latviešu' },
  { id: 'mg', name: 'Malagasy' },
  { id: 'mh', name: 'Marshallese' },
  { id: 'mi', name: 'Māori' },
  { id: 'mk', name: 'Македонски' },
  { id: 'ml', name: 'മലയാളം' },
  { id: 'mn', name: 'Монгол' },
  { id: 'mr', name: 'मराठी' },
  { id: 'ms', name: 'Bahasa Melayu' },
  { id: 'mt', name: 'Malti' },
  { id: 'my', name: 'မြန်မာ' },
  { id: 'na', name: 'Naoero' },
  { id: 'nb', name: 'Norsk bokmål' },
  { id: 'nd', name: 'isiNdebele' },
  { id: 'ne', name: 'नेपाली' },
  { id: 'ng', name: 'Owambo' },
  { id: 'nl', name: 'Nederlands' },
  { id: 'nn', name: 'Nynorsk' },
  { id: 'no', name: 'Norsk' },
  { id: 'nr', name: 'isiNdebele' },
  { id: 'nv', name: 'Diné bizaad' },
  { id: 'ny', name: 'ChiCheŵa' },
  { id: 'oc', name: 'Occitan' },
  { id: 'oj', name: 'ᐊᓂᔑᓈᐯᒧᐎᓐ' },
  { id: 'om', name: 'Oromoo' },
  { id: 'or', name: 'ଓଡ଼ିଆ' },
  { id: 'os', name: 'Ирон æвзаг' },
  { id: 'pa', name: 'ਪੰਜਾਬੀ' },
  { id: 'pi', name: 'पालि' },
  { id: 'pl', name: 'Polski' },
  { id: 'ps', name: 'پښتو' },
  { id: 'pt', name: 'Português' },
  { id: 'qu', name: 'Runa Simi' },
  { id: 'rm', name: 'Rumantsch' },
  { id: 'rn', name: 'Ikirundi' },
  { id: 'ro', name: 'Română' },
  { id: 'ru', name: 'Русский' },
  { id: 'rw', name: 'Ikinyarwanda' },
  { id: 'sa', name: 'संस्कृतम्' },
  { id: 'sc', name: 'Sardu' },
  { id: 'sd', name: 'سنڌي' },
  { id: 'se', name: 'Davvisámegiella' },
  { id: 'sg', name: 'Sängö' },
  { id: 'si', name: 'සිංහල' },
  { id: 'sk', name: 'Slovenčina' },
  { id: 'sl', name: 'Slovenščina' },
  { id: 'sm', name: 'Gagana Sāmoa' },
  { id: 'sn', name: 'ChiShona' },
  { id: 'so', name: 'Soomaaliga' },
  { id: 'sq', name: 'Shqip' },
  { id: 'sr', name: 'Српски' },
  { id: 'ss', name: 'SiSwati' },
  { id: 'st', name: 'Sesotho' },
  { id: 'su', name: 'Basa Sunda' },
  { id: 'sv', name: 'Svenska' },
  { id: 'sw', name: 'Kiswahili' },
  { id: 'ta', name: 'தமிழ்' },
  { id: 'te', name: 'తెలుగు' },
  { id: 'tg', name: 'Тоҷикӣ' },
  { id: 'th', name: 'ไทย' },
  { id: 'ti', name: 'ትግርኛ' },
  { id: 'tk', name: 'Türkmençe' },
  { id: 'tl', name: 'Tagalog' },
  { id: 'tn', name: 'Setswana' },
  { id: 'to', name: 'Lea faka-Tonga' },
  { id: 'tr', name: 'Türkçe' },
  { id: 'ts', name: 'Xitsonga' },
  { id: 'tt', name: 'Татарча' },
  { id: 'tw', name: 'Twi' },
  { id: 'ty', name: 'Reo Tahiti' },
  { id: 'ug', name: 'ئۇيغۇرچە' },
  { id: 'uk', name: 'Українська' },
  { id: 'ur', name: 'اردو' },
  { id: 'uz', name: 'Oʻzbek' },
  { id: 've', name: 'Tshivenḓa' },
  { id: 'vi', name: 'Tiếng Việt' },
  { id: 'vo', name: 'Volapük' },
  { id: 'wa', name: 'Walon' },
  { id: 'wo', name: 'Wolof' },
  { id: 'xh', name: 'isiXhosa' },
  { id: 'yi', name: 'ייִדיש' },
  { id: 'yo', name: 'Yorùbá' },
  { id: 'za', name: 'Sawcuengh' },
  { id: 'zh', name: '中文' },
  { id: 'zu', name: 'isiZulu' }
];

/** Where the game runs. The family decides which connection methods apply. */
export const PLATFORMS = [
  { id: 'ps5', key: 'platPs5', family: 'console', short: 'PS5' },
  { id: 'ps4', key: 'platPs4', family: 'console', short: 'PS4' },
  { id: 'xbox', key: 'platXbox', family: 'console', short: 'Xbox' },
  { id: 'switch', key: 'platSwitch', family: 'console', short: 'Switch' },
  { id: 'pc', key: 'platPc', family: 'desktop', short: 'PC' },
  { id: 'mac', key: 'platMac', family: 'desktop', short: 'Mac' },
  { id: 'android', key: 'platAndroid', family: 'mobile', short: 'Android' },
  { id: 'androidtv', key: 'platAndroidTv', family: 'tv', short: 'TV' },
  { id: 'cloud', key: 'platCloud', family: 'cloud', short: 'Cloud' },
  /** The game or video is already on this phone, tablet or computer. */
  { id: 'thisdevice', key: 'platThisDevice', family: 'other', short: '—' },
  { id: 'other', key: 'platOther', family: 'other', short: '—' }
];

/**
 * What the game is translated into. `name` is written in the language itself, so
 * the list reads the same in both interface languages. Persian is the default.
 */
export const TARGETS = [
  { id: 'fa', name: 'فارسی', rtl: true },
  { id: 'ar', name: 'العربية', rtl: true },
  { id: 'es', name: 'Español', rtl: false },
  { id: 'fr', name: 'Français', rtl: false },
  { id: 'de', name: 'Deutsch', rtl: false },
  { id: 'ru', name: 'Русский', rtl: false },
  { id: 'tr', name: 'Türkçe', rtl: false },
  { id: 'it', name: 'Italiano', rtl: false },
  { id: 'pt', name: 'Português', rtl: false },
  { id: 'pt-BR', name: 'Português (Brasil)', rtl: false },
  { id: 'nl', name: 'Nederlands', rtl: false },
  { id: 'pl', name: 'Polski', rtl: false },
  { id: 'uk', name: 'Українська', rtl: false },
  { id: 'ja', name: '日本語', rtl: false },
  { id: 'ko', name: '한국어', rtl: false },
  { id: 'zh', name: '中文', rtl: false },
  { id: 'zh-TW', name: '繁體中文', rtl: false },
  { id: 'hi', name: 'हिन्दी', rtl: false },
  { id: 'bn', name: 'বাংলা', rtl: false },
  { id: 'ur', name: 'اردو', rtl: true },
  { id: 'ta', name: 'தமிழ்', rtl: false },
  { id: 'te', name: 'తెలుగు', rtl: false },
  { id: 'mr', name: 'मराठी', rtl: false },
  { id: 'gu', name: 'ગુજરાતી', rtl: false },
  { id: 'pa', name: 'ਪੰਜਾਬੀ', rtl: false },
  { id: 'kn', name: 'ಕನ್ನಡ', rtl: false },
  { id: 'id', name: 'Bahasa Indonesia', rtl: false },
  { id: 'ms', name: 'Bahasa Melayu', rtl: false },
  { id: 'vi', name: 'Tiếng Việt', rtl: false },
  { id: 'th', name: 'ไทย', rtl: false },
  { id: 'fil', name: 'Filipino', rtl: false },
  { id: 'sw', name: 'Kiswahili', rtl: false },
  { id: 'he', name: 'עברית', rtl: true },
  { id: 'cs', name: 'Čeština', rtl: false },
  { id: 'sk', name: 'Slovenčina', rtl: false },
  { id: 'hu', name: 'Magyar', rtl: false },
  { id: 'ro', name: 'Română', rtl: false },
  { id: 'el', name: 'Ελληνικά', rtl: false },
  { id: 'bg', name: 'Български', rtl: false },
  { id: 'sr', name: 'Српски', rtl: false },
  { id: 'hr', name: 'Hrvatski', rtl: false },
  { id: 'sl', name: 'Slovenščina', rtl: false },
  { id: 'sv', name: 'Svenska', rtl: false },
  { id: 'nb', name: 'Norsk bokmål', rtl: false },
  { id: 'da', name: 'Dansk', rtl: false },
  { id: 'fi', name: 'Suomi', rtl: false },
  { id: 'az', name: 'Azərbaycan', rtl: false },
  { id: 'uz', name: 'Oʻzbekcha', rtl: false },
  { id: 'lt', name: 'Lietuvių', rtl: false },
  { id: 'sq', name: 'Shqip', rtl: false }
];

export const TARGET_IDS = TARGETS.map((target) => target.id);

const RTL = new Set(['fa', 'ar', 'he', 'ur', 'ps', 'sd', 'yi', 'dv', 'ku']);

/** The writing direction of one target language, never of the interface. */
export function targetDir(id) {
  return RTL.has(id) ? 'rtl' : 'ltr';
}

/**
 * How the picture can reach this page. `families` limits the row to the platforms
 * that can plausibly do it; `needs` is the browser API the row depends on, and a
 * row without it is unavailable, not merely unset. `noteKey` is what the row says
 * for the platform picked, so a console never reads a desktop sentence.
 */
const CONNECTIONS = [
  {
    id: 'screen',
    key: 'connScreen',
    families: ['console', 'desktop', 'mobile', 'tv', 'cloud', 'other'],
    needs: 'displayMedia',
    missingKey: 'connNoScreen',
    noteKey: {
      console: 'connScreenConsole',
      desktop: 'connScreenDesktop',
      mobile: 'connScreenMobile',
      tv: 'connScreenTv',
      cloud: 'connScreenCloud',
      other: 'connScreenOther'
    }
  },
  {
    id: 'shot',
    key: 'connShot',
    families: ['console', 'desktop', 'mobile', 'tv', 'cloud', 'other'],
    needs: 'images',
    missingKey: 'connNoImages',
    noteKey: {
      console: 'connShotConsole',
      desktop: 'connShot',
      mobile: 'connShot',
      tv: 'connShotTv',
      cloud: 'connShot',
      other: 'connShot'
    }
  },
  {
    id: 'camera',
    key: 'connCamera',
    families: ['console', 'desktop', 'mobile', 'tv', 'cloud', 'other'],
    needs: 'camera',
    missingKey: 'connNoCamera',
    noteKey: 'connCameraNote'
  },
  {
    id: 'captureCard',
    key: 'connCaptureCard',
    families: ['console', 'desktop', 'tv'],
    needs: 'camera',
    missingKey: 'connNoCamera',
    noteKey: 'connCaptureCardNote'
  },
  {
    id: 'consoleLink',
    key: 'connConsoleLink',
    families: ['console', 'tv'],
    base: 'unavailable',
    noteKey: 'connConsoleLinkNote'
  },
  {
    id: 'psn',
    key: 'connPsn',
    families: ['console'],
    base: 'unavailable',
    noteKey: 'connPsnNote'
  }
];

/** Where one option row stands: usable now, usable after setup, or never. */
const STATE = { works: 'works', setup: 'setup', unavailable: 'unavailable' };

/**
 * One row the screen draws: `name` is a label written the same in both
 * languages (a brand, a language's own name), `key` is one that is translated.
 */
const row = (option, status, noteKey) => ({
  id: option.id,
  name: option.name || null,
  key: option.key || null,
  status,
  noteKey: noteKey || null,
  selectable: status !== STATE.unavailable
});

const familyOf = (setup) => PLATFORMS.find((platform) => platform.id === setup.platform)?.family || 'other';

const usable = (rows, id) => rows.find((option) => option.id === id && option.selectable) || null;

/**
 * Which connection methods apply to the platform picked, each with the truth of
 * this device: a method whose browser API is missing is unavailable and says so.
 */
export function connections(setup = {}, env = {}) {
  const family = familyOf(setup);
  return CONNECTIONS.filter((option) => option.families.includes(family)).map((option) => {
    if (option.base === STATE.unavailable) return row(option, STATE.unavailable, option.noteKey);
    if (option.needs && !env[option.needs]) return row(option, STATE.unavailable, option.missingKey);
    const note = typeof option.noteKey === 'string' ? option.noteKey : option.noteKey[family];
    return row(option, STATE.works, note);
  });
}

/** Where the subtitle can appear; a TV works when this screen is mirrored to it. */
export function subtitles(env = {}) {
  const rows = [
    { id: 'screen', key: 'outScreen', noteKey: 'outScreenNote', base: STATE.works },
    { id: 'second', key: 'outSecond', noteKey: 'outSecondNote', base: STATE.works, needs: 'broadcast', missingKey: 'outSecondSetup' },
    { id: 'tv', key: 'outTv', noteKey: 'outTvNote', base: STATE.works },
    { id: 'relay', key: 'outRelay', noteKey: 'outRelayNote', base: STATE.works, needs: 'relay', missingKey: 'outRelayMissing' }
  ];
  return rows.map((option) => {
    if (option.base === STATE.unavailable) return row(option, STATE.unavailable, option.noteKey);
    if (option.needs && !env[option.needs]) return row(option, STATE.setup, option.missingKey);
    return row(option, STATE.works, option.noteKey);
  });
}

/**
 * Where the translated voice is heard. `speech` means a voice for the target is
 * installed here or a voice server address is set; without either the row is still
 * selectable and asks for a voice, which the live screen reports honestly.
 */
export function voices(env = {}) {
  const rows = [
    { id: 'off', key: 'voiceOff', noteKey: 'voiceOffNote', base: STATE.works },
    { id: 'device', key: 'voiceDevice', noteKey: 'voiceDeviceNote', base: STATE.works, needs: 'speech', missingKey: 'voiceDeviceSetup' },
    { id: 'headphones', key: 'voiceHeadphones', noteKey: 'voiceHeadphonesNote', base: STATE.works, needs: 'speech', missingKey: 'voiceDeviceSetup' },
    { id: 'tv', key: 'voiceTv', noteKey: 'voiceTvNote', base: STATE.works, needs: 'relay', missingKey: 'voiceTvSetup' },
    { id: 'other', key: 'voiceOther', noteKey: 'voiceOtherNote', base: STATE.unavailable }
  ];
  return rows.map((option) => {
    if (option.base === STATE.unavailable) return row(option, STATE.unavailable, option.noteKey);
    if (option.needs && !env[option.needs]) return row(option, STATE.setup, option.missingKey);
    return row(option, STATE.works, option.noteKey);
  });
}

/** Every option row of one stage, in the order the screen lists them. */
export function options(stage, setup = {}, env = {}) {
  if (stage === 'language') return UI_LANGUAGES.map((option) => row(option, STATE.works, null));
  if (stage === 'platform') return PLATFORMS.map((platform) => row(platform, STATE.works, null));
  if (stage === 'connection') return connections(setup, env);
  if (stage === 'target') return TARGETS.map((target) => row(target, STATE.works, null));
  if (stage === 'subtitle') return subtitles(env);
  if (stage === 'voice') return voices(env);
  return [];
}

/** The value a stage holds today, or null while it is unanswered. */
export function valueOf(stage, setup = {}) {
  if (stage === 'language') return setup.lang || 'en';
  return setup[stage] || null;
}

/** One choice, applied: a new platform clears a connection the new one forbids. */
export function applyChoice(setup, stage, id, env = {}) {
  if (stage === 'language') return normalizeSetup({ ...setup, lang: id }, env);
  if (stage === 'platform') return normalizeSetup({ ...setup, platform: id, connection: null }, env);
  if (stage === 'connection') {
    const chosen = usable(connections(setup, env), id);
    return normalizeSetup({ ...setup, connection: chosen ? chosen.id : null }, env);
  }
  if (stage === 'subtitle' || stage === 'voice') return normalizeSetup({ ...setup, [stage]: id }, env);
  return normalizeSetup({ ...setup, [stage]: id }, env);
}

/** The stage after this one, or `ready` after the last question. */
export function nextStage(stage) {
  const index = STAGES.indexOf(stage);
  return index === -1 ? 'language' : STAGES[Math.min(STAGES.length - 1, index + 1)];
}

/** The stage before this one; the first question has no way back. */
export function previousStage(stage) {
  const index = STAGES.indexOf(stage);
  return index <= 0 ? STAGES[0] : STAGES[index - 1];
}

/** The first question nobody has answered, so a returning person resumes there. */
export function firstMissing(setup = {}, env = {}) {
  if (!PLATFORMS.some((platform) => platform.id === setup.platform)) return 'platform';
  if (!usable(connections(setup, env), setup.connection)) return 'connection';
  if (!TARGET_IDS.includes(setup.target)) return 'target';
  if (!usable(subtitles(env), setup.subtitle)) return 'subtitle';
  if (!usable(voices(env), setup.voice)) return 'voice';
  return 'ready';
}

/** True when every question is answered, so the live screen can start. */
export function isReady(setup = {}, env = {}) {
  return firstMissing(setup, env) === 'ready';
}

/** How many questions are answered, for the rail at the top. */
export function answered(setup = {}, env = {}) {
  let count = 1; // the interface language always has a value
  if (PLATFORMS.some((platform) => platform.id === setup.platform)) count += 1;
  if (usable(connections(setup, env), setup.connection)) count += 1;
  if (TARGET_IDS.includes(setup.target)) count += 1;
  if (usable(subtitles(env), setup.subtitle)) count += 1;
  if (usable(voices(env), setup.voice)) count += 1;
  return Math.min(count, QUESTIONS.length);
}

/** The six answers as the rows a confirmation screen shows. */
export function summary(setup = {}, env = {}) {
  const platform = PLATFORMS.find((option) => option.id === setup.platform) || null;
  const connection = usable(connections(setup, env), setup.connection);
  const target = TARGETS.find((option) => option.id === setup.target) || null;
  const subtitle = usable(subtitles(env), setup.subtitle);
  const voice = usable(voices(env), setup.voice);
  return { platform, connection, target, subtitle, voice };
}

/** An empty setup: English, nothing chosen yet, and Persian as the target. */
export function createSetup(overrides = {}) {
  return normalizeSetup(overrides);
}

/**
 * Reads a stored or hand-made setup and keeps only what this build can honour:
 * an unknown platform, a method the platform forbids and a destination that does
 * not work are dropped rather than carried into the live screen.
 */
export function normalizeSetup(raw = {}, env = {}) {
  const setup = { lang: 'en', platform: null, connection: null, target: null, subtitle: null, voice: 'off' };
  if (UI_LANGUAGES.some((language) => language.id === raw.lang)) setup.lang = raw.lang;
  if (PLATFORMS.some((platform) => platform.id === raw.platform)) setup.platform = raw.platform;
  if (TARGET_IDS.includes(raw.target)) setup.target = raw.target;
  const subtitle = usable(subtitles(env), raw.subtitle);
  setup.subtitle = subtitle ? subtitle.id : null;
  if (usable(voices(env), raw.voice)) setup.voice = raw.voice;
  const connection = usable(connections(setup, env), raw.connection);
  setup.connection = connection ? connection.id : null;
  return setup;
}

/** The old build's keys (v2) mapped onto the questions this build asks. */
const LEGACY_SOURCE = { playstation: 'ps5', xbox: 'xbox', camera: 'other' };
const LEGACY_DEVICE = { tv: 'tv', monitor: 'screen' };

/**
 * The setup a returning user already made in the previous build, carried over
 * instead of asking everything again: their platform, their Persian target, their
 * subtitle screen and their dubbing choice survive; the connection is the one new
 * question, because this build reaches the picture differently.
 */
export function migrateLegacy(raw = {}, env = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const subtitle = LEGACY_DEVICE[raw.device] || (raw.output === 'tv' || raw.output === 'both' ? 'tv' : 'screen');
  return normalizeSetup(
    {
      lang: 'en',
      platform: LEGACY_SOURCE[raw.source] || null,
      connection: null,
      target: 'fa',
      subtitle,
      voice: raw.dub ? 'device' : 'off'
    },
    env
  );
}
