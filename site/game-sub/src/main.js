/**
 * Game Sub: one question at a time, then the live translator.
 *
 * The same page as petrosub, served by Aigameria itself at /game-sub/ and
 * connected to the independent Aigameria backend: every line is translated by
 * that service (`POST /aigameria-ai/api/v1/translate`) and spoken by its own
 * voice (`POST /aigameria-ai/api/v1/say`), and the game list is the site's own
 * archive (`GET /api/v1/games`). No public translation site is called here and
 * no game or line is hard-coded.
 *
 * The first run is one continuous page: language, platform, connection, target
 * language, subtitle, voice, and then "You're ready" — never a dashboard, never
 * two questions at once. This file holds the page, the sheet and the services it
 * calls; what each answer allows lives in ./flow.js, and the live screen and its
 * display window live in ./subtitle/panel.js.
 */
import { loadGames } from './data.js';
import { startField } from './particles.js';
import { ICONS } from './icons.js';
import { qrSvg } from './qr.js';
import {
  setLang,
  t,
  applyTranslations,
  langDir,
  hasWords,
  englishWords,
  adoptWords,
  restoreWords
} from './i18n.js';
import { installHint } from './device.js';
import {
  QUESTIONS,
  PLATFORMS,
  TARGETS,
  normalizeSetup,
  applyChoice,
  options as stageOptions,
  valueOf,
  nextStage,
  previousStage,
  firstMissing,
  isReady,
  answered,
  summary,
  migrateLegacy
} from './flow.js';
import { cameraSupport, displaySupport, imageSupport, videoInputs } from './subtitle/capture.js';
import { createMemory } from './subtitle/memory.js';
import { createEvents, createUsage } from './subtitle/events.js';
import { createVocab } from './subtitle/vocab.js';
import { describeCapabilities } from './subtitle/capabilities.js';
import { mountLive, mountDisplay, TEXT_LANGUAGES } from './subtitle/panel.js';
import { createMusic } from './sound.js';

const KEY = 'petrosub.v3';
const LEGACY_KEY = 'petrosub.v2';
const SUB_SCALE = { min: 1, max: 10 };
/** The three old size presets, read as the 1..10 scale they now mean. */
const LEGACY_SIZE = { s: 3, m: 5, l: 7 };
const SUB_COLORS = ['#ffffff', '#ffe066', '#7cffb2', '#7ee3ff', '#ffb3d9', '#ffb86b'];
const clampInt = (value, min, max, fallback) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const ASK = {
  language: 'askLanguage',
  platform: 'askPlatform',
  connection: 'askConnection',
  target: 'askTarget',
  subtitle: 'askSubtitle',
  voice: 'askVoice'
};
const HINT = {
  language: 'hintLanguage',
  platform: 'hintPlatform',
  connection: 'hintConnection',
  target: 'hintTarget',
  subtitle: 'hintSubtitle',
  voice: 'hintVoice'
};
/** The Max Payne 1 style main menu: seven items, every one a real door. */
const MENU = [
  { action: 'start', key: 'menuStart', note: 'menuNoteStart' },
  { action: 'share', key: 'menuShare', note: 'menuNoteShare' },
  { action: 'shot', key: 'menuShot', note: 'menuNoteShot' },
  { action: 'type', key: 'menuType', note: 'menuNoteType' },
  { action: 'history', key: 'menuHistory', note: 'menuNoteHistory' },
  { action: 'options', key: 'menuOptions', note: 'menuNoteOptions' },
  { action: 'exit', key: 'menuExit', note: 'menuNoteExit' }
];
const OPTIONS_MENU = [
  { action: 'display', key: 'optionsDisplay', note: 'optionsNoteDisplay' },
  { action: 'settings', key: 'optionsSettings', note: 'optionsNoteSettings' },
  { action: 'menu', key: 'optionsBack', note: 'optionsNoteBack' }
];
/** The three ways into Game Sub, in the order the start screen shows them. */
const INTENTS = [
  { id: 'tv', key: 'goalTv', note: 'goalTvNote' },
  { id: 'device', key: 'goalHere', note: 'goalHereNote' },
  { id: 'try', key: 'goalDemo', note: 'goalDemoNote' }
];
/** The TV app's rolling release and the TV page: the two routes onto a television. */
const TV_APK =
  'https://github.com/pedrammokarrami/game-sub-tv/releases/download/tv-latest/aigameria-gamesub-tv.apk';
const TV_PAGE = 'https://aigameria.com/game-sub/tv/';
const OCR_KEY = {
  eng: 'ocrEng',
  jpn: 'ocrJpn',
  kor: 'ocrKor',
  chi_sim: 'ocrChi',
  rus: 'ocrRus',
  ara: 'ocrAra',
  fas: 'ocrFas',
  deu: 'ocrDeu',
  fra: 'ocrFra',
  spa: 'ocrSpa'
};
/** The language the OCR engine read, as a translation source. */
const OCR_ISO = { eng: 'en', jpn: 'ja', kor: 'ko', chi_sim: 'zh', rus: 'ru', ara: 'ar', fas: 'fa', deu: 'de', fra: 'fr', spa: 'es' };
/* The independent Aigameria backend: same-origin on the site itself, and the
   site's own address anywhere else (a host page may also name one first). */
const SITE_ORIGIN = 'https://aigameria.com';
const SUBTITLE_API = '/aigameria-ai/api/v1';

/* The network relay is this site's own service; its health check decides whether
   the "another device" row of the setup is offered as working. */
let relayReady = false;
if (typeof fetch === 'function') {
  fetch('/ws/gamesub/health', { headers: { accept: 'application/json' } })
    .then((answer) => (answer.ok ? answer.json() : null))
    .then((body) => {
      if (body && body.ok) relayReady = true;
    })
    .catch(() => {
      /* no relay: the same-browser window and screen mirroring still work */
    });
}

const PREF_DEFAULTS = {
  ocr: 'eng',
  scale: 5,
  color: '#ffffff',
  bg: 'dim',
  lines: 2,
  hold: 3,
  dim: false,
  quality: '720',
  cameraDevice: '',
  mode: 'subtitle',
  choices: false,
  voiceGender: 'auto',
  voiceA: '',
  voiceB: '',
  apiKey: '',
  rois: {},
  game: '',
  volume: 0.5,
  sound: true
};
/* The games the server's own archive holds; filled by loadGameList(), never
   written in this file. `ready` is false until the server has answered. */
let GAMES = [];
let gamesState = { ready: false, error: null, total: 0 };

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

/**
 * What this device really gives, read again at every decision so a phone that
 * goes offline or a browser without screen capture is told the truth at once.
 */
function env() {
  return {
    displayMedia: displaySupport().ok,
    camera: cameraSupport().ok,
    images: imageSupport().ok,
    broadcast: typeof BroadcastChannel === 'function',
    relay: relayReady,
    // The Aigameria backend speaks any target language when it is reachable;
    // with no network only a voice installed on this device can.
    speech: navigator.onLine !== false || hasVoice(),
    online: navigator.onLine !== false
  };
}

function hasVoice() {
  if (!('speechSynthesis' in window)) return false;
  const target = state.setup.target || 'fa';
  return speechSynthesis
    .getVoices()
    .some((voice) => voice.lang && voice.lang.toLowerCase().startsWith(target));
}

/** Reads what the previous build stored, so nobody answers the same question twice. */
function readStored() {
  let fresh = null;
  try {
    fresh = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch (error) {
    fresh = null;
  }
  if (fresh && typeof fresh === 'object') {
    return {
      setup: normalizeSetup(fresh.setup || {}, env()),
      prefs: {
        ...PREF_DEFAULTS,
        ...(fresh.prefs || {}),
        ocr: pick(fresh.prefs?.ocr, TEXT_LANGUAGES.map((l) => l.id), PREF_DEFAULTS.ocr),
        scale: clampInt(
          fresh.prefs?.scale ?? LEGACY_SIZE[fresh.prefs?.size],
          SUB_SCALE.min,
          SUB_SCALE.max,
          PREF_DEFAULTS.scale
        ),
        color: /^#[0-9a-fA-F]{6}$/.test(String(fresh.prefs?.color || '')) ? String(fresh.prefs.color) : PREF_DEFAULTS.color,
        bg: pick(fresh.prefs?.bg, ['none', 'dim', 'solid'], PREF_DEFAULTS.bg),
        lines: clampInt(fresh.prefs?.lines, 1, 3, PREF_DEFAULTS.lines),
        hold: clampInt(fresh.prefs?.hold, 1, 6, PREF_DEFAULTS.hold),
        dim: fresh.prefs?.dim === true,
        quality: pick(String(fresh.prefs?.quality || ''), ['720', '1080'], PREF_DEFAULTS.quality),
        cameraDevice: typeof fresh.prefs?.cameraDevice === 'string' ? fresh.prefs.cameraDevice : '',
        mode: pick(fresh.prefs?.mode, ['subtitle', 'screen'], PREF_DEFAULTS.mode),
        choices: fresh.prefs?.choices === true,
        voiceGender: pick(fresh.prefs?.voiceGender, ['auto', 'female', 'male'], PREF_DEFAULTS.voiceGender),
        voiceA: typeof fresh.prefs?.voiceA === 'string' ? fresh.prefs.voiceA : '',
        voiceB: typeof fresh.prefs?.voiceB === 'string' ? fresh.prefs.voiceB : '',
        apiKey: typeof fresh.prefs?.apiKey === 'string' ? fresh.prefs.apiKey.slice(0, 200) : '',
        rois: fresh.prefs?.rois && typeof fresh.prefs.rois === 'object' ? fresh.prefs.rois : {}
      }
    };
  }
  let old = null;
  try {
    old = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
  } catch (error) {
    old = null;
  }
  if (!old || typeof old !== 'object') return null;
  return {
    setup: migrateLegacy(old, env()) || normalizeSetup({}, env()),
    prefs: {
      ...PREF_DEFAULTS,
      ocr: 'eng',
      scale: LEGACY_SIZE[old.aaSize] || PREF_DEFAULTS.scale,
      game: typeof old.game === 'string' ? old.game : '',
      volume: PREF_DEFAULTS.volume,
      sound: false
    }
  };
}

// The live setup starts from the defaults, then takes what was stored, so every
// function below can read it while the page is being built.
const state = {
  setup: normalizeSetup(
    { target: 'fa' },
    { displayMedia: true, camera: true, images: true, broadcast: true, relay: true, speech: false, online: true }
  ),
  prefs: { ...PREF_DEFAULTS }
};
const stored = readStored();
if (stored) {
  state.setup = stored.setup;
  state.prefs = stored.prefs;
}
const memory = createMemory();
const eventsLog = createEvents();
const usage = createUsage();
const vocab = createVocab();

const ui = {
  stage: 'start',
  /** Which of the three ways in the person chose, so the wizard asks less. */
  intent: null,
  /** The screen a live session was opened from, so leaving it comes back there. */
  from: 'start',
  query: '',
  run: 0,
  ending: false,
  focus: null,
  pending: null,
  notice: ''
};
const music = createMusic();
let live = null;

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ setup: state.setup, prefs: state.prefs }));
  } catch (error) {
    /* blocked storage: this visit keeps its own setup */
  }
}

