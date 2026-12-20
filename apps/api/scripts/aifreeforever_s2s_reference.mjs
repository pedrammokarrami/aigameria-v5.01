// Reference implementation of the AIGAMERIA service route for
// aifreeforever.com (Astro endpoint at src/pages/api/internal/aigameria/answer.js).
//
// Add this file beside the site's own chat route. The visitor's Turnstile and
// email gate are not touched: this route only answers a signed request from the
// coach, and the ordinary pages keep working as they are.
//
// Environment on aifreeforever.com:
//   AIFREE_SERVICE_SECRET        the shared secret (also on the coach as
//                                 AIGAMERIA_AIFREE_S2S_SECRET)
//   AIFREE_SERVICE_RATE           requests a minute per client (default 30)
//
// The site's own "answer one question" function is called here (answerModel
// below): point it at the same function the chat page's route already calls,
// with the page's human check skipped because the service signature has
// already been checked.

import crypto from 'node:crypto';

const SECRET = () => (process.env.AIFREE_SERVICE_SECRET || '').trim();
const RATE = () => Math.max(1, Number(process.env.AIFREE_SERVICE_RATE || 30));
const WINDOW_MS = 300_000; // a signature is good for five minutes
const hits = new Map();
const seen = new Map(); // a signed body works once inside its window

function sign(secret, timestamp, body) {
  return crypto.createHmac('sha256', secret).update(timestamp).update('.').update(body).digest('hex');
}

function allowed(client) {
  const now = Date.now();
  const list = (hits.get(client) || []).filter((at) => now - at < 60_000);
  if (list.length >= RATE()) {
    hits.set(client, list);
    return Math.max(1, Math.ceil((60_000 - (now - list[0])) / 1000));
  }
  list.push(now);
  hits.set(client, list);
  return 0;
}

function unauthorized() {
  return new Response(JSON.stringify({ error: 'unauthorized' }), {
    status: 401,
    headers: { 'content-type': 'application/json' },
  });
}

export async function POST({ request }) {
  const secret = SECRET();
  if (!secret) {
    return new Response(JSON.stringify({ error: 'the service route is not configured' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    });
  }
  // Check the signature over the exact bytes of the body, before JSON.parse.
  const raw = Buffer.from(await request.arrayBuffer());
  const timestamp = String(request.headers.get('x-aigameria-timestamp') || '');
  const signature = String(request.headers.get('x-aigameria-signature') || '');
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!timestamp || !signature || !Number.isFinite(age) || age > WINDOW_MS / 1000) {
    return unauthorized();
  }
  const expected = Buffer.from(sign(secret, timestamp, raw), 'utf8');
  const given = Buffer.from(signature.trim(), 'utf8');
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    return unauthorized();
  }
  // The same signed body again inside its window is a replay.
  const now = Date.now();
  for (const [key, until] of seen) if (until <= now) seen.delete(key);
  if (seen.has(signature)) return unauthorized();
  const client = String(request.headers.get('x-aigameria-client') || 'aigameria').slice(0, 40);
  const retryAfter = allowed(client);
  if (retryAfter) {
    return new Response(JSON.stringify({ error: 'rate limit' }), {
      status: 429,
      headers: { 'content-type': 'application/json', 'retry-after': String(retryAfter) },
    });
  }
  seen.set(signature, Number(timestamp) * 1000 + WINDOW_MS);

  // Never log the signature, the headers or file.data.
  let body;
  try {
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    return new Response(JSON.stringify({ error: 'invalid json' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }
  if (!body || typeof body !== 'object' || (!body.question && !body.file)) {
    return new Response(JSON.stringify({ error: 'a question or a photo is required' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  // Call the site's own model with the same question and photo the chat route
  // takes. No email gate and no Turnstile are consulted on this path, and the
  // answer must be the model's answer, not a human-check body.
  try {
    const answer = await answerModel(body); // <- the site's existing model call
    const text = typeof answer === 'string' ? answer : String(answer?.answer || '');
    if (!text) {
      return new Response(JSON.stringify({ error: 'the model did not answer' }), {
        status: 503,
        headers: { 'content-type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ answer: text }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  } catch (error) {
    console.error(`service route: model unavailable (${error?.message || error})`);
    return new Response(JSON.stringify({ error: 'the model did not answer' }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    });
  }
}
