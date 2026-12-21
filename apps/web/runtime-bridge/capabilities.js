// Phase 8 runtime capability detection. Every value is read from the browser
// itself in this environment; nothing is inferred from the source of a game or
// from an emulator list.

export function detectCapabilities() {
  const browser = typeof window !== 'undefined' ? window : null;
  const nav = browser && browser.navigator ? browser.navigator : null;
  const has = (name) => Boolean(browser && typeof browser[name] !== 'undefined');
  let webGL = false;
  let webGL2 = false;
  try {
    if (browser && typeof browser.document !== 'undefined') {
      const canvas = browser.document.createElement('canvas');
      webGL2 = Boolean(canvas.getContext && canvas.getContext('webgl2'));
      webGL = Boolean(webGL2 || (canvas.getContext && canvas.getContext('webgl')));
    }
  } catch (error) {
    webGL = false;
    webGL2 = false;
  }
  let localStorage = false;
  try {
    if (browser && browser.localStorage) {
      localStorage = Boolean(browser.localStorage.setItem && browser.localStorage.getItem);
    }
  } catch (error) {
    localStorage = false;
  }
  let touchPoints = 0;
  try {
    touchPoints = nav && nav.maxTouchPoints ? Number(nav.maxTouchPoints) || 0 : 0;
  } catch (error) {
    touchPoints = 0;
  }
  const gamepadApi = Boolean(nav && typeof nav.getGamepads === 'function');
  let gamepads = 0;
  let gamepadId = '';
  try {
    if (gamepadApi) {
      for (const pad of Array.from(nav.getGamepads() || [])) {
        if (pad && pad.connected) {
          gamepads += 1;
          if (!gamepadId) gamepadId = String(pad.id || 'Gamepad').slice(0, 42);
        }
      }
    }
  } catch (error) {
    gamepads = 0;
    gamepadId = '';
  }
  return {
    at: new Date().toISOString(),
    userAgent: String((nav && nav.userAgent) || '').slice(0, 240),
    platform: String((nav && nav.platform) || '').slice(0, 80),
    language: String((nav && nav.language) || '').slice(0, 24),
    deviceMemoryGb: Number(nav && nav.deviceMemory) || 0,
    hardwareConcurrency: Number(nav && nav.hardwareConcurrency) || 0,
    webAssembly: has('WebAssembly') && typeof browser.WebAssembly.instantiate === 'function',
    webGL,
    webGL2,
    webAudio: Boolean(browser && (browser.AudioContext || browser.webkitAudioContext)),
    gamepadApi,
    connectedGamepads: gamepads,
    gamepadId,
    fullscreen: Boolean(browser && browser.document && browser.document.documentElement && browser.document.documentElement.requestFullscreen),
    localStorage,
    touch: touchPoints > 0 || Boolean(nav && 'ontouchstart' in nav),
    touchPoints,
    pointer: typeof browser !== 'undefined' && 'PointerEvent' in browser,
    canvas: typeof browser !== 'undefined' && Boolean(browser.HTMLCanvasElement),
    iframe: typeof browser !== 'undefined' && Boolean(browser.HTMLIFrameElement),
    secureContext: Boolean(browser && browser.isSecureContext),
    viewport: {
      width: browser ? Math.round(browser.innerWidth || 0) : 0,
      height: browser ? Math.round(browser.innerHeight || 0) : 0,
    },
  };
}

export function capabilityNotes(caps) {
  const yes = (value) => (value ? 'yes' : 'no');
  return {
    webAssembly: `WebAssembly: ${yes(caps.webAssembly)}`,
    webGL: `WebGL: ${yes(caps.webGL)} (WebGL2: ${yes(caps.webGL2)})`,
    webAudio: `WebAudio: ${yes(caps.webAudio)}`,
    gamepad: `Gamepad API: ${yes(caps.gamepadApi)} (connected pads: ${caps.connectedGamepads})`,
    touch: `Touch: ${yes(caps.touch)} (pointer events: ${yes(caps.pointer)})`,
    storage: `localStorage: ${yes(caps.localStorage)}`,
    fullscreen: `Fullscreen: ${yes(caps.fullscreen)}`,
  };
}

// Whether this browser can run one runtime family, from the manifest's own
// capability requirements and what was detected above.
export function runtimeCompatibility(runtime, caps) {
  const need = runtime && runtime.requires ? runtime.requires : {};
  const problems = [];
  if (need.webAssembly && !caps.webAssembly) problems.push('this browser has no WebAssembly');
  if (need.webGL && !caps.webGL) problems.push('this browser has no WebGL');
  if (need.webGL2 && !caps.webGL2) problems.push('this browser has no WebGL2');
  if (need.webAudio && !caps.webAudio) problems.push('this browser has no WebAudio');
  if (need.canvas && !caps.canvas) problems.push('this browser has no Canvas');
  if (need.iframe && !caps.iframe) problems.push('this browser has no iframe');
  if (need.localStorage && !caps.localStorage) problems.push('this browser has no localStorage');
  return {
    compatible: problems.length === 0,
    problems,
  };
}
