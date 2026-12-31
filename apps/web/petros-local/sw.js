/* Aigameria local server: an OpenAI-compatible router that runs in this browser.
 *
 * Served at /ai/petros-local/sw.js with its scope at /ai/petros-local/, the
 * same shape the AI Petros API's own /get-ai page builds on its site. Every
 * visitor gets an instance of their own on this origin —
 * /ai/petros-local/u/<id>/v1 — with a key made on the device, and every request
 * under that path is answered here, from this device, by the AI Petros API and
 * the keyless backends behind it. The site's own backend is never in the path,
 * so its limit can never be what stops an answer.
 *
 * A limit rests that upstream and the next one answers in the same request;
 * when every upstream has rested, the pool starts again and asks once more.
 */

'use strict';

importScripts('./policy.js');

var Policy = self.PetrosLocalPolicy;
var CONFIG_CACHE = 'aigameria-local-config-v1';
var RESTS_CACHE = 'aigameria-local-rests-v1';
var UPSTREAM_TIMEOUT_MS = 20000;
// One request has this long in all: three upstreams, then the pool again, may
// not keep the caller waiting forever.
var REQUEST_BUDGET_MS = 55000;
var INSTANCE_PATH = /^u\/([a-z0-9]{8,64})\/v1(\/.*)?$/;

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', function (event) {
  var data = event.data || {};
  var port = event.ports && event.ports[0];
  if (data.type === 'petros-local-config' && data.instanceId && data.apiKey) {
    event.waitUntil(
      saveConfig(String(data.instanceId), String(data.apiKey))
        .then(function () { if (port) port.postMessage({ ok: true }); })
        .catch(function () { if (port) port.postMessage({ ok: false }); })
    );
    return;
  }
  if (data.type === 'petros-local-restart') {
    // The pool runs again from the top: nothing stays rested.
    event.waitUntil(
      (data.instanceId ? clearRests(String(data.instanceId)) : Promise.resolve())
        .then(function () { if (port) port.postMessage({ ok: true }); })
        .catch(function () { if (port) port.postMessage({ ok: false }); })
    );
  }
});

// ---------------------------------------------------------------- the paths

function scopeBase() {
  try {
    var path = new URL(self.registration.scope).pathname;
    return path.slice(-1) === '/' ? path : path + '/';
  } catch (err) {
    return '/ai/petros-local/';
  }
}

function instanceUrl(instanceId, leaf) {
  return self.location.origin + scopeBase() + 'u/' + instanceId + '/' + leaf;
}

// ------------------------------------------------------------- saved state

function readJson(cacheName, key) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(key);
  }).then(function (response) {
    if (!response) return null;
    return response.json().catch(function () { return null; });
  });
}

function writeJson(cacheName, key, value) {
  return caches.open(cacheName).then(function (cache) {
    return cache.put(
      key,
      new Response(JSON.stringify(value), { headers: { 'Content-Type': 'application/json' } })
    );
  });
}

function saveConfig(instanceId, apiKey) {
  return writeJson(CONFIG_CACHE, instanceUrl(instanceId, '__config__'), { apiKey: apiKey });
}

function loadConfig(instanceId) {
  return readJson(CONFIG_CACHE, instanceUrl(instanceId, '__config__'));
}

function loadRests(instanceId) {
  return readJson(RESTS_CACHE, instanceUrl(instanceId, '__rests__')).then(function (rests) {
    return rests && typeof rests === 'object' ? rests : {};
  });
}

function saveRests(instanceId, rests) {
  return writeJson(RESTS_CACHE, instanceUrl(instanceId, '__rests__'), rests || {});
}

function clearRests(instanceId) {
  return saveRests(instanceId, Policy.restart());
}

// ------------------------------------------------------------- the answers

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Idempotency-Key, X-Request-Id'
  };
}

