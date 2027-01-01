import * as THREE from 'three';
import { AICoreScene } from './ai/ai-core-scene.js';
import { MorphController } from './ai/morph-controller.js';
import { MediaFrame } from './ai/media-frame.js';
import { AIAnimationState, AIState } from './ai/animation-state.js';
import { PerformanceManager } from './ai/performance.js';
import { ChatClient } from './chat/aigameria-adapter.js';
import { connectBackend, backendBase } from './chat/aigameria-backend.js';
import { prepareAttachment } from './chat/media.js';
import { ensureLocalServer } from './chat/local-server.js';
import { transcribeVoice } from './chat/voice.js';
import { speakPlan, setVoiceProfile, stopSpeech } from './chat/speech.js';
import { normalizeLanguage, profileFor, profileFrom, loadBundle } from './voice/packs.js';
import { openVoicePackView } from './ui/voice-pack-view.js';
import { MediaHud } from './ui/media-hud.js';
import { LogoCycle } from './ai/logo-cycle.js';
import { HoloCore } from './coach/holo-core.js';
import { themeForGame } from './coach/theme.js';

THREE.ColorManagement.enabled = false;

const stage = document.getElementById('stage');
const statusText = document.getElementById('statusText');
const statusEl = document.getElementById('status');
const captionEl = document.getElementById('caption');
const threadEl = document.getElementById('thread');
const textEl = document.getElementById('text');
const fileEl = document.getElementById('file');
const attachRow = document.getElementById('attachRow');
const micBtn = document.getElementById('mic');
const sendBtn = document.getElementById('send');
const lightbox = document.getElementById('lightbox');
const lightboxInner = document.getElementById('lightboxInner');
const lightboxClose = document.getElementById('lightboxClose');
const lensBadge = document.getElementById('lensBadge');
const lensBadgeLabel = document.getElementById('lensBadgeLabel');
const lensShelf = document.getElementById('lensShelf');
const lensBackdrop = document.getElementById('lensBackdrop');
const lensClose = document.getElementById('lensClose');
const lensGameInput = document.getElementById('lensGame');
const lensTabs = Array.from(document.querySelectorAll('.lens-tab'));

// ---------------------------------------------------------------- the rooms
// One core, two rooms. Ask is the glass core and the open conversation; Coach
// is the same core cut into crystal, with the game of the coaching room. Both
// addresses (/ai/ and /coach/) open this one page.

const LENS_KEY = 'aigameria.core.lens';
const GAME_KEY = 'aigameria.core.game';

function storedValue(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function rememberValue(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    /* a private page keeps the room for this visit only */
  }
}

function addressLens() {
  if (/\/coach\/?$/i.test(location.pathname)) return 'coach';
  const params = new URLSearchParams(location.search);
  const named = String(params.get('lens') || '').toLowerCase();
  return named === 'coach' ? 'coach' : 'ask';
}

function addressGame() {
  const params = new URLSearchParams(location.search);
  return String(params.get('name') || params.get('game') || '').trim().slice(0, 80);
}

const lens = {
  current: addressLens(),
  game: addressGame() || storedValue(GAME_KEY).slice(0, 80),
};

const state = new AIAnimationState();
// The chat talks to the Aigameria backend's bot (POST /api/v1/ask) unless the
// host page has set an API of its own.
connectBackend();
const chat = new ChatClient();

let scene = null;
let mediaFrame = null;
let morph = null;
let hud = null;
let logoCycle = null;
let holo = null;

let mic = null;
let voice = null;
let startingVoice = false;
let recognition = null;
let hudFrame = 0;
let uiFrame = 0;
let notifyTimer = 0;
let attachments = [];

// ---------------------------------------------------------------- media layer

function boot() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = window.matchMedia('(max-width: 760px)').matches;
  const holoCanvas = document.getElementById('holoCore');
  if (holoCanvas) {
    try {
      holo = new HoloCore(holoCanvas, { reducedMotion: reduced });
    } catch (error) {
      console.warn('The holographic core could not start:', error);
      holo = null;
    }
    syncHoloTheme();
  }

  try {
    const performanceManager = new PerformanceManager({ isMobile: compact, reducedMotion: reduced });
    scene = new AICoreScene(stage, { performanceManager, reducedMotion: reduced });
    mediaFrame = new MediaFrame({
      parent: scene.coreGroup,
      camera: scene.camera,
      renderer: scene.renderer,
    });
    morph = new MorphController({ scene, mediaFrame, state, reducedMotion: reduced });
    // The core shows the marks by itself while it is idle.
    logoCycle = new LogoCycle({
      scene,
      particles: scene.particles,
      onChange: (label) => {
        if (label) statusText.textContent = label;
        else syncStatus();
      },
    });

    hud = new MediaHud({
      root: document.getElementById('mediaHud'),
      getUiTop: () => fitTop() * window.innerHeight,
      onPlayToggle: () => mediaFrame?.togglePlay(),
      onSeek: (fraction) => mediaFrame?.seek(fraction),
      onMute: () => mediaFrame?.toggleMute(),
      onExpand: expandCurrent,
      onClose: () => morph?.dismiss(),
    });

    scene.onFrame = (dt) => {
      updateHolo();
      morph.setMicLevel(mic ? readMic() : 0);
      morph.update(dt, { speechLevel: 0 });
      const working = state.current === AIState.THINKING || state.current === AIState.PROCESSING;
      scene.setEngineSpin(working);
      // The marks are only a thing the idle ask core does; the coach's crystal
      // is never turned into a logo.
      if (morph.mode !== 'core' || mic || working || lens.current === 'coach') logoCycle.hold();
      logoCycle.update(dt);
      if (++uiFrame % 20 === 0) scene.setUiTop(fitTop());
      if (++hudFrame % 2 === 0) hud.sync(mediaFrame.getScreenRect(), mediaFrame.describe());
    };
    scene.setUiTop(fitTop());

    // Tapping the formed image opens the large view.
    stage.addEventListener('click', (event) => {
      if (!mediaFrame?.asset || mediaFrame.asset.kind !== 'image') return;
      if (mediaFrame.opacity < 0.5) return;
      const rect = mediaFrame.getScreenRect();
      if (!rect) return;
      if (
        event.clientX >= rect.x &&
        event.clientX <= rect.x + rect.width &&
        event.clientY >= rect.y &&
        event.clientY <= rect.y + rect.height
      ) {
        openLightbox(mediaFrame.getAsset());
      }
    });
  } catch (error) {
    console.error('AI core could not start:', error);
    stage.classList.add('stage--fallback');
    stage.innerHTML =
      '<div class="stage-fallback"><p>3D display is unavailable on this device.</p><p>Messages still work; media opens in the large view.</p></div>';
    // The hologram has a canvas of its own: when the 3D scene cannot start,
    // the coach room still gets its core, driven by a slow timer.
    if (holo) window.setInterval(updateHolo, 120);
  }
}

// ------------------------------------------------------------------ the turns

const canShowActivity = () => !mic && (!morph || morph.mode === 'core');

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Nothing in an answer is markup of its own: it is escaped first, and only the
// marks a model writes, headings, lists, code and links, are made again.
function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, (character) => ESCAPES[character]);
}

function inlineHtml(text) {
  return text
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s.,;:!?)])/g, '$1<em>$2</em>')
    .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s.,;:!?)])/g, '$1<em>$2</em>')
    .replace(
      /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>'
    )
    .replace(
      /(^|[\s(])(https?:\/\/[^\s<)]+)/g,
      '$1<a href="$2" target="_blank" rel="noreferrer noopener">$2</a>'
    );
}

