import * as THREE from 'three';
import { AICoreScene } from './ai/ai-core-scene.js';
import { MorphController } from './ai/morph-controller.js';
import { MediaFrame } from './ai/media-frame.js';
import { AIAnimationState, AIState } from './ai/animation-state.js';
import { PerformanceManager } from './ai/performance.js';
import { ChatClient } from './chat/aigameria-adapter.js';
import { connectBackend } from './chat/aigameria-backend.js';
import { transcribeVoice } from './chat/voice.js';
import { speakPlan } from './chat/speech.js';
import { MediaHud } from './ui/media-hud.js';
import { LogoCycle } from './ai/logo-cycle.js';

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
const lensLangs = Array.from(document.querySelectorAll('.lens-lang'));

// ---------------------------------------------------------------- the rooms
// One core, two rooms. Ask is the glass core and the open conversation; Coach
// is the same core cut into crystal, with the game and the answer language of
// the coaching room. Both addresses (/ai/ and /coach/) open this one page.

const LENS_KEY = 'aigameria.core.lens';
const GAME_KEY = 'aigameria.core.game';
const LANG_KEY = 'aigameria.core.lang';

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

function addressLanguage() {
  const params = new URLSearchParams(location.search);
  const asked = String(params.get('language') || '').trim().toLowerCase().slice(0, 2);
  if (asked === 'en' || asked === 'fa') return asked;
  return storedValue(LANG_KEY) === 'en' ? 'en' : 'fa';
}

