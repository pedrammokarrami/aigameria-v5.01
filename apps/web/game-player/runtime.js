// The real game runtime of Console TV: the archive's own launch URL, opened in
// the TV when the archive says the build may be framed, otherwise in its own
// tab. A game the archive has not marked playable is never opened as if it
// were: its card says the real status and why, and offers its source page.

const FRAME_ALLOW =
  'fullscreen; gamepad; autoplay; clipboard-read; clipboard-write';

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function canFrame(game) {
  const port = game && game.port;
  if (!game || !game.playable || !game.launchUrl || !port) return false;
  if (port.iframeSupported === false) return false;
  return port.iframeSupported === true || port.launchMethod === 'iframe';
}

// What the runtime card shows when a game cannot be started in the browser:
// the archive's own status sentence and the reasons it recorded.
function statusCard(game) {
  const rows = [];
  if (game.status) rows.push(`<p class="rt-status">${esc(game.statusText || game.status)}</p>`);
  if (game.assetRequirements && game.assetRequirements.length) {
    rows.push(`<p class="rt-note"><strong>Needs:</strong> ${esc(game.assetRequirements.join(', '))}</p>`);
  }
  if (game.knownIssues && game.knownIssues.length) {
    rows.push(`<p class="rt-note"><strong>Known issues:</strong> ${esc(game.knownIssues.join(' · '))}</p>`);
  }
  if (game.license) rows.push(`<p class="rt-note"><strong>License:</strong> ${esc(game.license)}</p>`);
  return (
    '<section class="rt-card" role="status">' +
    '<h2>' + esc(game.title || game.id) + '</h2>' +
    rows.join('') +
    '<p class="rt-note">A playable browser build has not been verified for this game in the Game Archive, so it is not started here.</p>' +
    '</section>'
  );
}

// Opens one game in the TV: a framed build fills the TV, another build opens
// in its own tab (a browser gesture opens it, so a popup blocker cannot stop
// it), and a game with no verified build shows the archive's own status.
export function openRuntime({ root, entry, game, onExit }) {
  const leave = () => {
    destroy();
    if (typeof onExit === 'function') onExit();
  };
  let frame = null;

  function destroy() {
    if (frame) {
      frame.src = 'about:blank';
      frame = null;
    }
    root.hidden = true;
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey, true);
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      leave();
    }
  }

  const head =
    '<header class="rt-head">' +
    '<strong>' + esc(game.title || game.id) + '</strong>' +
    '<span class="rt-meta">' + esc([entry && (entry.label || entry.name), game.statusText || ''].filter(Boolean).join(' · ')) + '</span>' +
    '<a class="rt-link" href="' + esc(game.launchUrl || game.sourceUrl || '#') + '" target="_blank" rel="noopener noreferrer">Open in a new tab</a>' +
    '<button class="rt-exit" type="button" data-rt-exit>Back</button>' +
    '</header>';

  if (game.playable && game.launchUrl && canFrame(game)) {
    root.innerHTML =
      head +
      '<div class="rt-body"><iframe class="rt-frame" title="' + esc(game.title || game.id) +
      '" src="' + esc(game.launchUrl) + '" allow="' + FRAME_ALLOW + '" allowfullscreen referrerpolicy="no-referrer"></iframe></div>';
  } else if (game.playable && game.launchUrl) {
    // The archive marks this build for its own site: it opens in a new tab, and
    // the TV keeps a card with the real address so a blocked tab is visible.
    let opened = false;
    try {
      opened = Boolean(window.open(game.launchUrl, '_blank', 'noopener'));
    } catch (error) {
      opened = false;
    }
    root.innerHTML =
      head +
      '<div class="rt-body"><section class="rt-card" role="status">' +
      '<h2>' + esc(game.title || game.id) + '</h2>' +
      '<p class="rt-status">' + esc(game.statusText || 'Playable in the browser') + '</p>' +
      '<p class="rt-note">' + (opened ? 'Opened in a new tab at ' : 'Open this address in a new tab: ') +
      '<a href="' + esc(game.launchUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(game.launchUrl) + '</a></p>' +
      (game.license ? '<p class="rt-note"><strong>License:</strong> ' + esc(game.license) + '</p>' : '') +
      (game.requiresInternet ? '<p class="rt-note">This build needs an internet connection.</p>' : '') +
      '</section></div>';
  } else {
    root.innerHTML = head + '<div class="rt-body">' + statusCard(game) + '</div>';
  }

  root.hidden = false;
  root.querySelectorAll('[data-rt-exit]').forEach((button) => button.addEventListener('click', leave));
  frame = root.querySelector('.rt-frame');
  document.addEventListener('keydown', onKey, true);

  return { destroy, leave, framed: Boolean(frame) };
}