/** A short message on the page, for what has no place on the stage itself. */
function say(text) {
  try {
    let box = document.getElementById('say');
    if (!box) {
      box = document.createElement('p');
      box.id = 'say';
      box.setAttribute('role', 'status');
      box.style.cssText =
        'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;padding:8px 16px;border-radius:999px;' +
        'background:rgba(10,10,12,.92);border:1px solid rgba(233,230,223,.25);color:#e9e6df;' +
        'font:600 .82rem/1.4 Helvetica,Arial,sans-serif;max-width:86vw;text-align:center';
      document.body.appendChild(box);
    }
    box.textContent = String(text || '');
    box.hidden = false;
    clearTimeout(say.timer);
    say.timer = setTimeout(() => {
      if (box) box.hidden = true;
    }, 3200);
  } catch (error) {
    /* a message is a nicety */
  }
}

/* ---------- the sheet: one surface for settings, history and the code ---------- */

const sheet = {
  open({ title, html, after }) {
    $('sheet-title').textContent = title;
    $('sheet-body').innerHTML = html;
    ui.focus = document.activeElement;
    $('sheet').hidden = false;
    document.body.classList.add('sheet-open');
    $('sheet-close').focus();
    if (after) after($('sheet-body'));
  },
  close() {
    if ($('sheet').hidden) return;
    $('sheet').hidden = true;
    document.body.classList.remove('sheet-open');
    if (ui.focus && ui.focus.focus) ui.focus.focus();
    ui.focus = null;
  },
  isOpen: () => !$('sheet').hidden
};

/* ---------- the page ---------- */

function filteredOptions(stage) {
  const query = ui.query.trim().toLowerCase();
  const rows = stageOptions(stage, state.setup, env());
  if (!query) return rows;
  return rows.filter((option) => (option.name || t(option.key)).toLowerCase().includes(query));
}

function optionHtml(stage, option, value) {
  const label = option.name || t(option.key);
  const note = option.noteKey ? t(option.noteKey) : '';
  const tag =
    option.status === 'works'
      ? ''
      : `<span class="tag">${esc(t(option.status === 'setup' ? 'stateSetup' : 'stateUnavailable'))}</span>`;
  return `<button type="button" class="option" role="radio" aria-checked="${option.id === value ? 'true' : 'false'}" data-choice="${stage}:${esc(option.id)}" data-status="${esc(option.status)}"${option.selectable ? '' : ' aria-disabled="true" disabled'}>
    <span class="label">
      <span class="name">${esc(label)}</span>
      ${note ? `<span class="note">${esc(note)}</span>` : ''}
    </span>
    ${tag}
  </button>`;
}

/**
 * A PlayStation gets a guide, because only a PlayStation has the second account:
 * Remote Play takes the controller when the main account signs in, and a second
 * account watches the picture instead. The guide is words a person follows, not a
 * sign-in this page cannot do.
 */
function guideButton() {
  const platform = PLATFORMS.find((option) => option.id === state.setup.platform);
  if (platform?.family !== 'console') return '';
  if (platform.id !== 'ps5' && platform.id !== 'ps4') return '';
  return ` <button type="button" id="stage-guide" class="guide-open" data-sheet-keep>${esc(
    t('guideOpen')
  )}</button>`;
}

/** The second-account steps, in the order Sony's own app takes them. */
function guideHtml() {
  const steps = [1, 2, 3, 4]
    .map((n) => `<li><span class="guide-n">${n}</span><p>${esc(t(`guideStep${n}`))}</p></li>`)
    .join('');
  return `<p class="note">${esc(t('guideLead'))}</p>
    <ol class="guide">${steps}</ol>
    <p class="note">${esc(t('guideSafe'))}</p>`;
}

function optionsHtml(stage) {
  const rows = filteredOptions(stage);
  const value = valueOf(stage, state.setup);
  if (!rows.length) return '';
  if (stage !== 'connection') {
    return `<div class="options" role="radiogroup" aria-labelledby="stage-title">${rows
      .map((option) => optionHtml(stage, option, value))
      .join('')}</div>`;
  }
  const works = rows.filter((option) => option.selectable);
  const rest = rows.filter((option) => !option.selectable);
  const list = (group) =>
    `<div class="options" role="radiogroup" aria-labelledby="stage-title">${group
      .map((option) => optionHtml(stage, option, value))
      .join('')}</div>`;
  return `${works.length ? `<p class="group-head">${esc(t('groupWorks'))}</p>${list(works)}` : ''}
    ${
      rest.length
        ? `<p class="group-head">${esc(t('groupUnavailable'))}${guideButton()}</p>${list(rest)}`
        : ''
    }`;
}

/** Where the setup begins once a way in has been chosen: only what that way needs. */
function stageOrder() {
  if (ui.intent === 'tv') return ['platform', 'connection'];
  if (ui.intent === 'device') return ['connection'];
  return QUESTIONS;
}

/** The stage after this one on the chosen path, or `ready` at its end. */
function orderNext(stage) {
  const order = stageOrder();
  const at = order.indexOf(stage);
  if (at === -1) return nextStage(stage);
  return order[at + 1] || 'ready';
}

/** The stage before this one on the chosen path; the first returns to the start screen. */
function orderPrevious(stage) {
  const order = stageOrder();
  const at = order.indexOf(stage);
  if (at <= 0) return 'start';
  return order[at - 1];
}

function stageHtml(stage) {
  if (stage === 'start') return startHtml();
  if (stage === 'menu') return menuHtml();
  if (stage === 'options') return optionsMenuHtml();
  if (stage === 'ready') return readyHtml();
  const order = stageOrder();
  const index = order.indexOf(stage) + 1;
  const search =
    stage === 'language' || stage === 'target'
      ? `<input id="stage-search" class="search" type="search" autocomplete="off" spellcheck="false" value="${esc(ui.query)}" placeholder="${esc(t('searchPh'))}" aria-label="${esc(t('searchPh'))}" />`
      : '';
  const hint =
    stage === 'language' ? `${t('hintLanguage')} ${t('languageNote')}` : t(HINT[stage]);
  const back =
    index <= 1 && ui.intent
      ? `<button type="button" id="stage-start-back" class="btn ghost">${esc(t('back'))}</button>`
      : stage === 'language' && !ui.intent
        ? `<button type="button" id="stage-menu" class="btn ghost">${esc(t('mainMenu'))}</button>`
        : `<button type="button" id="stage-back" class="btn ghost">${esc(t('back'))}</button>`;
  const ahead = valueOf(stage, state.setup)
    ? `<button type="button" id="stage-continue" class="btn primary">${esc(t('continue'))}</button>`
    : '';
  const empty = filteredOptions(stage).length ? 'hidden' : '';
  return `<div class="stage__main">
      <div class="stage__ask">
        <p class="eyebrow">${esc(t('stepOf', { n: index, total: order.length }))}</p>
        <h1 class="question" id="stage-title">${esc(t(ASK[stage]))}</h1>
        <p class="hint" id="stage-hint">${esc(hint)}</p>
        ${
          ui.notice
            ? `<p class="hint" id="stage-notice" role="status">${esc(ui.notice)}</p>`
            : ''
        }
      </div>
      <div class="stage__body">
        ${search}
        <div id="stage-options">${optionsHtml(stage)}</div>
        <p class="empty" id="stage-empty" ${empty}>${esc(t('searchEmpty'))}</p>
      </div>
    </div>
    <div class="stage__foot">${back}${ahead}</div>`;
}

