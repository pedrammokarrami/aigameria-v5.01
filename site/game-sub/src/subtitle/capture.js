/**
 * Frame capture: a shared screen or a screenshot you pick, downscaled for OCR.
 *
 * The OS decides whether a page may share a screen, so this adapter asks and then
 * reports the refusal instead of pretending a stream exists. Nothing here keeps a
 * frame: a frame is a Blob the caller hands to the OCR engine and drops.
 *
 * Inside the Android app the page cannot ask at all, so the app records the screen
 * itself and pushes every frame in (`window.PetrosubNative`). That is the one path
 * where a game open in another app on the same phone can be read.
 */

/** Screens are big; OCR reads a 1280 px wide frame just as well. */
const MAX_WIDTH = 1280;
/** Small screenshots are enlarged so thin UI text reaches Tesseract readable. */
const MIN_WIDTH = 640;
const MAX_UPSCALE = 4;

/** The preprocessing a picked screenshot gets before OCR. */
export const DEFAULT_PREPROCESS = {
  minWidth: MIN_WIDTH,
  maxWidth: MAX_WIDTH,
  maxUpscale: MAX_UPSCALE,
  gray: true,
  contrast: 1.8,
  sharpen: true,
  threshold: false,
  crop: null,
  autoCrop: false
};

/** Small landscape screenshots: the dialogue block usually sits bottom-centre. */
export const DIALOGUE_CROP = { sx: 0.36, sy: 0.58, sw: 0.42, sh: 0.36 };

function otsuThreshold(data) {
  const hist = new Array(256).fill(0);
  let total = 0;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    hist[lum] += 1;
    total += 1;
    sum += lum;
  }
  let sumB = 0;
  let weightB = 0;
  let best = 0;
  let threshold = 127;
  for (let t = 0; t < 256; t += 1) {
    weightB += hist[t];
    if (!weightB) continue;
    const weightF = total - weightB;
    if (!weightF) break;
    sumB += t * hist[t];
    const meanB = sumB / weightB;
    const meanF = (sum - sumB) / weightF;
    const between = weightB * weightF * (meanB - meanF) * (meanB - meanF);
    if (between > best) {
      best = between;
      threshold = t;
    }
  }
  return threshold;
}

function sharpenPixels(data, width, height) {
  const copy = new Uint8ClampedArray(data);
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        let sum = 0;
        let k = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const offset = ((y + dy) * width + (x + dx)) * 4 + channel;
            sum += copy[offset] * kernel[k];
            k += 1;
          }
        }
        data[(y * width + x) * 4 + channel] = Math.min(255, Math.max(0, sum));
      }
    }
  }
}

/**
 * Draws one frame for OCR: crops an optional dialog region, enlarges small
 * frames (preserving aspect ratio), and applies the chosen pixel pass.
 * Large frames are only downscaled to `maxWidth`; not every image is upscaled.
 */
export function preprocessFrame(source, width, height, options = {}) {
  if (!width || !height) return null;
  const config = { ...DEFAULT_PREPROCESS, ...options };
  let cropConfig = config.crop;
  if (!cropConfig && config.autoCrop && width < MIN_WIDTH && width >= height * 1.3) {
    cropConfig = DIALOGUE_CROP;
  }
  const crop = cropConfig
    ? {
        sx: Math.max(0, Math.min(1, Number(cropConfig.sx) || 0)),
        sy: Math.max(0, Math.min(1, Number(cropConfig.sy) || 0)),
        sw: Math.max(0.05, Math.min(1, Number(cropConfig.sw) || 1)),
        sh: Math.max(0.05, Math.min(1, Number(cropConfig.sh) || 1))
      }
    : { sx: 0, sy: 0, sw: 1, sh: 1 };
  if (crop.sx + crop.sw > 1) crop.sw = 1 - crop.sx;
  if (crop.sy + crop.sh > 1) crop.sh = 1 - crop.sy;
  const sourceWidth = Math.max(1, Math.round(width * crop.sw));
  const sourceHeight = Math.max(1, Math.round(height * crop.sh));
  let scale;
  if (config.targetWidth) scale = Number(config.targetWidth) / sourceWidth;
  else if (config.scale) scale = Number(config.scale);
  else if (sourceWidth < (config.minWidth || MIN_WIDTH)) {
    scale = Math.min(config.maxUpscale || MAX_UPSCALE, (config.maxWidth || MAX_WIDTH) / sourceWidth);
  } else {
    scale = Math.min(1, (config.maxWidth || MAX_WIDTH) / sourceWidth);
  }
  if (!scale || scale <= 0) return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    source,
    Math.round(width * crop.sx),
    Math.round(height * crop.sy),
    sourceWidth,
    sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height
  );
  if (config.gray || config.contrast || config.sharpen || config.threshold) {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    if (config.contrast && config.contrast !== 1) {
      for (let i = 0; i < data.length; i += 4) {
        for (let channel = 0; channel < 3; channel += 1) {
          data[i + channel] = Math.min(255, Math.max(0, (data[i + channel] - 128) * config.contrast + 128));
        }
      }
    }
    if (config.gray) {
      for (let i = 0; i < data.length; i += 4) {
        const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        data[i] = lum;
        data[i + 1] = lum;
        data[i + 2] = lum;
      }
    }
    if (config.sharpen) sharpenPixels(data, canvas.width, canvas.height);
    if (config.threshold) {
      const threshold = otsuThreshold(data);
      for (let i = 0; i < data.length; i += 4) {
        const value = data[i] > threshold ? 255 : 0;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
      }
    }
    context.putImageData(pixels, 0, 0);
  }
  return canvas;
}

