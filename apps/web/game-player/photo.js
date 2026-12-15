// Photo mode for the player: pauses the mock gameplay, freezes the current
// frame on a lit frame, and lets the player zoom, pick one of three frame
// styles and save the picture as a PNG named after the game.

const STYLES = ['classic', 'neon', 'polaroid'];
const STYLE_LABELS = { classic: 'Classic', neon: 'Neon', polaroid: 'Polaroid' };

function safeName(value) {
  return String(value || 'game')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'game';
}

export function createPhotoMode({ root, canvas, entry, game, onOpen, onClose }) {
  let active = false;
  let zoom = 1;
  let style = 'classic';
  let lastFocus = null;

  const overlay = document.createElement('div');
  overlay.className = 'player-photo';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="ph-backdrop" data-ph="close"></div>
    <section class="ph-panel" role="dialog" aria-modal="true" aria-label="Photo mode" tabindex="-1">
      <header class="ph-head">
        <div>
          <h2>Photo Mode</h2>
          <p class="ph-game">${game.title} &#183; ${entry.name}</p>
        </div>
        <button class="ph-close" type="button" data-ph="close" aria-label="Close photo mode">Esc</button>
      </header>
      <div class="ph-stage">
        <figure class="ph-frame ph-frame--classic">
          <img class="ph-shot" alt="" draggable="false">
          <figcaption class="ph-caption"></figcaption>
        </figure>
      </div>
      <div class="ph-controls">
        <label class="ph-zoom">
          <span>Zoom</span>
          <input class="ph-zoom-input" type="range" min="100" max="180" step="5" value="100" aria-label="Zoom">
          <output class="ph-zoom-value">100%</output>
        </label>
        <div class="ph-styles" role="group" aria-label="Frame style">
          ${STYLES.map(
            (name) => `<button class="ph-style${name === 'classic' ? ' is-on' : ''}" type="button" data-ph-style="${name}">${STYLE_LABELS[name]}</button>`
          ).join('')}
        </div>
        <div class="ph-actions">
          <button class="ph-capture" type="button" data-ph="capture">Capture</button>
          <button class="ph-dismiss" type="button" data-ph="close">Close</button>
        </div>
        <p class="ph-status" aria-live="polite"></p>
      </div>
    </section>`;
  root.appendChild(overlay);

  const panel = overlay.querySelector('.ph-panel');
  const frame = overlay.querySelector('.ph-frame');
  const shot = overlay.querySelector('.ph-shot');
  const caption = overlay.querySelector('.ph-caption');
  const zoomInput = overlay.querySelector('.ph-zoom-input');
  const zoomValue = overlay.querySelector('.ph-zoom-value');
  const statusEl = overlay.querySelector('.ph-status');
  const styleButtons = overlay.querySelectorAll('[data-ph-style]');

  function paintFrame() {
    frame.className = `ph-frame ph-frame--${style}`;
    frame.style.setProperty('--ph-zoom', String(zoom));
    caption.textContent = `${game.title} \u2014 ${entry.name}`;
    zoomValue.textContent = `${Math.round(zoom * 100)}%`;
    styleButtons.forEach((button) => {
      button.classList.toggle('is-on', button.dataset.phStyle === style);
    });
  }

  function setZoom(next) {
    const value = Math.max(1, Math.min(1.8, Number(next) || 1));
    zoom = Math.round(value * 100) / 100;
    zoomInput.value = String(Math.round(zoom * 100));
    paintFrame();
  }

  function setStyle(next) {
    if (!STYLES.includes(next)) return;
    style = next;
    paintFrame();
  }

  function cycleStyle(delta) {
    const index = STYLES.indexOf(style);
    setStyle(STYLES[(index + delta + STYLES.length) % STYLES.length]);
  }

  // The picture as it will be saved: the frozen frame cropped by the zoom
  // and mounted in the chosen frame style.
  function compose() {
    const srcW = canvas.width || 1;
    const srcH = canvas.height || 1;
    const cropW = srcW / zoom;
    const cropH = srcH / zoom;
    const cropX = (srcW - cropW) / 2;
    const cropY = (srcH - cropH) / 2;
    const pad = Math.round(srcW * (style === 'polaroid' ? 0.055 : 0.04));
    const bottom = style === 'polaroid' ? Math.round(srcW * 0.16) : pad;
    const outW = srcW + pad * 2;
    const outH = srcH + pad + bottom;

    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const ctx = out.getContext('2d');
    ctx.fillStyle = style === 'polaroid' ? '#f4f1ea' : '#070d17';
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(canvas, cropX, cropY, cropW, cropH, pad, pad, srcW, srcH);

    if (style === 'classic') {
      ctx.strokeStyle = 'rgba(205, 238, 255, 0.85)';
      ctx.lineWidth = Math.max(2, srcW * 0.004);
      ctx.strokeRect(pad * 0.5, pad * 0.5, outW - pad, outH - pad);
    } else if (style === 'neon') {
      const accent = (game.palette && game.palette[1]) || '#6fd4ff';
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(3, srcW * 0.006);
      ctx.strokeRect(pad * 0.5, pad * 0.5, outW - pad, outH - pad);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = Math.max(1, srcW * 0.002);
      ctx.strokeRect(pad * 0.9, pad * 0.9, outW - pad * 1.8, outH - pad * 1.8);
    } else {
      ctx.fillStyle = '#2a2a2a';
      ctx.font = `600 ${Math.max(14, Math.round(srcW * 0.03))}px "Helvetica Neue", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${game.title} \u2014 ${entry.name}`, outW / 2, outH - bottom * 0.42);
    }
    return out;
  }

  function fileName() {
    return `${safeName(game.id || game.title)}-photo.png`;
  }

  function saveBlob(blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName();
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function capture() {
    try {
      const out = compose();
      if (typeof out.toBlob === 'function') {
        out.toBlob((blob) => {
          if (blob) saveBlob(blob);
          else statusEl.textContent = 'Could not save the capture.';
        }, 'image/png');
      } else {
        const link = document.createElement('a');
        link.href = out.toDataURL('image/png');
        link.download = fileName();
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      statusEl.textContent = `Saved ${fileName()}`;
    } catch (error) {
      statusEl.textContent = 'Could not save the capture.';
    }
  }

  function open() {
    if (active) return;
    active = true;
    lastFocus = document.activeElement;
    if (typeof onOpen === 'function') onOpen();
    try {
      shot.src = canvas.toDataURL('image/png');
    } catch (error) {
      shot.removeAttribute('src');
    }
    zoom = 1;
    style = 'classic';
    zoomInput.value = '100';
    statusEl.textContent = '';
    paintFrame();
    overlay.hidden = false;
    window.setTimeout(() => {
      if (!active) return;
      try {
        panel.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }, 40);
  }

  function close(options = {}) {
    if (!active) return;
    active = false;
    overlay.hidden = true;
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      try {
        lastFocus.focus();
      } catch (error) {
        /* focus simply stays where it was */
      }
    }
    lastFocus = null;
    if (options.notify !== false && typeof onClose === 'function') onClose();
  }

  function toggle() {
    if (active) close();
    else open();
  }

  function handleKey(event) {
    if (!active) return false;
    if (event.code === 'Escape' || event.code === 'KeyP' || event.key === 'Escape' || event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      cycleStyle(event.key === 'ArrowLeft' ? -1 : 1);
    } else {
      event.preventDefault();
    }
    return true;
  }

  function handlePad(event) {
    if (!active) return false;
    if (event.type !== 'press') return true;
    if (event.name === 'b' || event.name === 'back' || event.name === 'start') close();
    else if (event.name === 'a') capture();
    else if (event.name === 'left') cycleStyle(-1);
    else if (event.name === 'right') cycleStyle(1);
    return true;
  }

  zoomInput.addEventListener('input', () => setZoom(Number(zoomInput.value) / 100));

  overlay.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !target.closest) return;
    if (target.closest('[data-ph="close"]')) {
      close();
      return;
    }
    if (target.closest('[data-ph="capture"]')) {
      capture();
      return;
    }
    const styleButton = target.closest('[data-ph-style]');
    if (styleButton) setStyle(styleButton.dataset.phStyle);
  });

  return {
    open,
    close,
    toggle,
    handleKey,
    handlePad,
    get isOpen() {
      return active;
    },
  };
}