/** The first screen: three ways in, the TV app, and the full menu one quiet link away. */
function startHtml() {
  const rows = INTENTS.map(
    (intent, index) =>
      `<button type="button" class="option start-goal${index === 0 ? ' is-picked' : ''}" data-intent="${esc(
        intent.id
      )}" data-note-key="${esc(intent.note)}">
        <span class="label">
          <span class="name">${esc(t(intent.key))}</span>
          <span class="note">${esc(t(intent.note))}</span>
        </span>
      </button>`
  ).join('');
  const tvChoice = (id, key) =>
    `<button type="button" class="tv-plat" data-tv-app="${id}" data-sheet-keep>${esc(t(key))}</button>`;
  // A returning player gets one press back into the session they had.
  const ready = isReady(state.setup, env());
  const current = summary(state.setup, env());
  const line = ready
    ? [
        current.platform ? current.platform.name || t(current.platform.key) : '',
        current.target ? current.target.name : ''
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  const resume = ready
    ? `<button type="button" class="start-continue" id="start-continue">
        <span class="start-continue__label">${esc(t('continue'))}</span>
        <span class="start-continue__line">${esc(line)}</span>
      </button>`
    : '';
  return `<div class="menu-screen start-screen">
      <div class="stage__ask">
        <p class="eyebrow">${esc(t('startEyebrow'))}</p>
        <h1 class="question" id="start-title">${esc(t('startTitle'))}</h1>
        <p class="hint" id="start-hint">${esc(t('startHint'))}</p>
      </div>
      ${resume}
      <div class="options start-goals" role="group" aria-labelledby="start-title">${rows}</div>
      <section class="tv-card" id="tv-card" aria-labelledby="tv-card-title">
        <p class="eyebrow">${esc(t('tvCardEyebrow'))}</p>
        <h2 class="tv-card__title" id="tv-card-title">${esc(t('tvCardLead'))}</h2>
        <p class="note">${esc(t('tvCardNote'))}</p>
        <div class="tv-plats">${tvChoice('google', 'tvGoogle')}${tvChoice('samsung', 'tvSamsung')}${tvChoice(
          'lg',
          'tvLg'
        )}</div>
      </section>
      <div class="start-foot">
        <button type="button" class="start-link" id="start-menu">${esc(t('mainMenu'))}</button>
        <button type="button" class="start-link" id="start-settings" data-sheet-keep>${esc(t('settingsTitle'))}</button>
      </div>
    </div>`;
}

/** The TV app: one sheet per television, with the real download or the real page. */
function openTvApp(id) {
  const title = id === 'google' ? 'tvGoogleTitle' : id === 'samsung' ? 'tvSamsungTitle' : 'tvLgTitle';
  const body =
    id === 'google'
      ? `<div class="set">
          <p class="note">${esc(t('tvGoogleNote'))}</p>
          <p class="code code--sm" id="tv-apk-url" dir="ltr">${esc(TV_APK)}</p>
          <div class="row">
            <a class="btn primary" id="tv-apk-download" href="${esc(TV_APK)}" download>${esc(t('tvDownload'))}</a>
            <button type="button" class="btn ghost" id="tv-copy">${esc(t('tvCopy'))}</button>
          </div>
          <p class="note" id="tv-copy-note" role="status"></p>
        </div>`
      : `<div class="set">
          <p class="note">${esc(t('tvBrowserNote'))}</p>
          <div class="row">
            <a class="btn primary" id="tv-page-open" href="${esc(TV_PAGE)}" target="_blank" rel="noopener">${esc(
              t('tvOpenPage')
            )}</a>
          </div>
        </div>`;
  const link = id === 'google' ? TV_APK : TV_PAGE;
  const qr = qrSvg(link, { label: t('qrScan') });
  sheet.open({
    title: t(title),
    html: `${body}
      ${
        qr
          ? `<div class="set">
        <span>${esc(t('qrScan'))}</span>
        ${qr}
        <p class="note">${esc(t('qrNote'))}</p>
      </div>`
          : ''
      }
      <div class="set">
        <span>${esc(t('tvHowTitle'))}</span>
        <ol class="guide">
          <li><span class="guide-n">1</span><p>${esc(t('tvHowStep1'))}</p></li>
          <li><span class="guide-n">2</span><p>${esc(t('tvHowStep2'))}</p></li>
          <li><span class="guide-n">3</span><p>${esc(t('tvHowStep3'))}</p></li>
        </ol>
        <p class="note">${esc(t('tvHonest'))}</p>
      </div>`,
    after: (root) => {
      root.querySelector('#tv-copy')?.addEventListener('click', async () => {
        const note = root.querySelector('#tv-copy-note');
        try {
          await navigator.clipboard.writeText(TV_APK);
          if (note) note.textContent = t('tvCopied');
        } catch (error) {
          if (note) note.textContent = TV_APK;
        }
      });
    }
  });
}

/** One of the three ways in: the setup asks only what that way still needs. */
function chooseIntent(id) {
  if (!INTENTS.some((intent) => intent.id === id)) return;
  music.cue('select');
  ui.intent = id;
  ui.notice = '';
  ui.pending = null;
  if (id === 'try') {
    // The demo needs no setup: the sample is drawn, read and translated at once.
    startLive('demo');
    return;
  }
  if (id === 'device' && state.setup.platform !== 'thisdevice') {
    // This device is its own platform: the connection list is the screen, a
    // screenshot or the camera, and no other question is needed.
    state.setup = applyChoice(state.setup, 'platform', 'thisdevice', env());
    persist();
  }
  if (id === 'tv') {
    const chosen = PLATFORMS.find((platform) => platform.id === state.setup.platform);
    // A console or a TV box is the answer this path wants; anything else was
    // this device, so the console is asked again rather than guessed.
    if (!chosen || !['console', 'tv'].includes(chosen.family)) {
      state.setup = normalizeSetup({ ...state.setup, platform: null, connection: null }, env());
      persist();
      go('platform');
      return;
    }
  }
  const next = nextWanted();
  if (next === 'ready') {
    fillDefaults();
    go('ready');
    return;
  }
  go(next);
}

/** The first stage of the chosen path nobody has answered yet. */
function nextWanted() {
  const wanted = stageOrder();
  return wanted.find((stage) => !isAnswered(stage, state.setup, env())) || 'ready';
}

function isAnswered(stage, setup, envNow) {
  if (stage === 'language') return Boolean(setup.lang);
  if (stage === 'platform') return PLATFORMS.some((platform) => platform.id === setup.platform);
  if (stage === 'connection') return Boolean(usableConnection(setup, envNow));
  if (stage === 'target') return Boolean(setup.target);
  if (stage === 'subtitle') return Boolean(setup.subtitle);
  if (stage === 'voice') return Boolean(setup.voice);
  return false;
}

function usableConnection(setup, envNow) {
  return stageOptions('connection', setup, envNow).find((row) => row.id === setup.connection && row.selectable) || null;
}

function readyHtml() {
  const rows = summary(state.setup, env());
  const row = (label, option) =>
    option
      ? `<div><dt>${esc(t(label))}</dt><dd>${esc(option.name || t(option.key))}${
          option.noteKey ? `<small>${esc(t(option.noteKey))}</small>` : ''
        }</dd></div>`
      : '';
  const game = GAMES.find((item) => item.id === state.prefs.game);
  // An iPhone has no install button: Safari's Share sheet is the only way in.
  const install = installHint();
  return `<div class="stage__main">
      <div class="stage__ask">
        <p class="eyebrow">${esc(t('eyebrowReady'))}</p>
        <h1 class="question" id="stage-title">${esc(t('readyTitle'))}</h1>
        <p class="hint" id="stage-hint">${esc(t('readyHint'))}</p>
      </div>
      <dl class="summary" id="stage-summary">
        ${row('summaryPlatform', rows.platform)}
        ${row('summaryConnection', rows.connection)}
        ${row('summaryTarget', rows.target)}
        ${row('summarySubtitle', rows.subtitle)}
        ${row('summaryVoice', rows.voice)}
        ${game ? `<div><dt>${esc(t('setGame'))}</dt><dd>${esc(game.title)}</dd></div>` : ''}
      </dl>
      ${install ? `<p class="install" id="install-note">${esc(t(install))}</p>` : ''}
      ${
        state.setup.lang !== 'en' && !hasWords(state.setup.lang)
          ? `<p class="note" id="ui-fallback">${esc(t('langFallback'))}</p>`
          : ''
      }
    </div>
    <div class="stage__foot">
      <button type="button" id="stage-edit" class="btn ghost">${esc(t('editSetup'))}</button>
      <button type="button" id="stage-start" class="btn primary">${esc(t('startTranslating'))}</button>
    </div>`;
}

function paintRail() {
  const order = stageOrder();
  if (!order.includes(ui.stage) && ui.stage !== 'ready') {
    $('stage-rail').innerHTML = '';
    return;
  }
  const done = answered(state.setup, env());
  const current = order.indexOf(ui.stage);
  $('stage-rail').innerHTML = order
    .map(
      (stage, index) =>
        `<li data-done="${index < done || ui.stage === 'ready'}" data-current="${
          ui.stage !== 'ready' && index === current
        }"></li>`
    )
    .join('');
}

function paintSound() {
  const on = state.prefs.sound;
  const button = $('sound');
  if (!button) return;
  button.setAttribute('aria-pressed', on ? 'true' : 'false');
  button.setAttribute('aria-label', t(on ? 'soundOn' : 'soundOff'));
  button.querySelector('.icon').innerHTML = ICONS[on ? 'sound' : 'mute'];
  const name = button.querySelector('.music-name');
  if (name) name.textContent = t(on ? 'soundOn' : 'soundOff');
  const volume = $('volume');
  if (volume && Number(volume.value) !== state.prefs.volume) volume.value = String(state.prefs.volume);
}

/** One menu item is selected at a time: hover, focus and the arrow keys. */
function selectMenuItem(item, { cue = true } = {}) {
  const menu = item && item.closest ? item.closest('.menu') : null;
  if (!menu) return;
  const items = Array.from(menu.querySelectorAll('.menu-item'));
  const changed = !item.classList.contains('is-selected');
  items.forEach((one) => {
    const on = one === item;
    one.classList.toggle('is-selected', on);
    one.setAttribute('aria-current', on ? 'true' : 'false');
  });
  const note = $('menu-note');
  if (note) note.textContent = t(item.dataset.noteKey || '');
  if (changed && cue) music.cue('move');
}

function menuButton(item) {
  return `<button type="button" class="menu-item" role="menuitem" data-action="${item.action}" data-note-key="${item.note}">${esc(t(item.key))}</button>`;
}

function menuHtml() {
  const first = MENU[0];
  return `<div class="menu-screen">
      <nav class="menu" id="menu" role="menu" aria-label="AIGAMERIA Game Sub">
        ${MENU.map((item, index) => menuButton(item).replace('class="menu-item"', index === 0 ? 'class="menu-item is-selected" aria-current="true"' : 'class="menu-item"')).join('\n        ')}
      </nav>
      <p class="menu-note" id="menu-note" aria-live="polite">${esc(t(first.note))}</p>
    </div>`;
}

/** The full menu stays one link away from the start screen: every door is still there. */
function openFullMenu() {
  music.cue('back');
  ui.intent = null;
  go('menu');
}

function optionsMenuHtml() {
  return `<div class="menu-screen">
      <nav class="menu" id="options-menu" role="menu" aria-label="${esc(t('menuOptions'))}">
        ${OPTIONS_MENU.map((item) => menuButton(item)).join('\n        ')}
      </nav>
      <p class="menu-note" id="menu-note" aria-live="polite">${esc(t('optionsNoteBack'))}</p>
    </div>`;
}

/** Every menu item is a real door: nothing here is decoration. */
function menuAction(action) {
  if (action === 'start') {
    music.cue('select');
    if (isReady(state.setup, env())) {
      ui.pending = null;
      startLive();
    } else {
      ui.pending = null;
      go(resumeStage());
    }
    return;
  }
  if (action === 'share' || action === 'shot' || action === 'history' || action === 'display') {
    music.cue('select');
    if (!isReady(state.setup, env())) {
      ui.pending = action;
      ui.notice = t('menuNeedsSetup');
      go(resumeStage());
      return;
    }
    ui.pending = null;
    ui.notice = '';
    startLive(action);
    return;
  }
  if (action === 'type') {
    music.cue('select');
    // A typed line needs no capture, screen or voice setup: this door opens the
    // live screen and its typing panel at once, with the defaults the panel
    // already holds (Persian target, voice off). The other doors still wait for
    // the questions they depend on.
    ui.pending = null;
    ui.notice = '';
    startLive('type');
    return;
  }
  if (action === 'options') {
    music.cue('select');
    go('options');
    return;
  }
  if (action === 'settings') {
    music.cue('select');
    openSettings();
    return;
  }
  if (action === 'menu') {
    music.cue('back');
    go('menu');
    return;
  }
  if (action === 'exit') {
    music.cue('back');
    window.location.href = '/';
  }
}

function applyLogos(root = document) {
  root.querySelectorAll('[data-logo]').forEach((node) => {
    node.innerHTML = ICONS[node.dataset.logo] || '';
  });
}

function paint() {
  const root = $('stage');
  setLang(state.setup.lang);
  const wizard = QUESTIONS.includes(ui.stage) || ui.stage === 'ready';
  document.body.dataset.screen = wizard ? 'setup' : ui.stage === 'start' ? 'menu' : ui.stage;
  root.dataset.anim = 'in';
  root.innerHTML = stageHtml(ui.stage);
  document.documentElement.lang = state.setup.lang;
  document.documentElement.dir = langDir(state.setup.lang);
  applyTranslations(document);
  paintRail();
  applyLogos();
  paintSound();
}

/** One stage leaves upward, the next arrives from below; reduced motion skips it. */
function go(stage) {
  if (!['start', 'menu', 'options', 'ready'].includes(stage) && !QUESTIONS.includes(stage)) return;
  if (stage === 'menu' || stage === 'start') {
    // Leaving the wizard cancels whatever action was waiting for setup.
    ui.pending = null;
    ui.notice = '';
    ui.intent = null;
  }
  // An action chosen before setup (HISTORY, share, …) opens as soon as the
  // last question is answered: the setup finishes and the action runs once,
  // with no extra press.
  if (stage === 'ready' && ui.pending) {
    const pending = ui.pending;
    ui.pending = null;
    ui.notice = '';
    ui.stage = 'ready';
    ui.run += 1;
    startLive(pending);
    return;
  }
  if (stage === ui.stage && !['menu', 'ready'].includes(stage)) {
    paint();
    return;
  }
  ui.stage = stage;
  ui.query = '';
  ui.run += 1;
  const run = ui.run;
  if (reduceMotion()) {
    paint();
    return;
  }
  $('stage').dataset.anim = 'out';
  setTimeout(() => {
    if (run === ui.run) paint();
  }, 150);
}

async function choose(stage, id) {
  const option = stageOptions(stage, state.setup, env()).find((row) => row.id === id);
  if (!option || !option.selectable) return;
  state.setup = applyChoice(state.setup, stage, id, env());
  if (stage === 'language') setLang(state.setup.lang);
  persist();
  ui.query = '';
  // The choice is confirmed where it was made, then the next question arrives.
  $('stage-options').innerHTML = optionsHtml(stage);
  $('stage-empty').hidden = Boolean(filteredOptions(stage).length);
  if (stage === 'language') {
    document.documentElement.lang = state.setup.lang;
    document.documentElement.dir = langDir(state.setup.lang);
    applyTranslations(document);
    $('stage-title').textContent = t(ASK[stage]);
    $('stage-hint').textContent = `${t('hintLanguage')} ${t('languageNote')}`;
  }
  if (stage === 'target') {
    $('stage-search').placeholder = t('searchPh');
  }
  // The sound label follows the interface language, so it is painted last.
  paintSound();
  // A language whose interface words are not written here is translated from
  // English by the Aigameria backend before the next question arrives; when
  // the backend does not answer, the ready screen says the interface is English.
  if (stage === 'language' && !hasWords(state.setup.lang)) {
    const wanted = state.setup.lang;
    $('stage-hint').textContent = t('langBusy');
    await loadInterface(wanted);
    if (state.setup.lang !== wanted) return;
  }
  setTimeout(() => {
    if (ui.stage !== stage) return;
    if (ui.intent) {
      const next = orderNext(stage);
      if (next === 'ready') {
        // The rest of the answers are the product's own defaults, not a question.
        fillDefaults();
        go('ready');
        return;
      }
      go(next);
      return;
    }
    go(nextStage(stage));
  }, reduceMotion() ? 0 : 280);
}

/** The answers the short paths never ask: Persian, this screen, subtitles only. */
function fillDefaults() {
  let setup = state.setup;
  if (!setup.target) setup = applyChoice(setup, 'target', 'fa', env());
  if (!isAnswered('subtitle', setup, env())) setup = applyChoice(setup, 'subtitle', 'screen', env());
  if (!isAnswered('voice', setup, env())) setup = applyChoice(setup, 'voice', 'off', env());
  state.setup = setup;
  persist();
}

function resumeStage() {
  if (!stored) return 'language';
  if (isReady(state.setup, env())) return 'ready';
  const missing = firstMissing(state.setup, env());
  return missing === 'language' ? 'platform' : missing;
}

/* ---------- live ---------- */

function startLive(action = null) {
  // Which screen opened the session, so leaving it comes back to the same one.
  ui.from = ui.stage === 'ready' ? 'start' : ui.stage;
  $('app').hidden = true;
  $('live').hidden = false;
  document.body.classList.add('live-open');
  document.documentElement.lang = state.setup.lang;
  applyTranslations(document);
  applyLogos(document);
  live = mountLive({
    settings: () => ({
      ocr: state.prefs.ocr,
      scale: state.prefs.scale,
      color: state.prefs.color,
      bg: state.prefs.bg,
      lines: state.prefs.lines,
      hold: state.prefs.hold,
      dim: state.prefs.dim,
      quality: state.prefs.quality,
      cameraDevice: state.prefs.cameraDevice,
      mode: state.prefs.mode,
      choices: state.prefs.choices,
      roi: state.prefs.rois[state.prefs.game || '*'] || null,
      connection: state.setup.connection,
      size: state.prefs.scale,
      voice: state.setup.voice,
      target: state.setup.target,
      subtitle: state.setup.subtitle,
      uiLang: state.setup.lang,
      targetLabel: TARGETS.find((item) => item.id === state.setup.target)?.name || '',
      platform: PLATFORMS.find((item) => item.id === state.setup.platform)?.short || '',
      game: GAMES.find((item) => item.id === state.prefs.game)?.title || ''
    }),
    translate: (text) => fetchTranslation(text),
    speak: (text) => speakTranslated(text),
    sheet,
    onSettings: () => openSettings(),
    onExit: () => endLive(),
    events: eventsLog,
    usage,
    vocab,
    onRoi: (roi) => {
      const key = state.prefs.game || '*';
      if (roi) state.prefs.rois[key] = roi;
      else delete state.prefs.rois[key];
      persist();
    }
  });
  // The door's own action: the live screen opens first, then the panel it asked
  // for opens from this same gesture (a browser requires one for capture).
  const handle = live;
  if (handle && ['share', 'shot', 'history', 'display', 'type', 'demo'].includes(action)) {
    if (action === 'share' && typeof handle.startShare === 'function') handle.startShare();
    if (action === 'shot' && typeof handle.pickShot === 'function') handle.pickShot();
    if (action === 'history' && typeof handle.openHistory === 'function') handle.openHistory();
    if (action === 'display' && typeof handle.openDisplay === 'function') handle.openDisplay();
    if (action === 'type' && typeof handle.openTyped === 'function') handle.openTyped();
    if (action === 'demo' && typeof handle.openDemo === 'function') handle.openDemo();
  }
}

function endLive() {
  if (ui.ending) return;
  ui.ending = true;
  const handle = live;
  live = null;
  if (handle) handle.stop();
  $('live').hidden = true;
  $('app').hidden = false;
  document.body.classList.remove('live-open');
  ui.ending = false;
  // A session opened from the start screen goes back there; the music never stops for it.
  const back = ui.from === 'menu' ? 'menu' : ui.from === 'options' ? 'options' : 'start';
  ui.from = 'start';
  go(back);
}

/* ---------- the sheet: settings ---------- */

/**
 * Reads the games from the Aigameria archive. Until it answers the list says
 * it is being read; when it fails the list says so instead of showing a
 * hard-coded title.
 */
function loadGameList() {
  return loadGames().then((result) => {
    GAMES = result.games;
    gamesState = { ready: true, error: result.error, total: result.total };
    const box = $('set-games');
    if (box) box.innerHTML = gameListHtml(box.dataset.query || '');
    if (ui.stage === 'ready' && !sheet.isOpen()) paint();
  });
}

function gameListHtml(query) {
  if (!gamesState.ready) {
    return `<p class="note" id="game-note" role="status">${esc(t('gameLoading'))}</p>`;
  }
  if (gamesState.error) {
    return `<p class="note error" id="game-note" role="status">${esc(t('gameLoadFail'))}</p>`;
  }
  const text = query.trim().toLowerCase();
  const list = text ? GAMES.filter((game) => game.title.toLowerCase().includes(text)) : GAMES;
  if (!list.length) return `<p class="empty">${esc(t('gameEmpty'))}</p>`;
  const rows = list
    .slice(0, 40)
    .map(
      (game) =>
        `<button type="button" class="option" role="radio" aria-checked="${
          state.prefs.game === game.id
        }" data-game="${esc(game.id)}" data-status="works"><span class="label"><span class="name">${esc(
          game.title
        )}</span></span></button>`
    )
    .join('');
  return `<p class="note">${esc(t('gameCount', { n: list.length, total: gamesState.total || GAMES.length }))}</p><div class="options">${rows}</div>`;
}

function settingsHtml() {
  const current = state.setup;
  const envNow = env();
  const voice = stageOptions('voice', current, envNow).filter((option) => option.selectable);
  const caps = describeCapabilities({
    displayMedia: envNow.displayMedia,
    camera: envNow.camera,
    image: envNow.images,
    ocr: Boolean(live && live.hasEngine()),
    translate: envNow.online,
    dom: true,
    broadcast: envNow.broadcast,
    tts: envNow.speech
  })
    .map(
      (row) =>
        `<li><span class="cap-state" data-state="${esc(row.status)}">${esc(
          t(
            { ready: 'subCapsReady', 'needs-setup': 'subCapsSetup', unsupported: 'subCapsUnsupported' }[row.status]
          )
        )}</span><span>${esc(t(row.key || row.label))}</span></li>`
    )
    .join('');
  return `<div class="set">
      <span>${esc(t('setTextLang'))}</span>
      <select data-set="ocr">${TEXT_LANGUAGES.map(
        (language) =>
          `<option value="${esc(language.id)}"${language.id === state.prefs.ocr ? ' selected' : ''}>${esc(
            t(OCR_KEY[language.id] || language.label)
          )}</option>`
      ).join('')}</select>
    </div>
    <div class="set">
      <span>${esc(t('setTarget'))}</span>
      <select data-set="target">${TARGETS.map(
        (target) =>
          `<option value="${esc(target.id)}"${target.id === current.target ? ' selected' : ''}>${esc(
            target.name
          )}</option>`
      ).join('')}</select>
    </div>
    <div class="set">
      <span>${esc(t('setSize'))}</span>
      <input type="range" data-set="scale" min="${SUB_SCALE.min}" max="${SUB_SCALE.max}" step="1" value="${esc(
        state.prefs.scale
      )}" aria-label="${esc(t('setSize'))}" />
    </div>
    <div class="set">
      <span>${esc(t('setColor'))}</span>
      <div class="seg">${SUB_COLORS.map(
        (color) =>
          `<button type="button" data-sub-color="${esc(color)}" aria-pressed="${
            String(state.prefs.color).toLowerCase() === color ? 'true' : 'false'
          }" style="color:${esc(color)}">●</button>`
      ).join('')}</div>
      <input type="color" data-set="color" value="${esc(state.prefs.color)}" aria-label="${esc(t('setColor'))}" />
    </div>
    <div class="set">
      <span>${esc(t('setBackground'))}</span>
      <div class="seg">${[
        ['none', 'bgNone'],
        ['dim', 'bgDim'],
        ['solid', 'bgSolid']
      ]
        .map(
          ([id, key]) =>
            `<button type="button" data-sub-bg="${id}" aria-pressed="${
              state.prefs.bg === id ? 'true' : 'false'
            }">${esc(t(key))}</button>`
        )
        .join('')}</div>
    </div>
    <div class="set">
      <span>${esc(t('setLines'))}</span>
      <div class="seg">${[1, 2, 3]
        .map(
          (n) =>
            `<button type="button" data-sub-lines="${n}" aria-pressed="${
              state.prefs.lines === n ? 'true' : 'false'
            }">${n}</button>`
        )
        .join('')}</div>
    </div>
    <div class="set">
      <span>${esc(t('setHold'))}</span>
      <input type="range" data-set="hold" min="1" max="6" step="1" value="${esc(
        state.prefs.hold
      )}" aria-label="${esc(t('setHold'))}" />
    </div>
    <div class="set">
      <span>${esc(t('setDim'))}</span>
      <div class="seg">
        <button type="button" data-dim="off" aria-pressed="${state.prefs.dim ? 'false' : 'true'}">${esc(t('dimOff'))}</button>
        <button type="button" data-dim="on" aria-pressed="${state.prefs.dim ? 'true' : 'false'}">${esc(t('dimOn'))}</button>
      </div>
    </div>
    <div class="set">
      <span>${esc(t('setQuality'))}</span>
      <select data-set="quality">
        <option value="720"${state.prefs.quality === '720' ? ' selected' : ''}>720p</option>
        <option value="1080"${state.prefs.quality === '1080' ? ' selected' : ''}>1080p</option>
      </select>
    </div>
    <div class="set">
      <span>${esc(t('setDevice'))}</span>
      <select data-set="cameraDevice"><option value="">${esc(t('setDeviceAuto'))}</option></select>
    </div>
    <div class="set">
      <span>${esc(t('setMode'))}</span>
      <select data-set="mode">
        <option value="subtitle"${state.prefs.mode === 'subtitle' ? ' selected' : ''}>${esc(t('modeSubtitle'))}</option>
        <option value="screen"${state.prefs.mode === 'screen' ? ' selected' : ''}>${esc(t('modeScreen'))}</option>
      </select>
    </div>
    <div class="set">
      <span>${esc(t('setChoices'))}</span>
      <div class="seg">
        <button type="button" data-choices="off" aria-pressed="${state.prefs.choices ? 'false' : 'true'}">${esc(t('toggleOff'))}</button>
        <button type="button" data-choices="on" aria-pressed="${state.prefs.choices ? 'true' : 'false'}">${esc(t('toggleOn'))}</button>
      </div>
    </div>
    <div class="set">
      <span>${esc(t('setVoice'))}</span>
      <select data-set="voice">${voice.map(
        (option) => `<option value="${esc(option.id)}"${option.id === current.voice ? ' selected' : ''}>${esc(
          option.name || t(option.key)
        )}</option>`
      ).join('')}</select>
    </div>
    <div class="set">
      <span>${esc(t('setVoiceGender'))}</span>
      <select data-set="voiceGender">
        <option value="auto"${state.prefs.voiceGender === 'auto' ? ' selected' : ''}>${esc(t('voiceAuto'))}</option>
        <option value="female"${state.prefs.voiceGender === 'female' ? ' selected' : ''}>${esc(t('voiceFemale'))}</option>
        <option value="male"${state.prefs.voiceGender === 'male' ? ' selected' : ''}>${esc(t('voiceMale'))}</option>
      </select>
    </div>
    <div class="set">
      <span>${esc(t('setVoiceA'))}</span>
      <select data-set="voiceA"><option value="">${esc(t('voiceDefault'))}</option></select>
    </div>
    <div class="set">
      <span>${esc(t('setVoiceB'))}</span>
      <select data-set="voiceB"><option value="">${esc(t('voiceDefault'))}</option></select>
    </div>
    <div class="set">
      <span>${esc(t('setGame'))}</span>
      <input type="search" autocomplete="off" data-set="gameQuery" placeholder="${esc(t('gameSearchPh'))}" aria-label="${esc(t('gameSearch'))}" />
      <div id="set-games" data-query="">${gameListHtml('')}</div>
    </div>
    <div class="set">
      <span>${esc(t('setSound'))}</span>
      <div class="seg">
        <button type="button" data-sound="off" aria-pressed="${state.prefs.sound ? 'false' : 'true'}">${esc(t('soundOff'))}</button>
        <button type="button" data-sound="on" aria-pressed="${state.prefs.sound ? 'true' : 'false'}">${esc(t('soundOn'))}</button>
      </div>
      <label class="set"><span>${esc(t('volume'))}</span>
        <input type="range" data-set="volume" min="0" max="1" step="0.05" value="${esc(state.prefs.volume)}" />
      </label>
    </div>
    <div class="set">
      <span>${esc(t('setPack'))}</span>
      <p class="note" id="memory-note">${esc(t('packNote', { n: memory.size() }))}</p>
      <div class="row">
        <button type="button" class="btn ghost" id="pack-export">${esc(t('packExport'))}</button>
        <button type="button" class="btn ghost" id="pack-import">${esc(t('packImport'))}</button>
        <button type="button" class="btn ghost" id="pack-download">${esc(t('packDownload'))}</button>
      </div>
      <input type="file" id="pack-file" accept="application/json,.json" hidden />
      <p class="note" id="pack-status" role="status"></p>
    </div>
    <div class="set">
      <span>${esc(t('helpersTitle'))}</span>
      <div class="row">
        <button type="button" class="btn ghost" id="demo-open">${esc(t('demoTitle'))}</button>
        <button type="button" class="btn ghost" id="stuck-open">${esc(t('stuckTitle'))}</button>
        <button type="button" class="btn ghost" id="recap-open">${esc(t('recapTitle'))}</button>
        <button type="button" class="btn ghost" id="vocab-open">${esc(t('vocabTitle'))}</button>
      </div>
    </div>
    <div class="set">
      <span>${esc(t('setUsage'))}</span>
      <p class="note" id="usage-note">${esc(t('usageNote', usage.summary()))}</p>
      <div class="row">
        <button type="button" class="btn ghost" id="plans-open">${esc(t('plansTitle'))}</button>
        <button type="button" class="btn ghost" id="events-open">${esc(t('eventsTitle'))}</button>
      </div>
    </div>
    <div class="set">
      <span>${esc(t('setKey'))}</span>
      <input type="password" autocomplete="off" data-set="apiKey" value="${esc(state.prefs.apiKey)}" placeholder="${esc(t('setKeyPh'))}" />
      <p class="note">${esc(t('keyNote'))}</p>
    </div>
    <div class="set">
      <span>${esc(t('setWorks'))}</span>
      <ul class="caps">${caps}</ul>
    </div>
    <div class="set">
      <button type="button" class="btn ghost" id="set-clear" data-sheet-keep>${esc(t('setClear'))}</button>
      <p class="note" id="set-note" role="status"></p>
    </div>`;
}

function openGuide() {
  sheet.open({ title: t('guideTitle'), html: guideHtml() });
}

function openSettings() {
  // The live module holds the capability rows (it knows the loaded engine).
  sheet.open({
    title: t('settingsTitle'),
    html: settingsHtml(),
    after: (root) => {
      const note = root.querySelector('#set-note');
      const say = (text, error = false) => {
        note.textContent = text;
        note.classList.toggle('error', error);
      };
      root.querySelector('#set-clear')?.addEventListener('click', () => {
        try {
          localStorage.removeItem(KEY);
          localStorage.removeItem(LEGACY_KEY);
        } catch (error) {
          /* blocked storage: nothing was stored */
        }
        state.setup = normalizeSetup({ target: 'fa' }, env());
        state.prefs = { ...PREF_DEFAULTS };
        setLang(state.setup.lang);
        music.stop();
        if (live) live.stop();
        sheet.close();
        go('menu');
        say(t('setCleared'));
        if (state.prefs.sound) music.start(state.prefs.volume);
      });
      root.querySelector('[data-set="volume"]')?.addEventListener('input', (event) => {
        state.prefs.volume = Number(event.target.value) || 0;
        persist();
        music.setVolume(state.prefs.volume);
        paintSound();
      });
      // The camera or capture card a player picked, read once the sheet is open:
      // before a grant the labels are empty and only the automatic row is offered.
      videoInputs().then((devices) => {
        const select = root.querySelector('[data-set="cameraDevice"]');
        if (!select || !devices.length) return;
        select.innerHTML =
          `<option value="">${esc(t('setDeviceAuto'))}</option>` +
          devices
            .map(
              (device) =>
                `<option value="${esc(device.id)}"${
                  device.id === state.prefs.cameraDevice ? ' selected' : ''
                }>${esc(device.label)}</option>`
            )
            .join('');
      });
      // The voices installed on this device, offered per speaker slot.
      if ('speechSynthesis' in window) {
        const voices = speechSynthesis.getVoices();
        for (const field of ['voiceA', 'voiceB']) {
          const select = root.querySelector(`[data-set="${field}"]`);
          if (!select || !voices.length) continue;
          select.innerHTML =
            `<option value="">${esc(t('voiceDefault'))}</option>` +
            voices
              .map(
                (voice) =>
                  `<option value="${esc(voice.voiceURI)}"${
                    voice.voiceURI === state.prefs[field] ? ' selected' : ''
                  }>${esc(voice.name)} (${esc(voice.lang)})</option>`
              )
              .join('');
        }
      }
      const packStatus = root.querySelector('#pack-status');
      const tellPack = (text) => {
        if (packStatus) packStatus.textContent = text;
      };
      const gameTitle = GAMES.find((item) => item.id === state.prefs.game)?.title || '';
      root.querySelector('#pack-export')?.addEventListener('click', () => {
        const pack = memory.pack(gameTitle, state.setup.target || 'fa');
        const url = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `aigameria-pack-${(gameTitle || 'game').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${pack.target}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        tellPack(t('packSaved'));
      });
      root.querySelector('#pack-import')?.addEventListener('click', () => {
        root.querySelector('#pack-file')?.click();
      });
      root.querySelector('#pack-file')?.addEventListener('change', async (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        try {
          const pack = JSON.parse(await file.text());
          const done = memory.importPack(pack, { game: gameTitle, target: state.setup.target || 'fa' });
          tellPack(done.ok ? t('packImported', { n: done.added }) : t('packImportFail'));
          const note = root.querySelector('#memory-note');
          if (note) note.textContent = t('packNote', { n: memory.size() });
        } catch (error) {
          tellPack(t('packImportFail'));
        }
      });
      root.querySelector('#pack-download')?.addEventListener('click', async () => {
        if (!gameTitle) {
          tellPack(t('packNone'));
          return;
        }
        try {
          const answer = await fetch(
            `/api/v1/gamesub/packs/${encodeURIComponent(gameTitle)}?target=${encodeURIComponent(
              state.setup.target || 'fa'
            )}`,
            { headers: { accept: 'application/json' } }
          );
          if (!answer.ok) {
            tellPack(t('packNone'));
            return;
          }
          const pack = await answer.json();
          const done = memory.importPack(pack.data || pack, { game: gameTitle, target: state.setup.target || 'fa' });
          tellPack(done.ok ? t('packImported', { n: done.added }) : t('packNone'));
        } catch (error) {
          tellPack(t('packNone'));
        }
      });
      const helper = (id, action) => {
        root.querySelector(id)?.addEventListener('click', () => {
          if (!live) {
            tellPack(t('helpersNeedLive'));
            return;
          }
          action(live);
        });
      };
      helper('#demo-open', (handle) => handle.openDemo());
      helper('#stuck-open', (handle) => handle.openStuck());
      helper('#recap-open', (handle) => handle.openRecap());
      helper('#vocab-open', (handle) => handle.openVocab());
      helper('#events-open', (handle) => handle.openEvents());
      root.querySelector('#plans-open')?.addEventListener('click', () => openPlans());
    }
  });
}

