// Mock gameplay for the player: a small canvas scene that answers the
// controls (move, pulse) so the player interface can be tried end to end.
// No emulator runs here; this only stands in for a future engine.

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function freshState() {
  return {
    score: 0,
    elapsed: 0,
    shipX: 0.5,
    shipY: 0.78,
    spawnIn: 0.35,
    pulse: 0,
    cooldown: 0,
    orbs: [],
    particles: [],
  };
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const rest = String(total % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function createMockGame(canvas, { input, game }) {
  const ctx = canvas.getContext('2d');
  const palette = game.palette || ['#081226', '#3d7dff', '#9be7ff'];
  const [deep, accent, light] = palette;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let raf = 0;
  let lastTime = 0;
  let running = false;
  let paused = false;
  let actionHeld = false;
  let state = freshState();
  let stars = [];
  let observer = null;

  function makeStars() {
    stars = [];
    for (let i = 0; i < 72; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.8 + 0.4,
        speed: Math.random() * 0.05 + 0.012,
      });
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stars.length) makeStars();
  }

  function burst(x, y, count = 9) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.12 + Math.random() * 0.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.5 + Math.random() * 0.4,
      });
    }
  }

  function update(dt) {
    state.elapsed += dt;

    const moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    state.shipX = clamp(state.shipX + moveX * dt * 0.85, 0.07, 0.93);
    state.shipY = clamp(state.shipY + moveY * dt * 0.7, 0.42, 0.9);

    state.cooldown = Math.max(0, state.cooldown - dt);
    state.pulse = Math.max(0, state.pulse - dt * 2.4);

    if (input.action && !actionHeld && state.cooldown <= 0) {
      state.cooldown = 1.3;
      state.pulse = 1;
      const reach = width * 0.32;
      state.orbs = state.orbs.filter((orb) => {
        const dx = (orb.x - state.shipX) * width;
        const dy = (orb.y - state.shipY) * height;
        if (Math.hypot(dx, dy) < reach) {
          state.score += 10;
          burst(orb.x, orb.y, 12);
          return false;
        }
        return true;
      });
    }
    actionHeld = Boolean(input.action);

    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      state.spawnIn = 0.55 + Math.random() * 0.5;
      state.orbs.push({
        x: 0.1 + Math.random() * 0.8,
        y: -0.05,
        speed: 0.13 + Math.random() * 0.16,
        size: 7 + Math.random() * 7,
        drift: (Math.random() - 0.5) * 0.06,
      });
    }

    state.orbs = state.orbs.filter((orb) => {
      orb.y += orb.speed * dt;
      orb.x = clamp(orb.x + orb.drift * dt, 0.05, 0.95);
      const dx = (orb.x - state.shipX) * width;
      const dy = (orb.y - state.shipY) * height;
      if (Math.hypot(dx, dy) < orb.size + 16) {
        state.score += 10;
        burst(orb.x, orb.y);
        return false;
      }
      return orb.y < 1.08;
    });

    state.particles = state.particles.filter((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
      return particle.life > 0;
    });

    for (const star of stars) {
      star.y += star.speed * dt;
      if (star.y > 1) {
        star.y = 0;
        star.x = Math.random();
      }
    }
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, deep);
    sky.addColorStop(1, '#02040a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const halo = ctx.createRadialGradient(width * 0.5, height * 0.3, 0, width * 0.5, height * 0.3, Math.max(width, height) * 0.7);
    halo.addColorStop(0, `${accent}44`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (const star of stars) {
      ctx.globalAlpha = 0.25 + star.speed * 8;
      ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
    }
    ctx.globalAlpha = 1;

    for (const orb of state.orbs) {
      const x = orb.x * width;
      const y = orb.y * height;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, orb.size * 2.4);
      glow.addColorStop(0, light);
      glow.addColorStop(0.4, `${accent}aa`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, orb.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(x, y, orb.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const shipX = state.shipX * width;
    const shipY = state.shipY * height;
    const size = clamp(Math.min(width, height) * 0.035, 12, 26);

    if (state.pulse > 0) {
      const radius = (1 - state.pulse) * width * 0.34;
      ctx.strokeStyle = `${light}${Math.floor(state.pulse * 180 + 40).toString(16).padStart(2, '0')}`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(shipX, shipY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(shipX, shipY);
    ctx.shadowColor = accent;
    ctx.shadowBlur = 24;
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.82, size * 0.82);
    ctx.lineTo(0, size * 0.42);
    ctx.lineTo(-size * 0.82, size * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (const particle of state.particles) {
      ctx.globalAlpha = clamp(particle.life * 1.6, 0, 1);
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(particle.x * width, particle.y * height, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '600 13px "Helvetica Neue", Arial, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(`SCORE ${String(state.score).padStart(4, '0')}`, 16, 16);
    ctx.textAlign = 'right';
    ctx.fillText(formatTime(state.elapsed), width - 16, 16);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '600 11px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('M O C K   G A M E P L A Y', width / 2, height - 24);
    ctx.textAlign = 'left';
  }

  function frame(time) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
    lastTime = time;
    if (!paused) update(dt);
    draw();
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
    }
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  return {
    start,
    stop,
    setPaused(next) {
      paused = Boolean(next);
      lastTime = performance.now();
    },
    snapshot() {
      return JSON.parse(JSON.stringify(state));
    },
    restore(data) {
      if (!data || typeof data !== 'object') return false;
      const next = freshState();
      next.score = Number(data.score) || 0;
      next.elapsed = Number(data.elapsed) || 0;
      next.shipX = clamp(Number(data.shipX) || 0.5, 0.07, 0.93);
      next.shipY = clamp(Number(data.shipY) || 0.78, 0.42, 0.9);
      next.orbs = Array.isArray(data.orbs) ? data.orbs.slice(0, 40) : [];
      next.particles = [];
      state = next;
      return true;
    },
  };
}
