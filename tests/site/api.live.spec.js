// The backend contract, read live from aigameria.com.
//
// Every test here is read-only against production, or a validation request
// that is rejected before anything is written. The answers are checked for
// their real shape, not for a hard-coded content count that may grow.

const { test, expect } = require('@playwright/test');
const { getJson, postJson } = require('./helpers.live');

test.describe('the live backend contracts', () => {
  test('the games archive answers with the complete live list', async ({ request }) => {
    const answer = await getJson(request, '/api/v1/games');
    expect(answer.status, answer.text.slice(0, 300)).toBe(200);
    expect(answer.contentType).toContain('application/json');
    expect(answer.body).toBeTruthy();
    expect(answer.body.success).toBe(true);

    const data = answer.body.data || {};
    expect(Array.isArray(data.games), 'data.games is a list').toBe(true);
    expect(data.games.length, 'the archive has games').toBeGreaterThan(0);
    expect(Number(data.count), 'the count is the list length').toBe(data.games.length);

    const first = data.games[0];
    expect(first.game_id).toBeTruthy();
    expect(first.name).toBeTruthy();
    for (const game of data.games.slice(0, 12)) {
      expect(typeof game.game_id, 'game_id is text').toBe('string');
      expect(typeof game.name, 'name is text').toBe('string');
      expect(game.name.length).toBeGreaterThan(0);
    }
  });

  test('the unified search returns real hits for a real query', async ({ request }) => {
    const answer = await getJson(request, '/api/v1/search?q=war');
    expect(answer.status, answer.text.slice(0, 300)).toBe(200);
    expect(answer.body.success).toBe(true);
    const data = answer.body.data || {};
    expect(String(data.query).toLowerCase()).toBe('war');
    expect(Array.isArray(data.hits), 'data.hits is a list').toBe(true);
    expect(data.hits.length, 'war has hits').toBeGreaterThan(0);
    for (const hit of data.hits.slice(0, 10)) {
      expect(hit.game_id, 'a hit names its game').toBeTruthy();
      expect(hit.title, 'a hit has a readable title').toBeTruthy();
      expect(hit.layer, 'a hit names its layer').toBeTruthy();
    }
  });

  test('social lounges, a lounge history and the open rooms answer honestly', async ({ request }) => {
    const rooms = await getJson(request, '/api/v1/social/rooms');
    expect(rooms.status, rooms.text.slice(0, 300)).toBe(200);
    expect(rooms.body.success).toBe(true);
    const list = rooms.body.data && rooms.body.data.rooms;
    expect(Array.isArray(list), 'data.rooms is a list').toBe(true);
    expect(list.length, 'the social backend has lounges').toBeGreaterThan(0);
    for (const room of list.slice(0, 8)) {
      expect(typeof room.room_id).toBe('string');
      expect(room.room_id.length).toBeGreaterThan(0);
      expect(typeof room.room_name).toBe('string');
    }

    const first = list.find((room) => room.room_id === 'global') || list[0];
    const messages = await getJson(
      request,
      `/api/v1/social/rooms/${encodeURIComponent(first.room_id)}/messages?limit=5`
    );
    expect(messages.status, messages.text.slice(0, 300)).toBe(200);
    expect(messages.body.success).toBe(true);
    const room = messages.body.data && messages.body.data.room;
    expect(room && room.room_id).toBe(first.room_id);
    expect(Array.isArray(messages.body.data.messages), 'messages is a list').toBe(true);
  });

  test('clubs list and, when one exists, its detail and roster answer', async ({ request }) => {
    const clubs = await getJson(request, '/api/v1/clubs');
    expect(clubs.status, clubs.text.slice(0, 300)).toBe(200);
    expect(clubs.body.success).toBe(true);
    const list = clubs.body.data && clubs.body.data.clubs;
    expect(Array.isArray(list), 'data.clubs is a list').toBe(true);

    if (!list.length) {
      expect(Number(clubs.body.data.total || 0)).toBe(0);
      return;
    }

    const club = list[0];
    expect(club.club_id).toBeTruthy();
    expect(club.name).toBeTruthy();
    const detail = await getJson(request, `/api/v1/clubs/${encodeURIComponent(club.club_id)}`);
    expect(detail.status, detail.text.slice(0, 300)).toBe(200);
    expect(detail.body.success).toBe(true);
    const got = detail.body.data && detail.body.data.club;
    expect(got && got.club_id).toBe(club.club_id);
    const members = await getJson(
      request,
      `/api/v1/clubs/${encodeURIComponent(club.club_id)}/members`
    );
    expect(members.status, members.text.slice(0, 300)).toBe(200);
    expect(members.body.success).toBe(true);
    expect(Array.isArray(members.body.data && members.body.data.members), 'members is a list').toBe(
      true
    );
  });

  test('the arena API and the competition adapter both answer with real matches', async ({
    request,
  }) => {
    const arena = await getJson(request, '/api/v1/arena/matches');
    expect(arena.status, arena.text.slice(0, 300)).toBe(200);
    expect(arena.body.success).toBe(true);
    const arenaMatches = arena.body.data && arena.body.data.matches;
    expect(Array.isArray(arenaMatches), 'arena matches is a list').toBe(true);
    for (const match of arenaMatches.slice(0, 6)) {
      expect(match.challenge_id || match.id).toBeTruthy();
      expect(match.title).toBeTruthy();
      expect(match.status).toBeTruthy();
    }

    const adapter = await getJson(request, '/api/v1/competitions');
    expect(adapter.status, adapter.text.slice(0, 300)).toBe(200);
    expect(Array.isArray(adapter.body.matches), 'competitions matches is a list').toBe(true);
    expect(
      adapter.body.matches.length,
      'the adapter carries every API match, and never fewer'
    ).toBeGreaterThanOrEqual(arenaMatches.length);
    for (const match of adapter.body.matches.slice(0, 6)) {
      expect(match.id || match.challenge_id).toBeTruthy();
      expect(match.title).toBeTruthy();
      expect(match.sides && match.sides.a && match.sides.b, 'both sides are present').toBeTruthy();
      expect(match.odds && match.engagement, 'odds and engagement are present').toBeTruthy();
    }

    const majors = await getJson(request, '/api/v1/competitions/majors');
    expect(majors.status, majors.text.slice(0, 300)).toBe(200);
    expect(Array.isArray(majors.body.tournaments), 'majors tournaments is a list').toBe(true);
  });

  test('the storefront lists its real items with prices and totals', async ({ request }) => {
    const answer = await getJson(request, '/api/v1/storefront/items');
    expect(answer.status, answer.text.slice(0, 300)).toBe(200);
    expect(answer.body.success).toBe(true);
    const data = answer.body.data || {};
    expect(Array.isArray(data.items), 'data.items is a list').toBe(true);
    expect(data.items.length, 'the store has items').toBeGreaterThan(0);
    if (data.total != null) expect(Number(data.total)).toBe(data.items.length);
    for (const item of data.items.slice(0, 10)) {
      expect(item.item_id).toBeTruthy();
      expect(item.title).toBeTruthy();
      expect(Number.isFinite(Number(item.price_coins)), 'price_coins is a number').toBe(true);
      expect(typeof item.is_active, 'is_active is boolean').toBe('boolean');
    }
  });

  test('the account API validates without mutating production', async ({ request }) => {
    const session = await getJson(request, '/api/v1/users/session?token=not-a-real-session');
    expect(session.status, session.text.slice(0, 300)).toBe(401);
    expect(session.body && session.body.detail).toBeTruthy();

    const missingSession = await getJson(request, '/api/v1/users/session');
    expect(missingSession.status, missingSession.text.slice(0, 300)).toBe(401);

    const registration = await postJson(request, '/api/v1/users/register-or-session', {});
    expect(registration.status, registration.text.slice(0, 300)).toBe(400);
    expect(registration.body && registration.body.detail).toContain('required');

    const wallet = await getJson(request, '/api/v1/users/wallet');
    expect(wallet.status, wallet.text.slice(0, 300)).toBe(401);
    expect(wallet.body && wallet.body.ok).toBe(false);
    expect(wallet.body && wallet.body.error).toBeTruthy();

    const walletPost = await postJson(request, '/api/v1/users/wallet', {});
    expect(walletPost.status, walletPost.text.slice(0, 300)).toBe(401);
    expect(walletPost.body && walletPost.body.ok).toBe(false);

    const walletToken = await getJson(
      request,
      '/api/v1/users/wallet?token=not-a-real-session'
    );
    expect(walletToken.status, walletToken.text.slice(0, 300)).toBe(401);

    const password = await postJson(request, '/api/v1/users/password', {
      token: 'not-a-real-session',
      current_password: 'wrong-password',
      new_password: 'another-password',
    });
    // The page handles a server without the password route honestly; both a
    // refused session and a missing route are valid non-5xx answers here.
    expect([401, 404], password.text.slice(0, 300)).toContain(password.status);
    expect(password.body).toBeTruthy();
  });

  test('the coach service is healthy, keyless and reachable through the site', async ({
    request,
  }) => {
    const health = await getJson(request, '/aigameria-ai/health');
    expect(health.status, health.text.slice(0, 300)).toBe(200);
    expect(health.body.status).toBe('ok');
    expect(health.body.service).toBe('aigameria-adk-backend');
    expect(Array.isArray(health.body.bridges), 'bridges is a list').toBe(true);
    expect(health.body.bridges.length, 'at least one bridge is listed').toBeGreaterThan(0);
    for (const bridge of health.body.bridges) {
      expect(bridge.name).toBeTruthy();
      expect(bridge.state).toBeTruthy();
    }
    expect(health.body.ai && health.body.ai.primary_bridge, 'the AI primary bridge is named').toBe(
      'petros-api'
    );
    expect(
      health.body.bridges.some((bridge) => bridge.name === 'petros-api'),
      'the Petros API bridge is in the pool'
    ).toBe(true);
    expect(['ok', 'unavailable']).toContain(health.body.redis);

    const root = await getJson(request, '/aigameria-ai/');
    expect(root.status, root.text.slice(0, 300)).toBe(200);
    expect(root.body.service).toBe('aigameria-adk-backend');
    expect(root.body.ask).toBe('/api/v1/ask');
    expect(root.body.health).toBe('/health');
    expect(root.body.specialists).toBe('/api/v1/specialists');

    const specialists = await getJson(request, '/aigameria-ai/api/v1/specialists');
    expect(specialists.status, specialists.text.slice(0, 300)).toBe(200);
    expect(specialists.body.ok).toBe(true);
    expect(Array.isArray(specialists.body.specialists), 'specialists is a list').toBe(true);
    for (const section of ['coach', 'coach_photo', 'game_sub', 'game_sub_interface', 'hub_search', 'account_sub']) {
      const found = specialists.body.specialists.find((item) => item.id === section);
      expect(found, `the ${section} specialist is registered`).toBeTruthy();
      expect(String(found.training || '').length, `the ${section} specialist has training`).toBeGreaterThan(80);
    }

    const models = await getJson(request, '/aigameria-ai/v1/models');
    expect(models.status, models.text.slice(0, 300)).toBe(200);
    expect(Array.isArray(models.body.data), 'models data is a list').toBe(true);
    expect(models.body.data.some((model) => model.id === 'aigameria-router')).toBe(true);

    const diagnostics = await getJson(request, '/aigameria-ai/api/v1/diagnostics');
    expect(diagnostics.status, diagnostics.text.slice(0, 300)).toBe(200);
    expect(Array.isArray(diagnostics.body.events), 'diagnostics events is a list').toBe(true);

    const audit = await getJson(request, '/aigameria-ai/api/v1/audit/code');
    expect(audit.status, audit.text.slice(0, 300)).toBe(200);
    expect(audit.body.zero_cost).toBe(true);
    expect(audit.body.keyless).toBe(true);
    expect(Array.isArray(audit.body.findings), 'audit findings is a list').toBe(true);
  });

  test('the coach greeting answers itself in English and Persian, without upstream search', async ({
    request,
  }) => {
    const english = await postJson(request, '/aigameria-ai/api/v1/ask', { question: 'hello' });
    expect(english.status, english.text.slice(0, 300)).toBe(200);
    expect(english.body.ok).toBe(true);
    expect(english.body.answer_language).toBe('en');
    expect(english.body.markdown).toContain("Aigameria's gaming coach");
    expect(english.body.structured && english.body.structured.language).toBe('en');
    expect(Number(english.body.elapsed_ms), 'the greeting is fast').toBeLessThan(10_000);

    const persian = await postJson(request, '/aigameria-ai/api/v1/ask', { question: 'سلام' });
    expect(persian.status, persian.text.slice(0, 300)).toBe(200);
    expect(persian.body.ok).toBe(true);
    expect(persian.body.answer_language).toBe('fa');
    expect(persian.body.markdown).toMatch(/[\u0600-\u06FF]/);
    expect(persian.body.structured && persian.body.structured.language).toBe('fa');

    const viaSite = await postJson(request, '/api/v1/ask', { question: 'hello' });
    expect(viaSite.status, viaSite.text.slice(0, 300)).toBe(200);
    expect(viaSite.body.ok).toBe(true);
    expect(viaSite.body.markdown).toContain("Aigameria's gaming coach");

    const missing = await postJson(request, '/aigameria-ai/api/v1/ask', {});
    expect(missing.status, missing.text.slice(0, 300)).toBe(422);
  });

  test('speech planning, voice validation and the real audio answer behave', async ({
    request,
  }) => {
    const plan = await postJson(request, '/aigameria-ai/api/v1/speak', {
      text: 'hello coach',
      language: 'en',
    });
    expect(plan.status, plan.text.slice(0, 300)).toBe(200);
    expect(plan.body.ok).toBe(true);
    expect(plan.body.language).toBe('en');
    expect(plan.body.text).toBe('hello coach');
    expect(plan.body.voice && plan.body.voice.locale).toBe('en-US');
    expect(plan.body.genre).toBeTruthy();

    const emptySpeak = await postJson(request, '/aigameria-ai/api/v1/speak', {});
    expect(emptySpeak.status, emptySpeak.text.slice(0, 300)).toBe(422);

    const emptySay = await postJson(request, '/aigameria-ai/api/v1/say', {});
    expect(emptySay.status, emptySay.text.slice(0, 300)).toBe(422);

    const emptyVoice = await request.post('/aigameria-ai/api/v1/voice', {
      headers: { accept: 'application/json' },
      failOnStatusCode: false,
    });
    expect(emptyVoice.status(), 'an empty recording is rejected cleanly').toBe(400);
    const voiceBody = await emptyVoice.json();
    expect(voiceBody.detail).toContain('recording');

    const audio = await request.post('/api/v1/say', {
      data: { text: 'hello', language: 'en' },
      headers: { accept: 'audio/mpeg' },
      failOnStatusCode: false,
      timeout: 45_000,
    });
    const bytes = await audio.body();
    expect(audio.status(), `audio status ${audio.status()}`).toBe(200);
    expect(audio.headers()['content-type'] || '').toContain('audio/mpeg');
    expect(bytes.length, 'the spoken audio is real bytes').toBeGreaterThan(1000);
  });

  test('every deployed script, stylesheet, film and catalog is served with its real type', async ({
    request,
  }) => {
    const pages = [
      { path: '/', type: 'text/html', includes: 'rooms.js' },
      { path: '/ai/', type: 'text/html', includes: 'src/main.js' },
      { path: '/ai/console.html', type: 'text/html', includes: 'console-themes/app.js' },
      { path: '/ai/console-tv.html', type: 'text/html', includes: 'tv-pick' },
      { path: '/ai/sound-lab.html', type: 'text/html', includes: 'id="consoles"' },
      { path: '/coach/', type: 'text/html', includes: '' },
      { path: '/social/', type: 'text/html', includes: 'id="dock"' },
      { path: '/level/index.html', type: 'text/html', includes: 'three.min.js' },
    ];
    for (const page of pages) {
      const answer = await getJson(request, page.path);
      expect(answer.status, `${page.path}: ${answer.text.slice(0, 200)}`).toBe(200);
      expect(answer.contentType, `${page.path} is HTML`).toContain('text/html');
      if (page.includes) expect(answer.text, `${page.path} carries ${page.includes}`).toContain(page.includes);
    }

    const scripts = [
      { path: '/js/app.js', includes: 'openGlobalSearch' },
      { path: '/js/rooms.js', includes: 'AIGAMERIA.stage' },
      { path: '/js/agc.js', includes: 'agc' },
      { path: '/js/account.js', includes: 'walletRead' },
      { path: '/js/coach-room.js', includes: 'AigameriaRoom' },
      { path: '/sw.js', includes: 'CACHE_NAME' },
      { path: '/social/app.js', includes: '/social/rooms' },
      { path: '/ai/src/main.js', includes: 'ChatClient' },
      { path: '/level/three.min.js', includes: 'THREE' },
    ];
    for (const script of scripts) {
      const answer = await getJson(request, script.path);
      expect(answer.status, `${script.path}: ${answer.text.slice(0, 200)}`).toBe(200);
      expect(answer.contentType, `${script.path} is JavaScript`).toMatch(/javascript/i);
      expect(answer.text.length, `${script.path} is not empty`).toBeGreaterThan(200);
      expect(answer.text, `${script.path} carries ${script.includes}`).toContain(script.includes);
    }

    const styles = [
      { path: '/css/hub.css', includes: '.cta' },
      { path: '/css/rooms.css', includes: 'mod-tilt' },
      { path: '/css/rooms.css', includes: 'social-hub.gif' },
      { path: '/css/agc.css', includes: 'agc' },
      { path: '/css/coach-room.css', includes: '.coach-drawer' },
      { path: '/social/app.css', includes: 'dock' },
      { path: '/ai/src/styles.css', includes: '' },
    ];
    for (const style of styles) {
      const answer = await getJson(request, style.path);
      expect(answer.status, `${style.path}: ${answer.text.slice(0, 200)}`).toBe(200);
      expect(answer.contentType, `${style.path} is CSS`).toContain('text/css');
      expect(answer.text.length, `${style.path} is not empty`).toBeGreaterThan(200);
      if (style.includes) expect(answer.text, `${style.path} carries ${style.includes}`).toContain(style.includes);
    }

    const manifest = await getJson(request, '/manifest.json');
    expect(manifest.status).toBe(200);
    expect(manifest.body && manifest.body.name).toBe('AIGAMERIA');

    const catalog = await getJson(request, '/ai/console-catalog/catalog.json');
    expect(catalog.status, catalog.text.slice(0, 200)).toBe(200);
    expect(Array.isArray(catalog.body.consoles), 'catalog consoles is a list').toBe(true);
    expect(catalog.body.consoles.length, 'the catalog carries many consoles').toBeGreaterThan(50);
    expect(catalog.body.consoles.some((entry) => entry.id === 'ps5')).toBe(true);
    expect(Array.isArray(catalog.body.families), 'catalog families is a list').toBe(true);

    const films = await getJson(request, '/ai/console-boot/videos/manifest.json');
    expect(films.status, films.text.slice(0, 200)).toBe(200);
    expect(films.body && films.body.films && Object.keys(films.body.films).length).toBeGreaterThan(0);
    expect(films.body.generalIntro && films.body.generalIntro.ranges, 'the intro ranges exist').toBeTruthy();

    for (const film of ['/media/sport-bg.mp4', '/media/story-bg.mp4']) {
      const answer = await request.get(film, {
        headers: { range: 'bytes=0-1023' },
        failOnStatusCode: false,
      });
      expect([200, 206], `${film} is served`).toContain(answer.status());
      expect(answer.headers()['content-type'] || '').toContain('video/mp4');
      const bytes = await answer.body();
      expect(bytes.length, `${film} streams real bytes`).toBeGreaterThan(0);
    }

    const socialGif = await request.get('/media/social-hub.gif', { failOnStatusCode: false });
    expect(socialGif.status(), 'the Social room GIF is served').toBe(200);
    expect(socialGif.headers()['content-type'] || '').toContain('image/gif');
    const gifBytes = await socialGif.body();
    expect(gifBytes.length, 'the Social room GIF has real image bytes').toBeGreaterThan(1000);
  });
});