/** The plans the AIGAMERIA backend publishes; an honest line when it publishes none. */
async function openPlans() {
  let plans = null;
  try {
    const answer = await fetch('/api/v1/gamesub/plans', { headers: { accept: 'application/json' } });
    if (answer.ok) {
      const body = await answer.json();
      plans = body && Array.isArray(body.plans) ? body.plans : null;
    }
  } catch (error) {
    plans = null;
  }
  const cards = plans
    ? plans
        .map(
          (plan) => `<div class="set">
            <span>${esc(plan.name || '')}</span>
            <p class="note" id="plan-${esc(plan.id || plan.name || 'plan')}">${esc(plan.note || '')}</p>
            <p class="line">${
              plan.monthly != null ? `${esc(plan.currency || '$')}${esc(plan.monthly)} / ${esc(t('planMonth'))}` : ''
            }${
              plan.yearly != null ? ` · ${esc(plan.currency || '$')}${esc(plan.yearly)} / ${esc(t('planYear'))}` : ''
            }</p>
          </div>`
        )
        .join('')
    : `<p class="note">${esc(t('plansNone'))}</p>`;
  sheet.open({
    title: t('plansTitle'),
    html: `<div class="set">${cards}<p class="note">${esc(t('plansNote'))}</p>
      <p class="note">${esc(t('usageNote', usage.summary()))}</p></div>`
  });
}

