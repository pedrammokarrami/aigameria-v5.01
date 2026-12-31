/* The policy of the local server: which upstreams answer a request, and how a
 * limit rests one of them without a request ever failing on it.
 *
 * A classic script on purpose: the service worker loads it with importScripts()
 * and the offline tests load the same file in Node, so one decision code runs
 * in both. Nothing here touches the network, the cache or the DOM.
 */
(function (root) {
  'use strict';

  // The AI Petros API answers first: the site's own open gateway. The two
  // keyless backends after it are the ones the Petros local server itself
  // falls back to, so a limit on one is answered by the next in the same
  // request and the visitor never sees a limit.
  var UPSTREAMS = [
    {
      id: 'petros',
      url: 'https://aipetros.xyz/v1/chat/completions',
      model: 'petros-auto',
      extra: {}
    },
    {
      id: 'pollinations',
      url: 'https://text.pollinations.ai/openai',
      model: 'openai-fast',
      extra: { private: true, referrer: 'aigameria-local' }
    },
    {
      id: 'grex',
      url: 'https://www.grexlabs.in/api/v1/chat/completions',
      model: 'deepseek/deepseek-v4:free',
      extra: {}
    }
  ];

  // What an upstream says when it will not serve this request now: a rate
  // limit, no balance, or no permission for it.
  var LIMIT_STATUSES = [402, 403, 429];
  var LIMIT_REST_MS = 60 * 1000;
  var SERVER_REST_MS = 15 * 1000;
  var NETWORK_REST_MS = 5 * 1000;
  var MAX_REST_MS = 60 * 60 * 1000;

  function isLimit(status) {
    return LIMIT_STATUSES.indexOf(Number(status)) >= 0;
  }

  // How long an upstream that answered `status` rests before it is asked
  // again. A Retry-After the upstream sent is honoured, capped at an hour; a
  // limit rests a minute, a server error a quarter of one, a network failure
  // only long enough to let the next request find another way.
  function restMsFor(status, retryAfterSeconds) {
    var seconds = Number(retryAfterSeconds);
    if (isFinite(seconds) && seconds > 0) return Math.min(seconds, MAX_REST_MS / 1000) * 1000;
    if (isLimit(status)) return LIMIT_REST_MS;
    if (Number(status) >= 500) return SERVER_REST_MS;
    return NETWORK_REST_MS;
  }

  // The order a request asks the upstreams in: the ones that are not resting
  // first, in priority order, then the resting ones, the one that rested
  // longest ago first. Nothing is ever left out, so a limit on one upstream is
  // never the end of the request.
  function order(rests, now) {
    var moment = Number(now) || Date.now();
    var ready = [];
    var waiting = [];
    UPSTREAMS.forEach(function (upstream, index) {
      var until = Number((rests || {})[upstream.id]) || 0;
      if (until > moment) waiting.push({ upstream: upstream, until: until, index: index });
      else ready.push({ upstream: upstream, index: index });
    });
    waiting.sort(function (a, b) { return a.until - b.until || a.index - b.index; });
    return ready.concat(waiting).map(function (entry) { return entry.upstream; });
  }

  // The pool starts again from the top: every upstream is ready at once. This
  // is what "run the local server again" means for the pool.
  function restart() {
    return {};
  }

  // One upstream's rest, recorded or cleared, the others left as they were.
  function restFor(rests, id, until) {
    var out = {};
    var source = rests || {};
    Object.keys(source).forEach(function (key) { out[key] = source[key]; });
    if (until) out[id] = until;
    else delete out[id];
    return out;
  }

  // Whether every upstream is resting right now. The worker then starts its
  // pool again for this request, and the page starts the server again.
  function allResting(rests, now) {
    var moment = Number(now) || Date.now();
    return UPSTREAMS.every(function (upstream) {
      return (Number((rests || {})[upstream.id]) || 0) > moment;
    });
  }

  function upstreamById(id) {
    for (var i = 0; i < UPSTREAMS.length; i += 1) {
      if (UPSTREAMS[i].id === id) return UPSTREAMS[i];
    }
    return null;
  }

  // The models the local server answers: the automatic one, and each
  // upstream's own model so a caller can pin one.
  function modelCatalog() {
    var created = Math.floor(Date.now() / 1000);
    var list = [{
      id: 'petros-auto',
      object: 'model',
      created: created,
      owned_by: 'aigameria-local',
      local: true,
      upstreams: UPSTREAMS.map(function (upstream) { return upstream.id; })
    }];
    UPSTREAMS.forEach(function (upstream) {
      list.push({
        id: upstream.model,
        object: 'model',
        created: created,
        owned_by: 'aigameria-local',
        local: true,
        upstream: upstream.id
      });
    });
    return list;
  }

  root.PetrosLocalPolicy = {
    UPSTREAMS: UPSTREAMS,
    LIMIT_STATUSES: LIMIT_STATUSES,
    isLimit: isLimit,
    restMsFor: restMsFor,
    order: order,
    restart: restart,
    restFor: restFor,
    allResting: allResting,
    upstreamById: upstreamById,
    modelCatalog: modelCatalog
  };
})(typeof self !== 'undefined' ? self : globalThis);
