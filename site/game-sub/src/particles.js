/**
 * The noir backdrop: an original New York night, drawn here, in monochrome.
 *
 * It is this page's own artwork, never a photograph, a film still or a mark of
 * any product: a skyline built from a fixed seed, lit windows, a slow fog, rain
 * and snow falling across it, and one standing figure in a coat and hat on the
 * right who holds a pistol down at his side. Everything is in black and white;
 * the only colour on the page is the wordmark and the one red menu item.
 *
 * The camera drifts a few pixels, very slowly, and the fog moves with it. With
 * reduced motion on, one still frame is drawn and nothing moves.
 */
const TAU = Math.PI * 2;
const BACK = '#0a0a0b';
const MID = '#101113';
const NEAR = '#060607';
const INK = '#020203';
const WINDOW = 'rgba(232, 232, 232, 0.34)';
const MIST = 'rgba(215, 215, 215, 0.09)';
const RAIN = 'rgba(226, 226, 226, 0.17)';
const SNOW = 'rgba(240, 240, 240, 0.5)';

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function skyline(width, height, seed, base, tallest, depth) {
  const rand = seeded(seed);
  const towers = [];
  let x = -60;
  while (x < width + 60) {
    const w = 34 + rand() * 84;
    const h = height * (0.16 + rand() * tallest) * depth;
    const roof = rand();
    const lit = rand();
    towers.push({ x, w, h, roof, lit });
    x += w + 6 + rand() * 26;
  }
  return towers;
}

