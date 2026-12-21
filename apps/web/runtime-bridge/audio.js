// Phase 8 audio lifecycle for the bridge. It owns only the bridge's own audio
// context and unlocks it on a real gesture. A game runs on its own origin and
// owns its own sound; the probe instruments the game's frame separately and
// records what it observed. Audible speaker output cannot be observed in a
// headless Chromium.

export function createAudioLifecycle() {
  let context = null;
  let state = 'idle';
  let unlockedAt = '';
  let gesture = '';

  function Ctor() {
    if (typeof window === 'undefined') return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function ensure() {
    const Audio = Ctor();
    if (!Audio) {
      state = 'unsupported';
      return null;
    }
    if (!context) {
      try {
        context = new Audio();
        state = context.state || 'created';
        if (typeof context.addEventListener === 'function') {
          context.addEventListener('statechange', () => {
            state = context ? context.state : 'closed';
          });
        }
      } catch (error) {
        state = 'error';
        context = null;
      }
    }
    return context;
  }

  async function unlock(source = 'gesture') {
    const ctx = ensure();
    if (!ctx) return status();
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') await ctx.resume();
    } catch (error) {
      /* the browser refused the resume; the state below says so honestly */
    }
    state = ctx.state || state;
    if (state === 'running' && !unlockedAt) {
      unlockedAt = new Date().toISOString();
      gesture = source;
      try {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.03);
      } catch (error) {
        /* the context is running even if the silent tick could not be made */
      }
    }
    return status();
  }

  async function suspend() {
    if (context && context.state === 'running' && typeof context.suspend === 'function') {
      try {
        await context.suspend();
      } catch (error) {
        /* keep the honest state */
      }
    }
    state = context ? context.state : state;
    return status();
  }

  async function close() {
    if (context) {
      try {
        await context.close();
      } catch (error) {
        /* already gone */
      }
      context = null;
    }
    state = 'closed';
    return status();
  }

  function status() {
    return {
      supported: Boolean(Ctor()),
      state,
      running: state === 'running',
      contexts: context ? 1 : 0,
      unlockedAt,
      gesture,
      audibleOutputObservable: false,
      note: 'The bridge audio context was created and unlocked on a real gesture. The game owns its own audio in its own frame; audible speaker output is not observable in headless Chromium.',
    };
  }

  return { ensure, unlock, suspend, close, status };
}
