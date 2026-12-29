/**
 * The TV display (`/game-sub/tv/`): a full-screen page for a TV browser
 * (Samsung Tizen, LG webOS, Google TV) that joins one session code on the
 * AIGAMERIA relay and draws every line the phone sends, in the size, colour,
 * background and line count chosen on the TV remote.
 */
import { setLang, t } from './i18n.js';
import { acceptsMirror, isValidCode, normalizeCode, relayClient } from './subtitle/relay.js';

const LOOK_KEY = 'aigameria.gamesub.tv';
const COLORS = ['#ffffff', '#ffe066', '#7cffb2', '#7ee3ff'];
const BGS = ['none', 'dim', 'solid'];
const LOOK_DEFAULT = { scale: 5, color: 0, bg: 1, lines: 2, speak: true };

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const params = new URLSearchParams(location.search);
setLang(params.get('ui') || 'en');

let look = readLook();
let code = normalizeCode(params.get('code') || '');
let client = null;
let items = [];

function readLook() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOOK_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        scale: Math.min(10, Math.max(1, Math.round(Number(saved.scale) || LOOK_DEFAULT.scale))),
        color: Math.min(COLORS.length - 1, Math.max(0, Math.round(Number(saved.color) || 0))),
        bg: Math.min(BGS.length - 1, Math.max(0, Math.round(Number(saved.bg) || 0))),
        lines: Math.min(3, Math.max(1, Math.round(Number(saved.lines) || LOOK_DEFAULT.lines))),
        speak: saved.speak !== false
      };
    }
  } catch (error) {
    /* blocked storage: the look stays for this visit */
  }
  return { ...LOOK_DEFAULT };
}

function saveLook() {
  try {
    localStorage.setItem(LOOK_KEY, JSON.stringify(look));
  } catch (error) {
    /* blocked storage: the look stays for this visit */
  }
}

function applyLook() {
  document.documentElement.style.setProperty('--factor', (0.6 + (look.scale - 1) * 0.0944).toFixed(3));
  document.documentElement.style.setProperty('--sub-color', COLORS[look.color] || COLORS[0]);
  document.body.dataset.bg = BGS[look.bg] || 'dim';
  const lineBtn = document.querySelector('[data-tv="lines"]');
  if (lineBtn) lineBtn.textContent = String(look.lines);
  const colorBtn = document.querySelector('[data-tv="color"]');
  if (colorBtn) colorBtn.style.color = COLORS[look.color] || COLORS[0];
  const speakBtn = document.querySelector('[data-tv="speak"]');
  if (speakBtn) {
    speakBtn.textContent = look.speak ? t('toggleOn') : t('toggleOff');
    speakBtn.setAttribute('aria-pressed', String(look.speak));
  }
}

function paintLines() {
  const shown = items.slice(-look.lines);
  $('lines').innerHTML = shown
    .map(
      (item) => `<li>
        <p class="src" dir="auto">${esc(item.source)}</p>
        <p class="line" dir="auto" lang="${esc(item.lang || '')}">${esc(item.target)}</p>
      </li>`
    )
    .join('');
  const empty = !shown.length;
  $('note').hidden = !empty;
  if (empty) $('note').textContent = t('tvWaiting');
}

function status(state, text) {
  const pill = $('status');
  pill.dataset.state = state;
  pill.textContent = text;
}

/** Dubbing through the TV: each line is read with the TV browser's own voice. */
function speakLine(item) {
  if (!look.speak || !('speechSynthesis' in window) || !item.target) return;
  try {
    const lang = String(item.lang || 'fa').toLowerCase();
    const voice = speechSynthesis.getVoices().find((one) => one.lang && one.lang.toLowerCase().startsWith(lang));
    if (!voice) return;
    const utterance = new SpeechSynthesisUtterance(item.target);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  } catch (error) {
    /* a TV without a voice still shows the line */
  }
}

function connect(target) {
  if (client) client.close();
  code = normalizeCode(target);
  if (!isValidCode(code)) {
    $('pair-note').textContent = t('tvBadCode');
    return;
  }
  $('pair-note').textContent = '';
  try {
    history.replaceState(null, '', `?code=${encodeURIComponent(code)}&ui=${encodeURIComponent(params.get('ui') || 'en')}`);
  } catch (error) {
    /* the address bar is the browser's own */
  }
  $('pair').hidden = true;
  $('stage').hidden = false;
  $('controls').hidden = false;
  items = [];
  paintLines();
  status('off', t('statusReady'));
  client = relayClient(code, {
    onLine: (payload) => {
      if (!acceptsMirror(payload, code)) return;
      items.push(payload);
      while (items.length > 3) items.shift();
      paintLines();
      status('on', t('subRelayOn'));
      speakLine(payload);
    },
    onStatus: (state) => {
      if (state === 'on') status('on', t('tvStatusOn'));
      else if (state === 'retry') status('retry', t('tvStatusWait'));
      else status('off', t('statusReady'));
    }
  });
}

$('full').textContent = t('tvFullscreen');
$('pair-hint').textContent = t('tvHint');
$('connect').textContent = t('tvConnect');
$('lbl-size').textContent = t('setSize');
$('lbl-color').textContent = t('setColor');
$('lbl-bg').textContent = t('setBackground');
$('lbl-lines').textContent = t('setLines');
$('lbl-speak').textContent = t('setVoice');
$('code').placeholder = 'ABC234';

$('connect').addEventListener('click', () => connect($('code').value));
$('code').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') connect($('code').value);
});
$('full').addEventListener('click', () => {
  const root = document.documentElement;
  if (document.fullscreenElement) {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    return;
  }
  if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
});
document.addEventListener('click', (event) => {
  const button = event.target && event.target.closest ? event.target.closest('[data-tv]') : null;
  if (!button) return;
  const action = button.dataset.tv;
  if (action === 'smaller') look.scale = Math.max(1, look.scale - 1);
  if (action === 'bigger') look.scale = Math.min(10, look.scale + 1);
  if (action === 'color') look.color = (look.color + 1) % COLORS.length;
  if (action === 'bg') look.bg = (look.bg + 1) % BGS.length;
  if (action === 'lines') look.lines = (look.lines % 3) + 1;
  if (action === 'speak') look.speak = !look.speak;
  saveLook();
  applyLook();
  paintLines();
});

applyLook();
if (code) {
  connect(code);
} else {
  $('pair').hidden = false;
  status('off', t('statusReady'));
}
