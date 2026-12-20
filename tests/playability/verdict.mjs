// The one verdict on one game's measured evidence — shared by the Playwright
// probe (tests/playability/probe.mjs) and by the expansion plan
// (scripts/playability/expansion-plan.mjs), so a re-judged row is judged by
// the same rule that judged it the first time.
//
// The rule is the mission's own: a game is FULLY_PLAYABLE_IN_AIGAMERIA only
// when it plays inside AIGAMERIA, real input changes it, the phone view plays
// it too, it keeps its own frame rate, audio is checked and a save is tested
// when the game has save data. A missing audio API or a game with no save
// feature is recorded in the evidence, not counted as a limitation: the
// mission asks for the save test "when it is supported" and for the audio to be
// checked, not for every browser game to have sound.

export const PLAYABLE = ['FULLY_PLAYABLE_IN_AIGAMERIA', 'PLAYABLE_WITH_LIMITATIONS'];
export const STATUSES = [
  'FULLY_PLAYABLE_IN_AIGAMERIA',
  'PLAYABLE_WITH_LIMITATIONS',
  'BROKEN',
  'NOT_PLAYABLE',
  'LEGAL_ASSETS_REQUIRED',
];

// A console line such as a 404 resource, a CORS telemetry block or a browser
// permissions note is recorded, but it is not a fatal error: the mission's
// criterion 9 is about a fatal error in the console and network.
const NON_FATAL = /Failed to load resource|Permissions policy violation|CORS policy|CorsPolicy|net::ERR_|status of (401|403|404)|post-exception status/i;

export function isFatalError(message) {
  const text = String(message == null ? '' : message).trim();
  return Boolean(text) && !NON_FATAL.test(text);
}

export function fatalOf(evidence) {
  const desktop = (evidence && evidence.desktop) || {};
  return (Array.isArray(desktop.fatalErrors) ? desktop.fatalErrors : []).map(String).filter(isFatalError);
}

// Game-shaped view of one audit row, for the verdict.
export function gameOfRow(row) {
  const archive = (row && row.archive) || {};
  return {
    id: row && row.id,
    title: (row && row.title) || (row && row.id) || '',
    status: archive.status || 'UNVERIFIED',
    needsGameFiles: Boolean(archive.needsGameFiles),
    assetRequirements: Array.isArray(archive.assetRequirements) ? archive.assetRequirements : [],
  };
}