/** The app's own screen recorder, when this page runs inside the Android app. */
export function nativeBridge(scope = globalThis) {
  const bridge = scope.PetrosubNative;
  if (!bridge || typeof bridge.startCapture !== 'function') return null;
  try {
    if (typeof bridge.captureSupported === 'function' && !bridge.captureSupported()) return null;
  } catch (error) {
    return null;
  }
  return bridge;
}

export function displaySupport(nav = globalThis.navigator) {
  if (nativeBridge()) return { ok: true, reason: null, native: true };
  if (typeof globalThis.isSecureContext === 'boolean' && !globalThis.isSecureContext) {
    return { ok: false, reason: 'secure' };
  }
  if (!nav?.mediaDevices?.getDisplayMedia) return { ok: false, reason: 'api' };
  return { ok: true, reason: null, native: false };
}

/** True when a picked file could be decoded, which every current browser can. */
export function imageSupport() {
  if (typeof globalThis.createImageBitmap === 'function') return { ok: true, reason: null };
  if (typeof globalThis.Image === 'function') return { ok: true, reason: null };
  return { ok: false, reason: 'image' };
}

function scaleFrame(source, width, height, options = {}) {
  return preprocessFrame(source, width, height, options);
}

const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));

/** Preprocesses a picked or native frame Blob for the OCR pass. */
export async function preprocessBlob(blob, options = {}) {
  if (!blob) return null;
  if (typeof globalThis.createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(blob);
    const canvas = preprocessFrame(bitmap, bitmap.width, bitmap.height, options);
    if (bitmap.close) bitmap.close();
    return canvas ? toBlob(canvas) : null;
  }
  const url = URL.createObjectURL(blob);
  try {
    const image = await new Promise((resolve, reject) => {
      const node = new Image();
      node.onload = () => resolve(node);
      node.onerror = () => reject(new Error('image'));
      node.src = url;
    });
    const canvas = preprocessFrame(image, image.naturalWidth, image.naturalHeight, options);
    return canvas ? toBlob(canvas) : null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Turns one frame the app sent as a data URL back into a Blob for the OCR pass. */
export async function frameBlob(dataUrl) {
  if (!dataUrl) return null;
  try {
    const response = await fetch(dataUrl);
    return await response.blob();
  } catch (error) {
    return null;
  }
}

/**
 * The Android app records the screen and calls back with each frame, so there is
 * no stream to tick: the frames arrive on their own. The app also reports its own
 * state (started, denied, stopped), because the page never sees the consent dialog.
 */
function startNativeCapture(bridge, { onFrame, onState } = {}) {
  let latest = '';
  let stopped = false;

  globalThis.__petrosubFrame = (dataUrl) => {
    if (stopped || typeof dataUrl !== 'string' || !dataUrl) return;
    latest = dataUrl;
    if (onFrame) onFrame(dataUrl);
  };
  globalThis.__petrosubCaptureState = (state) => {
    if (stopped || !onState) return;
    if (state === 'denied' || state === 'stopped') stopped = true;
    onState(state);
  };

  bridge.startCapture();

  return {
    native: true,
    stream: null,
    stop() {
      stopped = true;
      globalThis.__petrosubFrame = null;
      globalThis.__petrosubCaptureState = null;
      try {
        bridge.stopCapture();
      } catch (error) {
        /* the app is going away anyway */
      }
    },
    async grab() {
      const blob = latest ? await frameBlob(latest) : null;
      return blob ? preprocessBlob(blob) : null;
    },
    size() {
      return { width: 0, height: 0 };
    }
  };
}

/**
 * Starts a share. `grab()` resolves a PNG of the current frame, or null before
 * the first frame arrives; `stop()` ends the share and the OS stops prompting.
 * Inside the Android app the frames arrive through `onFrame` instead.
 */
export async function startScreenCapture(options = {}) {
  const bridge = nativeBridge();
  if (bridge) return startNativeCapture(bridge, options);

  const support = displaySupport();
  if (!support.ok) throw new Error(support.reason);

  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: 30 },
    audio: false
  });
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  try {
    await video.play();
  } catch (error) {
    /* the first grab waits for a frame anyway */
  }

  return {
    stream,
    stop() {
      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    },
    async grab() {
      const canvas = preprocessFrame(video, video.videoWidth, video.videoHeight);
      return canvas ? toBlob(canvas) : null;
    },
    size() {
      return { width: video.videoWidth, height: video.videoHeight };
    }
  };
}

/** Preprocesses a screenshot the user picked for the OCR pass. */
export async function readImage(file, options = {}) {
  const support = imageSupport();
  if (!support.ok) throw new Error(support.reason);
  if (!file) throw new Error('file');
  const preprocess = { autoCrop: true, ...options };

  const url = URL.createObjectURL(file);
  try {
    if (typeof globalThis.createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      const canvas = preprocessFrame(bitmap, bitmap.width, bitmap.height, preprocess);
      if (bitmap.close) bitmap.close();
      if (!canvas) throw new Error('image');
      return toBlob(canvas);
    }
    const image = await new Promise((resolve, reject) => {
      const node = new Image();
      node.onload = () => resolve(node);
      node.onerror = () => reject(new Error('image'));
      node.src = url;
    });
    const canvas = preprocessFrame(image, image.naturalWidth, image.naturalHeight, preprocess);
    if (!canvas) throw new Error('image');
    return toBlob(canvas);
  } finally {
    URL.revokeObjectURL(url);
  }
}