/* ---------- translation and voice ---------- */

/**
 * The independent Aigameria backend: on the site itself it is same-origin, and
 * anywhere else it is reached at the site's own address. A host page may name
 * another first, through `window.AIGAMERIA_BACKEND`.
 */
function backendBase() {
  if (typeof window !== 'undefined' && window.AIGAMERIA_BACKEND) {
    return String(window.AIGAMERIA_BACKEND).replace(/\/+$/, '');
  }
  if (typeof location !== 'undefined' && /(^|\.)aigameria\.com$/i.test(location.hostname)) return '';
  return SITE_ORIGIN;
}

const subtitleUrl = (path) => `${backendBase()}${SUBTITLE_API}${path}`;

/** The backend's own refusal, said as the screen's own words. */
function backendError(status, body) {
  if (status === 429) return new Error('quota');
  if (status === 400 || status === 403) return new Error('blocked');
  const detail = String((body && (body.detail || body.error)) || '');
  if (!detail) return new Error('service');
  return new Error('service');
}

/**
 * One line in, one line out: `{ text, engine }`, translated by the Aigameria
 * backend itself (`POST /aigameria-ai/api/v1/translate`). The engine is the
 * backend's own name — no public translation site is called by this page.
 */
async function fetchTranslation(text) {
  const source = OCR_ISO[state.prefs.ocr] || 'en';
  const target = state.setup.target || 'fa';
  const gameTitle = GAMES.find((item) => item.id === state.prefs.game)?.title || '';
  // A line this device already translated answers at once, offline, for free.
  const fromMemory = memory.get(text, { game: gameTitle, target });
  if (fromMemory) {
    usage.addMemoryHit();
    return fromMemory;
  }
  const payload = { text, source, target, section: 'game_sub' };
  if (gameTitle) payload.game = gameTitle;
  const headers = { 'Content-Type': 'application/json', accept: 'application/json' };
  if (state.prefs.apiKey) headers['x-aigameria-key'] = state.prefs.apiKey;
  let response;
  try {
    response = await fetch(subtitleUrl('/translate'), { method: 'POST', headers, body: JSON.stringify(payload) });
  } catch (error) {
    throw new Error('service');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw backendError(response.status, body);
  const translated = String((body && body.text) || '').trim();
  if (!translated) throw new Error('service');
  const engine = String(body.engine || 'aigameria');
  memory.put(text, { game: gameTitle, target, text: translated, engine });
  usage.addLine();
  detectGame(text);
  return { text: translated, engine };
}

let detectedGame = '';
/** The picture named a game from the archive: point the translation at it. */
function detectGame(text) {
  const line = String(text || '').toLowerCase();
  if (line.length < 4 || !GAMES.length) return;
  const hit = GAMES.find((game) => {
    const title = String(game.title || '').toLowerCase();
    return title.length >= 4 && line.includes(title) && game.id !== state.prefs.game;
  });
  if (!hit || detectedGame === hit.id) return;
  detectedGame = hit.id;
  state.prefs.game = hit.id;
  persist();
  say(t('gameDetected', { game: hit.title }));
  if (live) live.refresh();
}

/** How many interface words one request asks for: the whole table is past the gateway's wait. */
const INTERFACE_CHUNK = 32;

/**
 * Reads the interface words for a language the backend must translate.
 *
 * The backend translates a word at a time, so asking for the whole table (about
 * 380 words) in one request took longer than the gateway waits: it answered 504
 * and the interface stayed English. The words are asked for in small batches,
 * in the table's own order, and only a complete answer is kept.
 */
async function loadInterface(language) {
  if (hasWords(language)) return true;
  const words = englishWords();
  const translations = [];
  for (let at = 0; at < words.length; at += INTERFACE_CHUNK) {
    const chunk = words.slice(at, at + INTERFACE_CHUNK);
    let body = null;
    try {
      const response = await fetch(subtitleUrl('/translate/strings'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          target: language,
          source: 'en',
          strings: chunk,
          section: 'game_sub_interface'
        })
      });
      if (!response.ok) return false;
      body = await response.json().catch(() => null);
    } catch (error) {
      return false;
    }
    if (!body || !body.ok || !Array.isArray(body.translations)) return false;
    if (body.translations.length !== chunk.length) return false;
    translations.push(...body.translations);
  }
  return adoptWords(language, translations);
}

