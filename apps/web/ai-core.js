/*
 * AIGAMERIA AI Intelligence Core — the one browser client for every AI feature.
 *
 * Exposes window.AigameriaAI (ask, stream, search, features, context, dock) and
 * auto-mounts a small glass dock on pages that include this script. The client
 * never holds a provider key: every call goes to the site's backend at
 * /aigameria-ai/api/v1/ai/*, which owns the prompt, context and provider pool.
 */
(function () {
  'use strict';

  var BASE = String(window.AIGAMERIA_AI_BASE || '/aigameria-ai').replace(/\/+$/, '') + '/api/v1/ai';
  var SESSION_KEY = 'aigameria.ai.session';
  var FEATURE_FALLBACK = {
    universal_search: {
      title: 'Universal AI Search',
      actions: [{ label: 'Find me a game' }, { label: 'Find a community room' }, { label: 'Find a match to join' }],
    },
    coach: {
      title: 'Petros AI / AI Coach',
      actions: [{ label: 'Build me a practice plan' }, { label: 'How do I improve my aim?' }, { label: 'Review my last match' }],
    },
    social: {
      title: 'Social AI',
      actions: [{ label: 'Draft a lounge post' }, { label: 'Which rooms fit me?' }, { label: 'Check a message for spam' }],
    },
    arena: {
      title: 'Arena AI',
      actions: [{ label: 'Which match fits me?' }, { label: 'Analyse my recent results' }, { label: 'Check for unusual patterns' }],
    },
    console: {
      title: 'Console AI',
      actions: [{ label: 'Recommend a console game' }, { label: 'Explain this console' }, { label: 'Coach me in this game' }],
    },
    game_sub: {
      title: 'Game Sub AI',
      actions: [{ label: 'Explain this line' }, { label: 'Give a natural translation' }, { label: 'Give me a hint' }],
    },
    profile: {
      title: 'Profile AI',
      actions: [{ label: 'Give me a profile insight' }, { label: 'Which game should I try next?' }, { label: 'Which room fits my style?' }],
    },
    finance: {
      title: 'Economy OS AI',
      actions: [{ label: 'Explain my wallet data' }, { label: 'How can I earn on AIGAMERIA?' }, { label: 'Give me an economy health check' }],
    },
    creator: {
      title: 'Creator & Marketing AI',
      actions: [{ label: 'Give me content ideas' }, { label: 'Plan a campaign' }, { label: 'Suggest a growth experiment' }],
    },
  };
  var FEATURE_ORDER = ['universal_search', 'coach', 'social', 'arena', 'console', 'game_sub', 'profile', 'finance', 'creator'];
  var featureCache = [];
  var featurePromise = null;
  var state = { context: {}, open: false, busy: false, feature: '', panel: null, shadow: null, messages: [] };

  function inferFeature() {
    var path = String(location.pathname || '/');
    var query = String(location.search || '');
    if (path.indexOf('/social') === 0) return 'social';
    if (path.indexOf('/game-sub') === 0) return 'game_sub';
    if (path.indexOf('/arena') === 0) return 'arena';
    if (path.indexOf('/ai/console') === 0) return 'console';
    if (path.indexOf('/account') === 0 || query.indexOf('account=1') >= 0) return 'profile';
    return 'universal_search';
  }

  function sessionId() {
    try {
      var existing = localStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      var fresh = 'web-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(SESSION_KEY, fresh);
      return fresh;
    } catch (error) {
      return 'web-ephemeral';
    }
  }

  function storedProfile() {
    try {
      var raw = localStorage.getItem('aigameria.user');
      if (!raw) return null;
      var user = JSON.parse(raw);
      if (!user || typeof user !== 'object') return null;
      var username = String(user.username || '');
      var profile = {
        name: String(user.display_name || username.split('@')[0] || '').slice(0, 80),
        handle: username.split('@')[0].slice(0, 60),
        rank: String(user.rank_tier || '').slice(0, 40),
      };
      if (!profile.name && !profile.handle && !profile.rank) return null;
      return profile;
    } catch (error) {
      return null;
    }
  }

  function baseContext() {
    var ctx = {
      page: String(location.pathname || '/').slice(0, 160),
      title: String(document.title || '').slice(0, 140),
      locale: String((navigator.language || 'en')).slice(0, 16),
      time: new Date().toISOString(),
    };
    try {
      var params = new URLSearchParams(location.search || '');
      ['game', 'name', 'q', 'console', 'platform'].forEach(function (key) {
        var value = params.get(key);
        if (value) ctx[key] = String(value).slice(0, 120);
      });
    } catch (error) { /* no query params */ }
    var profile = storedProfile();
    if (profile) ctx.profile = profile;
    var pageContext = null;
    try {
      pageContext = typeof window.AIGAMERIA_AI_CONTEXT === 'function' ? window.AIGAMERIA_AI_CONTEXT() : window.AIGAMERIA_AI_CONTEXT;
    } catch (error) { pageContext = null; }
    if (pageContext && typeof pageContext === 'object') {
      Object.keys(pageContext).forEach(function (key) { ctx[key] = pageContext[key]; });
    }
    var runtime = null;
    try {
      runtime = typeof window.AIGAMERIA_AI_PAGE_CONTEXT === 'function' ? window.AIGAMERIA_AI_PAGE_CONTEXT() : window.AIGAMERIA_AI_PAGE_CONTEXT;
    } catch (error) { runtime = null; }
    if (runtime && typeof runtime === 'object') {
      Object.keys(runtime).forEach(function (key) { ctx[key] = runtime[key]; });
    }
    Object.keys(state.context).forEach(function (key) { ctx[key] = state.context[key]; });
    return ctx;
  }

  function errorFrom(response, body) {
    var error = new Error((body && (body.message || body.detail)) || ('The AI core answered ' + response.status + '.'));
    error.status = response.status;
    error.code = (body && body.error) || 'request_failed';
    return error;
  }

  function ask(options) {
    options = options || {};
    var body = {
      message: String(options.message || ''),
      feature: options.feature || undefined,
      context: Object.assign({}, baseContext(), options.context || {}),
      session_id: options.session_id || sessionId(),
      history: (options.history || []).slice(-8),
    };
    if (options.temperature != null) body.temperature = options.temperature;
    if (options.max_tokens != null) body.max_tokens = options.max_tokens;
    return fetch(BASE + '/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (payload) {
        if (!response.ok || payload.ok === false) throw errorFrom(response, payload);
        return payload;
      });
    });
  }

  function parseSseBlock(block, handlers) {
    var name = 'message';
    var dataLines = [];
    block.split(/\r?\n/).forEach(function (line) {
      if (line.indexOf('event:') === 0) name = line.slice(6).trim();
      else if (line.indexOf('data:') === 0) dataLines.push(line.slice(5).trim());
    });
    if (!dataLines.length) return;
    var raw = dataLines.join('\n');
    var payload = null;
    try { payload = JSON.parse(raw); } catch (error) { payload = { text: raw }; }
    if (name === 'meta' && handlers.onMeta) handlers.onMeta(payload);
    else if (name === 'token' && handlers.onToken) handlers.onToken(String(payload.text || ''));
    else if (name === 'done' && handlers.onDone) handlers.onDone(payload);
    else if (name === 'error' && handlers.onError) handlers.onError(payload);
  }

  function stream(options, handlers) {
    handlers = handlers || {};
    options = options || {};
    var body = {
      message: String(options.message || ''),
      feature: options.feature || undefined,
      context: Object.assign({}, baseContext(), options.context || {}),
      session_id: options.session_id || sessionId(),
      history: (options.history || []).slice(-8),
      stream: true,
    };
    var hadToken = false;
    function fallback() {
      if (typeof handlers.onMeta === 'function') handlers.onMeta({ feature: options.feature || '', fallback: true });
      return ask(options).then(function (payload) {
        if (handlers.onToken) handlers.onToken(String(payload.answer || ''));
        if (handlers.onDone) handlers.onDone(payload);
        return payload;
      }).catch(function (error) {
        if (handlers.onError) handlers.onError({ code: error.code || 'request_failed', message: error.message });
      });
    }
    return fetch(BASE + '/stream', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
      body: JSON.stringify(body),
    }).then(function (response) {
      if (!response.ok || !response.body || !response.body.getReader) return fallback();
      var reader = response.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buffer = '';
      var failed = false;
      function pump() {
        return reader.read().then(function (chunk) {
          if (chunk.done) {
            if (buffer.trim()) parseSseBlock(buffer, {
              onMeta: handlers.onMeta,
              onToken: function (text) { hadToken = true; if (handlers.onToken) handlers.onToken(text); },
              onDone: handlers.onDone,
              onError: function (err) { failed = true; if (handlers.onError) handlers.onError(err); },
            });
            return null;
          }
          buffer += decoder.decode(chunk.value, { stream: true });
          var parts = buffer.split(/\r?\n\r?\n/);
          buffer = parts.pop() || '';
          parts.forEach(function (part) {
            parseSseBlock(part, {
              onMeta: handlers.onMeta,
              onToken: function (text) { hadToken = true; if (handlers.onToken) handlers.onToken(text); },
              onDone: handlers.onDone,
              onError: function (err) { failed = true; if (handlers.onError) handlers.onError(err); },
            });
          });
          return pump();
        });
      }
      return pump().catch(function (error) {
        if (hadToken) {
          if (handlers.onError) handlers.onError({ code: 'stream_interrupted', message: error.message || 'The stream was interrupted.' });
          return null;
        }
        return fallback();
      });
    }).catch(function () { return fallback(); });
  }

  function loadFeatures() {
    if (featurePromise) return featurePromise;
    featurePromise = fetch(BASE + '/features', { headers: { accept: 'application/json' } })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (body) {
        if (body && Array.isArray(body.features) && body.features.length) featureCache = body.features;
        else featureCache = FEATURE_ORDER.map(function (id) { return Object.assign({ id: id, enabled: true }, FEATURE_FALLBACK[id]); });
        return featureCache;
      })
      .catch(function () {
        featureCache = FEATURE_ORDER.map(function (id) { return Object.assign({ id: id, enabled: true }, FEATURE_FALLBACK[id]); });
        return featureCache;
      });
    return featurePromise;
  }

  function featureInfo(id) {
    var found = null;
    featureCache.forEach(function (item) { if (item.id === id) found = item; });
    if (found) return found;
    var fallback = FEATURE_FALLBACK[id] || { title: id, actions: [] };
    return { id: id, title: fallback.title, actions: fallback.actions, enabled: true };
  }

  // ------------------------------------------------------------------ dock UI
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.orb{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:8px;padding:11px 15px;border-radius:999px;border:1px solid rgba(150,220,255,.42);background:linear-gradient(180deg,rgba(14,32,48,.92),rgba(5,12,22,.94));color:#dff6ff;font:600 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:0 12px 32px rgba(0,0,0,.55),0 0 22px rgba(60,190,255,.18),inset 0 1px 0 rgba(255,255,255,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}',
    '.orb:hover{transform:translateY(-2px);border-color:rgba(160,235,255,.8);box-shadow:0 16px 36px rgba(0,0,0,.6),0 0 30px rgba(60,190,255,.34),inset 0 1px 0 rgba(255,255,255,.18)}',
    '.orb:focus-visible{outline:2px solid #8fe3ff;outline-offset:3px}',
    '.orb svg{width:18px;height:18px;flex:none}',
    '.orb[hidden]{display:none}',
    '.dock-bottom .orb{bottom:max(92px,calc(84px + env(safe-area-inset-bottom)))}',
    '.panel{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(74px,calc(64px + env(safe-area-inset-bottom)));z-index:2147483100;width:min(392px,calc(100vw - 24px));height:min(610px,calc(100vh - 96px));display:flex;flex-direction:column;overflow:hidden;border-radius:22px;border:1px solid rgba(150,220,255,.32);background:linear-gradient(180deg,rgba(11,21,33,.97),rgba(4,9,16,.98));color:#e9f5ff;font:14px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.7),0 0 40px rgba(50,170,255,.14),inset 0 1px 0 rgba(255,255,255,.1);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}',
    '.panel[hidden]{display:none}',
    '.head{display:flex;align-items:center;gap:10px;padding:13px 14px;border-bottom:1px solid rgba(160,220,255,.14);background:linear-gradient(180deg,rgba(22,42,62,.7),rgba(10,20,32,.3))}',
    '.mark{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 45% 40%,rgba(160,240,255,.95),rgba(40,140,220,.35) 52%,rgba(4,12,22,0) 74%);box-shadow:0 0 18px rgba(70,200,255,.4);flex:none}',
    '.mark svg{width:17px;height:17px}',
    '.title{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}',
    '.title b{font-size:13px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}',
    '.title span{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(180,220,245,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.iconbtn{width:32px;height:32px;border-radius:10px;border:1px solid rgba(160,220,255,.18);background:rgba(255,255,255,.04);color:#cfeaff;cursor:pointer;font-size:16px;line-height:1}',
    '.iconbtn:focus-visible{outline:2px solid #8fe3ff}',
    '.fbar{display:flex;align-items:center;gap:8px;padding:9px 14px;border-bottom:1px solid rgba(160,220,255,.1)}',
    '.fbar label{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:rgba(180,220,245,.55)}',
    '.fbar select{flex:1;min-width:0;background:rgba(8,18,30,.9);color:#e9f5ff;border:1px solid rgba(150,220,255,.25);border-radius:10px;padding:7px 9px;font:inherit;font-size:12px}',
    '.msgs{flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}',
    '.msg{max-width:92%;padding:10px 12px;border-radius:15px;font-size:13.5px;word-break:break-word}',
    '.msg.user{align-self:flex-end;background:linear-gradient(180deg,rgba(60,170,235,.28),rgba(30,100,160,.24));border:1px solid rgba(150,220,255,.28)}',
    '.msg.ai{align-self:flex-start;background:rgba(255,255,255,.045);border:1px solid rgba(160,220,255,.14)}',
    '.msg.error{align-self:flex-start;background:rgba(255,110,110,.1);border:1px solid rgba(255,140,140,.35);color:#ffdada}',
    '.msg p{margin:0 0 7px}.msg p:last-child{margin-bottom:0}',
    '.msg h1,.msg h2,.msg h3,.msg h4{margin:0 0 6px;font-size:13.5px;letter-spacing:.02em}',
    '.msg ul,.msg ol{margin:0 0 7px;padding-left:19px}',
    '.msg li{margin:2px 0}',
    '.msg code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;background:rgba(130,200,255,.12);padding:1px 5px;border-radius:5px}',
    '.msg a{color:#8fe3ff;text-decoration:underline;text-underline-offset:2px}',
    '.meta{font-size:10.5px;color:rgba(180,220,245,.5);margin-top:7px;letter-spacing:.02em}',
    '.nav{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.nav a{display:inline-flex;align-items:center;padding:5px 9px;border-radius:999px;border:1px solid rgba(150,220,255,.28);background:rgba(80,170,235,.12);color:#c9f0ff;text-decoration:none;font-size:11.5px}',
    '.nav a:hover{background:rgba(80,170,235,.24)}',
    '.quick{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 2px;border-top:1px solid rgba(160,220,255,.1);scrollbar-width:none}',
    '.quick::-webkit-scrollbar{display:none}',
    '.quick button{flex:none;padding:6px 10px;border-radius:999px;border:1px solid rgba(150,220,255,.22);background:rgba(255,255,255,.035);color:#cdeaff;font:inherit;font-size:11.5px;cursor:pointer;white-space:nowrap}',
    '.quick button:hover{background:rgba(80,170,235,.16)}',
    '.form{display:flex;align-items:flex-end;gap:8px;padding:10px 12px 12px}',
    '.form textarea{flex:1;min-height:42px;max-height:118px;resize:none;padding:10px 12px;border-radius:14px;border:1px solid rgba(150,220,255,.24);background:rgba(5,12,22,.85);color:#e9f5ff;font:inherit;font-size:13.5px;outline:none}',
    '.form textarea:focus{border-color:rgba(150,230,255,.7);box-shadow:0 0 0 3px rgba(70,180,255,.12)}',
    '.send{width:42px;height:42px;flex:none;border-radius:13px;border:1px solid rgba(150,230,255,.5);background:linear-gradient(180deg,rgba(76,186,245,.85),rgba(36,118,176,.9));color:#04121f;font-weight:800;cursor:pointer;display:grid;place-items:center}',
    '.send:disabled{opacity:.45;cursor:default}',
    '.send svg{width:18px;height:18px}',
    '.foot{display:flex;justify-content:space-between;gap:8px;padding:0 14px 9px;font-size:10px;color:rgba(180,220,245,.4);letter-spacing:.05em}',
    '.typing{display:inline-flex;gap:4px;align-items:center;height:16px}.typing i{width:5px;height:5px;border-radius:50%;background:#9fe6ff;animation:dot 1.1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}',
    '@media (max-width:560px){.panel{left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));width:auto;height:min(74vh,620px);border-radius:18px}.orb span{display:none}.orb{padding:12px}.dock-bottom .orb{bottom:max(86px,calc(78px + env(safe-area-inset-bottom)))}.orb{right:max(12px,env(safe-area-inset-right))}}',
    '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}',
  ].join('\n');

  var ORB_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9z"/><path d="M18.7 16.3 19.5 19l2.7.8-2.7.8-.8 2.7"/></svg>';
  var SEND_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 20 4.5l-7.4 15.3-1.9-6.4z"/><path d="m10.7 13.4 9.3-8.9"/></svg>';

  function escapeHtml(text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function inline(text) {
    var out = escapeHtml(text);
    out = out.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return out;
  }

  function renderMarkdown(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var html = '';
    var list = '';
    function closeList() {
      if (list) { html += '</' + list + '>'; list = ''; }
    }
    lines.forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) { closeList(); return; }
      var heading = trimmed.match(/^#{1,4}\s+(.*)$/);
      if (heading) { closeList(); html += '<h4>' + inline(heading[1]) + '</h4>'; return; }
      var bullet = trimmed.match(/^[-*•]\s+(.*)$/);
      if (bullet) {
        if (list !== 'ul') { closeList(); list = 'ul'; html += '<ul>'; }
        html += '<li>' + inline(bullet[1]) + '</li>';
        return;
      }
      var number = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (number) {
        if (list !== 'ol') { closeList(); list = 'ol'; html += '<ol>'; }
        html += '<li>' + inline(number[1]) + '</li>';
        return;
      }
      closeList();
      html += '<p>' + inline(trimmed) + '</p>';
    });
    closeList();
    return html || '<p></p>';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function buildDock() {
    if (state.panel) return state.panel;
    var host = document.getElementById('aigameria-ai-dock');
    if (!host) {
      host = document.createElement('div');
      host.id = 'aigameria-ai-dock';
      document.body.appendChild(host);
    }
    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);
    var root = document.createElement('div');
    root.className = 'dock';
    if (inferFeature() === 'social' || inferFeature() === 'game_sub' || inferFeature() === 'console') root.className += ' dock-bottom';
    var orb = document.createElement('button');
    orb.type = 'button';
    orb.className = 'orb';
    orb.setAttribute('aria-label', 'Open Petros AI assistant');
    orb.innerHTML = ORB_SVG + '<span>Petros AI</span>';
    root.appendChild(orb);

    var panel = document.createElement('section');
    panel.className = 'panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Petros AI assistant');
    panel.innerHTML = [
      '<header class="head">',
      '  <span class="mark">' + ORB_SVG + '</span>',
      '  <span class="title"><b>Petros AI</b><span id="ai-core-sub">AI Intelligence Core</span></span>',
      '  <button type="button" class="iconbtn" id="ai-close" aria-label="Close Petros AI">×</button>',
      '</header>',
      '<div class="fbar"><label for="ai-feature">Capability</label><select id="ai-feature" aria-label="AI capability"></select></div>',
      '<div class="msgs" id="ai-msgs" role="log" aria-live="polite"></div>',
      '<div class="quick" id="ai-quick"></div>',
      '<form class="form" id="ai-form"><textarea id="ai-input" rows="1" maxlength="4000" placeholder="Ask Petros AI…" aria-label="Message to Petros AI"></textarea><button type="submit" class="send" id="ai-send" aria-label="Send">' + SEND_SVG + '</button></form>',
      '<div class="foot"><span id="ai-status">Ready</span><span>real pool · context aware</span></div>',
    ].join('');
    root.appendChild(panel);
    shadow.appendChild(root);
    state.shadow = shadow;
    state.host = host;
    state.orb = orb;
    state.panel = panel;
    state.msgs = panel.querySelector('#ai-msgs');
    state.input = panel.querySelector('#ai-input');
    state.form = panel.querySelector('#ai-form');
    state.select = panel.querySelector('#ai-feature');
    state.quick = panel.querySelector('#ai-quick');
    state.status = panel.querySelector('#ai-status');
    state.send = panel.querySelector('#ai-send');

    orb.addEventListener('click', function () { open(); });
    panel.querySelector('#ai-close').addEventListener('click', close);
    state.select.addEventListener('change', function () {
      state.feature = state.select.value;
      renderQuickActions();
      state.input.focus();
    });
    state.input.addEventListener('input', function () {
      state.input.style.height = 'auto';
      state.input.style.height = Math.min(118, Math.max(42, state.input.scrollHeight)) + 'px';
    });
    state.input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        submit();
      }
    });
    state.form.addEventListener('submit', function (event) { event.preventDefault(); submit(); });
    return panel;
  }

  function populateFeatures() {
    if (!state.select) return;
    return loadFeatures().then(function (features) {
      var current = state.feature || inferFeature();
      var options = features.filter(function (item) { return item.enabled !== false; });
      if (!options.length) options = Object.keys(FEATURE_FALLBACK).map(function (id) { return Object.assign({ id: id }, FEATURE_FALLBACK[id]); });
      state.select.innerHTML = '';
      options.forEach(function (item) {
        var option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.title || (FEATURE_FALLBACK[item.id] && FEATURE_FALLBACK[item.id].title) || item.id;
        state.select.appendChild(option);
      });
      var known = options.some(function (item) { return item.id === current; });
      state.feature = known ? current : options[0].id;
      state.select.value = state.feature;
      renderQuickActions();
    });
  }

  function renderQuickActions() {
    if (!state.quick) return;
    state.quick.innerHTML = '';
    var info = featureInfo(state.feature);
    var actions = (info && info.actions) || [];
    actions.slice(0, 4).forEach(function (action) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = action.label || action.id || 'Ask';
      button.addEventListener('click', function () {
        state.input.value = action.label || action.id || '';
        submit();
      });
      state.quick.appendChild(button);
    });
  }

  function scrollToEnd() {
    if (state.msgs) state.msgs.scrollTop = state.msgs.scrollHeight;
  }

  function addBubble(role, text) {
    if (!state.msgs) return null;
    var bubble = el('div', 'msg ' + role);
    if (role === 'ai') bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    else bubble.textContent = text;
    state.msgs.appendChild(bubble);
    scrollToEnd();
    return bubble;
  }

  function setBubble(bubble, text, meta, navigation) {
    if (!bubble) return;
    bubble.innerHTML = renderMarkdown(text);
    if (meta) {
      var metaEl = el('div', 'meta', meta);
      bubble.appendChild(metaEl);
    }
    if (navigation && navigation.length) {
      var nav = el('div', 'nav');
      navigation.forEach(function (item) {
        if (!item || !item.href || !item.label) return;
        var link = document.createElement('a');
        link.href = item.href;
        link.textContent = item.label;
        nav.appendChild(link);
      });
      if (nav.childNodes.length) bubble.appendChild(nav);
    }
    scrollToEnd();
  }

  function setBusy(busy) {
    state.busy = busy;
    if (state.send) state.send.disabled = busy;
    if (state.status) state.status.textContent = busy ? 'Petros AI is thinking…' : 'Ready';
  }

  function submit() {
    if (!state || !state.input || state.busy) return;
    var message = String(state.input.value || '').trim();
    if (!message) return;
    state.input.value = '';
    state.input.style.height = '42px';
    addBubble('user', message);
    var history = state.messages.slice(-6);
    state.messages.push({ role: 'user', content: message });
    var bubble = addBubble('ai', '');
    setBusy(true);
    var accumulated = '';
    var metaInfo = null;
    var navigation = null;
    var throttled = false;
    function paint() {
      if (throttled) return;
      throttled = true;
      requestAnimationFrame(function () {
        throttled = false;
        if (accumulated) bubble.innerHTML = renderMarkdown(accumulated);
      });
    }
    stream({ message: message, feature: state.feature, context: {}, history: history }, {
      onMeta: function (meta) {
        metaInfo = meta;
        if (meta && meta.feature && state.select) state.select.value = meta.feature;
      },
      onToken: function (text) {
        accumulated += text;
        paint();
      },
      onDone: function (done) {
        setBusy(false);
        var finalText = accumulated || 'No answer was returned.';
        var meta = '';
        if (done) {
          navigation = done.navigation || (metaInfo && metaInfo.navigation) || [];
          meta = [done.feature_title || (metaInfo && metaInfo.feature_title) || state.feature, done.model || '', done.latency_ms ? Math.round(done.latency_ms) + ' ms' : ''].filter(Boolean).join(' · ');
        }
        setBubble(bubble, finalText, meta, navigation);
        state.messages.push({ role: 'assistant', content: finalText });
        if (state.messages.length > 12) state.messages = state.messages.slice(-12);
      },
      onError: function (error) {
        setBusy(false);
        bubble.className = 'msg error';
        bubble.textContent = (error && error.message) || 'The AI core could not answer. Please try again.';
        scrollToEnd();
      },
    });
  }

  function open(options) {
    buildDock();
    if (options && options.feature && FEATURE_FALLBACK[options.feature]) state.feature = options.feature;
    state.panel.hidden = false;
    state.orb.hidden = true;
    state.open = true;
    populateFeatures().then(function () {
      if (options && options.message) {
        state.input.value = String(options.message);
        submit();
      } else {
        state.input.focus();
      }
    });
  }

  function close() {
    if (!state.panel) return;
    state.panel.hidden = true;
    if (state.orb) state.orb.hidden = false;
    state.open = false;
  }

  function toggle() { if (state.open) close(); else open(); }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && state.open) close();
  });

  function mountDock() {
    if (!document.body) return;
    var html = document.documentElement;
    if ((html.dataset && html.dataset.aiDock === 'off') || (document.body.dataset && document.body.dataset.aiDock === 'off')) return;
    if (/^\/ai\/?(index\.html)?$/.test(location.pathname)) return;
    state.feature = inferFeature();
    buildDock();
    populateFeatures();
  }

  window.AigameriaAI = {
    ask: ask,
    stream: stream,
    search: function (query, context) {
      return ask({ feature: 'universal_search', message: String(query || ''), context: context || {} });
    },
    features: loadFeatures,
    setContext: function (patch) {
      if (!patch || typeof patch !== 'object') return;
      Object.keys(patch).forEach(function (key) { state.context[key] = patch[key]; });
    },
    getContext: baseContext,
    open: open,
    close: close,
    toggle: toggle,
    inferFeature: inferFeature,
    version: '1.0',
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountDock);
  else mountDock();
})();