function mergeHeaders(base, extra) {
  var out = {};
  Object.keys(base || {}).forEach(function (key) { out[key] = base[key]; });
  Object.keys(extra || {}).forEach(function (key) { out[key] = extra[key]; });
  return out;
}

function jsonResponse(status, body, extra) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: mergeHeaders(
      mergeHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, corsHeaders()),
      extra
    )
  });
}

function apiError(status, code, message, type, param) {
  return jsonResponse(status, {
    error: {
      message: message,
      type: type || 'api_error',
      param: param === undefined ? null : param,
      code: code
    }
  });
}

function randomHex(prefix, bytes) {
  var arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return prefix + Array.prototype.map.call(arr, function (b) {
    return ('0' + b.toString(16)).slice(-2);
  }).join('');
}

function constantTimeEqual(a, b) {
  a = String(a);
  b = String(b);
  var diff = a.length ^ b.length;
  var len = Math.max(a.length, b.length);
  for (var i = 0; i < len; i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function contentText(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value.map(function (part) {
      if (typeof part === 'string') return part;
      if (part && typeof part.text === 'string') return part.text;
      return '';
    }).join('');
  }
  return '';
}

// ------------------------------------------------------------- the router

self.addEventListener('fetch', function (event) {
  var url;
  try {
    url = new URL(event.request.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  var base = scopeBase();
  if (url.pathname.indexOf(base) !== 0) return;
  var match = url.pathname.slice(base.length).match(INSTANCE_PATH);
  if (!match) return;
  if (event.request.method === 'OPTIONS') {
    event.respondWith(new Response(null, { status: 204, headers: corsHeaders() }));
    return;
  }
  event.respondWith(handleApi(event.request, match[1], match[2] || ''));
});

async function handleApi(request, instanceId, rest) {
  var config = await loadConfig(instanceId);
  if (!config) {
    return apiError(
      401,
      'local_server_not_initialized',
      'Open the local server page of this site in this browser to start it.',
      'invalid_request_error'
    );
  }
  var authorization = request.headers.get('Authorization') || '';
  var tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return apiError(
      401,
      'invalid_api_key',
      "You didn't provide an API key. Send it in the Authorization: Bearer header.",
      'invalid_request_error'
    );
  }
  if (!constantTimeEqual(tokenMatch[1].trim(), config.apiKey)) {
    return apiError(401, 'invalid_api_key', 'Incorrect API key provided.', 'invalid_request_error');
  }

  var path = String(rest || '').replace(/\/+$/, '');
  if (request.method === 'GET' && path === '/models') {
    var rests = await loadRests(instanceId);
    var now = Date.now();
    var resting = Object.keys(rests).filter(function (id) { return Number(rests[id]) > now; });
    return jsonResponse(200, {
      object: 'list',
      data: Policy.modelCatalog(),
      local: true,
      resting: resting,
      // Every upstream is resting on a limit: the page starts the server again
      // when it reads this, and the pool runs from the top.
      all_resting: Policy.allResting(rests, now)
    });
  }
  if (request.method === 'GET' && (path === '' || path === '/')) {
    return jsonResponse(200, {
      object: 'aigameria.local',
      service: 'aigameria-local-server',
      local: true,
      api_base: scopeBase() + 'u/' + instanceId + '/v1',
      endpoints: {
        chat_completions: 'POST /v1/chat/completions',
        models: 'GET /v1/models'
      },
      upstreams: Policy.UPSTREAMS.map(function (upstream) { return upstream.id; })
    });
  }
  if (request.method === 'POST' && path === '/chat/completions') {
    return handleChat(request, instanceId);
  }
  return apiError(404, 'not_found', 'The requested resource was not found.', 'invalid_request_error');
}

function normalizeMessages(raw) {
  if (!Array.isArray(raw) || !raw.length) return null;
  var allowedRoles = ['system', 'developer', 'user', 'assistant', 'tool'];
  var out = [];
  for (var i = 0; i < raw.length; i += 1) {
    var item = raw[i];
    if (!item || typeof item !== 'object') return null;
    if (allowedRoles.indexOf(String(item.role)) < 0) return null;
    var hasContent = typeof item.content === 'string' || Array.isArray(item.content);
    var hasTools = Array.isArray(item.tool_calls) && item.tool_calls.length > 0;
    if (!hasContent && !(String(item.role) === 'assistant' && hasTools)) return null;
    if (typeof item.content === 'string' && !item.content.trim() && String(item.role) !== 'assistant') return null;
    out.push(item);
  }
  return out;
}

function knownModels() {
  return ['petros-auto'].concat(Policy.UPSTREAMS.map(function (upstream) { return upstream.model; }));
}

async function handleChat(request, instanceId) {
  var body = null;
  try {
    body = await request.json();
  } catch (err) {
    body = null;
  }
  if (!body || typeof body !== 'object') {
    return apiError(400, 'invalid_request', 'The request body is not valid JSON.', 'invalid_request_error');
  }
  var messages = normalizeMessages(body.messages);
  if (!messages) {
    return apiError(
      400,
      'invalid_request',
      'messages must be a non-empty array of valid chat messages.',
      'invalid_request_error',
      'messages'
    );
  }
  var requested = String(body.model || 'petros-auto').trim() || 'petros-auto';
  if (knownModels().indexOf(requested) < 0) {
    return apiError(404, 'model_not_found', "The model '" + requested + "' does not exist.", 'invalid_request_error', 'model');
  }
  var maxTokens = 1024;
  if (body.max_tokens !== undefined && body.max_tokens !== null) {
    var parsedMax = Number(body.max_tokens);
    if (!isFinite(parsedMax) || parsedMax < 1) {
      return apiError(400, 'invalid_request', 'max_tokens must be a positive integer.', 'invalid_request_error', 'max_tokens');
    }
    maxTokens = Math.max(1, Math.min(4096, Math.floor(parsedMax)));
  }
  var temperature;
  if (body.temperature !== undefined && body.temperature !== null) {
    var parsedTemp = Number(body.temperature);
    if (!isFinite(parsedTemp) || parsedTemp < 0 || parsedTemp > 2) {
      return apiError(400, 'invalid_request', 'temperature must be between 0 and 2.', 'invalid_request_error', 'temperature');
    }
    temperature = parsedTemp;
  }
  var ctx = {
    requested: requested,
    messages: messages,
    maxTokens: maxTokens,
    temperature: temperature,
    tools: Array.isArray(body.tools) ? body.tools : undefined,
    toolChoice: body.tool_choice,
    requestId: randomHex('req_', 12),
    started: Date.now()
  };
  var result = await routeCompletion(ctx, instanceId);
  if (!result.ok) {
    return apiError(result.status || 502, result.code || 'upstream_error', result.message || 'Every provider failed.', 'api_error');
  }
  if (body.stream === true) return streamResponse(result);
  return jsonResponse(200, completionBody(result, false));
}

// The upstreams a request may ask: all of them for petros-auto, or only the one
// whose model was pinned.
function forModel(order, requested) {
  if (requested === 'petros-auto') return order;
  var pinned = order.filter(function (upstream) { return upstream.model === requested; });
  return pinned.length ? pinned : order;
}

async function askPool(upstreams, ctx, instanceId, state) {
  for (var i = 0; i < upstreams.length; i += 1) {
    if (state.attempts > 0 && Date.now() > state.deadline) break;
    var upstream = upstreams[i];
    state.attempts += 1;
    var attempt = await callUpstream(upstream, ctx);
    if (attempt.ok) {
      state.rests = Policy.restFor(state.rests, upstream.id, 0);
      await saveRests(instanceId, state.rests);
      return { upstream: upstream, attempt: attempt };
    }
    state.lastFailure = attempt;
    state.failovers.push(upstream.id);
    // A limit rests that upstream; the next one answers this same request.
    state.rests = Policy.restFor(
      state.rests,
      upstream.id,
      Date.now() + Policy.restMsFor(attempt.status, attempt.retryAfter)
    );
    await saveRests(instanceId, state.rests);
  }
  return null;
}

async function routeCompletion(ctx, instanceId) {
  var state = {
    rests: await loadRests(instanceId),
    attempts: 0,
    failovers: [],
    lastFailure: null,
    deadline: ctx.started + REQUEST_BUDGET_MS
  };
  var success = await askPool(forModel(Policy.order(state.rests, Date.now()), ctx.requested), ctx, instanceId, state);
  var restarted = false;
  if (!success) {
    // Every upstream was asked and none answered: the pool runs again from the
    // top, so a limit that rested them all is still not the end of the request.
    state.rests = Policy.restart();
    await saveRests(instanceId, state.rests);
    restarted = true;
    success = await askPool(forModel(Policy.order(state.rests, Date.now()), ctx.requested), ctx, instanceId, state);
  }
  if (success) {
    return {
      ok: true,
      requested: ctx.requested,
      provider: success.upstream.id,
      model: success.upstream.model,
      content: success.attempt.content || '',
      reasoning: success.attempt.reasoning || '',
      toolCalls: success.attempt.toolCalls || [],
      finishReason: success.attempt.finishReason || 'stop',
      usage: success.attempt.usage,
      failover_from: state.failovers.slice(),
      attempts: state.attempts,
      elapsed_ms: Date.now() - ctx.started,
      request_id: ctx.requestId,
      restarted: restarted
    };
  }
  var limited = state.lastFailure && Policy.isLimit(state.lastFailure.status);
  return {
    ok: false,
    status: limited ? 429 : 502,
    code: limited ? 'rate_limit_exceeded' : 'upstream_error',
    message: 'Every provider failed for this request.'
  };
}

// ------------------------------------------------------------- one upstream

function buildUpstreamPayload(upstream, ctx) {
  var payload = {
    model: upstream.model,
    messages: ctx.messages,
    max_tokens: ctx.maxTokens,
    stream: false
  };
  if (ctx.temperature !== undefined) payload.temperature = ctx.temperature;
  if (Array.isArray(ctx.tools) && ctx.tools.length) payload.tools = ctx.tools;
  if (ctx.toolChoice !== undefined && ctx.toolChoice !== null) payload.tool_choice = ctx.toolChoice;
  return mergeHeaders(payload, upstream.extra || {});
}

function fetchWithTimeout(url, options, timeoutMs) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, timeoutMs);
  var opts = mergeHeaders(options || {}, { signal: controller.signal });
  return fetch(url, opts).then(
    function (response) {
      clearTimeout(timer);
      return response;
    },
    function (error) {
      clearTimeout(timer);
      throw error;
    }
  );
}