/**
 * Plays the line with the backend's own voice: `POST /aigameria-ai/api/v1/say`
 * answers audio/mpeg in the target language. The device's own voice is the
 * fallback when the backend cannot play here, and when neither exists the
 * screen says so instead of reading the line silently.
 */
async function speakFromBackend(text, slot = 'A') {
  const target = state.setup.target || 'fa';
  const headers = { 'Content-Type': 'application/json' };
  if (state.prefs.apiKey) headers['x-aigameria-key'] = state.prefs.apiKey;
  const payload = {
    text,
    language: target,
    game: GAMES.find((item) => item.id === state.prefs.game)?.title || ''
  };
  if (state.prefs.voiceGender !== 'auto') payload.gender = state.prefs.voiceGender;
  const response = await fetch(subtitleUrl('/say'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error('ttsFail');
  const type = response.headers.get('content-type') || '';
  if (!type.startsWith('audio/')) throw new Error('ttsFail');
  const url = URL.createObjectURL(await response.blob());
  const audio = new Audio(url);
  try {
    await new Promise((resolve, reject) => {
      audio.addEventListener('ended', resolve, { once: true });
      audio.addEventListener('error', () => reject(new Error('ttsFail')), { once: true });
      const played = audio.play();
      if (played && played.catch) played.catch(() => reject(new Error('ttsFail')));
    });
  } finally {
    URL.revokeObjectURL(url);
  }
  return true;
}

/** The device voice for a language, honouring the chosen voice and speaker slot. */
function pickDeviceVoice(target, slot = 'A') {
  const voices = speechSynthesis.getVoices();
  const chosen = [slot === 'B' ? state.prefs.voiceB : state.prefs.voiceA, state.prefs.voiceA, state.prefs.voiceB].filter(Boolean);
  for (const uri of chosen) {
    const found = voices.find((item) => item.voiceURI === uri);
    if (found) return found;
  }
  const language = voices.filter((item) => item.lang && item.lang.toLowerCase().startsWith(target));
  if (!language.length) return null;
  const gender = state.prefs.voiceGender;
  if (gender !== 'auto') {
    const pattern =
      gender === 'female' ? /female|woman|zira|samantha|sara|maryam|hoda/i : /male|man|david|daniel|alex|mark|reza/i;
    const match = language.find((item) => pattern.test(item.name));
    if (match) return match;
  }
  return slot === 'B' && language.length > 1 ? language[1] : language[0];
}

async function speakTranslated(text, slot = 'A') {
  if (!text) return;
  const target = state.setup.target || 'fa';
  try {
    await speakFromBackend(text, slot);
    return;
  } catch (error) {
    /* the device's own voice, when the backend's voice cannot play here */
  }
  if (!('speechSynthesis' in window)) throw new Error('trNoSpeech');
  const voice = pickDeviceVoice(target, slot);
  if (!voice) throw new Error('trNoVoice');
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

/* ---------- events ---------- */

function bindStage() {
  const root = $('stage');

  root.addEventListener('click', (event) => {
    const goal = event.target.closest('[data-intent]');
    if (goal) {
      chooseIntent(goal.dataset.intent);
      return;
    }
    const tvApp = event.target.closest('[data-tv-app]');
    if (tvApp) {
      music.cue('select');
      openTvApp(tvApp.dataset.tvApp);
      return;
    }
    if (event.target.closest('#start-menu')) return openFullMenu();
    if (event.target.closest('#start-settings')) return openSettings();
    if (event.target.closest('#start-continue')) {
      music.cue('select');
      return startLive();
    }
    const menuItem = event.target.closest('.menu-item');
    if (menuItem) {
      selectMenuItem(menuItem, { cue: false });
      menuAction(menuItem.dataset.action);
      return;
    }
    const choice = event.target.closest('[data-choice]');
    if (choice) {
      const [stage, id] = choice.dataset.choice.split(':');
      choose(stage, id);
      return;
    }
    if (event.target.closest('#stage-back')) {
      return ui.intent ? go(orderPrevious(ui.stage)) : go(previousStage(ui.stage));
    }
    if (event.target.closest('#stage-start-back')) return go('start');
    if (event.target.closest('#stage-menu')) return go('menu');
    if (event.target.closest('#stage-continue')) {
      if (ui.intent) {
        if (orderNext(ui.stage) === 'ready') {
          fillDefaults();
          return go('ready');
        }
        return go(orderNext(ui.stage));
      }
      return go(nextStage(ui.stage));
    }
    if (event.target.closest('#stage-guide')) return openGuide();
    if (event.target.closest('#stage-edit')) {
      ui.intent = null;
      return go('language');
    }
    if (event.target.closest('#stage-start')) {
      const pending = ui.pending;
      ui.pending = null;
      ui.notice = '';
      startLive(pending);
      return;
    }
  });

  root.addEventListener('input', (event) => {
    if (event.target.id !== 'stage-search') return;
    ui.query = event.target.value;
    $('stage-options').innerHTML = optionsHtml(ui.stage);
    $('stage-empty').hidden = Boolean(filteredOptions(ui.stage).length);
  });
}

function bindEvents() {
  bindStage();

  // A browser gives no sound before a person's own first gesture: the score
  // starts there, and only when the preference is on.
  let armed = false;
  const armMusic = () => {
    if (armed) return;
    armed = true;
    music.gesture();
    if (state.prefs.sound) music.start(state.prefs.volume);
  };
  document.addEventListener('pointerdown', armMusic, { once: true, capture: true });
  document.addEventListener('keydown', armMusic, { once: true, capture: true });
  document.addEventListener('touchstart', armMusic, { once: true, capture: true, passive: true });

  $('sound').addEventListener('click', () => {
    state.prefs.sound = !state.prefs.sound;
    persist();
    paintSound();
    if (state.prefs.sound) {
      music.start(state.prefs.volume);
      music.cue('select');
    } else {
      music.cue('back');
      music.stop();
    }
  });

  $('volume')?.addEventListener('input', (event) => {
    state.prefs.volume = Math.min(1, Math.max(0, Number(event.target.value) || 0));
    persist();
    music.setVolume(state.prefs.volume);
    paintSound();
  });

  // The menu answers the pointer: hovering selects the item and says what it does.
  document.addEventListener('pointerover', (event) => {
    if (!event.target || !event.target.closest) return;
    const item = event.target.closest('.menu-item');
    if (item) selectMenuItem(item);
    const goal = event.target.closest('[data-intent]');
    if (goal) {
      document.querySelectorAll('.start-goal').forEach((one) => one.classList.toggle('is-picked', one === goal));
      const note = $('start-note');
      if (note) note.textContent = t(goal.dataset.noteKey || '');
    }
  });
  document.addEventListener('focusin', (event) => {
    if (!event.target || !event.target.closest) return;
    const item = event.target.closest('.menu-item');
    if (item) selectMenuItem(item);
    const goal = event.target.closest('[data-intent]');
    if (goal) {
      document.querySelectorAll('.start-goal').forEach((one) => one.classList.toggle('is-picked', one === goal));
      const note = $('start-note');
      if (note) note.textContent = t(goal.dataset.noteKey || '');
    }
  });

  $('sheet-close').addEventListener('click', () => sheet.close());
  $('sheet').addEventListener('click', (event) => {
    if (event.target === $('sheet')) sheet.close();
  });

  document.addEventListener('click', (event) => {
    if (!sheet.isOpen()) return;
    if ($('sheet').contains(event.target)) return;
    if (event.target.closest('[data-sheet-keep]')) return;
    // A menu door opens its own sheet from this same click; it must not be
    // closed again as the click bubbles up to the page. The three ways in do the
    // same: "just trying it out" opens the guided demo on this click.
    if (event.target.closest('.menu-item, .start-goal')) return;
    sheet.close();
  });

  const body = $('sheet-body');

  body.addEventListener('change', (event) => {
    const field = event.target.dataset.set;
    if (field === 'ocr') {
      state.prefs.ocr = pick(event.target.value, TEXT_LANGUAGES.map((language) => language.id), 'eng');
      persist();
    } else if (field === 'target') {
      state.setup = applyChoice(state.setup, 'target', event.target.value, env());
      persist();
      if (live) live.refresh();
    } else if (field === 'voice') {
      state.setup = applyChoice(state.setup, 'voice', event.target.value, env());
      persist();
      if (live) live.refresh();
    } else if (field === 'quality') {
      state.prefs.quality = pick(event.target.value, ['720', '1080'], PREF_DEFAULTS.quality);
      persist();
      if (live) live.refresh();
    } else if (field === 'color') {
      if (/^#[0-9a-fA-F]{6}$/.test(String(event.target.value))) {
        state.prefs.color = event.target.value;
        persist();
        if (live) live.refresh();
      }
    } else if (field === 'cameraDevice') {
      state.prefs.cameraDevice = String(event.target.value || '');
      persist();
    } else if (field === 'mode') {
      state.prefs.mode = pick(event.target.value, ['subtitle', 'screen'], PREF_DEFAULTS.mode);
      persist();
      if (live) live.refresh();
    } else if (field === 'voiceGender') {
      state.prefs.voiceGender = pick(event.target.value, ['auto', 'female', 'male'], PREF_DEFAULTS.voiceGender);
      persist();
    } else if (field === 'voiceA' || field === 'voiceB') {
      state.prefs[field] = String(event.target.value || '');
      persist();
    } else if (field === 'apiKey') {
      state.prefs.apiKey = String(event.target.value || '').slice(0, 200);
      persist();
    }
  });

  body.addEventListener('input', (event) => {
    const field = event.target.dataset.set;
    if (field === 'gameQuery') {
      const box = body.querySelector('#set-games');
      if (!box) return;
      box.dataset.query = event.target.value;
      box.innerHTML = gameListHtml(event.target.value);
    } else if (field === 'scale') {
      state.prefs.scale = clampInt(event.target.value, SUB_SCALE.min, SUB_SCALE.max, PREF_DEFAULTS.scale);
      persist();
      if (live) live.refresh();
    } else if (field === 'hold') {
      state.prefs.hold = clampInt(event.target.value, 1, 6, PREF_DEFAULTS.hold);
      persist();
      if (live) live.refresh();
    }
  });

  body.addEventListener('click', (event) => {
    const swatch = event.target.closest('[data-sub-color]');
    if (swatch) {
      state.prefs.color = swatch.dataset.subColor;
      persist();
      body.querySelectorAll('[data-sub-color]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.subColor === state.prefs.color));
      });
      const picker = body.querySelector('[data-set="color"]');
      if (picker) picker.value = state.prefs.color;
      if (live) live.refresh();
      return;
    }
    const bg = event.target.closest('[data-sub-bg]');
    if (bg) {
      state.prefs.bg = pick(bg.dataset.subBg, ['none', 'dim', 'solid'], PREF_DEFAULTS.bg);
      persist();
      body.querySelectorAll('[data-sub-bg]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.subBg === state.prefs.bg));
      });
      if (live) live.refresh();
      return;
    }
    const lineCount = event.target.closest('[data-sub-lines]');
    if (lineCount) {
      state.prefs.lines = clampInt(lineCount.dataset.subLines, 1, 3, PREF_DEFAULTS.lines);
      persist();
      body.querySelectorAll('[data-sub-lines]').forEach((button) => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.subLines) === state.prefs.lines));
      });
      if (live) live.refresh();
      return;
    }
    const dim = event.target.closest('[data-dim]');
    if (dim) {
      state.prefs.dim = dim.dataset.dim === 'on';
      persist();
      body.querySelectorAll('[data-dim]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.dim === (state.prefs.dim ? 'on' : 'off')));
      });
      if (live) live.refresh();
      return;
    }
    const choices = event.target.closest('[data-choices]');
    if (choices) {
      state.prefs.choices = choices.dataset.choices === 'on';
      persist();
      body.querySelectorAll('[data-choices]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.choices === (state.prefs.choices ? 'on' : 'off')));
      });
      if (live) live.refresh();
      return;
    }
    const sound = event.target.closest('[data-sound]');
    if (sound) {
      state.prefs.sound = sound.dataset.sound === 'on';
      persist();
      paintSound();
      if (state.prefs.sound) music.start(state.prefs.volume);
      else music.stop();
      body.querySelectorAll('[data-sound]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.sound === (state.prefs.sound ? 'on' : 'off')));
      });
      return;
    }
    const game = event.target.closest('[data-game]');
    if (game) {
      state.prefs.game = game.dataset.game;
      persist();
      game.parentElement.querySelectorAll('[data-game]').forEach((button) => {
        button.setAttribute('aria-checked', String(button.dataset.game === state.prefs.game));
      });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (sheet.isOpen()) {
      sheet.close();
      return;
    }
    if (live) {
      live.stop();
      return;
    }
    if (ui.stage === 'options') {
      music.cue('back');
      go('menu');
      return;
    }
    if (ui.stage === 'language' || ui.stage === 'ready') {
      music.cue('back');
      go('menu');
      return;
    }
    if (QUESTIONS.includes(ui.stage)) {
      music.cue('back');
      // A path of two questions steps back within itself, and the first step
      // goes back to the start screen.
      go(ui.intent ? orderPrevious(ui.stage) : previousStage(ui.stage));
      return;
    }
    if (ui.stage === 'menu') {
      music.cue('back');
      go('start');
    }
  });

  window.addEventListener('online', () => {
    if (live) live.refresh();
    else paint();
  });
  window.addEventListener('offline', () => {
    if (live) live.refresh();
  });
}

