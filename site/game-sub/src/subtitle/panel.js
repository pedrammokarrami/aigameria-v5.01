/**
 * The live screen and the display window.
 *
 * This is the whole game-subtitles surface: one picture being read, one subtitle
 * line, one status and four controls. The work itself is in the modules beside
 * it — capture (./capture.js), OCR (./ocr.js), the pipeline (./pipeline.js), the
 * session phases (./session.js), the pairing channel (./relay.js) and the honest
 * capability rows (./capabilities.js) — so this file is the wiring and the paint.
 */
import { setLang, t } from '../i18n.js';
import { targetDir } from '../flow.js';
import { qrSvg } from '../qr.js';
import { createPipeline } from './pipeline.js';
import { describeCapabilities } from './capabilities.js';
import {
  cameraSupport,
  displaySupport,
  frameBlob,
  imageSupport,
  nativeBridge,
  readImage,
  startCameraCapture,
  startScreenCapture,
  widthFor
} from './capture.js';
import {
  createCode,
  channelName,
  isValidCode,
  mirrorMessage,
  normalizeCode,
  acceptsMirror,
  relayClient
} from './relay.js';
import { createOcrEngine, OCR_LANGS } from './ocr.js';
import { createSession, reduceSession, sessionSummary } from './session.js';

const CODE_KEY = 'petrosub.sub';
const FRAME_MS = 2000;
const HISTORY_MAX = 12;
const DISPLAY_MAX = 3;
/** The source is called stopped only after this much silence with lines shown. */
const SOURCE_MS = 30000;
const IDLE_MS = 6000;

const ENGINE_KEY = { aigameria: 'trViaBackend', memory: 'trViaMemory' };
/** What the session phase is shown as, in the six states the product has. */
const STATUS = {
  idle: 'ready',
  capturing: 'listening',
  reading: 'listening',
  translating: 'translating',
  showing: 'listening',
  paused: 'paused',
  error: 'error'
};

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function loadCode() {
  try {
    const saved = normalizeCode(localStorage.getItem(CODE_KEY) || '');
    if (isValidCode(saved)) return saved;
  } catch (error) {
    /* blocked storage: a code is made for this visit only */
  }
  return createCode();
}

function rememberCode(code) {
  try {
    localStorage.setItem(CODE_KEY, code);
  } catch (error) {
    /* blocked storage: the code stays for this visit */
  }
}

function openBus(code) {
  if (typeof BroadcastChannel !== 'function') return null;
  const name = channelName(code);
  if (!name) return null;
  try {
    return new BroadcastChannel(name);
  } catch (error) {
    return null;
  }
}

function engineNote(item) {
  if (item.status === 'error') return t('subLineFail');
  if (item.status !== 'done') return '';
  return ENGINE_KEY[item.engine] ? t(ENGINE_KEY[item.engine]) : item.engine;
}

/**
 * The live screen. Returns the handle the page keeps: `stop()` frees the stream,
 * the engine and the channel, so leaving it leaves nothing running.
 *
 * `settings()` is read on every frame, so a change in the sheet applies at once
 * without reloading the page.
 */