// A message is written the way a model writes it: paragraphs, headings, lists,
// quotes, code and links, which is what makes an answer read as an answer.
function markdownHtml(source) {
  const escaped = escapeHtml(source).replace(/\r\n?/g, '\n');
  const fences = [];
  const fenced = escaped.replace(/```[a-z0-9#+.-]*\n?([\s\S]*?)```/gi, (match, code) => {
    fences.push(`<pre><code>${code.replace(/\n$/, '')}</code></pre>`);
    return `\u0000${fences.length - 1}\u0000`;
  });

  const blocks = [];
  let paragraph = [];
  let quote = [];
  let list = null;

  const endParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(`<p>${paragraph.join('<br>')}</p>`);
    paragraph = [];
  };
  const endQuote = () => {
    if (!quote.length) return;
    blocks.push(
      `<blockquote>${quote.map((said) => `<p>${inlineHtml(said)}</p>`).join('')}</blockquote>`
    );
    quote = [];
  };
  const endList = () => {
    if (!list) return;
    const items = list.items.map((item) => `<li>${inlineHtml(item)}</li>`).join('');
    blocks.push(`<${list.tag}>${items}</${list.tag}>`);
    list = null;
  };
  const endAll = () => {
    endParagraph();
    endQuote();
    endList();
  };

  for (const raw of fenced.split('\n')) {
    const line = raw.trim();

    const fence = /^\u0000(\d+)\u0000$/.exec(line);
    if (fence) {
      endAll();
      blocks.push(fences[Number(fence[1])]);
      continue;
    }
    if (!line) {
      endAll();
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      endAll();
      const tag = heading[1].length <= 2 ? 'h3' : 'h4';
      blocks.push(`<${tag}>${inlineHtml(heading[2])}</${tag}>`);
      continue;
    }
    if (/^([-*_])\1{2,}$/.test(line)) {
      endAll();
      blocks.push('<hr>');
      continue;
    }
    if (line.startsWith('>')) {
      endParagraph();
      endList();
      quote.push(line.replace(/^>\s?/, ''));
      continue;
    }

    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      endParagraph();
      endQuote();
      if (!list || list.tag !== 'ul') {
        endList();
        list = { tag: 'ul', items: [] };
      }
      list.items.push(bullet[1]);
      continue;
    }
    const numbered = /^\d{1,2}[.)]\s+(.*)$/.exec(line);
    if (numbered) {
      endParagraph();
      endQuote();
      if (!list || list.tag !== 'ol') {
        endList();
        list = { tag: 'ol', items: [] };
      }
      list.items.push(numbered[1]);
      continue;
    }

    endQuote();
    endList();
    paragraph.push(inlineHtml(line));
  }

  endAll();
  return blocks.join('');
}

// Each room keeps its own conversation on the page: switching the room never
// mixes one conversation into the other, and the text itself is never put in
// the address.
const conversations = { ask: [], coach: [] };
const writing = { ask: false, coach: false };
let requestLens = null;

function nearEnd() {
  return threadEl.scrollHeight - threadEl.scrollTop - threadEl.clientHeight < 90;
}

function scrollToEnd(force = false) {
  if (!force && !nearEnd()) return;
  threadEl.scrollTop = threadEl.scrollHeight;
}

function buildWriting() {
  const turn = document.createElement('div');
  turn.className = 'turn assistant is-writing';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    bubble.appendChild(dot);
  }
  turn.appendChild(bubble);
  return turn;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function languageName(code) {
  return String(code || '').toLowerCase().startsWith('en') ? 'English' : 'فارسی';
}

function latestCoachPlan() {
  const list = conversations.coach;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i].kind === 'coach-plan') return list[i];
  }
  return null;
}

function updateCoachProgress() {
  const plan = latestCoachPlan();
  if (!plan) {
    scene?.setCoachPlan(0, 0);
    return;
  }
  const total = plan.steps.length;
  const done = plan.done.filter(Boolean).length;
  scene?.setCoachPlan(total, done);
}

function buildCoachIntro(item) {
  const turn = el('div', 'turn assistant coach-card');
  const card = el('div', 'coach-card-body');
  const head = el('div', 'coach-card-head');
  head.appendChild(el('span', 'coach-card-kicker', 'AI Game Coaching Academy'));
  head.appendChild(el('span', 'coach-pill', lens.game ? lens.game : 'No game set'));
  card.appendChild(head);
  card.appendChild(el('h3', 'coach-title', 'What are we working on?'));
  card.appendChild(
    el(
      'p',
      'coach-summary',
      'Name your game in the room badge above, or just ask. Your coach finds the exact steps, settings and tips for it, in your language, and turns them into a plan you can tick off here.',
    ),
  );
  const chips = el('div', 'coach-chips');
  const prompts = item.prompts || [
    'Best settings for this game',
    'A starter plan to improve my play',
    'Latest patch notes and what changed',
  ];
  prompts.forEach((prompt) => {
    const chip = el('button', 'coach-chip', prompt);
    chip.type = 'button';
    chip.addEventListener('click', () => {
      textEl.value = prompt;
      updateSend();
      sendMessage();
    });
    chips.appendChild(chip);
  });
  card.appendChild(chips);
  turn.appendChild(card);
  return turn;
}

// A formation written in an answer (4-2-4, 4-3-1-2) is a tactic, not a number:
// each one is marked up so the coach room can draw it as a chip.
const FORMATION_MARK = /(\b\d(?:\s?-\s?\d){2,3}\b)/g;

function decorateFormations(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement && node.parentElement.closest('a, code, pre')) continue;
    if (!/\b\d(?:\s?-\s?\d){2,3}\b/.test(node.nodeValue)) continue;
    nodes.push(node);
  }
  for (const node of nodes) {
    const parts = node.nodeValue.split(FORMATION_MARK);
    if (parts.length < 3) continue;
    const fragment = document.createDocumentFragment();
    parts.forEach((part, index) => {
      if (index % 2 === 1) {
        const chip = document.createElement('span');
        chip.className = 'form-chip';
        chip.textContent = part.replace(/\s+/g, '');
        fragment.appendChild(chip);
      } else if (part) {
        fragment.appendChild(document.createTextNode(part));
      }
    });
    node.parentNode.replaceChild(fragment, node);
  }
}