/**
 * Android TV remote: the arrows move focus in reading order and the centre
 * button (Enter) activates, because a D-pad has no pointer. A typing field and a
 * select keep their own arrow behaviour.
 */
function bindTvRemote() {
  const typing = (el) =>
    el &&
    (el.tagName === 'TEXTAREA' ||
      el.tagName === 'SELECT' ||
      (el.tagName === 'INPUT' && el.type !== 'range'));

  document.addEventListener('keydown', (event) => {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !backward) return;
    if (!sheet.isOpen() && !live) {
      const menu = document.querySelector('#stage .menu');
      if (menu) {
        const items = Array.from(menu.querySelectorAll('.menu-item'));
        if (!items.length) return;
        event.preventDefault();
        const focused = items.indexOf(document.activeElement);
        const chosen = items.findIndex((item) => item.classList.contains('is-selected'));
        const current = focused === -1 ? chosen : focused;
        const step = forward ? 1 : -1;
        const next = current === -1 ? 0 : (current + step + items.length) % items.length;
        items[next].focus();
        selectMenuItem(items[next]);
        return;
      }
    }
    if (!sheet.isOpen() && typing(document.activeElement)) return;

    const scope = sheet.isOpen() ? $('sheet') : live ? $('live') : $('app');
    const items = Array.from(
      scope.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex="0"]'
      )
    ).filter((el) => !el.closest('[hidden]') && el.getClientRects().length > 0);
    if (!items.length) return;

    event.preventDefault();
    const current = items.indexOf(document.activeElement);
    const step = forward ? 1 : -1;
    const next = current === -1 ? 0 : (current + step + items.length) % items.length;
    items[next].focus();
    items[next].scrollIntoView({ block: 'nearest' });
  });
}