export function startField(canvas, { reduceMotion = false } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width = 0;
  let height = 0;
  let far = [];
  let near = [];
  const rain = [];
  const snow = [];

  for (let i = 0; i < 120; i += 1) {
    rain.push({ x: Math.random(), y: Math.random(), len: 8 + Math.random() * 26, v: 120 + Math.random() * 200 });
  }
  for (let i = 0; i < 46; i += 1) {
    snow.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.5, vx: -10 + Math.random() * 20, v: 8 + Math.random() * 22, swing: Math.random() * TAU });
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    far = skyline(width, height, 0x51ed270b, 0, 0.52, 0.62);
    near = skyline(width, height, 0x2f6e2b1, 0, 0.4, 1);
    if (reduceMotion) draw(0);
  }

  function tower(b, baseY, fill, windows) {
    ctx.fillStyle = fill;
    ctx.fillRect(b.x, baseY - b.h, b.w, b.h);
    if (b.roof > 0.62) ctx.fillRect(b.x + b.w * 0.18, baseY - b.h - 14, b.w * 0.2, 14);
    if (b.roof > 0.82) ctx.fillRect(b.x + b.w * 0.6, baseY - b.h - 26, 3, 26);
    if (!windows) return;
    ctx.fillStyle = WINDOW;
    const cols = Math.max(2, Math.floor(b.w / 12));
    const rows = Math.max(2, Math.floor(b.h / 14));
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        const n = Math.sin((b.lit + c * 0.73 + r * 1.91) * 12.9898) * 43758.5453;
        if (n - Math.floor(n) > 0.82) {
          ctx.fillRect(b.x + 5 + c * (b.w - 8) / cols, baseY - b.h + 7 + r * (b.h - 10) / rows, 4, 6);
        }
      }
    }
  }

  /** The man on the right: long coat, hat, one hand holding a pistol down. */
  function figure(baseX, baseY, size) {
    const s = size;
    ctx.fillStyle = INK;
    // The long coat, from the shoulders down to the calves.
    ctx.beginPath();
    ctx.moveTo(baseX - s * 0.3, baseY - s * 1.32);
    ctx.quadraticCurveTo(baseX, baseY - s * 1.4, baseX + s * 0.3, baseY - s * 1.32);
    ctx.lineTo(baseX + s * 0.22, baseY - s * 0.5);
    ctx.lineTo(baseX + s * 0.34, baseY - s * 0.06);
    ctx.lineTo(baseX - s * 0.34, baseY - s * 0.06);
    ctx.lineTo(baseX - s * 0.22, baseY - s * 0.5);
    ctx.closePath();
    ctx.fill();
    // The shoulders and the collar.
    ctx.beginPath();
    ctx.ellipse(baseX, baseY - s * 1.24, s * 0.31, s * 0.12, 0, 0, TAU);
    ctx.fill();
    // The head, and the hat with its brim.
    ctx.beginPath();
    ctx.ellipse(baseX, baseY - s * 1.46, s * 0.15, s * 0.18, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(baseX, baseY - s * 1.6, s * 0.16, s * 0.045, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(baseX - s * 0.13, baseY - s * 1.76, s * 0.26, s * 0.17);
    // The arm and the pistol held down at his side.
    ctx.beginPath();
    ctx.moveTo(baseX + s * 0.24, baseY - s * 1.22);
    ctx.lineTo(baseX + s * 0.4, baseY - s * 0.86);
    ctx.lineTo(baseX + s * 0.5, baseY - s * 0.58);
    ctx.lineTo(baseX + s * 0.44, baseY - s * 0.56);
    ctx.lineTo(baseX + s * 0.32, baseY - s * 0.84);
    ctx.lineTo(baseX + s * 0.16, baseY - s * 1.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(baseX + s * 0.39, baseY - s * 0.56, s * 0.3, s * 0.1);
    ctx.fillRect(baseX + s * 0.5, baseY - s * 0.5, s * 0.07, s * 0.16);
    // A faint rim of street light on his coat's edge.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(baseX + s * 0.3, baseY - s * 1.3);
    ctx.lineTo(baseX + s * 0.22, baseY - s * 0.5);
    ctx.stroke();
  }

  function draw(seconds) {
    ctx.clearRect(0, 0, width, height);
    const horizon = height * 0.64;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#080809');
    sky.addColorStop(0.62, '#121214');
    sky.addColorStop(1, '#1d1e20');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // A pale haze behind the skyline, like a city's light in the fog.
    const haze = ctx.createRadialGradient(width * 0.42, horizon, 10, width * 0.42, horizon, width * 0.62);
    haze.addColorStop(0, 'rgba(210, 210, 210, 0.19)');
    haze.addColorStop(0.5, 'rgba(180, 180, 180, 0.07)');
    haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);

    const drift = reduceMotion ? 0 : Math.sin(seconds * 0.035) * 14;
    const farShift = reduceMotion ? 0 : Math.sin(seconds * 0.02) * 8;
    ctx.save();
    ctx.translate(farShift, 0);
    for (const towerDef of far) tower(towerDef, horizon + 8, MID, false);
    ctx.restore();
    ctx.save();
    ctx.translate(drift, 0);
    for (const towerDef of near) tower(towerDef, horizon + 14, BACK, true);
    ctx.restore();
    // The street and its wet reflection: a dark mirror under the skyline.
    ctx.fillStyle = NEAR;
    ctx.fillRect(0, horizon + 10, width, height - horizon);
    const wet = ctx.createLinearGradient(0, horizon + 10, 0, height);
    wet.addColorStop(0, 'rgba(200, 200, 200, 0.055)');
    wet.addColorStop(0.38, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wet;
    ctx.fillRect(0, horizon + 10, width, height - horizon);

    // Fog between the buildings and the man, moving very slowly.
    const fogShift = reduceMotion ? 0 : Math.sin(seconds * 0.06) * width * 0.06;
    const fog = ctx.createLinearGradient(-width * 0.2 + fogShift, 0, width * 1.2 + fogShift, 0);
    fog.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fog.addColorStop(0.42, MIST);
    fog.addColorStop(0.58, MIST);
    fog.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, horizon - height * 0.46, width, height * 0.46);

    // The man, on the right; on a phone he stands lower and further right.
    const mobile = width < 760;
    const tall = Math.min(height * (mobile ? 0.5 : 0.66), mobile ? 380 : 620);
    figure(width * (mobile ? 0.82 : 0.77), horizon + (mobile ? 18 : 26), tall);

    // The rain and the snow are behind the type, never over it: the canvas is
    // the page's backmost layer, and the type is drawn on the page above it.
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = RAIN;
    for (const streak of rain) {
      const x = streak.x * width;
      const y = streak.y * height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - streak.len * 0.22, y + streak.len);
      ctx.stroke();
    }
    for (const flake of snow) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = SNOW;
      ctx.beginPath();
      ctx.arc(flake.x * width, flake.y * height, flake.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  let previous = 0;
  function step(now) {
    const seconds = (now - previous) / 1000;
    previous = now;
    const dt = Math.min(0.08, Math.max(0, seconds));
    for (const streak of rain) {
      streak.y += (streak.v * dt) / Math.max(height, 1);
      if (streak.y > 1) {
        streak.y = -0.04;
        streak.x = Math.random();
      }
    }
    for (const flake of snow) {
      flake.swing += dt * 0.8;
      flake.y += (flake.v * dt) / Math.max(height, 1);
      flake.x += (Math.sin(flake.swing) * 6 * dt + flake.vx * dt) / Math.max(width, 1);
      if (flake.y > 1) {
        flake.y = -0.03;
        flake.x = Math.random();
      }
      if (flake.x < 0) flake.x = 1;
      if (flake.x > 1) flake.x = 0;
    }
    draw(now / 1000);
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener('resize', resize);
  if (reduceMotion) draw(0);
  else requestAnimationFrame(step);
}