async function callUpstream(upstream, ctx) {
  var response;
  try {
    response = await fetchWithTimeout(
      upstream.url,
      {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildUpstreamPayload(upstream, ctx))
      },
      UPSTREAM_TIMEOUT_MS
    );
  } catch (err) {
    return { ok: false, status: 0, error_class: 'network', provider: upstream.id, retryAfter: 0 };
  }
  var retryAfter = Number(response.headers.get('retry-after')) || 0;
  var data = null;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error_class: Policy.isLimit(response.status) ? 'rate_limited' : 'http_error',
      provider: upstream.id,
      retryAfter: retryAfter
    };
  }
  if (!data || typeof data !== 'object') {
    return { ok: false, status: response.status || 502, error_class: 'invalid_response', provider: upstream.id, retryAfter: 0 };
  }
  if (data.error) {
    return { ok: false, status: response.status, error_class: 'generation_failed', provider: upstream.id, retryAfter: 0 };
  }
  var choice = Array.isArray(data.choices) && data.choices[0] ? data.choices[0] : null;
  var message = choice && choice.message && typeof choice.message === 'object' ? choice.message : {};
  var content = contentText(message.content);
  var reasoning = typeof message.reasoning_content === 'string'
    ? message.reasoning_content
    : (typeof message.reasoning === 'string' ? message.reasoning : '');
  var toolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : [];
  if (!content && !reasoning && !toolCalls.length) {
    return { ok: false, status: response.status, error_class: 'empty_response', provider: upstream.id, retryAfter: 0 };
  }
  var usageRaw = data.usage && typeof data.usage === 'object' ? data.usage : {};
  var promptTokens = Number(usageRaw.prompt_tokens) || 0;
  var completionTokens = Number(usageRaw.completion_tokens) || 0;
  return {
    ok: true,
    provider: upstream.id,
    content: content,
    reasoning: reasoning,
    toolCalls: toolCalls,
    finishReason: String((choice && choice.finish_reason) || 'stop'),
    retryAfter: 0,
    usage: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: Number(usageRaw.total_tokens) || (promptTokens + completionTokens)
    }
  };
}