/** Installs the offline shell when the app is served over http(s); optional. */
function registerShell() {
  if (!('serviceWorker' in navigator)) return;
  if (!window.location.protocol.startsWith('http')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* the app runs without the offline shell */
    });
  });
}

/** The page never pinches out of shape: the browser's own zoom gesture is
    refused, the way an installed app refuses it. */
['gesturestart', 'gesturechange', 'gestureend'].forEach((name) => {
  document.addEventListener(name, (event) => event.preventDefault(), { passive: false });
});

/**
 * A phone keeps the copy of the page it opened, so a build published while that
 * copy sits in the background is noticed when it comes back: the version file is
 * asked for once more, and only a different version reloads the page. A phone that
 * is offline keeps the copy it has. Bump `version.json` with every change here.
 */
const VERSION_URL = 'version.json';
let build = null;

async function readBuild() {
  try {
    const response = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data.build === 'string' ? data.build : null;
  } catch (error) {
    return null; // offline: this copy stays, and nothing is reloaded
  }
}

function watchBuild() {
  readBuild().then((value) => {
    build = value;
  });
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !build) return;
    const fresh = await readBuild();
    if (fresh && fresh !== build) location.reload();
  });
}

function init() {
  // A display window (?sub=CODE) shows the mirrored lines and nothing else.
  if (mountDisplay()) return;

  startField($('field'), { reduceMotion: reduceMotion() });
  setLang(state.setup.lang);
  restoreWords(state.setup.lang);
  bindEvents();
  bindTvRemote();
  registerShell();
  watchBuild();
  // The game list is the server's own archive: it is read now, and the list
  // says it is being read until the answer arrives.
  loadGameList();
  // Game Sub opens on the Max Payne 1 style main menu.
  paint();
}

init();
