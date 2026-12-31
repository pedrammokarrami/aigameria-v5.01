// Preparing what the player attaches, before the coach is asked anything.
//
// A preview on the page is not a picture the coach can see. This module turns a
// picked file into exactly what the backend reads: one JPEG data URL for a
// photo, and for a clip a set of timestamped frames taken across the part that
// matters. Each file is prepared on its own and reports its own failure, so a
// file that could not be read is sent as failed instead of disappearing from
// the message and leaving the coach to answer a question about a photo it
// never saw.

export const PHOTO_EDGE = 1400;
export const PHOTO_QUALITY = 0.86;
export const FRAME_EDGE = 720;
export const FRAME_QUALITY = 0.7;
export const MAX_IMAGES = 4;
export const MAX_FRAMES = 15;
// A long clip is read from its last minute: that is where the player died.
export const CLIP_WINDOW_SECONDS = 60;
export const MAX_CLIP_BYTES = 90 * 1024 * 1024;
export const MAX_PHOTO_BYTES = 40 * 1024 * 1024;

const IMAGE_TYPE = /^image\//i;
const VIDEO_TYPE = /^video\//i;
const IMAGE_NAME = /\.(png|jpe?g|webp|heic|heif|gif|bmp|avif|tiff?)$/i;
const VIDEO_NAME = /\.(mp4|mov|m4v|webm|mkv|3gp)$/i;
const HEIC = /(hei[cf]|image\/hei)/i;
const SCENE_CHANGE = 0.2;

export function kindOf(file) {
  const type = String(file?.type || '');
  const name = String(file?.name || '');
  if (IMAGE_TYPE.test(type) || (!type && IMAGE_NAME.test(name))) return 'image';
  if (VIDEO_TYPE.test(type) || (!type && VIDEO_NAME.test(name))) return 'video';
  if (/^audio\//i.test(type)) return 'audio';
  return 'file';
}

function messageOf(error) {
  const text = String(error?.message || error || '').trim();
  return text ? text.slice(0, 160) : 'this file could not be read on this device';
}

function withTimeout(promise, ms, text) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(text)), ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function once(target, event, ms, text) {
  return withTimeout(
    new Promise((resolve, reject) => {
      const done = (value) => {
        target.removeEventListener(event, done);
        target.removeEventListener('error', fail);
        resolve(value);
      };
      const fail = () => {
        target.removeEventListener(event, done);
        target.removeEventListener('error', fail);
        reject(new Error(text));
      };
      target.addEventListener(event, done, { once: true });
      target.addEventListener('error', fail, { once: true });
    }),
    ms,
    text,
  );
}