export function verdictOf(game, evidence) {
  const desktop = (evidence && evidence.desktop) || {};
  const mobile = (evidence && evidence.mobile) || null;
  const landscape = (evidence && evidence.landscape) || null;
  const top = (evidence && evidence.topLevel) || null;
  const framedOk = Boolean(desktop.loaded && !desktop.errorPage && desktop.rendered);
  const worksOnOwnSite = Boolean(top && top.ok && top.rendered);
  if (framedOk) {
    const limitations = [];
    if (desktop.busy) {
      limitations.push('the game frame stayed busy in AIGAMERIA and did not answer its own reads in time');
    }
    if (!desktop.inputEffect) {
      limitations.push(
        desktop.motion
          ? 'the game animates but the real input did not change the picture beyond the idle animation'
          : 'no visual effect of real input was observed'
      );
    }
    const phoneOk = Boolean(mobile && mobile.loaded && !mobile.errorPage && mobile.rendered);
    if (!phoneOk) {
      const landOk = Boolean(landscape && landscape.loaded && !landscape.errorPage && landscape.rendered);
      if (!landOk) limitations.push('the 390x844 phone view did not render it inside AIGAMERIA');
      else limitations.push('the 390x844 phone view did not render it; the landscape 844x390 view did');
    } else if (!mobile.inputEffect) {
      limitations.push('the phone view rendered but its touch input did not change the picture');
    }
    if (!desktop.motion && !desktop.inputEffect) {
      limitations.push('the picture never moved, with or without the real input');
    }
    if (!desktop.busy && desktop.rate && desktop.rate.rafHz < 12) {
      limitations.push(`measured frame rate ${desktop.rate.rafHz} fps is low`);
    }
    if (desktop.loadMs > 20000) limitations.push(`loading took ${desktop.loadMs} ms`);
    const fatal = fatalOf(evidence);
    if (fatal.length) limitations.push(`the game reported a fatal error: ${fatal[0]}`);
    const audio = desktop.audio || {};
    const audioUsed = Number(audio.contexts) > 0 || Number(audio.playCalls) > 0;
    if (audioUsed && !audio.audible) {
      limitations.push('the game created audio but no context or playback started');
    }
    if (desktop.busy && !(desktop.save && desktop.save.keys > 0)) {
      limitations.push('its own save storage could not be read while the frame stayed busy');
    } else if (desktop.save && desktop.save.keys > 0 && !desktop.save.persisted) {
      limitations.push('the save data did not survive reopening the game');
    }
    if (limitations.length) return { status: 'PLAYABLE_WITH_LIMITATIONS', limitations, reason: limitations[0] };
    return { status: 'FULLY_PLAYABLE_IN_AIGAMERIA', limitations: [], reason: '' };
  }

  if (game.needsGameFiles) {
    const why = game.assetRequirements.length
      ? `it needs the original game files (${game.assetRequirements.slice(0, 2).join('; ')})`
      : `the archive marks it ${game.status} and the build needs its own game files`;
    return { status: 'LEGAL_ASSETS_REQUIRED', limitations: [], reason: why };
  }
  if (desktop.error) {
    return { status: 'BROKEN', limitations: [], reason: `the probe could not measure it: ${desktop.error}` };
  }
  if (!desktop.loaded) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: `the page did not finish loading inside AIGAMERIA within ${desktop.loadMs} ms of the probe`,
    };
  }
  if (evidence && evidence.headers && (evidence.headers.xFrameOptions || /frame-ancestors/i.test(evidence.headers.contentSecurityPolicy || ''))) {
    const which = evidence.headers.xFrameOptions
      ? `X-Frame-Options: ${evidence.headers.xFrameOptions}`
      : 'Content-Security-Policy frame-ancestors';
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: `its site refuses framing inside AIGAMERIA (${which})` + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (desktop.loaded && desktop.errorPage) {
    if (worksOnOwnSite) {
      return {
        status: 'BROKEN',
        limitations: [],
        reason: 'the frame of AIGAMERIA got an error page, while the game renders on its own site',
      };
    }
    return { status: 'BROKEN', limitations: [], reason: 'the browser build failed to load its page in the probe' };
  }
  if (desktop.loaded && !desktop.rendered) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: 'the page loaded inside AIGAMERIA but no usable picture was rendered' + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (game.status === 'EXTERNAL_ONLY') {
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: 'the archive marks it playable only on its own site' + (worksOnOwnSite ? '; it renders there' : ''),
    };
  }
  if (game.status === 'BROKEN') {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: 'the archive marks the browser build BROKEN' + (worksOnOwnSite ? '; it renders on its own site' : ''),
    };
  }
  if (PLAYABLE.includes(game.status)) {
    return {
      status: 'BROKEN',
      limitations: [],
      reason: `the archive marks it ${game.status}, but the browser build did not play inside AIGAMERIA`,
    };
  }
  if (worksOnOwnSite) {
    return {
      status: 'NOT_PLAYABLE',
      limitations: [],
      reason: `the archive marks it ${game.status}; it renders on its own site but was not embedded in AIGAMERIA`,
    };
  }
  return {
    status: 'NOT_PLAYABLE',
    limitations: [],
    reason: `no browser build was verified inside AIGAMERIA (the archive marks it ${game.status})`,
  };
}

export function evidenceLine(game, evidence, verdict) {
  const desktop = (evidence && evidence.desktop) || {};
  const parts = [];
  if (verdict.status === 'FULLY_PLAYABLE_IN_AIGAMERIA' || verdict.status === 'PLAYABLE_WITH_LIMITATIONS') {
    parts.push(
      `frame loaded in ${desktop.loadMs} ms, ${Math.round((desktop.first && desktop.first.nonBlankRatio) * 100) || 0}% lit pixels and ${desktop.first ? desktop.first.colors : 0} colours`
    );
    if (desktop.inputDiff) parts.push(`input changed ${Math.round((desktop.inputDiff.diffRatio || 0) * 1000) / 10}% of the picture against ${Math.round(((desktop.idleDiff && desktop.idleDiff.diffRatio) || 0) * 1000) / 10}% idle`);
    if (desktop.rate) parts.push(`${desktop.rate.rafHz} fps rAF, ${desktop.rate.changedFrames}/${desktop.rate.sampleFrames} sampled frames changed`);
    const audio = desktop.audio || {};
    parts.push(audio.audible ? `audio: ${audio.running} running context(s), ${audio.playResolved} media play resolved` : 'audio: no audio API was used');
    parts.push(desktop.save && desktop.save.keys > 0 ? `storage: ${desktop.save.keys} key(s), survived reload: ${desktop.save.persisted ? 'yes' : 'no'}` : 'storage: no save data written');
    if (evidence && evidence.mobile && evidence.mobile.rendered) parts.push(`phone: rendered, touch input effect: ${evidence.mobile.inputEffect ? 'yes' : 'no'}`);
  } else if (verdict.status === 'BROKEN') {
    parts.push(verdict.reason);
    if (evidence && evidence.topLevel) parts.push(`own site: ${evidence.topLevel.ok ? 'HTTP ' + evidence.topLevel.httpStatus : 'did not load'}`);
  } else {
    parts.push(verdict.reason);
  }
  return parts.join('; ').slice(0, 600);
}