export function mountLive({ settings, translate, speak, sheet, onSettings, onExit, events, usage, vocab, onRoi }) {
  const ui = {
    code: loadCode(),
    capture: null,
    timer: null,
    paused: false,
    erased: false,
    busy: false,
    pending: '',
    picked: null,
    engine: null,
    clip: null,
    clipTimer: null,
    wakeLock: null,
    roiEditing: false,
    dragStart: null,
    pipeline: createPipeline({
      read: async (blob) => {
        if (!ui.engine) throw new Error('ocrLoad');
        return ui.engine.recognize(blob);
      },
      translate: (text) => translate(text)
    }),
    items: [],
    seq: 0,
    session: createSession(),
    idleTimer: null,
    errorNotice: false,
    holdTimer: null,
    wantStream: false,
    reconnectTries: 0,
    relay: null,
    size: 'm'
  };
  rememberCode(ui.code);
  const bus = openBus(ui.code);

  const el = {
    live: $('live'),
    status: $('live-status'),
    meta: $('live-meta'),
    settings: $('live-settings'),
    exit: $('live-exit'),
    frame: $('live-frame'),
    video: $('live-video'),
    placeholder: $('live-placeholder'),
    title: $('live-title'),
    hint: $('live-hint'),
    share: $('live-share'),
    shot: $('live-shot'),
    type: $('live-type'),
    file: $('live-file'),
    prev: $('live-prev'),
    source: $('live-source'),
    line: $('live-line'),
    subs: $('live-subs'),
    meter: $('live-meter'),
    controls: $('live-controls'),
    pause: $('live-pause'),
    history: $('live-history'),
    display: $('live-display'),
    area: $('live-area'),
    clipBtn: $('live-clip'),
    roi: $('live-roi'),
    panel: $('live-panel')
  };

  /** One event of this screen, kept on the device for the Events page. */
  function logEvent(kind, detail = '') {
    try {
      if (events) events.add(kind, detail);
    } catch (error) {
      /* the log is a nicety */
    }
  }

  /** The screen stays awake while the picture is being read, as far as the browser allows. */
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !ui.wakeLock) {
        ui.wakeLock = await navigator.wakeLock.request('screen');
        ui.wakeLock.addEventListener('release', () => {
          ui.wakeLock = null;
        });
      } else if (!on && ui.wakeLock) {
        const held = ui.wakeLock;
        ui.wakeLock = null;
        await held.release();
      }
    } catch (error) {
      /* a wake lock is a nicety, not a requirement */
    }
  }

  /** The region of the picture to read, when the player drew one for this game. */
  function activeRoi() {
    const roi = settings().roi;
    if (!roi || typeof roi !== 'object') return null;
    const x = Number(roi.x);
    const y = Number(roi.y);
    const w = Number(roi.w);
    const h = Number(roi.h);
    if (![x, y, w, h].every(Number.isFinite) || w <= 0.02 || h <= 0.02) return null;
    return { x: Math.max(0, x), y: Math.max(0, y), w: Math.min(1, w), h: Math.min(1, h) };
  }

  /** One frame cut down to the chosen region before OCR reads it. */
  async function cropBlob(blob, roi) {
    if (!roi || typeof createImageBitmap !== 'function') return blob;
    try {
      const bitmap = await createImageBitmap(blob);
      const sx = roi.x * bitmap.width;
      const sy = roi.y * bitmap.height;
      const sw = Math.max(8, roi.w * bitmap.width);
      const sh = Math.max(8, roi.h * bitmap.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(sw));
      canvas.height = Math.max(1, Math.round(sh));
      const context = canvas.getContext('2d');
      if (!context) return blob;
      context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      if (bitmap.close) bitmap.close();
      return await new Promise((resolve) => canvas.toBlob((out) => resolve(out || blob), 'image/png'));
    } catch (error) {
      return blob;
    }
  }

  function paintRoi() {
    if (!el.roi) return;
    const roi = activeRoi();
    if (!roi) {
      if (!ui.roiEditing) el.roi.hidden = true;
      return;
    }
    el.roi.hidden = false;
    el.roi.style.left = `${roi.x * 100}%`;
    el.roi.style.top = `${roi.y * 100}%`;
    el.roi.style.width = `${roi.w * 100}%`;
    el.roi.style.height = `${roi.h * 100}%`;
  }

  /** One phase of the little session machine, so the status is never made up. */
  function move(event) {
    ui.session = reduceSession(ui.session, event);
    paintStatus();
  }

  function paintStatus() {
    const phase = ui.session.phase;
    const state = ui.paused ? 'paused' : STATUS[phase] || 'ready';
    el.status.dataset.state = state;
    el.status.textContent = t(`status${state.charAt(0).toUpperCase()}${state.slice(1)}`);
    el.share.textContent = t(ui.capture ? 'subStop' : 'subShare');
    el.pause.textContent = t(ui.paused ? 'liveResume' : 'livePause');
    el.pause.disabled = !ui.capture;
    // A disabled control says why, quietly, before it is pressed.
    el.pause.title = ui.capture ? '' : t('livePauseIdle');
  }

  function paintMeta() {
    const current = settings();
    const target = current.target || 'fa';
    el.meta.textContent = [current.platform, current.game, current.targetLabel].filter(Boolean).join(' · ');
    // Size 1..10 scales the subtitle's own font size around its default.
    const scale = Math.min(10, Math.max(1, Math.round(Number(current.scale) || 5)));
    el.live.style.setProperty('--sub-font-factor', (0.6 + (scale - 1) * 0.0944).toFixed(3));
    el.line.style.color = /^#[0-9a-fA-F]{6}$/.test(String(current.color || '')) ? current.color : '';
    el.line.dir = targetDir(target);
    el.line.lang = target;
    el.prev.dir = targetDir(target);
    el.source.lang = current.ocr || 'eng';
    el.subs.dataset.bg = ['none', 'dim', 'solid'].includes(current.bg) ? current.bg : 'dim';
    el.frame.dataset.dim = current.dim ? 'true' : 'false';
    paintRoi();
  }

  /** How many lines are shown at once, and how long a line that was replaced stays. */
  function paintHold() {
    clearTimeout(ui.holdTimer);
    ui.holdTimer = null;
    if (!ui.items.length) return;
    const hold = Math.max(1, Math.min(6, Number(settings().hold) || 3)) * 1000;
    const newest = ui.items[ui.items.length - 1];
    const left = hold - (Date.now() - (newest.at || 0));
    ui.holdTimer = setTimeout(() => {
      const last = ui.items[ui.items.length - 1];
      if (!last || Date.now() - (last.at || 0) < hold) return;
      el.prev.hidden = true;
      el.prev.textContent = '';
    }, Math.max(0, left));
  }

  function paintNotice(text, error = false) {
    el.meter.textContent = text;
    el.meter.classList.toggle('error', error);
    // An error that is on the screen is one the player has not acted on yet:
    // the chrome remembers it, so it does not fade away underneath the words.
    ui.errorNotice = !!error;
  }

  function showPicture(stream) {
    el.video.srcObject = stream;
    el.video.hidden = false;
    el.frame.dataset.picture = 'true';
    el.title.hidden = true;
    el.hint.hidden = true;
  }

  /** A screenshot you picked is the picture being read: it is drawn, not faked. */
  function showPicked(blob) {
    if (ui.picked) URL.revokeObjectURL(ui.picked);
    ui.picked = URL.createObjectURL(blob);
    el.frame.style.backgroundImage = `url("${ui.picked}")`;
    el.frame.dataset.picture = 'true';
    el.video.hidden = true;
    el.placeholder.hidden = true;
    el.hint.hidden = true;
  }

  /** A frame the Android app recorded: it is the picture being read, drawn as it is. */
  function showFramed(url) {
    if (ui.picked) {
      URL.revokeObjectURL(ui.picked);
      ui.picked = null;
    }
    el.frame.style.backgroundImage = `url("${url}")`;
    el.frame.dataset.picture = 'true';
    el.video.hidden = true;
    el.title.hidden = true;
    el.hint.hidden = true;
  }

  function clearPicture() {
    el.video.srcObject = null;
    el.video.hidden = true;
    el.frame.dataset.picture = 'false';
    el.placeholder.hidden = false;
    el.hint.hidden = false;
    el.frame.style.backgroundImage = '';
    if (ui.picked) {
      URL.revokeObjectURL(ui.picked);
      ui.picked = null;
    }
  }

  /** One line, its original and the line before it, replaced as they arrive. */
  function paintLines(items) {
    // The newest line is the subtitle; the ones just before it stay for as long
    // as the player asked, up to three lines at once.
    const show = Math.min(3, Math.max(1, Number(settings().lines) || 2));
    const last = items[items.length - 1];
    const older = items.slice(-show, -1).filter((item) => item && item.target);
    el.line.hidden = !last;
    el.source.hidden = !last;
    el.prev.hidden = !older.length;
    const choices = settings().choices === true;
    if (last) {
      el.line.textContent = last.target || '—';
      el.line.dataset.fresh = 'true';
      el.line.dataset.slot = last.slot === 1 ? 'b' : 'a';
      el.source.textContent = last.source;
      el.source.dir = 'auto';
    }
    el.prev.textContent = older.map((item) => item.target).join('\n');
    paintPanel(items, choices);
    paintHold();
    if (!items.length) paintNotice(t('liveEmpty'));
    paintOverlay(items);
  }

  /**
   * The on-screen panel: menus, quests, notes, in-game phone messages and the
   * dialogue choices in their on-screen order, each under its speaker colour.
   */
  function paintPanel(items, choices) {
    if (!el.panel) return;
    const mode = settings().mode === 'screen' || choices;
    if (!mode) {
      el.panel.hidden = true;
      el.panel.innerHTML = '';
      return;
    }
    const rows = items
      .slice(choices ? -3 : -8)
      .filter((item) => item && (item.target || item.source))
      .map((item, index) => {
        const slot = item.slot === 1 ? 'b' : 'a';
        const marker = choices ? `<span class="key">${index + 1}</span>` : '';
        return `<li data-slot="${slot}">${marker}<p class="src" dir="auto">${esc(item.source)}</p><p class="t" dir="auto">${esc(
          item.target || '—'
        )}</p></li>`;
      });
    el.panel.hidden = !rows.length;
    el.panel.innerHTML = rows.length
      ? `<ol class="panel-list">${rows.join('')}</ol>`
      : `<p class="note">${esc(t('panelEmpty'))}</p>`;
  }

  /**
   * On Android the same line is drawn over the game by the app's own overlay window,
   * so the player can stay in Remote Play and still read it. Nothing is drawn when
   * the line has nowhere to go, and an app build without the overlay is simply quiet.
   */
  function paintOverlay(items) {
    const bridge = nativeBridge();
    if (!bridge || typeof bridge.showSubtitle !== 'function') return;
    const last = items[items.length - 1];
    try {
      if (!last || !last.target) {
        if (typeof bridge.hideSubtitle === 'function') bridge.hideSubtitle();
        return;
      }
      bridge.showSubtitle(last.target, targetDir(settings().target || 'fa'));
    } catch (error) {
      /* the bridge is gone, or this build has no overlay */
    }
  }

  /**
   * The network relay is opened only when the player chose a second screen or a
   * TV: the same-browser channel stays the fast path for a window on this device.
   * The link takes a moment to open, so lines made before it is up wait here and
   * go the moment it is: the first line of a session is not lost.
   */
  let waiting = [];

  function ensureRelay() {
    if (ui.relay || ui.erased) return ui.relay;
    const choice = settings().subtitle;
    if (choice !== 'tv' && choice !== 'relay') return null;
    ui.relay = relayClient(ui.code, {
      onLine: () => {},
      onStatus: (state) => {
        if (state !== 'on' || !waiting.length) return;
        const held = waiting;
        waiting = [];
        for (const message of held) ui.relay.send(message);
      }
    });
    return ui.relay;
  }

  function publish(items) {
    const relay = ensureRelay();
    if (!bus && !relay) return;
    for (const item of items) {
      const message = mirrorMessage({
        code: ui.code,
        seq: item.id,
        source: item.source,
        target: item.target,
        lang: settings().target || 'fa',
        engine: item.engine,
        at: item.at
      });
      if (bus) {
        try {
          bus.postMessage(message);
        } catch (error) {
          /* the channel was closed */
        }
      }
      if (relay && !relay.send(message)) {
        waiting.push(message);
        if (waiting.length > 8) waiting.shift();
      }
    }
  }

  async function ensureEngine(lang) {
    const wanted = lang || settings().ocr || 'eng';
    if (ui.engine && ui.engine.lang === wanted) return ui.engine;
    if (ui.engine) {
      const previous = ui.engine;
      ui.engine = null;
      await previous.terminate();
    }
    paintNotice(t('subOcrLoading'));
    ui.engine = await createOcrEngine({ lang: wanted });
    paintNotice('');
    return ui.engine;
  }

  async function readFrame(blob) {
    const roi = activeRoi();
    if (roi) blob = await cropBlob(blob, roi);
    try {
      await ensureEngine();
    } catch (error) {
      move({ type: 'fail', code: 'ocrLoad' });
      paintNotice(t('subOcrFail'), true);
      return null;
    }
    move({ type: 'frame' });
    const result = await ui.pipeline.runFrame(blob);
    if (result.status === 'ok') {
      ui.items = ui.pipeline.getItems().slice(-HISTORY_MAX);
      paintLines(ui.items);
      move({ type: 'cues', count: result.added.length, dropped: result.dropped });
      move({ type: 'shown', count: result.added.length });
      paintNotice(t('subRead', { n: result.added.length, ms: result.added[0]?.ms ?? result.ms }));
      publish(result.added);
      if (!ui.paused) move({ type: 'frame' });
      const failed = result.added.find((item) => item.status === 'error');
      if (failed) paintNotice(t(failed.error === 'quota' ? 'trQuotaHint' : 'subLineFail'), true);
      speakLast(result.added);
    } else if (result.status === 'seen') {
      paintNotice(t('subSame'));
    } else if (result.status === 'empty') {
      paintNotice(t('subNoText'));
    } else if (result.status === 'error') {
      move({ type: 'fail', code: 'ocrRun' });
      paintNotice(t('subOcrFail'), true);
    }
    return result;
  }

  /** The voice is read for the latest line only, and never before the subtitle. */
  function speakLast(items) {
    const current = settings();
    const last = items[items.length - 1];
    if (!last || last.status !== 'done' || current.voice === 'off' || current.voice === 'tv' || !last.target) return;
    Promise.resolve()
      .then(() => speak(last.target, last.slot === 1 ? 'B' : 'A'))
      .catch((error) =>
        paintNotice(
          t(error?.message === 'trNoVoice' || error?.message === 'trNoSpeech' ? error.message : 'ttsFail'),
          true
        )
      );
  }

  function stopReading(reason = null) {
    const wasReading = Boolean(ui.capture);
    const reasonCode = reason || null;
    ui.wantStream = false;
    clearTimeout(ui.timer);
    ui.timer = null;
    clearTimeout(ui.holdTimer);
    ui.holdTimer = null;
    if (ui.capture) {
      ui.capture.stop();
      ui.capture = null;
    }
    clearPicture();
    paintOverlay([]);
    if (wasReading) {
      keepAwake(false);
      if (usage) usage.endSession();
      logEvent('stop', reasonCode || '');
    }
    if (reason) paintNotice(t(reason), true);
    if (reason) wake();
    paintStatus();
  }

  /** One frame the app recorded: it is drawn, and read as soon as the last read ends. */
  function receivedFrame(url) {
    if (!ui.capture || ui.erased) return;
    showFramed(url);
    ui.pending = url;
    if (ui.paused || ui.busy) return;
    drainFrame();
  }

  async function drainFrame() {
    if (ui.busy || !ui.pending || ui.erased) return;
    const url = ui.pending;
    ui.pending = '';
    ui.busy = true;
    try {
      const blob = await frameBlob(url);
      if (blob && ui.capture && !ui.paused && !ui.erased) await readFrame(blob);
    } finally {
      ui.busy = false;
    }
    if (ui.pending && ui.capture && !ui.paused && !ui.erased) drainFrame();
  }

  /** The app's own recorder started, was refused, or was stopped by the system. */
  function captureState(state) {
    if (!ui.capture || ui.erased) return;
    if (state === 'denied') {
      ui.capture.stop();
      ui.capture = null;
      move({ type: 'fail', code: 'denied' });
      clearPicture();
      paintNotice(t('subDeny'), true);
      // The controls stay on the screen with the refusal, so the next step
      // (share again, pick a screenshot, type a line) is one tap away.
      wake();
      paintStatus();
      return;
    }
    if (state === 'stopped') {
      ui.capture.stop();
      ui.capture = null;
      move({ type: 'stop' });
      clearPicture();
      paintNotice(t('subIdle'));
      paintStatus();
    }
  }

  /** How the picture reaches this page, from the setup answer and the settings. */
  function capturePlan() {
    const current = settings();
    const kind = current.connection === 'camera' || current.connection === 'captureCard' ? 'camera' : 'screen';
    return {
      kind,
      maxWidth: widthFor(current.quality),
      deviceId: typeof current.cameraDevice === 'string' ? current.cameraDevice : ''
    };
  }

  function supportFor(plan) {
    return plan.kind === 'camera' ? cameraSupport() : displaySupport();
  }

  /** One refusal, said as the screen's own words instead of a browser error code. */
  function noticeFor(error) {
    const code = String((error && (error.message || error.name)) || '');
    if (code === 'secure') return 'subSecure';
    if (code === 'camera' || code === 'NotFoundError' || code === 'NotReadableError') return 'connNoCamera';
    return 'subDeny';
  }

  /** Opens the chosen stream and starts the read loop. Throws when the device refuses. */
  async function openStream() {
    const plan = capturePlan();
    const capture =
      plan.kind === 'camera'
        ? await startCameraCapture({ deviceId: plan.deviceId, maxWidth: plan.maxWidth })
        : await startScreenCapture({ onFrame: receivedFrame, onState: captureState, maxWidth: plan.maxWidth });
    ui.capture = capture;
    ui.paused = false;
    ui.busy = false;
    ui.pending = '';
    ui.reconnectTries = 0;

    if (capture.native) {
      // The app records the screen and sends each frame itself: there is no stream
      // to tick, and the game can be open in another app while it does.
      move({ type: 'frame' });
      paintNotice(t('subNativeNote'));
      paintStatus();
      return;
    }

    showPicture(capture.stream);
    move({ type: 'frame' });
    paintNotice(t('subIdle'));
    paintStatus();

    const opened = capture;
    opened.stream.getVideoTracks().forEach((track) => {
      track.addEventListener('ended', () => {
        if (ui.capture !== opened || ui.erased) return;
        // The picture dropped on its own (a console asleep, a cable moved, a weak
        // link): it is opened again instead of giving up on the first break.
        if (ui.wantStream) reconnect();
        else {
          stopReading('subDeny');
          move({ type: 'fail', code: 'ended' });
        }
      });
    });

    const tick = async () => {
      if (!ui.capture || ui.capture !== opened || ui.erased) return;
      if (ui.paused) return;
      const blob = await opened.grab().catch(() => null);
      if (blob) await readFrame(blob);
      if (ui.capture === opened && !ui.paused && !ui.erased) ui.timer = setTimeout(tick, FRAME_MS);
    };
    ui.timer = setTimeout(tick, 400);
  }

  /** Three tries with a growing wait, then the screen says the picture stayed away. */
  async function reconnect() {
    if (!ui.wantStream || ui.erased) return;
    const tries = ui.reconnectTries;
    if (tries >= 3) {
      stopReading();
      move({ type: 'fail', code: 'ended' });
      paintNotice(t('subReconnectFail'), true);
      return;
    }
    ui.reconnectTries = tries + 1;
    paintNotice(t('subReconnect'), true);
    logEvent('reconnect', String(tries + 1));
    clearTimeout(ui.timer);
    ui.timer = null;
    if (ui.capture) {
      try {
        ui.capture.stop();
      } catch (error) {
        /* the stream is already gone */
      }
      ui.capture = null;
    }
    clearPicture();
    await new Promise((resolve) => setTimeout(resolve, 500 * (tries + 1)));
    if (!ui.wantStream || ui.erased) return;
    try {
      await openStream();
    } catch (error) {
      if (ui.wantStream) reconnect();
    }
  }

  async function startReading() {
    const plan = capturePlan();
    const support = supportFor(plan);
    if (!support.ok) {
      paintNotice(
        t(support.reason === 'secure' ? 'subSecure' : plan.kind === 'camera' ? 'connNoCamera' : 'subDeny'),
        true
      );
      return;
    }
    move({ type: 'begin' });
    paintNotice('');
    ui.wantStream = true;
    ui.reconnectTries = 0;
    try {
      await openStream();
      keepAwake(true);
      if (usage) usage.startSession();
      logEvent('session', settings().connection || '');
    } catch (error) {
      ui.wantStream = false;
      move({ type: 'fail', code: error?.message || 'denied' });
      paintNotice(t(noticeFor(error)), true);
      logEvent('error', String(error?.message || error?.name || 'denied'));
    }
  }

  function pause() {
    ui.paused = true;
    clearTimeout(ui.timer);
    ui.timer = null;
    paintStatus();
    paintNotice(t('statusPaused'));
    logEvent('pause', '');
  }

  function resume() {
    if (!ui.capture) return;
    ui.paused = false;
    move({ type: 'resume' });
    paintNotice('');
    logEvent('resume', '');
    if (ui.capture.native) {
      // The app keeps sending frames while paused; the newest one is read now.
      if (ui.pending) drainFrame();
      return;
    }
    const tick = async () => {
      if (!ui.capture || ui.paused || ui.erased) return;
      const blob = await ui.capture.grab().catch(() => null);
      if (blob) await readFrame(blob);
      if (ui.capture && !ui.paused && !ui.erased) ui.timer = setTimeout(tick, FRAME_MS);
    };
    ui.timer = setTimeout(tick, 0);
  }

  function openHistory() {
    const rows = ui.items
      .slice()
      .reverse()
      .map(
        (item) => `<div class="hist">
          <p class="hist__src" dir="auto">${esc(item.source)}</p>
          <p class="hist__line" lang="${esc(settings().target || 'fa')}" dir="auto">${esc(item.target || '—')}</p>
          <p class="hist__note">${esc(engineNote(item))}</p>
          <button type="button" class="btn small ghost hist__save" data-source="${esc(item.source)}" data-target="${esc(
            item.target || ''
          )}">${esc(t('vocabSave'))}</button>
        </div>`
      )
      .join('');
    sheet.open({
      title: t('historyTitle'),
      html: `<div id="hist">${rows || `<p class="empty">${esc(t('historyEmpty'))}</p>`}</div>
        <div class="set">
          <button type="button" id="hist-clear" class="btn ghost">${esc(t('historyClear'))}</button>
        </div>`,
      after: (root) => {
        root.querySelector('#hist-clear')?.addEventListener('click', () => {
          ui.items = [];
          ui.pipeline.reset();
          sheet.close();
          paintLines([]);
        });
        root.querySelector('#hist')?.addEventListener('click', (event) => {
          const save = event.target.closest && event.target.closest('[data-source]');
          if (!save || !vocab) return;
          const added = vocab.add(save.dataset.source, save.dataset.target, settings().target || 'fa');
          save.textContent = t(added ? 'vocabSaved' : 'vocabExists');
          save.setAttribute('aria-pressed', 'true');
        });
      }
    });
  }

  function openDisplay() {
    // Start the relay link now, so the first line sent after the code is read
    // already has somewhere to go.
    ensureRelay();
    const env = {
      displayMedia: displaySupport().ok,
      camera: cameraSupport().ok,
      image: imageSupport().ok,
      ocr: Boolean(ui.engine),
      translate: typeof navigator === 'undefined' ? false : navigator.onLine !== false,
      dom: true,
      broadcast: typeof BroadcastChannel === 'function',
      tts: false
    };
    const rows = describeCapabilities(env)
      .map(
        (row) => `<li>
          <span class="cap-state" data-state="${esc(row.status)}">${esc(
            t(
              { ready: 'subCapsReady', 'needs-setup': 'subCapsSetup', unsupported: 'subCapsUnsupported' }[
                row.status
              ]
            )
          )}</span>
          <span>${esc(t(row.key || row.label))}</span>
        </li>`
      )
      .join('');
    // The same display address, on another phone or tablet: a camera reads it
    // and opens the window, joined to the relay rather than the local channel.
    const mirrorUrl = `${location.origin}${location.pathname}?sub=${ui.code}&relay=1&ui=${
      settings().uiLang || 'en'
    }`;
    const mirrorCode = qrSvg(mirrorUrl, { label: t('qrShare') });
    sheet.open({
      title: t('displayTitle'),
      html: `
        <div class="set">
          <span>${esc(t('displayCode'))}</span>
          <p class="code" id="sheet-code">${esc(ui.code)}</p>
          <p class="note">${esc(t('displayNote'))}</p>
          <p class="code code--sm" id="sheet-address" dir="ltr">${esc(
            `${location.pathname}?sub=${ui.code}&ui=${settings().uiLang || 'en'}`
          )}</p>
          ${settings().subtitle === 'tv' ? `<p class="note" id="sheet-mirror">${esc(t('displayMirrorNote'))}</p>` : ''}
          <button type="button" id="sheet-display-open" class="btn primary">${esc(t('displayOpen'))}</button>
          <p class="note" id="sheet-display-note" role="status"></p>
          ${
            settings().subtitle === 'tv' || settings().subtitle === 'relay'
              ? `<p class="note" id="sheet-tv-note">${esc(t('displayTvNote'))}</p>
                 <p class="code code--sm" id="sheet-tv-address" dir="ltr">${esc(
                   `${location.origin}/game-sub/tv/?code=${ui.code}`
                 )}</p>`
              : ''
          }
        </div>
        ${
          mirrorCode
            ? `<div class="set">
          <span>${esc(t('qrShare'))}</span>
          ${mirrorCode}
          <p class="note">${esc(t('qrShareNote'))}</p>
        </div>`
            : ''
        }
        <div class="set">
          <span>${esc(t('capsTitle'))}</span>
          <ul class="caps">${rows}</ul>
        </div>`,
      after: (root) => {
        root.querySelector('#sheet-display-open')?.addEventListener('click', () => {
          const note = root.querySelector('#sheet-display-note');
          try {
            const url = `${location.pathname}?sub=${encodeURIComponent(ui.code)}&ui=${encodeURIComponent(
              settings().uiLang || 'en'
            )}`;
            if (!window.open(url, 'petrosub-display')) {
              note.textContent = t('subDisplayBlocked');
              note.classList.add('error');
              return;
            }
            note.textContent = t('displayNote');
          } catch (error) {
            note.textContent = t('subDisplayBlocked');
            note.classList.add('error');
          }
        });
      }
    });
  }

  /** The chrome fades while the game is being played and comes back on a touch or a key.
      While an error stands on the screen, the chrome stays: the message and the
      buttons it answers must not disappear together. */
  function wake() {
    el.live.dataset.idle = 'false';
    clearTimeout(ui.idleTimer);
    ui.idleTimer = setTimeout(() => {
      if (ui.errorNotice) { wake(); return; }
      const inside = el.controls.contains(document.activeElement);
      if (!inside && !sheet.isOpen()) el.live.dataset.idle = 'true';
    }, IDLE_MS);
  }

  /**
   * One line typed by hand: the same translation chain as a line read from the
   * picture, so a person with no capture at all still gets a line, a voice and a
   * line on the display window.
   */
  function openTyped() {
    sheet.open({
      title: t('liveTypeTitle'),
      html: `<div class="set">
          <textarea id="type-input" rows="3" dir="auto" placeholder="${esc(t('trPh'))}"></textarea>
          <div class="row">
            <button type="button" id="type-run" class="btn primary">${esc(t('trRun'))}</button>
            <button type="button" id="type-speak" class="btn ghost" hidden>${esc(t('trSpeak'))}</button>
          </div>
          <p class="note" id="type-note" role="status"></p>
          <p class="live__line" id="type-line" dir="auto" hidden></p>
          <p class="note" id="type-via" hidden></p>
        </div>`,
      after: (root) => {
        const input = root.querySelector('#type-input');
        const note = root.querySelector('#type-note');
        const line = root.querySelector('#type-line');
        const via = root.querySelector('#type-via');
        const run = root.querySelector('#type-run');
        const say = (text, error = false) => {
          note.textContent = text;
          note.classList.toggle('error', error);
        };
        let result = '';
        const send = async () => {
          const text = input.value.trim();
          if (!text) return say(t('trEmpty'));
          if (new TextEncoder().encode(text).length > 500) return say(t('trTooLong'));
          say(t('trBusy'));
          run.disabled = true;
          const target = settings().target || 'fa';
          try {
            const answer = await translate(text);
            result = answer.text;
            line.hidden = false;
            line.textContent = result;
            line.dir = targetDir(target);
            line.lang = target;
            via.hidden = false;
            via.textContent = ENGINE_KEY[answer.engine] ? t(ENGINE_KEY[answer.engine]) : '';
            root.querySelector('#type-speak').hidden = settings().voice === 'off';
            say('');
            ui.seq += 1;
            const item = {
              id: ui.seq,
              source: text,
              target: result,
              engine: answer.engine,
              status: 'done',
              at: Date.now(),
              ms: 0
            };
            ui.items = ui.items.concat(item).slice(-HISTORY_MAX);
            paintLines(ui.items);
            paintNotice('');
            publish([item]);
          } catch (error) {
            say(
              t(
                error.message === 'quota' ? 'trQuota' : error.message === 'blocked' ? 'trBlocked' : 'trFail'
              ),
              true
            );
            if (error.message === 'quota') paintNotice(t('trQuotaHint'), true);
          } finally {
            run.disabled = false;
          }
        };
        run.addEventListener('click', send);
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            send();
          }
        });
        root.querySelector('#type-speak').addEventListener('click', async () => {
          try {
            await speak(result);
          } catch (error) {
            say(
              t(
                error?.message === 'trNoVoice' || error?.message === 'trNoSpeech'
                  ? error.message
                  : 'ttsFail'
              ),
              true
            );
          }
        });
        input.focus();
      }
    });
  }

  /* ---------- events, vocabulary, demo, hint, recap and the clip ---------- */

  function download(name, text, type = 'application/json') {
    try {
      const url = URL.createObjectURL(new Blob([text], { type }));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return true;
    } catch (error) {
      return false;
    }
  }

  function openEvents() {
    const list = events ? events.recent() : [];
    const rows = list
      .slice()
      .reverse()
      .map(
        (one) =>
          `<li><span class="ev__at">${esc(new Date(one.at).toLocaleString())}</span> <span class="ev__kind">${esc(
            one.kind
          )}</span> <span class="ev__detail">${esc(one.detail || '')}</span></li>`
      )
      .join('');
    sheet.open({
      title: t('eventsTitle'),
      html: `<div class="set">
          <p class="note">${esc(t('eventsNote'))}</p>
          <ul class="ev-list" id="ev-list">${rows || `<li class="empty">${esc(t('eventsEmpty'))}</li>`}</ul>
          <div class="row"><button type="button" class="btn ghost" id="ev-clear">${esc(t('eventsClear'))}</button></div>
          <p class="note" id="ev-note" role="status"></p>
        </div>`,
      after: (root) => {
        root.querySelector('#ev-clear')?.addEventListener('click', () => {
          if (events) events.clear();
          root.querySelector('#ev-list').innerHTML = `<li class="empty">${esc(t('eventsEmpty'))}</li>`;
          root.querySelector('#ev-note').textContent = t('eventsCleared');
        });
      }
    });
  }

  function openRecap() {
    const items = ui.items.filter((one) => one.target);
    const rows = items
      .map(
        (one) =>
          `<li><p class="src" dir="auto">${esc(one.source)}</p><p class="t" dir="auto">${esc(one.target)}</p></li>`
      )
      .join('');
    sheet.open({
      title: t('recapTitle'),
      html: `<div class="set">
          <p class="note">${esc(t('recapNote'))}</p>
          <ol class="panel-list" id="recap-list">${rows || `<li class="empty">${esc(t('recapEmpty'))}</li>`}</ol>
        </div>`
    });
  }

  function openVocab() {
    const list = (query = '') => {
      const rows = vocab ? vocab.list(query) : [];
      return rows.length
        ? `<ul class="panel-list" id="vocab-list">${rows
            .map(
              (one) =>
                `<li><p class="src" dir="auto">${esc(one.source)}</p><p class="t" dir="auto">${esc(one.target)}</p></li>`
            )
            .join('')}</ul>`
        : `<p class="note" id="vocab-empty">${esc(t('vocabEmpty'))}</p>`;
    };
    sheet.open({
      title: t('vocabTitle'),
      html: `<div class="set">
          <input type="search" autocomplete="off" id="vocab-search" placeholder="${esc(
            t('vocabSearch')
          )}" aria-label="${esc(t('vocabSearch'))}" />
          <div id="vocab-rows">${list('')}</div>
          <div class="row">
            <button type="button" class="btn ghost" id="vocab-export">${esc(t('vocabExport'))}</button>
            <button type="button" class="btn ghost" id="vocab-clear">${esc(t('vocabClear'))}</button>
          </div>
          <p class="note" id="vocab-note" role="status"></p>
        </div>`,
      after: (root) => {
        const note = root.querySelector('#vocab-note');
        root.querySelector('#vocab-search')?.addEventListener('input', (event) => {
          root.querySelector('#vocab-rows').innerHTML = list(event.target.value);
        });
        root.querySelector('#vocab-export')?.addEventListener('click', () => {
          if (vocab) download(`aigameria-vocabulary-${Date.now()}.json`, JSON.stringify(vocab.exportAll(), null, 2));
        });
        root.querySelector('#vocab-clear')?.addEventListener('click', () => {
          if (vocab) vocab.clear();
          root.querySelector('#vocab-rows').innerHTML = list('');
          note.textContent = t('vocabCleared');
        });
      }
    });
  }

  const SAMPLE = 'Reload before the wave hits.';

  /** The guided demo reads a sample picture through the same OCR and the real backend. */
  function openDemo() {
    sheet.open({
      title: t('demoTitle'),
      html: `<div class="set">
          <p class="note">${esc(t('demoNote'))}</p>
          <div class="row"><button type="button" class="btn primary" id="demo-run">${esc(t('demoRun'))}</button></div>
          <p class="note" id="demo-state" role="status"></p>
        </div>`,
      after: (root) => {
        const state = root.querySelector('#demo-state');
        root.querySelector('#demo-run').addEventListener('click', async () => {
          state.textContent = t('demoBusy');
          try {
            const canvas = document.createElement('canvas');
            canvas.width = 720;
            canvas.height = 160;
            const context = canvas.getContext('2d');
            context.fillStyle = '#050506';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = '#ffffff';
            context.font = '600 44px Georgia, serif';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(SAMPLE, canvas.width / 2, canvas.height / 2);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
            showPicked(blob);
            sheet.close();
            await readFrame(blob);
            const last = ui.items[ui.items.length - 1];
            paintNotice(t(last ? 'demoDone' : 'demoEmpty'));
          } catch (error) {
            state.textContent = t('subImageFail');
          }
        });
      }
    });
  }

  /** "I'm stuck": the AIGAMERIA backend reads the last lines and answers a hint. */
  function openStuck() {
    const recent = ui.items
      .slice(-5)
      .map((one) => one.source)
      .filter(Boolean);
    sheet.open({
      title: t('stuckTitle'),
      html: `<div class="set">
          <p class="note">${esc(t('stuckNote'))}</p>
          <div id="stuck-body"><p class="note">${esc(t('stuckBusy'))}</p></div>
        </div>`,
      after: async (root) => {
        const body = root.querySelector('#stuck-body');
        try {
          const answer = await fetch('/api/v1/gamesub/hint', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ lines: recent, game: settings().game || '' })
          });
          const data = await answer.json().catch(() => ({}));
          const hint = data && data.hint ? String(data.hint) : '';
          body.innerHTML = hint
            ? `<p class="line" id="stuck-hint" dir="auto">${esc(hint)}</p>`
            : `<p class="note">${esc(t('stuckNone'))}</p>`;
        } catch (error) {
          body.innerHTML = `<p class="note">${esc(t('stuckNone'))}</p>`;
        }
      }
    });
  }

  /** A thirty-second clip of the picture with the newest subtitle drawn on it. */
  function recordClip() {
    if (ui.clip) return;
    if (typeof MediaRecorder !== 'function') {
      paintNotice(t('clipUnsupported'), true);
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const context = canvas.getContext('2d');
    if (!context || typeof canvas.captureStream !== 'function') {
      paintNotice(t('clipUnsupported'), true);
      return;
    }
    let recorder;
    try {
      const stream = canvas.captureStream(10);
      const type = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '';
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    } catch (error) {
      paintNotice(t('clipUnsupported'), true);
      return;
    }
    const chunks = [];
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      clearTimeout(ui.clipTimer);
      ui.clipTimer = null;
      ui.clip = null;
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aigameria-game-sub-${Date.now()}.webm`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      paintNotice(t('clipSaved'));
    };
    ui.clip = recorder;
    recorder.start();
    paintNotice(t('clipRecording'));
    const draw = () => {
      if (!ui.clip) return;
      context.fillStyle = '#040405';
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (el.video && el.video.videoWidth) {
        try {
          context.drawImage(el.video, 0, 0, canvas.width, canvas.height);
        } catch (error) {
          /* the picture is not ready yet */
        }
      }
      const last = ui.items[ui.items.length - 1];
      if (last && last.target) {
        context.fillStyle = 'rgba(0,0,0,0.72)';
        context.fillRect(0, canvas.height - 170, canvas.width, 170);
        context.fillStyle = settings().color || '#ffffff';
        context.textAlign = 'center';
        context.font = '600 44px Georgia, serif';
        context.fillText(String(last.target).slice(0, 90), canvas.width / 2, canvas.height - 66);
      }
      ui.clipTimer = setTimeout(draw, 100);
    };
    draw();
    setTimeout(() => {
      if (ui.clip === recorder) recorder.stop();
    }, 30000);
  }

  /* ---------- the area of the picture to read ---------- */

  function setRoi(roi) {
    if (onRoi) onRoi(roi);
    paintRoi();
  }

  function beginRoi() {
    if (!el.roi) return;
    ui.roiEditing = true;
    el.roi.hidden = false;
    el.roi.dataset.editing = 'true';
    el.area?.setAttribute('aria-pressed', 'true');
    paintNotice(t('roiHint'));
  }

  function endRoi() {
    ui.roiEditing = false;
    ui.dragStart = null;
    if (el.roi) el.roi.dataset.editing = 'false';
    el.area?.setAttribute('aria-pressed', 'false');
    paintRoi();
  }

  if (el.frame) {
    const point = (event, rect) => ({
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    });
    el.frame.addEventListener('pointerdown', (event) => {
      if (!ui.roiEditing) return;
      const rect = el.frame.getBoundingClientRect();
      ui.dragStart = { ...point(event, rect), rect };
      try {
        el.frame.setPointerCapture(event.pointerId);
      } catch (error) {
        /* the capture is a nicety */
      }
    });
    el.frame.addEventListener('pointermove', (event) => {
      if (!ui.roiEditing || !ui.dragStart || !el.roi) return;
      const here = point(event, ui.dragStart.rect);
      const x = Math.min(ui.dragStart.x, here.x);
      const y = Math.min(ui.dragStart.y, here.y);
      el.roi.style.left = `${x * 100}%`;
      el.roi.style.top = `${y * 100}%`;
      el.roi.style.width = `${Math.abs(here.x - ui.dragStart.x) * 100}%`;
      el.roi.style.height = `${Math.abs(here.y - ui.dragStart.y) * 100}%`;
    });
    const finish = (event) => {
      if (!ui.roiEditing || !ui.dragStart) return;
      const here = point(event, ui.dragStart.rect);
      const x = Math.min(ui.dragStart.x, here.x);
      const y = Math.min(ui.dragStart.y, here.y);
      const w = Math.abs(here.x - ui.dragStart.x);
      const h = Math.abs(here.y - ui.dragStart.y);
      ui.dragStart = null;
      endRoi();
      if (w >= 0.05 && h >= 0.05) {
        setRoi({ x, y, w, h });
        paintNotice(t('roiSaved'));
      } else {
        setRoi(null);
        paintNotice(t('roiCleared'));
      }
    };
    el.frame.addEventListener('pointerup', finish);
    el.frame.addEventListener('pointercancel', finish);
  }

  function stop() {
    ui.erased = true;
    ui.wantStream = false;
    ui.reconnectTries = 0;
    clearTimeout(ui.timer);
    clearTimeout(ui.idleTimer);
    clearTimeout(ui.holdTimer);
    ui.timer = null;
    if (ui.capture) {
      ui.capture.stop();
      ui.capture = null;
    }
    if (ui.engine) {
      const engine = ui.engine;
      ui.engine = null;
      engine.terminate();
    }
    if (ui.clip) {
      try {
        ui.clip.stop();
      } catch (error) {
        /* already stopped */
      }
      ui.clip = null;
    }
    clearTimeout(ui.clipTimer);
    ui.clipTimer = null;
    keepAwake(false);
    if (usage) usage.endSession();
    logEvent('exit', '');
    if (bus) {
      try {
        bus.close();
      } catch (error) {
        /* already closed */
      }
    }
    if (ui.relay) {
      ui.relay.close();
      ui.relay = null;
    }
    waiting = [];
    clearPicture();
    paintOverlay([]);
    el.live.dataset.idle = 'false';
    el.line.hidden = true;
    el.source.hidden = true;
    el.prev.hidden = true;
    paintNotice('');
    onExit();
  }

  el.share.addEventListener('click', () => {
    if (ui.capture) {
      stopReading();
      move({ type: 'stop' });
      return;
    }
    startReading();
  });

  el.shot.addEventListener('click', () => el.file.click());
  el.type.addEventListener('click', openTyped);
  el.file.addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    let blob;
    try {
      blob = await readImage(file);
    } catch (error) {
      paintNotice(t('subImageFail'), true);
      return;
    }
    // A picked frame needs no stream: the picture being read is the one chosen,
    // drawn from its own file, never a stand-in image.
    showPicked(blob);
    await readFrame(blob);
  });

  el.pause.addEventListener('click', () => (ui.paused ? resume() : pause()));
  el.history.addEventListener('click', openHistory);
  el.display.addEventListener('click', openDisplay);
  el.settings.addEventListener('click', () => onSettings());
  el.area?.addEventListener('click', () => (ui.roiEditing ? endRoi() : beginRoi()));
  el.clipBtn?.addEventListener('click', recordClip);
  // A phone has no Escape: the back arrow leaves the live screen, one tap.
  el.exit.addEventListener('click', stop);

  document.addEventListener('pointermove', wake, { passive: true });
  document.addEventListener('keydown', wake);
  el.controls.addEventListener('focusin', wake);

  window.addEventListener('offline', () => {
    clearTimeout(ui.timer);
    ui.timer = null;
    paintNotice(t('trFail'), true);
    el.status.dataset.state = 'offline';
    el.status.textContent = t('statusOffline');
  });
  window.addEventListener('online', () => {
    paintStatus();
    if (ui.capture && !ui.paused) resume();
  });

  // In the background the browser may freeze this page: say so, and come back awake.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (ui.capture) {
        logEvent('hidden', '');
        paintNotice(t('subBackground'), true);
      }
      return;
    }
    if (ui.capture) {
      keepAwake(true);
      paintNotice(t('subIdle'));
    }
  });

  if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
    navigator
      .getBattery()
      .then((battery) => {
        const check = () => {
          if (ui.capture && battery.level < 0.1 && !battery.charging) {
            logEvent('battery', String(Math.round(battery.level * 100)));
            paintNotice(t('subBattery'), true);
          }
        };
        battery.addEventListener('levelchange', check);
        battery.addEventListener('chargingchange', check);
      })
      .catch(() => {
        /* battery status is a nicety */
      });
  }

  const support = supportFor(capturePlan());
  el.title.textContent = t('liveNoPicture');
  el.hint.textContent = t('liveIdleHint');
  paintMeta();
  paintLines([]);
  if (!support.ok) {
    el.status.dataset.state = 'unsupported';
    el.status.textContent = t('statusUnsupported');
    el.share.disabled = true;
    paintNotice(t(support.reason === 'secure' ? 'subSecure' : support.reason === 'camera' ? 'connNoCamera' : 'connNoScreen'), true);
  } else {
    move({ type: 'begin' });
    move({ type: 'stop' });
  }
  wake();

  return {
    stop,
    status: () => sessionSummary(ui.session).phase,
    items: () => ui.items.slice(),
    code: () => ui.code,
    hasEngine: () => Boolean(ui.engine),
    refresh: () => {
      paintMeta();
      paintStatus();
      ensureRelay();
      if (ui.items.length) paintLines(ui.items);
    },
    // The main menu's doors open the same live screen and then its own panel
    // from the one click, so a browser's user gesture still counts for capture.
    startShare: () => {
      if (!ui.capture) startReading();
    },
    pickShot: () => el.file.click(),
    openHistory,
    openDisplay,
    openTyped,
    openEvents,
    openRecap,
    openVocab,
    openDemo,
    openStuck,
    recordClip
  };
}

/**
 * The display window: `?sub=CODE` shows the mirrored lines and nothing else.
 * It returns true when this page is a display, so the setup is not drawn under it.
 */
export function mountDisplay() {
  const params = new URLSearchParams(window.location.search);
  const code = normalizeCode(params.get('sub') || '');
  if (!isValidCode(code)) return false;
  const lang = params.get('lang') || 'fa';
  // The display is the same product in the same language as the screen it mirrors.
  setLang(params.get('ui') || 'en');

  document.title = `${t('docTitle')} · ${code}`;
  const main = document.createElement('main');
  main.className = 'display';
  main.innerHTML = `
    <div class="display__top">
      <span>${esc(t('brand'))}</span>
      <span id="display-code">${esc(code)}</span>
      <a class="display__back" id="display-back" href="./index.html">${esc(t('back'))}</a>
    </div>
    <ol class="display__lines sub-lines" id="display-lines" aria-live="polite"></ol>
    <p class="display__note note" id="display-note">${esc(t('subWaiting'))}</p>`;
  document.body.innerHTML = '';
  document.body.append(main);

  const list = $('display-lines');
  const note = $('display-note');
  const name = channelName(code);
  const relayWanted = params.get('relay') === '1';

  // The display reads the same styling the player set on this device.
  try {
    const stored = JSON.parse(localStorage.getItem('petrosub.v3') || 'null');
    const prefs = (stored && stored.prefs) || {};
    const legacy = prefs.size === 'l' ? 7 : prefs.size === 's' ? 3 : 5;
    const scale = Math.min(10, Math.max(1, Math.round(Number(prefs.scale) || legacy)));
    main.style.setProperty('--sub-font-factor', (0.6 + (scale - 1) * 0.0944).toFixed(3));
    if (/^#[0-9a-fA-F]{6}$/.test(String(prefs.color || ''))) main.style.setProperty('--sub-color', prefs.color);
    main.dataset.bg = ['none', 'dim', 'solid'].includes(prefs.bg) ? prefs.bg : 'dim';
  } catch (error) {
    /* storage off: the display keeps its default look */
  }

  if ((!name || typeof BroadcastChannel !== 'function') && !relayWanted) {
    note.textContent = t('subNoChannel');
    return true;
  }

  let bus = null;
  if (name && typeof BroadcastChannel === 'function') {
    try {
      bus = new BroadcastChannel(name);
    } catch (error) {
      bus = null;
      if (!relayWanted) {
        note.textContent = t('subNoChannel');
        return true;
      }
    }
  }

  let quiet = null;
  const armQuiet = () => {
    clearTimeout(quiet);
    if (!list.children.length) return;
    quiet = setTimeout(() => {
      note.hidden = false;
      note.textContent = t('liveSourceStopped');
    }, SOURCE_MS);
  };

  const draw = (item) => {
    note.hidden = true;
    list.insertAdjacentHTML(
      'afterbegin',
      `<li class="display__item sub-item">
        <p class="sub-src" dir="auto">${esc(item.source)}</p>
        <p class="sub-line" lang="${esc(item.lang || lang)}" dir="auto">${esc(item.target)}</p>
      </li>`
    );
    while (list.children.length > DISPLAY_MAX) list.lastElementChild.remove();
    armQuiet();
  };

  if (bus) {
    bus.onmessage = (event) => {
      if (acceptsMirror(event.data, code)) draw(event.data);
    };
  }

  if (relayWanted) {
    note.hidden = false;
    note.textContent = t('subRelayConnecting');
    relayClient(code, {
      onLine: (payload) => {
        if (acceptsMirror(payload, code)) draw(payload);
      },
      onStatus: (state) => {
        if (state === 'on') {
          if (!list.children.length) {
            note.hidden = false;
            note.textContent = t('subRelayOn');
          }
        } else if (state === 'retry') {
          note.hidden = false;
          note.textContent = t('subRelayWait');
        }
      }
    });
  }

  return true;
}

/** Every language the OCR engine can read, for a settings row. */
export const TEXT_LANGUAGES = OCR_LANGS;