// A picture is decoded the way the device shows it, so a photo taken sideways on
// a phone arrives upright and a screenshot arrives at its own size.
async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      if (bitmap && bitmap.width && bitmap.height) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          release: () => bitmap.close?.(),
        };
      }
    } catch {
      // The browser knows the file but will not decode it this way: the element
      // below tries the older path before the file is called unreadable.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'sync';
    image.src = url;
    await once(image, 'load', 20000, 'this picture could not be opened');
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('this picture could not be opened');
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function canvasOf(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function isBlank(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return true;
  try {
    const sample = ctx.getImageData(0, 0, Math.min(canvas.width, 24), Math.min(canvas.height, 24)).data;
    // Nothing was painted: every pixel still has no alpha. A dark game screen is
    // painted, so "dark" is never mistaken for "blank".
    let painted = 0;
    for (let i = 3; i < sample.length; i += 4) painted += sample[i];
    return painted === 0;
  } catch {
    return false;
  }
}

async function prepareImage(file) {
  if (file.size > MAX_PHOTO_BYTES) throw new Error('this photo is too large to send');
  let decoded;
  try {
    decoded = await decodeImage(file);
  } catch (error) {
    if (HEIC.test(file.type) || HEIC.test(file.name) || HEIC.test(String(error?.message))) {
      throw new Error('a HEIC photo could only be read in Safari; take a screenshot of the screen instead');
    }
    throw error;
  }
  try {
    const scale = Math.min(1, PHOTO_EDGE / Math.max(decoded.width, decoded.height));
    const canvas = canvasOf(decoded.width * scale, decoded.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('this picture could not be drawn on this device');
    ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);
    if (isBlank(canvas)) throw new Error('this picture came out blank; try a screenshot instead');
    const dataUrl = canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
    if (!dataUrl || dataUrl.length < 256) throw new Error('this picture could not be converted');
    return {
      outgoing: [
        {
          kind: 'image',
          name: file.name || 'photo.jpg',
          mime: 'image/jpeg',
          data_url: dataUrl,
          width: canvas.width,
          height: canvas.height,
          status: 'ready',
        },
      ],
      width: canvas.width,
      height: canvas.height,
      note: '',
    };
  } finally {
    decoded.release?.();
  }
}

// A tiny grey thumbnail of a frame, used only to notice that the scene cut.
function thumbOf(ctx, canvas) {
  const width = 32;
  const height = Math.max(1, Math.round((canvas.height / canvas.width) * width));
  const thumb = canvasOf(width, height);
  const tctx = thumb.getContext('2d');
  if (!tctx) return null;
  tctx.drawImage(canvas, 0, 0, width, height);
  try {
    const data = tctx.getImageData(0, 0, width, height).data;
    const out = new Float32Array(width * height);
    for (let i = 0, j = 0; i < data.length; i += 4, j += 1) {
      out[j] = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
    }
    return out;
  } catch {
    return null;
  }
}

function difference(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

async function seekTo(video, time) {
  const target = Math.max(0, Number(time) || 0);
  if (Math.abs(video.currentTime - target) < 0.02) return;
  const done = once(video, 'seeked', 8000, 'this clip could not be read at that second');
  try {
    video.currentTime = target;
  } catch {
    throw new Error('this clip could not be read at that second');
  }
  await done;
}

async function prepareVideo(file, onProgress) {
  if (file.size > MAX_CLIP_BYTES) throw new Error('this clip is larger than 90 MB');
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  // iOS reads a clip's frames more reliably from an element that is in the
  // page, so it sits off-screen for the few seconds it is used and is removed
  // as soon as the frames are taken.
  video.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:2px;height:2px;opacity:0;pointer-events:none';
  document.body.appendChild(video);
  video.src = url;
  try {
    await once(video, 'loadedmetadata', 20000, 'this clip could not be opened on this device');
    const duration = Number(video.duration) || 0;
    if (!duration || !Number.isFinite(duration)) throw new Error('this clip has no readable length');
    const start = duration > CLIP_WINDOW_SECONDS ? duration - CLIP_WINDOW_SECONDS : 0;
    const span = Math.max(0.4, duration - start);
    const count = Math.max(3, Math.min(MAX_FRAMES, Math.round(span) + 1));
    const times = [];
    for (let i = 0; i < count; i += 1) {
      const at = start + (span * i) / Math.max(1, count - 1);
      times.push(Math.min(Math.max(0, at), Math.max(0, duration - 0.05)));
    }

    const canvas = canvasOf(FRAME_EDGE, FRAME_EDGE);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('this clip could not be drawn on this device');
    const frames = [];

    const capture = async (time) => {
      await seekTo(video, time);
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) throw new Error('this clip has no readable picture');
      const scale = Math.min(1, FRAME_EDGE / Math.max(vw, vh));
      canvas.width = Math.max(1, Math.round(vw * scale));
      canvas.height = Math.max(1, Math.round(vh * scale));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', FRAME_QUALITY);
      if (!dataUrl || dataUrl.length < 256) throw new Error('this clip could not be converted');
      const frame = {
        timestamp: Number(Number(time).toFixed(2)),
        data_url: dataUrl,
        thumb: thumbOf(ctx, canvas),
      };
      frames.push(frame);
      return frame;
    };

    for (let i = 0; i < times.length; i += 1) {
      await capture(times[i]);
      onProgress?.((i + 1) / (times.length + 1));
    }

    // A cut in the scene is usually where the thing happened: one more frame is
    // taken after it, so the answer can point at the second it changed.
    const extraBudget = 5;
    let extra = 0;
    const primary = frames.length;
    for (let i = 1; i < primary && extra < extraBudget; i += 1) {
      if (difference(frames[i - 1].thumb, frames[i].thumb) < SCENE_CHANGE) continue;
      const middle = Number(((frames[i - 1].timestamp + frames[i].timestamp) / 2).toFixed(2));
      if (frames.some((frame) => Math.abs(frame.timestamp - middle) < 0.15)) continue;
      await capture(middle);
      extra += 1;
    }
    onProgress?.(1);

    frames.sort((a, b) => a.timestamp - b.timestamp);
    const name = file.name || 'clip.mp4';
    const length = Number(duration.toFixed(2));
    const outgoing = frames.map((frame) => ({
      kind: 'frame',
      name,
      mime: 'image/jpeg',
      data_url: frame.data_url,
      timestamp: frame.timestamp,
      duration: length,
      status: 'ready',
    }));
    outgoing.push({ kind: 'video', name, mime: file.type || 'video/mp4', duration: length, status: 'ready' });
    return {
      outgoing,
      frames: frames.length,
      duration: length,
      note:
        start > 0
          ? `the last ${Math.round(duration - start)}s of the clip was read`
          : `${frames.length} frames read`,
    };
  } finally {
    video.remove();
    URL.revokeObjectURL(url);
  }
}

// One file in, what the backend reads out. A failure is an answer of its own.
export async function prepareAttachment(file, { onProgress } = {}) {
  const kind = kindOf(file);
  const name = file?.name || kind;
  try {
    if (kind === 'image') {
      const ready = await prepareImage(file);
      onProgress?.(1);
      return { kind, state: 'ready', note: ready.note, ...ready };
    }
    if (kind === 'video') {
      const ready = await prepareVideo(file, onProgress);
      return { kind, state: 'ready', ...ready };
    }
    return {
      kind,
      state: 'ready',
      note: 'the coach is told this file came; only photos and video are looked at',
      outgoing: [{ kind, name, mime: file?.type || '', status: 'ready' }],
    };
  } catch (error) {
    const reason = messageOf(error);
    return {
      kind,
      state: 'failed',
      error: reason,
      note: '',
      outgoing: [
        {
          kind: kind === 'video' ? 'video' : kind === 'image' ? 'image' : kind,
          name,
          mime: file?.type || '',
          status: 'failed',
          error: reason,
        },
      ],
    };
  }
}
