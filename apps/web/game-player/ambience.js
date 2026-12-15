// The player's ambience: a quiet looping chord synthesised with the Web
// Audio API from the game's palette colours, a different chord per game and
// no audio files. A small speaker button in the player bar loops it on and
// off; the state and level live in localStorage and are part of settings
// backups. It falls silent while the player is paused or in photo mode and
// stops for good when the player exits.

const KEY = 'aigameria.console.ambience';
const DEFAULTS = { on: false, level: 0.35 };
const DETUNE_SCALE = [0, 3, 5, 7, 10];

const SPEAKER_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z"/>
  <path class="amb-wave" d="M16.5 9.5 C18 11 18 13 16.5 14.5"/>
  <path class="amb-wave" d="M19 7 C21.5 9.5 21.5 14.5 19 17"/>
</svg>`;

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULTS };
    const level =
      typeof parsed.level === 'number' && Number.isFinite(parsed.level)
        ? Math.max(0, Math.min(1, parsed.level))
        : DEFAULTS.level;
    return { on: parsed.on === true, level };
  } catch (error) {
    return { ...DEFAULTS };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ on: Boolean(state.on), level: state.level }));
  } catch (error) {
    /* private mode: the preference simply does not persist */
  }
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Each palette colour picks a step of a minor pentatonic scale, with a root
// note drawn from the game itself, so every game gets its own chord.
function chordFor(game) {
  const palette =
    Array.isArray(game.palette) && game.palette.length ? game.palette : ['#081226', '#3d7dff', '#9be7ff'];
  const source = `${game.id || ''}${game.title || ''}${palette.join('')}`;
  let hash = 11;
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 33 + source.charCodeAt(index)) % 100003;
  }
  const root = 45 + (hash % 12);
  const notes = [root];
  palette.slice(0, 3).forEach((hex, index) => {
    const value = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
    const step = DETUNE_SCALE[(value + index * 2) % DETUNE_SCALE.length];
    notes.push(root + 12 + step + (index === 2 ? 12 : 0));
  });
  return Array.from(new Set(notes));
}

export function createAmbience({ root, game, isSilent }) {
  const actions = root.querySelector('.player-actions');
  let state = loadState();
  let ctx = null;
  let master = null;
  let nodes = [];
  let timer = 0;
  let destroyed = false;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'player-ambience';
  button.setAttribute('aria-pressed', String(state.on));
  button.setAttribute('aria-label', 'Toggle ambience');
  button.innerHTML = SPEAKER_ICON;
  if (actions) actions.insertBefore(button, actions.firstChild);
  else root.appendChild(button);

  function paint() {
    button.setAttribute('aria-pressed', String(state.on));
    button.classList.toggle('is-on', state.on);
    button.title = state.on ? 'Ambience on' : 'Ambience off';
  }

  function stopNodes() {
    nodes.forEach(({ osc, gain }) => {
      try {
        osc.stop();
      } catch (error) {
        /* already stopped */
      }
      try {
        osc.disconnect();
      } catch (error) {
        /* already disconnected */
      }
      try {
        gain.disconnect();
      } catch (error) {
        /* already disconnected */
      }
    });
    nodes = [];
    if (master) {
      try {
        master.disconnect();
      } catch (error) {
        /* already disconnected */
      }
      master = null;
    }
  }

  function ensureContext() {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch (error) {
      ctx = null;
    }
    return ctx;
  }

  function build(audio) {
    stopNodes();
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.4;
    filter.connect(audio.destination);

    master = audio.createGain();
    master.gain.value = 0.0001;
    master.connect(filter);

    chordFor(game).forEach((midi, index) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = index === 0 ? 'sine' : index % 2 ? 'triangle' : 'sine';
      osc.frequency.value = midiToFreq(midi);
      osc.detune.value = (index - 1) * 4;
      gain.gain.value = index === 0 ? 0.5 : 0.26;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      nodes.push({ osc, gain });
    });

    // A slow swell so the loop never sits completely still.
    const lfo = audio.createOscillator();
    const lfoGain = audio.createGain();
    lfo.frequency.value = 0.07 + (nodes.length % 3) * 0.02;
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
    nodes.push({ osc: lfo, gain: lfoGain });
  }

  function sync() {
    if (destroyed) return;
    if (!button.isConnected) {
      destroy();
      return;
    }
    const silent = typeof isSilent === 'function' && isSilent();
    const audible = state.on && !silent;
    if (audible) {
      const audio = ensureContext();
      if (!audio) return;
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      if (!nodes.length) build(audio);
      if (master) {
        master.gain.setTargetAtTime(Math.max(0.0001, state.level * 0.18), audio.currentTime, 0.8);
      }
    } else if (ctx && master) {
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
    }
  }

  function wake() {
    if (state.on) sync();
  }

  function toggle() {
    state = { ...state, on: !state.on };
    saveState(state);
    paint();
    sync();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    window.clearInterval(timer);
    window.removeEventListener('pointerdown', wake);
    window.removeEventListener('keydown', wake);
    stopNodes();
    if (ctx) {
      try {
        ctx.close();
      } catch (error) {
        /* already closed */
      }
      ctx = null;
    }
  }

  button.addEventListener('click', toggle);
  window.addEventListener('pointerdown', wake, true);
  window.addEventListener('keydown', wake, true);

  paint();
  sync();
  timer = window.setInterval(sync, 350);

  return { toggle, sync, destroy };
}