function buildCoachPlan(item) {
  const turn = el('div', 'turn assistant coach-card');
  const card = el('div', 'coach-card-body');
  card.setAttribute('dir', directionOf(item.language));
  const s = item.structured || {};
  // An answer that names the game it is about moves the hologram to that game.
  if (s.game) syncHoloTheme(String(s.game));
  const head = el('div', 'coach-card-head');
  head.appendChild(el('span', 'coach-card-kicker', 'AI Game Coaching Academy'));
  head.appendChild(el('span', 'coach-pill', String(s.game || lens.game || 'General coaching')));
  if (item.language) head.appendChild(el('span', 'coach-pill', languageName(item.language)));
  card.appendChild(head);

  const title = String(s.topic || '').trim() || 'Coach plan';
  card.appendChild(el('h3', 'coach-title', title));

  if (s.summary) {
    const summary = el('p', 'coach-summary');
    summary.innerHTML = markdownHtml(String(s.summary));
    decorateFormations(summary);
    card.appendChild(summary);
  } else if (item.text && !item.steps.length) {
    const body = el('div', 'coach-summary');
    body.innerHTML = markdownHtml(item.text);
    decorateFormations(body);
    card.appendChild(body);
  }

  if (item.steps.length) {
    const label = el('p', 'coach-section-label', '');
    const paintLabel = () => {
      const done = item.done.filter(Boolean).length;
      label.textContent = `Steps · ${done} of ${item.steps.length} done`;
    };
    paintLabel();
    card.appendChild(label);
    const list = el('ol', 'coach-steps');
    item.steps.forEach((step, index) => {
      const button = el('button', 'coach-step');
      button.type = 'button';
      button.dataset.done = item.done[index] ? 'true' : 'false';
      button.setAttribute('aria-pressed', item.done[index] ? 'true' : 'false');
      const check = el('span', 'coach-check', '✓');
      check.setAttribute('aria-hidden', 'true');
      button.appendChild(check);
      const words = el('span', 'coach-step-text');
      words.innerHTML = markdownHtml(step);
      button.appendChild(words);
      button.addEventListener('click', () => {
        item.done[index] = !item.done[index];
        button.dataset.done = item.done[index] ? 'true' : 'false';
        button.setAttribute('aria-pressed', item.done[index] ? 'true' : 'false');
        paintLabel();
        updateCoachProgress();
      });
      list.appendChild(button);
    });
    card.appendChild(list);
  }

  const settings = Array.isArray(s.loadout_or_settings)
    ? s.loadout_or_settings.filter((one) => String(one || '').trim())
    : [];
  if (settings.length) {
    card.appendChild(el('p', 'coach-section-label', 'Loadout and settings'));
    const list = el('ul', 'coach-list');
    settings.forEach((one) => {
      const li = el('li');
      li.innerHTML = markdownHtml(one);
      list.appendChild(li);
    });
    card.appendChild(list);
  }

  const tips = Array.isArray(s.pro_tips) ? s.pro_tips.filter((one) => String(one || '').trim()) : [];
  if (tips.length) {
    card.appendChild(el('p', 'coach-section-label', 'Pro tips'));
    const list = el('ul', 'coach-list');
    tips.forEach((one) => {
      const li = el('li');
      li.innerHTML = markdownHtml(one);
      list.appendChild(li);
    });
    card.appendChild(list);
  }

  const sources = Array.isArray(s.sources)
    ? s.sources.filter((one) => one && typeof one.url === 'string' && one.url)
    : [];
  if (sources.length) {
    card.appendChild(el('p', 'coach-section-label', 'Sources'));
    const row = el('div', 'coach-sources');
    sources.slice(0, 6).forEach((one) => {
      const link = el('a', 'coach-source', String(one.title || one.url).slice(0, 80));
      link.href = one.url;
      link.target = '_blank';
      link.rel = 'noreferrer noopener';
      row.appendChild(link);
    });
    card.appendChild(row);
  }

  if (item.steps.length === 0 && item.text && s.summary) {
    const more = el('div', 'coach-summary');
    more.innerHTML = markdownHtml(item.text);
    decorateFormations(more);
    card.appendChild(more);
  }

  turn.appendChild(card);
  return turn;
}

