// Idle attract mode for the wall: after a quiet spell the selection drifts
// forward through the catalog every few seconds with a slow fade on the
// stage card, and the top bar dims to just the brand. Any key press, touch,
// pointer move or gamepad press wakes the wall at once and leaves the
// selection where it stopped.

const IDLE_MS = 45000;
const DRIFT_MS = 5200;
const SWALLOW_CLICK_MS = 500;
const CONSUMING_TYPES = ['keydown', 'pointerdown', 'touchstart', 'wheel', 'click'];

export function createWallAttract({ root, wall, enabled }) {
  let lastActive = Date.now();
  let attract = false;
  let driftTimer = 0;
  let swallowClickUntil = 0;

  function canIdle() {
    if (!wall || !wall.active || wall.busy) return false;
    if (wall.search && wall.search.isOpen) return false;
    if (wall.settings && wall.settings.isOpen) return false;
    if (wall.padTest && wall.padTest.isOpen) return false;
    if (wall.chooser && wall.chooser.isOpen) return false;
    if (wall.screen !== 'consoles') return false;
    return true;
  }

  function exit() {
    if (!attract) return;
    attract = false;
    root.classList.remove('wall--attract');
    window.clearInterval(driftTimer);
    driftTimer = 0;
  }

  function drift() {
    if (!attract) return;
    if (!enabled() || !canIdle() || !wall.selected || !wall.order.length) {
      exit();
      return;
    }
    const index = wall.order.indexOf(wall.selected);
    wall.select(wall.order[(index + 1) % wall.order.length]);
  }

  function enter() {
    if (attract || !enabled() || !canIdle()) return;
    attract = true;
    root.classList.add('wall--attract');
    driftTimer = window.setInterval(drift, DRIFT_MS);
  }

  function wake() {
    lastActive = Date.now();
    exit();
  }

  function onQuietInput(event) {
    const now = Date.now();
    if (attract) {
      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
      if (event.type !== 'keydown' && event.type !== 'wheel') {
        swallowClickUntil = now + SWALLOW_CLICK_MS;
      }
      wake();
      return;
    }
    if (event.type === 'click' && now < swallowClickUntil) {
      event.stopPropagation();
      if (event.cancelable) event.preventDefault();
    }
    lastActive = now;
  }

  function onPointerMove() {
    lastActive = Date.now();
    if (attract) exit();
  }

  CONSUMING_TYPES.forEach((type) => {
    window.addEventListener(type, onQuietInput, { capture: true, passive: false });
  });
  window.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });

  const ticker = window.setInterval(() => {
    if (!enabled()) {
      exit();
      return;
    }
    if (attract) return;
    if (!canIdle()) {
      lastActive = Date.now();
      return;
    }
    if (Date.now() - lastActive >= IDLE_MS) enter();
  }, 1000);

  return {
    wake,
    enter,
    exit,
    isActive() {
      return attract;
    },
    destroy() {
      exit();
      window.clearInterval(ticker);
      CONSUMING_TYPES.forEach((type) => window.removeEventListener(type, onQuietInput, true));
      window.removeEventListener('pointermove', onPointerMove, true);
    },
  };
}
