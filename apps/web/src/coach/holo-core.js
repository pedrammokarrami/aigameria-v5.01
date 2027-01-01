// The holographic core of the Coach room.
//
// It is the same body for every game, wearing the shape that game is played in:
// a football pitch with passing lanes for EA FC / FIFA, a tactical radar with
// waypoints for a shooter, an arena with its lanes and the crystal for a MOBA —
// drawn in perspective on one canvas, lit by the room's palette, and moved by
// what is really happening: the microphone's level while listening, the pulse
// while the coach is thinking, the answer's own voice while it speaks.
//
// Nothing here asks the network for anything, and nothing is drawn that the page
// does not know: the theme comes from the game name the room already holds.

import { THEMES } from './theme.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function rgba(hex, alpha) {
  const value = String(hex || '#58dcff').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export class HoloCore {
  constructor(canvas, { reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reduced = !!reducedMotion;
    this.theme = THEMES.generic;
    this.state = 'IDLE';
    this.level = 0;
    this.targetLevel = 0;
    this.t = 0;
    this.last = 0;
    this.lastDraw = 0;
    this.raf = 0;
    this.visible = false;
    this.w = 320;
    this.h = 320;
    this.dpr = 1;
    this.focal = 300;
    this.cx = 160;
    this.cy = 180;
    this.yaw = 0;
    this.pitch = 0.62;
    // Data motes that orbit the core; they thin out and slow when the room is
    // idle, and pick up while the coach is working on an answer.
    this.particles = Array.from({ length: 26 }, (_, i) => ({
      angle: (i / 26) * TAU,
      radius: 0.95 + (((i * 37) % 100) / 100) * 0.85,
      height: -0.35 + (((i * 53) % 100) / 100) * 0.85,
      speed: 0.1 + (((i * 17) % 100) / 100) * 0.26,
      size: 0.9 + (((i * 29) % 100) / 100) * 1.5,
      phase: (i * 11) % TAU,
    }));
    this._onResize = () => this.resize();
    this._onVisibility = () => {
      if (!document.hidden && this.visible && !this.raf) this.start();
    };
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.resize();
  }

  setTheme(theme) {
    if (theme && theme.id) this.theme = theme;
  }

  setState(name) {
    this.state = String(name || 'IDLE');
  }

  setLevel(value) {
    this.targetLevel = clamp01(Number(value) || 0);
  }

  setVisible(next) {
    const on = !!next;
    if (on === this.visible) return;
    this.visible = on;
    if (on) {
      this.resize();
      this.start();
    } else {
      this.stop();
      this.clear();
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || this.canvas.clientWidth || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || this.canvas.clientHeight || 320));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.focal = Math.min(w, h) * 0.98;
    this.cx = w / 2;
    this.cy = h * 0.56;
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now) => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
      this.last = now;
      this.t += dt * (this.reduced ? 0.35 : 1);
      this.level += (this.targetLevel - this.level) * Math.min(1, dt * 7);
      // The hologram is drawn at thirty frames a second: glowing strokes are
      // costly on a phone, and a hologram gains nothing from sixty.
      if (now - this.lastDraw < 30) return;
      this.lastDraw = now;
      this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  clear() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
  }

  // ------------------------------------------------------------- the projection

  // A point in the hologram's own space, drawn as the camera sees it: the same
  // turn the whole scene takes, so every part shares one perspective.
  project(x, y, z) {
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const x1 = x * cy + z * sy;
    const z1 = z * cy - x * sy;
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const depth = 4.6 + z2;
    const k = this.focal / Math.max(0.6, depth);
    return [this.cx + x1 * k, this.cy - y2 * k, k];
  }

  path(points, options = {}) {
    const {
      color = this.theme.primary,
      alpha = 0.8,
      width = 1.4,
      closed = false,
      dash = null,
      dashOffset = 0,
      blur = 0,
    } = options;
    if (!points || points.length < 2) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = width;
    if (dash) {
      ctx.setLineDash(dash);
      ctx.lineDashOffset = dashOffset;
    }
    if (blur) {
      ctx.shadowColor = rgba(color, alpha);
      ctx.shadowBlur = blur;
    }
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 1) {
      const [sx, sy] = this.project(points[i][0], points[i][1], points[i][2]);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    if (closed) ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  dot(x, y, z, { radius = 2.4, color = this.theme.primary, alpha = 1, glow = 8 } = {}) {
    const [sx, sy, k] = this.project(x, y, z);
    const r = Math.max(0.6, radius * (k / 90));
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = rgba(color, alpha);
    ctx.shadowColor = rgba(color, alpha);
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // A circle lying in a plane: flat on the ground when tilt is 0, leaning over
  // like a gyroscope ring as tilt grows.
  ring3d(radius, { y = 0, tilt = 0, color = this.theme.primary, alpha = 0.7, width = 1.4, dash = null, dashOffset = 0 } = {}) {
    const points = [];
    const sinT = Math.sin(tilt);
    const cosT = Math.cos(tilt);
    for (let i = 0; i <= 64; i += 1) {
      const a = (i / 64) * TAU;
      points.push([Math.cos(a) * radius, y + Math.sin(a) * radius * sinT, Math.sin(a) * radius * cosT]);
    }
    this.path(points, { color, alpha, width, closed: true, dash, dashOffset });
  }

  node(x, z, { color = this.theme.warm, size = 0.075, pulse = 0 } = {}) {
    this.ring3d(size, { y: 0.04, color, alpha: 0.85 + pulse * 0.15, width: 1.5 });
    this.dot(x, 0.06, z, { radius: 2.2, color, alpha: 0.95, glow: 12 });
  }

  // --------------------------------------------------------------- the bodies

  drawFootball() {
    const { primary, secondary, accent, warm } = this.theme;
    const line = (pts, options = {}) => this.path(pts, { color: primary, alpha: 0.72, width: 1.5, ...options });

    // The pitch, as a lit slab.
    this.path(
      [
        [-1.02, -0.02, -1.52],
        [1.02, -0.02, -1.52],
        [1.02, -0.02, 1.52],
        [-1.02, -0.02, 1.52],
      ],
      { color: primary, alpha: 0.18, width: 1, closed: true, blur: 10 },
    );
    line([[-1, 0, -1.5], [1, 0, -1.5], [1, 0, 1.5], [-1, 0, 1.5]], { closed: true });
    line([[-1, 0, 0], [1, 0, 0]], { alpha: 0.45 });
    this.ring3d(0.34, { color: primary, alpha: 0.85, width: 1.4 });
    this.dot(0, 0, 0, { radius: 2, color: warm, alpha: 0.9 });

    [-1.5, 1.5].forEach((end) => {
      const inward = end < 0 ? 1 : -1;
      line([[-0.58, 0, end], [-0.58, 0, end + inward * 0.5], [0.58, 0, end + inward * 0.5], [0.58, 0, end]], {
        alpha: 0.5,
      });
      line([[-0.28, 0, end], [-0.28, 0, end + inward * 0.22], [0.28, 0, end + inward * 0.22], [0.28, 0, end]], {
        alpha: 0.38,
      });
      this.dot(0, 0, end + inward * 0.36, { radius: 1.7, color: warm, alpha: 0.75 });
    });

    // A 4-2-4 shape: eleven nodes, and the lanes the ball can travel between.
    const nodes = [
      { x: 0, z: 1.34, gk: true },
      { x: -0.72, z: 0.72 },
      { x: -0.26, z: 0.78 },
      { x: 0.26, z: 0.78 },
      { x: 0.72, z: 0.72 },
      { x: -0.42, z: -0.12 },
      { x: 0.42, z: -0.12 },
      { x: -0.76, z: -1.02 },
      { x: -0.27, z: -1.12 },
      { x: 0.27, z: -1.12 },
      { x: 0.76, z: -1.02 },
    ];
    const lanes = [
      [0, 1], [0, 3], [1, 2], [2, 3], [3, 4], [1, 5], [5, 2], [2, 6], [6, 4],
      [5, 7], [5, 8], [6, 9], [6, 10], [7, 8], [8, 9], [9, 10], [7, 10],
    ];
    lanes.forEach(([a, b], i) => {
      const A = nodes[a];
      const B = nodes[b];
      this.path([[A.x, 0.03, A.z], [B.x, 0.03, B.z]], {
        color: secondary,
        alpha: 0.3,
        width: 1.1,
        dash: [4, 6],
        dashOffset: -this.t * 24 - i * 5,
      });
      const phase = ((this.t * 0.34) + i * 0.17) % 1;
      const px = A.x + (B.x - A.x) * phase;
      const pz = A.z + (B.z - A.z) * phase;
      const glow = Math.sin(phase * Math.PI);
      this.dot(px, 0.05, pz, { radius: 1.9, color: warm, alpha: 0.35 + glow * 0.55, glow: 10 });
    });
    nodes.forEach((n) => this.node(n.x, n.z, { color: n.gk ? accent : warm }));

    // The stadium's rings and its telemetry around the edge.
    this.ring3d(1.62, { y: 0.16, tilt: 0.92, color: accent, alpha: 0.42, width: 1.3 });
    this.ring3d(1.86, { y: 0.05, tilt: 0.5, color: secondary, alpha: 0.32, width: 1.1, dash: [10, 8], dashOffset: this.t * 12 });
    for (let i = 0; i < 44; i += 1) {
      const a = (i / 44) * TAU + this.t * 0.04;
      const r0 = 2.02;
      const r1 = r0 + (i % 4 === 0 ? 0.15 : 0.07);
      this.path(
        [
          [Math.cos(a) * r0, -0.55, Math.sin(a) * r0],
          [Math.cos(a) * r1, -0.55, Math.sin(a) * r1],
        ],
        { color: accent, alpha: 0.18 + 0.16 * Math.max(0, Math.sin(this.t * 1.6 + i * 0.5)), width: 1 },
      );
    }
  }

  drawFps() {
    const { primary, secondary, accent, warm } = this.theme;
    const y = -0.34;
    this.ring3d(1.42, { y, color: secondary, alpha: 0.22, width: 1 });
    [0.52, 0.96].forEach((r) => this.ring3d(r, { y, color: primary, alpha: 0.5, width: 1.3 }));
    this.ring3d(1.42, { y, color: primary, alpha: 0.7, width: 1.6 });

    // Cross hairs and the sweep that reads the field.
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU;
      this.path(
        [
          [Math.cos(a) * 0.16, y, Math.sin(a) * 0.16],
          [Math.cos(a) * 1.42, y, Math.sin(a) * 1.42],
        ],
        { color: primary, alpha: 0.3, width: 1 },
      );
    }
    const sweep = this.t * 1.15;
    for (let i = 0; i < 16; i += 1) {
      const a = sweep - i * 0.055;
      const alpha = 0.34 * (1 - i / 16) ** 2;
      this.path(
        [
          [0, y + 0.01, 0],
          [Math.cos(a) * 1.42, y + 0.01, Math.sin(a) * 1.42],
        ],
        { color: warm, alpha, width: 1.4 },
      );
    }

    // Waypoints: the objectives, each one breathing, and the routes between.
    const marks = [
      { x: -0.62, z: -0.5, y: 0.22 },
      { x: 0.72, z: -0.2, y: 0.3 },
      { x: 0.1, z: 0.74, y: 0.18 },
      { x: -0.5, z: 0.55, y: 0.26 },
    ];
    marks.forEach((m, i) => {
      const beat = 0.5 + 0.5 * Math.sin(this.t * 2.2 + i * 1.7);
      this.ring3d(0.09, { y, color: accent, alpha: 0.5 + beat * 0.4, width: 1.4 });
      this.path([[m.x, y, m.z], [m.x, m.y, m.z]], { color: primary, alpha: 0.55, width: 1.1, dash: [3, 4] });
      this.dot(m.x, m.y, m.z, { radius: 2.6, color: accent, alpha: 0.75 + beat * 0.25, glow: 14 });
      const next = marks[(i + 1) % marks.length];
      this.path([[m.x, m.y, m.z], [next.x, next.y, next.z]], {
        color: secondary,
        alpha: 0.22,
        width: 1,
        dash: [5, 7],
        dashOffset: -this.t * 18,
      });
    });

    // The aiming reticle in the middle.
    this.ring3d(0.3, { y: 0.02, tilt: TAU / 5, color: warm, alpha: 0.7, width: 1.5 });
    this.dot(0, 0.05, 0, { radius: 2.6, color: warm, alpha: 0.95, glow: 14 });
    this.ring3d(1.7, { y: -0.1, tilt: 1.05, color: accent, alpha: 0.3, width: 1.1, dash: [6, 8], dashOffset: -this.t * 14 });

    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * TAU;
      const r0 = 1.58;
      const r1 = r0 + (i % 3 === 0 ? 0.14 : 0.06);
      this.path(
        [[Math.cos(a) * r0, -0.52, Math.sin(a) * r0], [Math.cos(a) * r1, -0.52, Math.sin(a) * r1]],
        { color: accent, alpha: 0.22, width: 1 },
      );
    }
  }

  drawMoba() {
    const { primary, secondary, accent, warm } = this.theme;
    const R = 1.22;
    const corners = [
      [R, 0, 0],
      [0, 0, R],
      [-R, 0, 0],
      [0, 0, -R],
    ];
    this.path(corners, { color: secondary, alpha: 0.18, width: 1, closed: true, blur: 8 });
    this.path(corners, { color: secondary, alpha: 0.65, width: 1.5, closed: true });

    // Three lanes and the river between them.
    const lane = (points, color, alpha) =>
      this.path(points, { color, alpha, width: 1.4, dash: [6, 6], dashOffset: -this.t * 16 });
    lane([[R, 0, 0], [R * 0.5, 0, R * 0.5], [0, 0, R]], primary, 0.55);
    lane([[-R, 0, 0], [-R * 0.5, 0, -R * 0.5], [0, 0, -R]], primary, 0.55);
    lane([[R, 0, 0], [0, 0, 0], [-R, 0, 0]], primary, 0.6);
    this.path([[-R * 0.55, 0, R * 0.55], [R * 0.55, 0, -R * 0.55]], {
      color: secondary,
      alpha: 0.4,
      width: 1.6,
      dash: [12, 9],
      dashOffset: this.t * 10,
    });

    // Towers along the lanes.
    for (let i = 1; i <= 3; i += 1) {
      const k = i / 4;
      const beat = 0.5 + 0.5 * Math.sin(this.t * 2 + i);
      [
        [R * k, R * k * 0 + 0, 0],
        [0, 0, R * k],
        [-R * k, 0, 0],
        [0, 0, -R * k],
        [R * (1 - k), 0, R * (1 - k)],
        [-R * (1 - k), 0, -R * (1 - k)],
      ].forEach(([x, y, z], j) => {
        this.dot(x, 0.08, z, { radius: 1.8, color: warm, alpha: 0.5 + beat * 0.3, glow: 8 });
        if (j === 4 || j === 5) this.ring3d(0.07, { y: 0.05, color: accent, alpha: 0.4 + beat * 0.3, width: 1.2 });
      });
    }

    // The crystal at the middle of the arena: an octahedron, slowly turning.
    const spin = this.t * 0.5;
    const top = [0, 0.62, 0];
    const bottom = [0, -0.18, 0];
    const belt = [];
    for (let i = 0; i < 4; i += 1) {
      const a = spin + (i / 4) * TAU;
      belt.push([Math.cos(a) * 0.32, 0.2 + Math.sin(this.t * 1.4) * 0.03, Math.sin(a) * 0.32]);
    }
    for (let i = 0; i < 4; i += 1) {
      const next = belt[(i + 1) % 4];
      this.path([belt[i], next], { color: warm, alpha: 0.8, width: 1.6, blur: 8 });
      this.path([top, belt[i]], { color: primary, alpha: 0.85, width: 1.5, blur: 8 });
      this.path([bottom, belt[i]], { color: accent, alpha: 0.75, width: 1.4 });
    }
    this.dot(0, 0.2, 0, { radius: 3.4, color: warm, alpha: 0.95, glow: 22 });

    // Rune streams rising from the base toward the crystal.
    for (let i = 0; i < 3; i += 1) {
      const a0 = spin * 0.6 + (i / 3) * TAU;
      const points = [];
      for (let s = 0; s <= 18; s += 1) {
        const f = s / 18;
        const r = 1.02 * (1 - f) + 0.05;
        const a = a0 + f * 1.4;
        points.push([Math.cos(a) * r, -0.1 + f * 0.55, Math.sin(a) * r]);
      }
      this.path(points, { color: secondary, alpha: 0.5, width: 1.3 });
      const head = points[Math.floor((this.t * 6 + i * 6) % points.length)];
      this.dot(head[0], head[1], head[2], { radius: 2, color: warm, alpha: 0.9, glow: 12 });
    }
    this.ring3d(1.46, { y: -0.3, tilt: 0.86, color: accent, alpha: 0.36, width: 1.2 });
  }

  drawGeneric() {
    const { primary, secondary, accent, warm } = this.theme;
    // A faceted tactical core: an inner faceted body turning inside its rings.
    const spin = this.t * 0.32;
    const outer = [];
    const inner = [];
    for (let i = 0; i < 6; i += 1) {
      const a = spin + (i / 6) * TAU;
      outer.push([Math.cos(a) * 0.98, Math.sin(this.t * 0.8 + i) * 0.06, Math.sin(a) * 0.98]);
      const b = -spin * 1.4 + (i / 3) * TAU;
      inner.push([Math.cos(b) * 0.46, 0.07, Math.sin(b) * 0.46]);
    }
    this.path(outer, { color: primary, alpha: 0.85, width: 1.7, closed: true, blur: 10 });
    this.path(inner, { color: accent, alpha: 0.85, width: 1.4, closed: true });
    for (let i = 0; i < 6; i += 1) {
      this.path([outer[i], inner[i % 3]], { color: secondary, alpha: 0.38, width: 1.1, dash: [3, 5], dashOffset: -this.t * 14 });
      const phase = ((this.t * 0.3) + i / 6) % 1;
      const p = outer[i];
      this.dot(p[0] * (0.6 + phase * 0.5), 0.05, p[2] * (0.6 + phase * 0.5), {
        radius: 1.9,
        color: warm,
        alpha: 0.4 + 0.5 * Math.sin(phase * Math.PI),
      });
    }
    this.ring3d(1.32, { y: 0.02, tilt: 0.95, color: accent, alpha: 0.46, width: 1.2, dash: [8, 7], dashOffset: this.t * 10 });
    this.ring3d(1.58, { y: -0.24, tilt: 0.55, color: secondary, alpha: 0.34, width: 1.1 });
    this.dot(0, 0.05, 0, { radius: 3.4, color: warm, alpha: 0.95, glow: 22 });
  }

  // ---------------------------------------------------------- the voice layer

  drawReactive() {
    const { primary, warm } = this.theme;
    const active = ['LISTENING', 'SPEAKING', 'THINKING', 'PROCESSING'].includes(this.state);
    const lv = this.level;
    const speed = this.state === 'SPEAKING' ? 1.05 : 0.55;
    if (active || lv > 0.03) {
      for (let i = 0; i < 3; i += 1) {
        const phase = ((this.t * speed * 0.55) + i / 3) % 1;
        const radius = 0.62 + phase * 1.72;
        const alpha = (1 - phase) ** 2 * (0.24 + lv * 0.7);
        if (alpha > 0.02) this.ring3d(radius, { y: -0.42, color: primary, alpha, width: 1.6 });
      }
    }
    if (this.state === 'SPEAKING' || this.state === 'LISTENING') {
      // A waveform ring that follows the real level of the voice.
      const points = [];
      for (let i = 0; i <= 60; i += 1) {
        const a = (i / 60) * TAU;
        const wobble =
          Math.sin(a * 7 + this.t * 9) * 0.055 * (0.35 + lv) +
          Math.sin(a * 3 - this.t * 5) * 0.03 * lv;
        const r = 0.94 + wobble;
        points.push([Math.cos(a) * r, -0.36 + Math.sin(a) * 0.16, Math.sin(a) * r]);
      }
      this.path(points, { color: warm, alpha: 0.45 + lv * 0.35, width: 1.6, closed: true });
    }
  }

  drawParticles() {
    const busy = this.state === 'THINKING' || this.state === 'PROCESSING' ? 2.1 : 1;
    const { warm } = this.theme;
    for (const p of this.particles) {
      const a = p.angle + this.t * p.speed * busy * 0.55;
      const y = p.height + Math.sin(this.t * 0.8 + p.phase) * 0.16;
      const x = Math.cos(a) * p.radius;
      const z = Math.sin(a) * p.radius;
      const [, , k] = this.project(x, y, z);
      const alpha = clamp01(0.18 + (k / this.focal) * 0.5 + this.level * 0.3);
      this.dot(x, y, z, { radius: p.size, color: warm, alpha, glow: 6 });
    }
  }

  // ------------------------------------------------------------------ the frame

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    const { primary, secondary } = this.theme;
    const glow = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, this.focal * 0.95);
    glow.addColorStop(0, rgba(primary, 0.16 + this.level * 0.14));
    glow.addColorStop(0.45, rgba(secondary, 0.07));
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.w, this.h);

    switch (this.theme.id) {
      case 'football':
        this.yaw = Math.sin(this.t * 0.2) * 0.52;
        this.pitch = 0.66;
        this.drawFootball();
        break;
      case 'fps':
        this.yaw = this.t * 0.16;
        this.pitch = 0.72;
        this.drawFps();
        break;
      case 'moba':
        this.yaw = 0.62 + Math.sin(this.t * 0.18) * 0.28;
        this.pitch = 0.72;
        this.drawMoba();
        break;
      default:
        this.yaw = Math.sin(this.t * 0.18) * 0.35;
        this.pitch = 0.5;
        this.drawGeneric();
        break;
    }
    this.drawReactive();
    this.drawParticles();
  }
}