const lens = {
  current: addressLens(),
  game: addressGame() || storedValue(GAME_KEY).slice(0, 80),
  language: addressLanguage(),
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

let mic = null;
let recognition = null;
let recorder = null;
let recording = null;
let hudFrame = 0;
let uiFrame = 0;
let notifyTimer = 0;
let attachments = [];

// ---------------------------------------------------------------- media layer

function boot() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = window.matchMedia('(max-width: 760px)').matches;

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
  head.appendChild(el('span', 'coach-pill', languageName(lens.language)));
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

function buildCoachPlan(item) {
  const turn = el('div', 'turn assistant coach-card');
  const card = el('div', 'coach-card-body');
  const s = item.structured || {};
  const head = el('div', 'coach-card-head');
  head.appendChild(el('span', 'coach-card-kicker', 'AI Game Coaching Academy'));
  head.appendChild(el('span', 'coach-pill', String(s.game || lens.game || 'General coaching')));
  head.appendChild(el('span', 'coach-pill', languageName(item.language || lens.language)));
  card.appendChild(head);

  const title = String(s.topic || '').trim() || 'Coach plan';
  card.appendChild(el('h3', 'coach-title', title));

  if (s.summary) {
    const summary = el('p', 'coach-summary');
    summary.innerHTML = markdownHtml(String(s.summary));
    card.appendChild(summary);
  } else if (item.text && !item.steps.length) {
    const body = el('div', 'coach-summary');
    body.innerHTML = markdownHtml(item.text);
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
    card.appendChild(more);
  }

  turn.appendChild(card);
  return turn;
}

function buildTurn(item) {
  if (item.kind === 'coach-intro') return buildCoachIntro(item);
  if (item.kind === 'coach-plan') return buildCoachPlan(item);

  const turn = document.createElement('div');
  turn.className = `turn ${item.role}${item.note ? ' is-note' : ''}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  // An answer carries the marks a model writes; what the reader wrote is text.
  if (item.role === 'assistant') bubble.innerHTML = markdownHtml(item.text);
  else bubble.textContent = item.text;
  turn.appendChild(bubble);
  return turn;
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
function addTurnFor(room, role, text, { note = false } = {}) {
  hideWritingFor(room);
  const item = { role, text, note };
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
    language: response.language || lens.language,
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
    if (response.text) addTurnFor(room, 'assistant', response.text);
    captionEl.textContent = '';
    captionEl.classList.remove('is-note');
    if (morph) await morph.presentMedia(response.media);
    else openLightbox(response.media);
    return;
  }
  if (room === 'coach') {
    addCoachAnswer(response, room);
    if (room === lens.current) state.set(AIState.TEXT_RESPONSE);
    return;
  }
  if (response.text) {
    addTurnFor(room, 'assistant', response.text);
    if (room === lens.current) state.set(AIState.TEXT_RESPONSE);
  } else {
    settleIdle();
  }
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

function sendMessage() {
  const text = textEl.value.trim();
  if (!text && !attachments.length) return;
  // The words that were heard are sent, not written into the box again.
  if (recognition) stopListening();
  // The next voice note is heard in the language this one was written in.
  rememberSpeechLanguage();

  // An image or a film is shown by the core itself, so it becomes the media.
  const media = attachments.find((a) => a.kind === 'image' || a.kind === 'video');
  if (media && morph && morph.mode === 'core') morph.presentMedia(media);

  const room = lens.current;
  const sent = attachments;
  const said = [text, ...sent.map((item) => item.name)].filter(Boolean).join('\n');
  textEl.value = '';
  textEl.style.height = '';
  heardBySpeech = false;
  updateSend();
  addTurnFor(room, 'user', said);
  clearAttachments();
  requestLens = room;
  // The coach room tells the backend which game it is coaching and the answer
  // language chosen in the shelf; Ask sends only the question, as before.
  const context =
    room === 'coach'
      ? {
          game: lens.game || undefined,
          language: lens.language || undefined,
        }
      : null;
  chat.send({ text, attachments: sent, context });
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

function addAttachment(file) {
  const kind = file.type.startsWith('image/')
    ? 'image'
    : file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('audio/')
        ? 'audio'
        : 'file';
  attachments.push({ kind, name: file.name, url: URL.createObjectURL(file), file });
  renderAttachments();
}

function clearAttachments() {
  for (const item of attachments) {
    if (item.file) URL.revokeObjectURL(item.url);
  }
  attachments = [];
  renderAttachments();
}

function renderAttachments() {
  attachRow.replaceChildren();
  attachRow.hidden = attachments.length === 0;
  attachments.forEach((item, index) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.dataset.kind = item.kind;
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
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-x';
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      if (item.file) URL.revokeObjectURL(item.url);
      attachments.splice(index, 1);
      renderAttachments();
    });
    chip.appendChild(remove);
    attachRow.appendChild(chip);
  });
  updateSend();
}

// ------------------------------------------------------------------ microphone

// The site's own voice service writes what is said: the recording is sent to it,
// and the words the AI Studio model hears come back into the message box. Where
// a page names no service, the browser's own speech recognition writes the words
// as they are said instead, and a browser without that records a voice note.
const VOICE_URL = String(window.AIGAMERIA_VOICE_URL || '').replace(/\/$/, '');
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

async function toggleMic() {
  if (recording) {
    stopRecording();
    return;
  }
  if (recognition) {
    stopListening();
    return;
  }
  // The recording is what the service hears; without a service, the browser's
  // own recognition writes the words as they are said.
  if (!VOICE_URL && startListening()) return;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    notify('Voice notes are not available in this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContextClass();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.6;
    source.connect(analyser);
    mic = { stream, context, analyser, data: new Uint8Array(analyser.fftSize) };
    if (context.state === 'suspended') context.resume().catch(() => {});

    const chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const type = recorder?.mimeType || 'audio/webm';
      const blob = new Blob(chunks, { type });
      recorder = null;
      if (!blob.size) return;
      // The service writes the words; a page without one keeps the note.
      if (VOICE_URL) transcribe(blob, type);
      else addAttachment(new File([blob], `voice-${Date.now()}.webm`, { type }));
    };
    recorder.start();
    recording = { started: performance.now() };

    micBtn.classList.add('is-on');
    micBtn.setAttribute('aria-pressed', 'true');
    state.set(AIState.LISTENING);
  } catch {
    notify('Microphone access was not granted.');
  }
}

// The recording goes to the voice service, which the AI Studio model writes
// into words; they land in the message box in the language that was said, for
// the question to be sent as it is, not as a recording nothing reads.
async function transcribe(blob, type) {
  const before = textEl.value.trim();
  const language = speechLanguage().slice(0, 2);
  notify('Writing what was said…');
  try {
    const said = await transcribeVoice(blob, type, { base: VOICE_URL, language });
    if (!said) {
      notify('Nothing was said in that recording.');
      return;
    }
    textEl.value = [before, said].filter(Boolean).join(' ');
    textEl.style.height = 'auto';
    textEl.style.height = `${Math.min(132, textEl.scrollHeight)}px`;
    updateSend();
    rememberSpeechLanguage();
    captionEl.textContent = '';
    captionEl.classList.remove('is-note');
    textEl.focus({ preventScroll: true });
  } catch (error) {
    notify(String((error && error.message) || error));
  }
}

function stopRecording() {
  if (recorder && recorder.state !== 'inactive') recorder.stop();
  if (mic) {
    mic.stream.getTracks().forEach((track) => track.stop());
    mic.context.close().catch(() => {});
    mic = null;
  }
  recording = null;
  micBtn.classList.remove('is-on');
  micBtn.setAttribute('aria-pressed', 'false');
  settleIdle();
}

function readMic() {
  if (!mic) return 0;
  // The browser keeps the microphone while the words are recognised, so the
  // core answers to the voice with a level of its own instead of the room's.
  if (mic.speech) return 0.34 + 0.12 * Math.sin(performance.now() / 170);
  mic.analyser.getByteTimeDomainData(mic.data);
  let sum = 0;
  for (let i = 0; i < mic.data.length; i++) {
    const v = (mic.data[i] - 128) / 128;
    sum += v * v;
  }
  return Math.min(1, Math.sqrt(sum / mic.data.length) * 3.6);
}

micBtn.addEventListener('click', toggleMic);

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

function syncStatus() {
  if (logoCycle?.isOn) return;
  let label = state.label;
  if (lens.current === 'coach') {
    if (state.current === AIState.IDLE || state.current === AIState.TEXT_RESPONSE) label = 'Ready';
    else if (state.current === AIState.THINKING || state.current === AIState.PROCESSING) label = 'Creating';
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
  if (lens.language) params.set('language', lens.language);
  return `${base}?${params.toString()}`;
}

function pushLensUrl() {
  try {
    const url = lensUrl();
    const now = location.pathname + location.search;
    if (now !== url) history.pushState({ lens: lens.current, game: lens.game, language: lens.language }, '', url);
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
  lensLangs.forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.lang === lens.language ? 'true' : 'false');
  });
  if (lensGameInput && lensGameInput.value !== lens.game) lensGameInput.value = lens.game;
  scene?.setLens(lens.current);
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

function setLens(next, { push = false, game, language } = {}) {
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
  if (language === 'en' || language === 'fa') {
    if (language !== lens.language) {
      lens.language = language;
      rememberValue(LANG_KEY, language);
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
lensLangs.forEach((button) => {
  button.addEventListener('click', () => {
    setLens(lens.current, { language: button.dataset.lang, push: lens.current === 'coach' });
  });
});
lensGameInput?.addEventListener('input', () => {
  const value = lensGameInput.value.trim().slice(0, 80);
  lens.game = value;
  rememberValue(GAME_KEY, value);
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
  const nextLanguage = addressLanguage();
  setLens(nextLens, {
    push: false,
    game: nextLens === 'coach' ? nextGame || lens.game : lens.game,
    language: nextLanguage,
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
      context: room === 'coach' ? { game: lens.game || undefined, language: lens.language } : null,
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
