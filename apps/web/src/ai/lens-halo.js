import * as THREE from 'three';

// The ring around the core is the lens selector and, in the coach room, the
// real ruler of the plan: one session of the room draws one orbit with two
// stations (Ask and Coach), and the other draws three rings whose progress ring
// carries exactly as many ticks as the answer has steps. No tick is decoration:
// a tick exists because a step exists, and it turns warm when that step is done.

const CYAN = 0x58dcff;
const WARM = 0xffcf9e;
const MAX_TICKS = 24;
const ORBIT_RADIUS = 1.42;
const PROGRESS_RADIUS = 1.42;
const ENGINE_RADIUS = 1.22;
const HOLD_RADIUS = 1.16;

function ringMesh(inner, outer, color, opacity = 1) {
  const geometry = new THREE.RingGeometry(inner, outer, 128);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

export function createLensHalo() {
  const group = new THREE.Group();
  group.frustumCulled = false;

  // ---- Ask: one orbit with the two stations of the room --------------------
  const orbitGroup = new THREE.Group();
  orbitGroup.rotation.x = -1.16;
  orbitGroup.rotation.z = 0.18;
  const orbit = ringMesh(ORBIT_RADIUS - 0.006, ORBIT_RADIUS + 0.006, CYAN, 0.7);
  orbitGroup.add(orbit);
  const stationA = new THREE.Mesh(
    new THREE.CircleGeometry(0.036, 32),
    new THREE.MeshBasicMaterial({
      color: 0xd9f7ff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  stationA.position.set(ORBIT_RADIUS, 0, 0);
  const stationB = stationA.clone();
  stationB.material = stationA.material.clone();
  stationB.position.set(-ORBIT_RADIUS, 0, 0);
  orbitGroup.add(stationA, stationB);
  group.add(orbitGroup);

  // ---- Coach: three tool rings --------------------------------------------
  const coachGroup = new THREE.Group();

  // 1. The progress ring, tilted like the orbit so the room turns, not swaps.
  const progressGroup = new THREE.Group();
  progressGroup.rotation.x = -1.16;
  progressGroup.rotation.z = 0.18;
  const progressTrack = ringMesh(
    PROGRESS_RADIUS - 0.004,
    PROGRESS_RADIUS + 0.004,
    CYAN,
    0.32,
  );
  progressGroup.add(progressTrack);

  const tickPending = new THREE.MeshBasicMaterial({
    color: CYAN,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const tickDone = new THREE.MeshBasicMaterial({
    color: WARM,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const tickGeometry = new THREE.PlaneGeometry(0.014, 0.105);
  const ticks = [];
  for (let i = 0; i < MAX_TICKS; i += 1) {
    const tick = new THREE.Mesh(tickGeometry, tickPending);
    tick.visible = false;
    tick.frustumCulled = false;
    tick.userData.index = i;
    ticks.push(tick);
    progressGroup.add(tick);
  }
  coachGroup.add(progressGroup);

  // 2. The engine ring: a dashed arc that spins only while the coach works.
  const engineGroup = new THREE.Group();
  engineGroup.rotation.x = -1.02;
  engineGroup.rotation.y = 0.34;
  const engineMaterial = new THREE.MeshBasicMaterial({
    color: CYAN,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const dashes = 18;
  for (let i = 0; i < dashes; i += 1) {
    const start = (i / dashes) * Math.PI * 2;
    const arc = new THREE.RingGeometry(
      ENGINE_RADIUS - 0.006,
      ENGINE_RADIUS + 0.006,
      8,
      1,
      start,
      (Math.PI * 2 / dashes) * 0.52,
    );
    const dash = new THREE.Mesh(arc, engineMaterial);
    dash.frustumCulled = false;
    engineGroup.add(dash);
  }
  coachGroup.add(engineGroup);

  // 3. The hold ring: steady, quiet, the body the crystal answers to.
  const holdGroup = new THREE.Group();
  holdGroup.rotation.x = -1.38;
  const holdMaterial = new THREE.MeshBasicMaterial({
    color: CYAN,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const holdRing = new THREE.Mesh(
    new THREE.RingGeometry(HOLD_RADIUS - 0.003, HOLD_RADIUS + 0.003, 128),
    holdMaterial,
  );
  holdRing.frustumCulled = false;
  holdGroup.add(holdRing);
  coachGroup.add(holdGroup);
  group.add(coachGroup);

  orbitGroup.visible = false;
  coachGroup.visible = false;

  let askAlpha = 0;
  let coachAlpha = 0;
  let laidOut = -1;
  let clock = 0;

  function layoutTicks(count) {
    const total = Math.max(0, Math.min(MAX_TICKS, count));
    if (laidOut === total) return;
    laidOut = total;
    for (let i = 0; i < MAX_TICKS; i += 1) {
      const tick = ticks[i];
      if (i >= total) {
        tick.visible = false;
        continue;
      }
      const angle = -Math.PI / 2 + (i / total) * Math.PI * 2;
      tick.position.set(Math.cos(angle) * PROGRESS_RADIUS, Math.sin(angle) * PROGRESS_RADIUS, 0);
      tick.rotation.z = angle - Math.PI / 2;
      tick.visible = true;
    }
  }

  function update(dt, { coach = 0, steps = 0, done = 0, spin = false, reduced = false, visible = true, energy = 0.2 } = {}) {
    const step = Math.min(1, Math.max(0, coach));
    const k = reduced ? 1 : 1 - Math.exp(-6 * dt);
    askAlpha += ((visible ? 1 - step : 0) - askAlpha) * k;
    coachAlpha += ((visible ? step : 0) - coachAlpha) * k;
    if (reduced) clock += 0;
    else clock += dt;

    orbitGroup.visible = askAlpha > 0.01;
    if (orbitGroup.visible) {
      orbit.material.opacity = askAlpha * (0.5 + 0.25 * energy);
      stationA.material.opacity = askAlpha * 0.92;
      stationB.material.opacity = askAlpha * 0.92;
      if (!reduced) orbitGroup.rotation.z = 0.18 + Math.sin(clock * 0.22) * 0.12;
    }

    coachGroup.visible = coachAlpha > 0.01;
    if (coachGroup.visible) {
      layoutTicks(steps);
      progressTrack.material.opacity = coachAlpha * 0.3;
      tickPending.opacity = coachAlpha * 0.52;
      tickDone.opacity = coachAlpha * 0.95;
      for (let i = 0; i < MAX_TICKS; i += 1) {
        const tick = ticks[i];
        if (!tick.visible) continue;
        tick.material = i < done ? tickDone : tickPending;
      }
      engineMaterial.opacity = coachAlpha * (spin ? 0.78 : 0.42);
      holdMaterial.opacity = coachAlpha * 0.22;
      if (!reduced) {
        engineGroup.rotation.z -= dt * (spin ? 1.7 : 0.12);
        progressGroup.rotation.z = 0.18 + Math.sin(clock * 0.18) * 0.1;
      }
    }
  }

  function dispose() {
    group.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material && typeof node.material.dispose === 'function') node.material.dispose();
    });
  }

  return { group, update, dispose };
}