const RTL_LANGUAGES = new Set(['fa', 'ar', 'he', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

// A bubble's reading direction: the language of the answer when the page knows
// it, and otherwise the direction of its own first letter.
function directionOf(lang) {
  const code = String(lang || '').trim().toLowerCase().slice(0, 2);
  if (!code) return 'auto';
  return RTL_LANGUAGES.has(code) ? 'rtl' : 'ltr';
}

function buildTurn(item) {
  if (item.kind === 'coach-intro') return buildCoachIntro(item);
  if (item.kind === 'coach-plan') return buildCoachPlan(item);

  const turn = document.createElement('div');
  turn.className = `turn ${item.role}${item.note ? ' is-note' : ''}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  // A Persian answer reads right to left, its lists and quotes included.
  bubble.setAttribute('dir', item.role === 'user' ? 'auto' : directionOf(item.lang));
  if (item.role === 'assistant') {
    bubble.innerHTML = markdownHtml(item.text);
  } else {
    // The pictures of a message sit inside its own bubble, the way a chat
    // shows them, instead of a file name typed under the words.
    const shots = buildBubbleMedia(item.media);
    if (shots) bubble.appendChild(shots);
    if (item.text) {
      const words = document.createElement('div');
      words.className = 'bubble-text';
      words.textContent = item.text;
      bubble.appendChild(words);
    } else if (shots) {
      bubble.classList.add('is-media-only');
    }
  }
  turn.appendChild(bubble);
  return turn;
}

// The photos and clips of a sent message: a thumbnail each, opening the large
// viewer when tapped.
function buildBubbleMedia(media) {
  const list = Array.isArray(media)
    ? media.filter((one) => one && one.url && (one.kind === 'image' || one.kind === 'video'))
    : [];
  if (!list.length) return null;
  const row = document.createElement('div');
  row.className = 'bubble-shots';
  row.dataset.count = String(Math.min(list.length, 4));
  for (const one of list) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bubble-shot';
    button.setAttribute(
      'aria-label',
      one.kind === 'video' ? `Open the video ${one.name || ''}`.trim() : 'Open the photo',
    );
    if (one.kind === 'video') {
      const video = document.createElement('video');
      video.src = one.url;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('playsinline', '');
      button.appendChild(video);
      const tag = document.createElement('span');
      tag.className = 'bubble-shot-tag';
      tag.textContent = 'Video';
      button.appendChild(tag);
    } else {
      const img = document.createElement('img');
      img.src = one.url;
      img.alt = one.name || 'Photo';
      img.loading = 'lazy';
      button.appendChild(img);
    }
    button.addEventListener('click', () =>
      openLightbox({ kind: one.kind, url: one.url, title: one.name }),
    );
    row.appendChild(button);
  }
  return row;
}

function renderThread() {
  threadEl.replaceChildren();
  const list = conversations[lens.current];
  for (const item of list) threadEl.appendChild(buildTurn(item));
  if (writing[lens.current]) threadEl.appendChild(buildWriting());
  threadEl.scrollTop = threadEl.scrollHeight;
}

// A turn is added at the end of its room's conversation, which stays where the
// reader left it: the newest one is kept in reach unless they scrolled up.
function addTurnFor(room, role, text, { note = false, media = [], lang = '' } = {}) {
  hideWritingFor(room);
  const item = { role, text, note, media, lang };
  conversations[room].push(item);
  if (room !== lens.current) return null;
  const turn = buildTurn(item);
  const kept = nearEnd();
  threadEl.appendChild(turn);
  scrollToEnd(kept || threadEl.childElementCount === 1);
  return turn;
}

function addTurn(role, text, options = {}) {
  return addTurnFor(lens.current, role, text, options);
}

function showWritingFor(room) {
  writing[room] = true;
  if (room !== lens.current) return;
  threadEl.querySelector('.is-writing')?.remove();
  threadEl.appendChild(buildWriting());
  scrollToEnd(true);
}

function hideWritingFor(room) {
  writing[room] = false;
  if (room !== lens.current) return;
  threadEl.querySelector('.is-writing')?.remove();
}

function showWriting() {
  showWritingFor(lens.current);
}

function hideWriting() {
  hideWritingFor(lens.current);
}

function addCoachAnswer(response, room) {
  hideWritingFor(room);
  const structured = response.structured && typeof response.structured === 'object' ? response.structured : null;
  const steps = structured && Array.isArray(structured.steps)
    ? structured.steps.map((one) => String(one || '').trim()).filter(Boolean)
    : [];
  const item = {
    kind: 'coach-plan',
    role: 'assistant',
    text: String(response.text || ''),
    structured: structured || {},
    language: response.language || '',
    steps,
    done: steps.map(() => false),
  };
  conversations[room].push(item);
  if (room === lens.current) {
    const kept = nearEnd();
    threadEl.appendChild(buildTurn(item));
    scrollToEnd(kept || threadEl.childElementCount === 1);
  }
  if (room === 'coach') updateCoachProgress();
}

function ensureCoachIntro() {
  if (conversations.coach.some((item) => item.kind === 'coach-intro')) return;
  conversations.coach.unshift({ kind: 'coach-intro', role: 'assistant' });
}

// ----------------------------------------------------------------------- chat

chat.on('thinking', () => {
  const room = requestLens || lens.current;
  if (canShowActivity() && room === lens.current) state.set(AIState.THINKING);
  showWritingFor(room);
});
chat.on('response', async (response) => {
  const room = requestLens || lens.current;
  requestLens = null;
  // The coach says its answer aloud in the voice and the tone of its genre,
  // in the answer's own language; a page that cannot speak keeps the turn.
  if (response.speech) speakPlan(response.speech);
  // A page that carries the game-mark handle shows the company of the game the
  // answer is about; a page without it keeps its own core.
  const namedGame = response.structured?.game || (room === 'coach' ? lens.game : '');
  if (namedGame) window.AigameriaLogo?.showGame?.(namedGame);
  if (response.media) {
    if (response.text) addTurnFor(room, 'assistant', response.text, { lang: response.language });
    captionEl.textContent = '';
    captionEl.classList.remove('is-note');
    if (morph) await morph.presentMedia(response.media);
    else openLightbox(response.media);
    return;
  }
  // A file that did not reach the coach is said out loud, once, beside the
  // answer: the player has to know what was not looked at.
  const report = response.mediaReport;
  if (report && Number(report.failed) > 0 && Array.isArray(report.errors) && report.errors.length) {
    addTurnFor(room, 'assistant', String(report.errors[0]), { note: true });
  }
  if (room === 'coach') {
    addCoachAnswer(response, room);
    if (room === lens.current) state.set(AIState.TEXT_RESPONSE);
    return;
  }
  if (!response.text) {
    settleIdle();
    return;
  }
  addTurnFor(room, 'assistant', response.text, { lang: response.language });
  if (room === lens.current) state.set(AIState.TEXT_RESPONSE);
});
chat.on('error', (message) => {
  const room = requestLens || lens.current;
  requestLens = null;
  hideWritingFor(room);
  // What went wrong is part of the conversation while the core is shown; the
  // state carries it there, so it is written into the turns once.
  if (room === lens.current && morph && morph.mode === 'core') {
    state.set(AIState.ERROR, { message });
  } else {
    addTurnFor(room, 'assistant', message, { note: true });
  }
  // The message is put back so the next try is one tap, not a retype.
  restoreFailedMessage(room);
});

function settleIdle() {
  if (mic) {
    state.set(AIState.LISTENING);
    return;
  }
  if (!morph) {
    state.set(AIState.IDLE);
    return;
  }
  if (morph.mode === 'media') {
    state.set(morph.displayState());
    return;
  }
  if (morph.mode !== 'core') return;
  state.set(AIState.IDLE);
}

// What is typed is sent, and the button says whether there is anything to send.
function updateSend() {
  sendBtn.disabled = !textEl.value.trim() && attachments.length === 0;
}

async function sendMessage() {
  // A voice message still being heard is finished first, so its last words are
  // sent with the rest instead of landing in an empty box afterwards.
  if (voice) {
    const session = voice;
    stopVoice();
    await session.done;
  }
  if (recognition) stopListening();
  const text = textEl.value.trim();
  if (!text && !attachments.length) return;
  // The next voice note is heard in the language this one was written in.
  rememberSpeechLanguage();
  // A file still being read is waited for, so the message carries the picture
  // itself and not only its name.
  const reading = attachments.filter((item) => item.state === 'reading' && item.done);
  if (reading.length) await Promise.all(reading.map((item) => item.done));

  const room = lens.current;
  const sent = attachments.slice();
  // The screens stay in the conversation, inside the bubble that sent them.
  // The core is no longer turned into a viewer on send: that is what pushed the
  // chat down and left the picture floating above it.
  const pictures = sent
    .filter((item) => item.kind === 'image' || item.kind === 'video')
    .map((item) => ({ kind: item.kind, url: item.url, name: item.name }));
  const said = [
    text,
    ...sent.filter((item) => item.kind !== 'image' && item.kind !== 'video').map((item) => item.name),
  ]
    .filter(Boolean)
    .join('\n');
  lastSent = { room, text, files: sent.map((item) => item.file).filter(Boolean) };
  textEl.value = '';
  textEl.style.height = '';
  heardBySpeech = false;
  updateSend();
  addTurnFor(room, 'user', said, { media: pictures });
  // The bubble keeps the preview URL, so it is not revoked with the composer.
  clearAttachments({ keepUrls: pictures.length > 0 });
  requestLens = room;
  // The coach room tells the backend which game it is coaching and the language
  // it answers in; the answer comes in the language the question was written
  // in. Ask sends only the question, as before.
  const context = room === 'coach'
    ? { game: lens.game || undefined, language: window.AIGAMERIA_SPEECH_LANG || undefined }
    : null;
  chat.send({ text, attachments: sent, context, history: historyFor(room) });
}

// The message that is in flight, so a request that never came back can be sent
// again with one tap instead of being retyped (and its photo re-picked).
let lastSent = null;

// When a request failed before any answer arrived, the words go back into the
// box and the files back into the composer. Nothing is lost to a dropped line.
function restoreFailedMessage(room) {
  if (!lastSent || lastSent.room !== room) return;
  const { text, files } = lastSent;
  lastSent = null;
  if (!textEl.value.trim() && text) {
    textEl.value = text;
    textEl.style.height = 'auto';
    textEl.style.height = `${Math.min(132, textEl.scrollHeight)}px`;
  }
  for (const file of files) {
    if (!attachments.some((item) => item.file === file)) addAttachment(file);
  }
  updateSend();
}

// The earlier turns of this room, trimmed, so a follow-up ("بعدش؟", "نشد")
// continues the same conversation instead of starting from nothing.
function historyFor(room) {
  const list = conversations[room] || [];
  const turns = [];
  let asked = '';
  for (const item of list) {
    if (item.role === 'user') {
      asked = String(item.text || '').trim();
      continue;
    }
    if (item.role !== 'assistant' || !asked) continue;
    const answered = String(item.text || '').trim();
    if (!answered) continue;
    turns.push({
      question: asked.slice(0, 800),
      answer: answered.slice(0, 1200),
      game: item.structured?.game || undefined,
    });
    asked = '';
  }
  return turns.slice(-4);
}

sendBtn.addEventListener('click', sendMessage);
textEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendMessage();
  }
});
textEl.addEventListener('input', () => {
  heardBySpeech = false;
  textEl.style.height = 'auto';
  textEl.style.height = `${Math.min(132, textEl.scrollHeight)}px`;
  updateSend();
  // A message that is written in another language is heard in that one too.
  if (recognition) return;
  if (textEl.value.trim().length >= 2) rememberSpeechLanguage();
});

// ----------------------------------------------------------------- attachments

fileEl.addEventListener('change', () => {
  for (const file of fileEl.files ?? []) addAttachment(file);
  fileEl.value = '';
});

// A picked file is not yet a picture the coach can see: it is prepared here
// first, and its chip says what happened. A file that could not be read keeps
// its place and its reason, and goes to the coach as failed instead of quietly
// vanishing from the message.
function addAttachment(file) {
  const item = {
    kind: file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : 'file',
    name: file.name || 'file',
    url: URL.createObjectURL(file),
    file,
    state: 'reading',
    progress: 0,
    note: '',
    error: '',
    outgoing: [],
  };
  attachments.push(item);
  renderAttachments();
  prepare(item);
}

function prepare(item) {
  item.state = 'reading';
  item.progress = 0;
  item.error = '';
  item.outgoing = [];
  item.done = prepareAttachment(item.file, {
    onProgress: (value) => {
      const next = Math.max(0, Math.min(1, Number(value) || 0));
      if (next - item.progress < 0.08 && next < 1) return;
      item.progress = next;
      renderAttachments();
    },
  }).then((ready) => {
    item.kind = ready.kind === 'video' ? 'video' : ready.kind === 'image' ? 'image' : item.kind;
    item.state = ready.state === 'ready' ? 'ready' : 'failed';
    item.outgoing = Array.isArray(ready.outgoing) ? ready.outgoing : [];
    item.note = ready.note || '';
    item.error = ready.error || '';
    item.frames = ready.frames || 0;
    item.duration = ready.duration || 0;
    item.progress = 1;
    renderAttachments();
    return item;
  });
  return item.done;
}

function clearAttachments({ keepUrls = false } = {}) {
  for (const item of attachments) {
    if (!keepUrls && item.file && item.url) URL.revokeObjectURL(item.url);
  }
  attachments = [];
  renderAttachments();
}

function removeAttachment(index) {
  const item = attachments[index];
  if (item?.file && item.url) URL.revokeObjectURL(item.url);
  attachments.splice(index, 1);
  renderAttachments();
}

function renderAttachments() {
  attachRow.replaceChildren();
  attachRow.hidden = attachments.length === 0;
  attachments.forEach((item, index) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.dataset.kind = item.kind;
    chip.dataset.state = item.state;
    if (item.kind === 'image') {
      const img = document.createElement('img');
      img.src = item.url;
      img.alt = '';
      chip.appendChild(img);
    } else {
      const tag = document.createElement('span');
      tag.className = 'chip-tag';
      tag.textContent = item.kind === 'video' ? 'Video' : item.kind === 'audio' ? 'Voice' : 'File';
      chip.appendChild(tag);
    }
    const name = document.createElement('span');
    name.className = 'chip-name';
    name.textContent = item.name;
    chip.appendChild(name);
    const state = document.createElement('span');
    state.className = 'chip-state';
    if (item.state === 'reading') {
      state.textContent = item.kind === 'video'
        ? `Reading ${Math.max(1, Math.round(item.progress * 100))}%`
        : 'Reading…';
    } else if (item.state === 'failed') {
      state.textContent = 'Not read';
    } else if (item.note) {
      state.textContent = item.note;
    }
    if (state.textContent) chip.appendChild(state);
    if (item.state === 'failed' && item.error) {
      chip.title = item.error;
      const again = document.createElement('button');
      again.type = 'button';
      again.className = 'chip-x';
      again.setAttribute('aria-label', `Try ${item.name} again`);
      again.textContent = '↻';
      again.addEventListener('click', () => prepare(item));
      chip.appendChild(again);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-x';
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => removeAttachment(index));
    chip.appendChild(remove);
    attachRow.appendChild(chip);
  });
  updateSend();
}

// ------------------------------------------------------------------ microphone

// The site's own hearing writes what is said: while the person speaks the
// microphone is cut into short pieces and each piece is sent to the site's own
// backend, which transcribes with faster-whisper on our own server — no
// outside voice service, no key. A clear pause closes a piece, so the words
// land in the message box while the sentence is still being said, in whichever
// language was spoken: the hearing chooses the language from the speech
// itself, so every language is answered. Tap once to speak, again to stop.
const VOICE_URL = (() => {
  const named = String(window.AIGAMERIA_VOICE_URL || '').replace(/\/$/, '');
  return named || `${backendBase()}/aigameria-ai`;
})();
const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

// The button says what it does here: it writes the words that are said, or it
// records a voice note where the words cannot be heard.
if (VOICE_URL || SpeechClass) {
  micBtn.title = 'Speak your message';
  const micLabel = micBtn.querySelector('.sr-only');
  if (micLabel) micLabel.textContent = 'Speak your message';
}

// The words are heard in the language the page is used in: the one a host page
// names with window.AIGAMERIA_SPEECH_LANG, the one the last message was written
// in, or Persian, which is the language the coach answers in. The phone's own
// language is no help here: a phone that is set to English is used in Persian.
const SPEECH_KEY = 'aigameria.speech.lang';
// What the recogniser wrote is never taken as the language this page is used
// in: a Persian sentence a recogniser heard as English would lock it to English.
let heardBySpeech = false;

// The language a piece of text is written in, as a recogniser names it.
function languageOf(text) {
  const said = String(text || '');
  if (/[\u0600-\u06FF]/.test(said)) {
    return /[\u067E\u0686\u0698\u06AF\u06CC\u06A9]/.test(said) ? 'fa-IR' : 'ar-SA';
  }
  if (/[\u0400-\u04FF]/.test(said)) return 'ru-RU';
  if (/[\u4E00-\u9FFF]/.test(said)) return 'zh-CN';
  if (/[\u3040-\u30FF]/.test(said)) return 'ja-JP';
  if (/[\uAC00-\uD7AF]/.test(said)) return 'ko-KR';
  if (/[\u0590-\u05FF]/.test(said)) return 'he-IL';
  if (/[\u0900-\u097F]/.test(said)) return 'hi-IN';
  if (/[\u0370-\u03FF]/.test(said)) return 'el-GR';
  return 'en-US';
}

function rememberSpeechLanguage() {
  if (heardBySpeech) return;
  const said = textEl.value.trim();
  if (!said) return;
  typedLanguage = languageOf(said);
}

// The language this tab was typed in: a value kept in the browser from an
// earlier English mistake is never read again.
let typedLanguage = '';

function speechLanguage() {
  return String(window.AIGAMERIA_SPEECH_LANG || typedLanguage || 'fa-IR');
}

// The language the site's own hearing is asked for: the one a host page names
// with window.AIGAMERIA_SPEECH_LANG, else whatever was spoken — the hearing
// picks it from the speech, so every language is heard without a setting.
// Finding the language costs a pass of its own on the server, so the pieces
// after the first one of a message are heard in the language the first piece
// already found.
let heardLanguage = '';

function voiceLanguage() {
  const named = String(window.AIGAMERIA_SPEECH_LANG || '').trim().toLowerCase();
  if (named && named !== 'auto') return named.replace('_', '-').split('-')[0] || 'auto';
  return heardLanguage || 'auto';
}

// How live listening cuts a message into pieces: a clear pause after speech
// closes one at once, and long speech is cut at the cap so its words keep
// arriving while it is still being said.
const PIECE_PAUSE_MS = 900;
const PIECE_MAX_MS = 6500;
const PIECE_MIN_MS = 1200;
// Listening ends by itself after this much quiet once words were heard, the
// way the newer voice buttons finish a message without a second tap.
const AUTO_STOP_MS = 6000;
const SPEECH_LEVEL = 0.012;

function recorderMimeType() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  for (const type of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

// The loudness of the room right now, 0 to about 1, for the core and for the
// pause that closes a piece.
function roomLevel(source) {
  if (!source?.analyser || !source?.data) return 0;
  source.analyser.getByteTimeDomainData(source.data);
  let sum = 0;
  for (let i = 0; i < source.data.length; i++) {
    const v = (source.data[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / source.data.length);
}

function beginPiece(session) {
  if (!session || session.stopped || voice !== session) return;
  let recorder;
  try {
    recorder = session.mime
      ? new MediaRecorder(session.stream, { mimeType: session.mime })
      : new MediaRecorder(session.stream);
  } catch {
    notify('The microphone could not record on this browser.');
    stopVoice();
    return;
  }
  const chunks = [];
  session.recorder = recorder;
  session.pieceStartedAt = performance.now();
  session.quietSince = 0;
  session.pieceSpoke = false;
  recorder.ondataavailable = (event) => {
    if (event.data?.size) chunks.push(event.data);
  };
  recorder.onstop = () => {
    if (session.recorder === recorder) session.recorder = null;
    const type = recorder.mimeType || session.mime || 'audio/webm';
    const blob = new Blob(chunks, { type });
    // Only a piece with speech in it is worth sending; silence waits for the
    // next sentence instead of asking the hearing for words that are not there.
    // The piece the tap closed is always sent, so a quiet voice is never lost.
    if ((session.pieceSpoke || session.stopped) && blob.size) queuePiece(session, blob, type);
    if (session.stopped) releaseVoice(session);
    else beginPiece(session);
  };
  try {
    recorder.start();
  } catch {
    notify('The microphone could not record on this browser.');
    stopVoice();
  }
}

function queuePiece(session, blob, type) {
  session.pending += 1;
  session.queue = session.queue
    .then(async () => {
      try {
        const heard = await transcribeVoice(blob, type, { base: VOICE_URL, language: voiceLanguage() });
        if (heard?.text) appendWords(session, heard.text);
        // The language that was spoken is what the coach answers in: the pack
        // for it is checked on this device, and fetched when it is not here.
        if (heard?.language) {
          heardLanguage = normalizeLanguage(heard.language) || heard.language;
          prepareLanguage(heard.language);
        }
      } catch (error) {
        session.failed = true;
        notify(String((error && error.message) || error));
      } finally {
        session.pending -= 1;
        if (session.stopped && session.pending === 0) finishVoice(session);
      }
    })
    .catch(() => {});
}

function appendWords(session, said) {
  const words = String(said || '').trim();
  if (!words) return;
  session.heard = true;
  const current = textEl.value;
  // What was already typed stays in front; the new words follow it with one
  // space between.
  const gap = current && !/\s$/.test(current) ? ' ' : '';
  textEl.value = `${current}${gap}${words}`;
  textEl.style.height = 'auto';
  textEl.style.height = `${Math.min(132, textEl.scrollHeight)}px`;
  heardBySpeech = true;
  updateSend();
  captionEl.textContent = '';
  captionEl.classList.remove('is-note');
}

// The voice answers in the language it was spoken to. A language this device
// already holds is used at once; one it does not hold opens the card in the
// middle of the page, and its pack comes in with Petros Download while the
// message itself is already on its way — the check never holds a turn.
let preparingLanguage = '';

async function prepareLanguage(tag) {
  const code = normalizeLanguage(tag);
  if (!code) return;
  // The pack may already be on this device without having been read into the
  // page yet; only a language the device truly lacks asks for the card.
  let held = profileFor(code);
  if (!held) {
    const bundle = await loadBundle();
    held = bundle ? profileFrom(bundle, code) : null;
  }
  if (held) {
    setVoiceProfile(held);
    return;
  }
  if (preparingLanguage === code) return;
  preparingLanguage = code;
  openVoicePackView({ language: code })
    .then((profile) => {
      if (profile) setVoiceProfile(profile);
    })
    .catch(() => notify('The voice for that language could not be kept on this device.'))
    .finally(() => {
      preparingLanguage = '';
    });
}

// A piece is closed on a clear pause after speech, or when it has run long
// enough that its words should be on their way already.
function watchVoice() {
  const session = voice;
  if (!session || session.stopped || !session.recorder) return;
  const now = performance.now();
  if (roomLevel(session) >= SPEECH_LEVEL) {
    session.pieceSpoke = true;
    session.quietSince = 0;
  } else if (session.pieceSpoke && !session.quietSince) {
    session.quietSince = now;
  }
  const elapsed = now - session.pieceStartedAt;
  const quiet = session.quietSince ? now - session.quietSince : 0;
  if (
    (session.pieceSpoke && quiet >= PIECE_PAUSE_MS && elapsed >= PIECE_MIN_MS) ||
    elapsed >= PIECE_MAX_MS
  ) {
    closePiece(session);
    return;
  }
  // Nothing new was said for a while after words were already written: the
  // message is done, so the microphone is let go the same way a tap lets it go.
  if (session.heard && !session.pieceSpoke && elapsed >= AUTO_STOP_MS) stopVoice();
}

function closePiece(session) {
  const recorder = session?.recorder;
  if (!recorder || recorder.state === 'inactive') return;
  try {
    recorder.stop();
  } catch {
    /* it has stopped already */
  }
}

function releaseVoice(session) {
  if (!session || session.released) return;
  session.released = true;
  window.clearInterval(session.timer);
  session.stream?.getTracks?.().forEach((track) => track.stop());
  session.context?.close?.().catch(() => {});
  if (session.stopped && session.pending === 0) finishVoice(session);
}

// The last piece has been written: the box is ready for the message to be sent
// or put right, and a listening that heard nothing says so.
function finishVoice(session) {
  if (!session || session.finished) return;
  session.finished = true;
  session.resolveDone?.();
  if (captionEl.textContent === 'Writing what was said…') {
    captionEl.textContent = '';
    captionEl.classList.remove('is-note');
  }
  if (!session.heard && !session.failed) notify('Nothing was said in that recording.');
  else if (textEl.value.trim()) textEl.focus({ preventScroll: true });
}

function startListening() {
  if (!SpeechClass) return false;
  let instance;
  try {
    instance = new SpeechClass();
  } catch {
    return false;
  }

  const before = textEl.value.trim();
  let heard = '';

  instance.lang = speechLanguage();
  instance.continuous = true;
  instance.interimResults = true;
  instance.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const said = result[0]?.transcript ?? '';
      if (result.isFinal) heard += said;
      else interim += said;
    }
    // The words are written while they are said: a half-sentence shows until
    // the whole one replaces it, and what was already typed stays in front.
    const said = `${heard}${interim}`.trim();
    heardBySpeech = true;
    textEl.value = [before, said].filter(Boolean).join(' ');
    textEl.style.height = 'auto';
    textEl.style.height = `${Math.min(132, textEl.scrollHeight)}px`;
    updateSend();
  };
  instance.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') return;
    notify(
      event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Microphone access was not granted.'
        : 'The words could not be heard on this device.'
    );
    stopListening();
  };
  instance.onend = () => stopListening();

  try {
    instance.start();
  } catch {
    return false;
  }

  recognition = instance;
  // The core listens with a level of its own: the browser keeps the
  // microphone, so nothing is sampled from the room.
  mic = { speech: true };
  micBtn.classList.add('is-on');
  micBtn.setAttribute('aria-pressed', 'true');
  state.set(AIState.LISTENING);
  return true;
}

function stopListening() {
  const instance = recognition;
  recognition = null;
  if (instance) {
    try {
      instance.stop();
    } catch {
      /* it has stopped already */
    }
  }
  mic = null;
  micBtn.classList.remove('is-on');
  micBtn.setAttribute('aria-pressed', 'false');
  settleIdle();
  // What was said stays in the message box, to be sent or put right.
  if (textEl.value.trim()) textEl.focus({ preventScroll: true });
}

async function startVoice() {
  // Each tap starts a new message: the language of the one before is not what
  // is being said now, so the first piece asks the hearing to find it again.
  heardLanguage = '';
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    if (startListening()) return true;
    notify('Voice notes are not available in this browser.');
    return false;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
  } catch {
    notify('Microphone access was not granted.');
    return false;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let analyser = null;
  let data = null;
  if (AudioContextClass) {
    try {
      context = new AudioContextClass();
      const source = context.createMediaStreamSource(stream);
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);
      data = new Uint8Array(analyser.fftSize);
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch {
      context = null;
      analyser = null;
      data = null;
    }
  }
  const session = {
    stream,
    context,
    analyser,
    data,
    mime: recorderMimeType(),
    recorder: null,
    pieceStartedAt: 0,
    quietSince: 0,
    pieceSpoke: false,
    stopped: false,
    released: false,
    finished: false,
    failed: false,
    heard: false,
    pending: 0,
    queue: Promise.resolve(),
    timer: 0,
    resolveDone: null,
    done: null,
  };
  session.done = new Promise((resolve) => {
    session.resolveDone = resolve;
  });
  voice = session;
  mic = { stream, context, analyser, data };
  micBtn.classList.add('is-on');
  micBtn.setAttribute('aria-pressed', 'true');
  state.set(AIState.LISTENING);
  session.timer = window.setInterval(watchVoice, 80);
  beginPiece(session);
  return true;
}

// Stops whichever listening is on: the site's own hearing or the fallback.
// The last piece is still written after the microphone is let go, so nothing
// that was said is lost.
function stopVoice() {
  const session = voice;
  if (session) {
    session.stopped = true;
    voice = null;
    mic = null;
    micBtn.classList.remove('is-on');
    micBtn.setAttribute('aria-pressed', 'false');
    settleIdle();
    if (session.pending || session.recorder) notify('Writing what was said…');
    if (session.recorder) closePiece(session);
    else releaseVoice(session);
    session.queue = session.queue.then(() => {
      if (textEl.value.trim()) textEl.focus({ preventScroll: true });
    });
    return;
  }
  if (recognition) stopListening();
}

async function toggleMic() {
  if (startingVoice) return;
  if (voice || recognition) {
    stopVoice();
    return;
  }
  // Speaking to the coach stops the coach: the answer being read aloud is cut
  // the moment the person starts, the way a conversation takes turns.
  stopSpeech();
  startingVoice = true;
  try {
    await startVoice();
  } finally {
    startingVoice = false;
  }
}

function readMic() {
  if (!mic) return 0;
  // The browser keeps the microphone while the words are recognised, so the
  // core answers to the voice with a level of its own instead of the room's.
  if (mic.speech) return 0.34 + 0.12 * Math.sin(performance.now() / 170);
  if (!mic.analyser || !mic.data) return 0.3;
  return Math.min(1, roomLevel(mic) * 3.6);
}

micBtn.addEventListener('click', toggleMic);

// The card of the voice languages opens without a language having been heard
// yet: a host page, a shortcut, or the page's own address with ?voice=1.
window.petrosVoice = {
  open: () => openVoicePackView({ reason: 'manual' }),
  prepare: prepareLanguage,
};

if (/[?&]voice=1/.test(location.search)) {
  window.addEventListener('load', () => openVoicePackView({ reason: 'manual' }));
}

// -------------------------------------------------------------------- lightbox

// The fraction of the screen above the chat: the room the core may use, so it
// is centred above what was said instead of under it. The topmost part of the
// chat that shows is where the room ends, whether that is the status pill or
// the conversation itself, which stands in the pill's place on a phone on its
// side.
function fitTop() {
  const height = window.innerHeight || 1;
  const tops = [statusEl, threadEl]
    .filter((element) => element && element.getClientRects().length)
    .map((element) => element.getBoundingClientRect().top)
    .filter((top) => top > 0);
  if (!tops.length) return 0.62;
  return Math.min(...tops) / height;
}

function openLightbox(asset) {
  if (!asset?.url) return;
  lightboxInner.replaceChildren();
  if (asset.kind === 'video') {
    const video = document.createElement('video');
    video.src = asset.url;
    video.controls = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.autoplay = true;
    video.className = 'lb-media';
    lightboxInner.appendChild(video);
    const attempt = video.play();
    if (attempt?.catch) attempt.catch(() => {});
  } else {
    const img = document.createElement('img');
    img.src = asset.url;
    img.alt = asset.title || 'Image';
    img.className = 'lb-media';
    lightboxInner.appendChild(img);
  }
  lightbox.hidden = false;
}

function closeLightbox() {
  const video = lightboxInner.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    try {
      video.load();
    } catch {
      /* ignore */
    }
  }
  lightboxInner.replaceChildren();
  lightbox.hidden = true;
}

function expandCurrent() {
  if (!mediaFrame?.asset) return;
  const asset = mediaFrame.getAsset();
  if (!asset) return;
  if (asset.kind === 'video' && mediaFrame.enterFullscreen()) return;
  openLightbox(asset);
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!lightbox.hidden) {
    closeLightbox();
    return;
  }
  morph?.dismiss();
});

// ------------------------------------------------------------------- interface

window.addEventListener(
  'pointermove',
  (event) => {
    const nx = (event.clientX / window.innerWidth) * 2 - 1;
    const ny = (event.clientY / window.innerHeight) * 2 - 1;
    scene?.setPointer(nx, ny);
  },
  { passive: true },
);

function notify(message) {
  captionEl.textContent = message;
  captionEl.classList.add('is-note');
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => captionEl.classList.remove('is-note'), 5200);
}

// ------------------------------------------------------------- the holo core
// Which body the coach's hologram wears, and how alive it is: the theme is the
// game the room already holds, and the level is the microphone or the answer
// being read aloud — measured, never guessed.

function syncHoloTheme(game = lens.game) {
  const theme = themeForGame(game);
  if (holo) holo.setTheme(theme);
  const style = document.body.style;
  style.setProperty('--holo-primary', theme.primary);
  style.setProperty('--holo-secondary', theme.secondary);
  style.setProperty('--holo-accent', theme.accent);
  style.setProperty('--holo-warm', theme.warm);
  style.setProperty('--holo-rgb', theme.rgb.primary);
  style.setProperty('--holo-rgb-2', theme.rgb.secondary);
  style.setProperty('--holo-rgb-3', theme.rgb.accent);
  style.setProperty('--holo-rgb-4', theme.rgb.primary);
}

function updateHolo() {
  if (!holo) return;
  const mediaOn = !!(morph && morph.mode === 'media');
  const on = lens.current === 'coach' && !mediaOn;
  if (document.body.classList.contains('holo-media') !== mediaOn) {
    document.body.classList.toggle('holo-media', mediaOn);
  }
  document.body.classList.toggle('holo-on', on);
  let level = 0;
  if (mic) level = readMic();
  else if (state.current === AIState.SPEAKING) level = 0.6 + 0.22 * Math.sin(performance.now() / 150);
  else if (state.current === AIState.THINKING || state.current === AIState.PROCESSING) level = 0.35;
  const clamped = Math.max(0, Math.min(1, level));
  holo.setLevel(clamped);
  holo.setState(state.current);
  document.documentElement.style.setProperty('--level', Math.max(0.12, clamped).toFixed(2));
  holo.setVisible(on);
}

function syncStatus() {
  if (logoCycle?.isOn) return;
  let label = state.label;
  if (lens.current === 'coach') {
    if (state.current === AIState.LISTENING) label = 'Listening';
    else if (state.current === AIState.THINKING || state.current === AIState.PROCESSING) label = 'Analyzing…';
    else if (state.current === AIState.SPEAKING) label = 'Talking…';
    else label = 'Ready';
  }
  const next = String(label);
  if (statusText.textContent !== next) statusText.textContent = next;
  if (document.body.dataset.state !== state.current) document.body.dataset.state = state.current;
}

state.subscribe((event) => {
  if (logoCycle?.isOn) return;
  syncStatus();
  // What went wrong belongs to the conversation, so it is written into it
  // rather than laid over the top of it.
  if (event.state === AIState.ERROR && event.detail?.message) {
    addTurn('assistant', event.detail.message, { note: true });
  }
});

// ------------------------------------------------------------- the lens shelf

function lensLabel() {
  if (lens.current !== 'coach') return 'Ask';
  return lens.game ? `Coach · ${lens.game}` : 'Coach';
}

function coreUrl() {
  const path = location.pathname;
  if (/\/coach\/?$/i.test(path)) return '/ai/';
  return path;
}

function lensUrl() {
  const base = coreUrl();
  if (lens.current !== 'coach') return base;
  const params = new URLSearchParams();
  params.set('lens', 'coach');
  if (lens.game) {
    params.set('game', lens.game);
    params.set('name', lens.game);
  }
  return `${base}?${params.toString()}`;
}

function pushLensUrl() {
  try {
    const url = lensUrl();
    const now = location.pathname + location.search;
    if (now !== url) history.pushState({ lens: lens.current, game: lens.game }, '', url);
  } catch {
    /* an address that refuses history still keeps the room on the page */
  }
}

function syncLensUI() {
  document.body.dataset.lens = lens.current;
  if (lensBadgeLabel) lensBadgeLabel.textContent = lensLabel();
  lensBadge?.setAttribute('aria-label', `Room: ${lensLabel()}. Change the room`);
  textEl.placeholder = lens.current === 'coach' ? 'Talk to your coach…' : 'Message Aigameria…';
  lensTabs.forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.lens === lens.current ? 'true' : 'false');
  });
  if (lensGameInput && lensGameInput.value !== lens.game) lensGameInput.value = lens.game;
  scene?.setLens(lens.current);
  syncHoloTheme();
  if (lens.current === 'coach') {
    ensureCoachIntro();
    logoCycle?.hold();
    // The crystal is never swapped for a mark: let the particle swarm settle
    // back to its idle count if a logo was on its way in.
    scene?.setLogoMode(false);
  }
  renderThread();
  syncStatus();
  scene?.setUiTop(fitTop());
}

function setLens(next, { push = false, game } = {}) {
  const target = next === 'coach' ? 'coach' : 'ask';
  let touched = false;
  if (typeof game === 'string') {
    const clean = game.trim().slice(0, 80);
    if (clean !== lens.game) {
      lens.game = clean;
      rememberValue(GAME_KEY, clean);
      touched = true;
    }
  }
  const changed = target !== lens.current;
  lens.current = target;
  rememberValue(LENS_KEY, target);
  if (changed) {
    // The room changes on the same core: the crystal wave and the one-time
    // awakening of the coach ring.
    if (target === 'coach') {
      document.body.classList.add('lens-wake');
      window.setTimeout(() => document.body.classList.remove('lens-wake'), 1400);
      ensureCoachIntro();
    }
    captionEl.textContent = '';
    captionEl.classList.remove('is-note');
    if (!writing[target] && state.current !== AIState.THINKING) state.set(AIState.IDLE);
  }
  if (touched && target === 'coach') {
    // The intro card names the game that is set now, not the one before it.
    const introIndex = conversations.coach.findIndex((item) => item.kind === 'coach-intro');
    if (introIndex >= 0) conversations.coach[introIndex] = { kind: 'coach-intro', role: 'assistant' };
  }
  syncLensUI();
  if (push) pushLensUrl();
}

function openLensShelf() {
  if (!lensShelf) return;
  lensShelf.hidden = false;
  lensBackdrop.hidden = false;
  lensBadge?.setAttribute('aria-expanded', 'true');
  if (lensGameInput) lensGameInput.value = lens.game;
  const active = lensTabs.find((button) => button.dataset.lens === lens.current) || lensTabs[0];
  window.setTimeout(() => active?.focus({ preventScroll: true }), 30);
}

function closeLensShelf() {
  if (!lensShelf) return;
  lensShelf.hidden = true;
  lensBackdrop.hidden = true;
  lensBadge?.setAttribute('aria-expanded', 'false');
  lensBadge?.focus({ preventScroll: true });
}

lensBadge?.addEventListener('click', () => {
  if (lensShelf?.hidden) openLensShelf();
  else closeLensShelf();
});
lensClose?.addEventListener('click', closeLensShelf);
lensBackdrop?.addEventListener('click', closeLensShelf);
lensTabs.forEach((button) => {
  button.addEventListener('click', () => {
    const picked = button.dataset.lens === 'coach' ? 'coach' : 'ask';
    setLens(picked, { push: true });
    if (picked === 'ask') closeLensShelf();
  });
});
lensGameInput?.addEventListener('input', () => {
  const value = lensGameInput.value.trim().slice(0, 80);
  lens.game = value;
  rememberValue(GAME_KEY, value);
  syncHoloTheme(value);
  if (lensBadgeLabel) lensBadgeLabel.textContent = lensLabel();
  lensBadge?.setAttribute('aria-label', `Room: ${lensLabel()}. Change the room`);
});
lensGameInput?.addEventListener('change', () => {
  setLens(lens.current, { game: lensGameInput.value, push: lens.current === 'coach' });
});
lensGameInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    lensGameInput.blur();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && lensShelf && !lensShelf.hidden) {
    event.preventDefault();
    closeLensShelf();
  }
});
window.addEventListener('popstate', () => {
  const nextLens = addressLens();
  const nextGame = addressGame();
  setLens(nextLens, {
    push: false,
    game: nextLens === 'coach' ? nextGame || lens.game : lens.game,
  });
});

syncStatus();
setLens(lens.current, { push: false });

// A small integration surface for a host page: send a message, or push media
// into the core, without knowing anything about Three.js.
window.Aigameria = {
  state,
  submit: (text) => {
    const said = String(text ?? '').trim();
    if (!said) return;
    const room = lens.current;
    addTurnFor(room, 'user', said);
    requestLens = room;
    chat.send({
      text: said,
      attachments: [],
      context: room === 'coach'
        ? { game: lens.game || undefined, language: window.AIGAMERIA_SPEECH_LANG || undefined }
        : null,
      history: historyFor(room),
    });
  },
  presentMedia: (media) => morph?.presentMedia(media) ?? Promise.resolve(false),
  dismissMedia: () => morph?.dismiss(),
  lens: () => ({ ...lens }),
  setLens,
};

updateSend();
boot();
scene?.setLens(lens.current);
updateCoachProgress();
syncLensUI();

// The visitor's own local server is kept alive on every page of the site: it
// runs in this browser, starts itself again when the browser stops it, and
// never holds the chat up. Its address and key are on ./local-server.html.
ensureLocalServer().catch(() => {});