// ------------------------------------------------------------- the answers

function completionBody(result, streaming) {
  var message = { role: 'assistant', content: result.content || '' };
  if (result.reasoning) message.reasoning_content = result.reasoning;
  if (result.toolCalls && result.toolCalls.length) message.tool_calls = result.toolCalls;
  var hasTools = result.toolCalls && result.toolCalls.length > 0;
  return {
    id: 'chatcmpl-' + randomHex('', 12),
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: result.model,
    choices: [{
      index: 0,
      message: message,
      finish_reason: hasTools ? 'tool_calls' : (result.finishReason || 'stop'),
      logprobs: null
    }],
    usage: result.usage,
    local: {
      request_id: result.request_id,
      requested_model: result.requested,
      provider: result.provider,
      model: result.model,
      failover_from: result.failover_from || [],
      attempts: result.attempts || 1,
      elapsed_ms: result.elapsed_ms || 0,
      restarted: Boolean(result.restarted),
      stream: Boolean(streaming),
      runs_in: 'this browser'
    }
  };
}

function streamResponse(result) {
  var body = completionBody(result, true);
  var encoder = new TextEncoder();
  var stream = new ReadableStream({
    start: function (controller) {
      function send(payload) {
        controller.enqueue(encoder.encode('data: ' + JSON.stringify(payload) + '\n\n'));
      }
      send({
        id: body.id,
        object: 'chat.completion.chunk',
        created: body.created,
        model: body.model,
        choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }],
        local: body.local
      });
      if (result.reasoning) {
        for (var i = 0; i < result.reasoning.length; i += 200) {
          send({
            id: body.id,
            object: 'chat.completion.chunk',
            created: body.created,
            model: body.model,
            choices: [{ index: 0, delta: { reasoning_content: result.reasoning.slice(i, i + 200) }, finish_reason: null }]
          });
        }
      }
      var content = result.content || '';
      for (var j = 0; j < content.length; j += 200) {
        send({
          id: body.id,
          object: 'chat.completion.chunk',
          created: body.created,
          model: body.model,
          choices: [{ index: 0, delta: { content: content.slice(j, j + 200) }, finish_reason: null }]
        });
      }
      if (result.toolCalls && result.toolCalls.length) {
        send({
          id: body.id,
          object: 'chat.completion.chunk',
          created: body.created,
          model: body.model,
          choices: [{ index: 0, delta: { tool_calls: result.toolCalls }, finish_reason: null }]
        });
      }
      send({
        id: body.id,
        object: 'chat.completion.chunk',
        created: body.created,
        model: body.model,
        choices: [{ index: 0, delta: {}, finish_reason: body.choices[0].finish_reason }]
      });
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    }
  });
  return new Response(stream, {
    status: 200,
    headers: mergeHeaders(
      mergeHeaders({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' }, corsHeaders()),
      {}
    )
  });
}
