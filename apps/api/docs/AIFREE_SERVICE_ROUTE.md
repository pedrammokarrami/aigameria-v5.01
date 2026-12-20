# The AIGAMERIA service route for AIFreeForever

The coach needs permanent vision: a screenshot sent from `aigameria.com/ai/`
must reach a model and come back as an answer, without the visitor having to
pass a CAPTCHA or connect an email. On 2026-12-20 `aifreeforever.com` holds
every ordinary visitor at its email gate (`connectRule: "always"`,
`journey: true`, `/api/email-gate` answers `503` with
`x-error-reason: email requests: email for everything`), and its chat route
answers the page's own human check bodies (`softBlock`, `clickCheck`).

This document is the contract for a **service-to-server route on
aifreeforever.com**. The coach is already implemented against it
(`apps/api/app/router.py`, `apps/api/app/s2s.py`).

## The route

`POST /api/internal/aigameria/answer` (the path is set on the coach as
`AIGAMERIA_AIFREE_S2S_PATH`; pick another if you like, as long as the coach's
setting names it).

It is a route of its own, not the visitor's chat route:

- Normal visitors keep Turnstile and the email gate unchanged. This route
  never weakens them and never changes `connectRule`, `journey` or
  `/api/email-gate`.
- It does not read a personal cookie (`aiff_visit=…` or any `aiff_*`). The
  caller is a service, not a browser session.
- Only a request that carries the service's shared secret (below) passes.
  Without it the route answers `401`, exactly like any other stranger.

## Authentication (independent of the visitor gates)

The coach and the site share one dedicated secret (`AIGAMERIA_AIFREE_S2S_SECRET`).
The secret itself never travels; each request is signed:

```
timestamp = Unix time in seconds, as a string
raw_body  = the exact bytes of the JSON body (UTF-8)
signature = hex( HMAC-SHA256( secret, timestamp + "." + raw_body ) )
```

Headers the coach sends:

| header | example |
|---|---|
| `Content-Type` | `application/json` |
| `x-aigameria-client` | `aigameria-coach` |
| `x-aigameria-timestamp` | `1797792016` |
| `x-aigameria-signature` | `9f0c…` (64 hex characters) |

The site must:

1. Read the **raw body** (before `JSON.parse`) and check the HMAC with
   `hmac.compare_digest` (timing-safe).
2. Reject a timestamp more than **300 seconds** from the server's clock (`401`)
   so a captured request cannot be replayed later.
3. Reject a wrong or missing signature with `401 {"error":"unauthorized"}`; do
   not say which part (secret, timestamp or body) was wrong in the body.
4. Remember each signature for its five-minute window and reject the same
   signed body again (`401`), so a captured request works once only.
5. Rate limit each client name (`x-aigameria-client`): **30 requests a minute**
   by default; over it answer `429` with `Retry-After` (seconds).
6. Never log the signature, the secret, the headers or the `file.data` bytes.
   Log the method, path, status, duration and client name only.

## Request body

The same shape the site's own chat route takes:

```json
{
  "model": "gpt-6-3-astra",
  "question": "چطور این مرحله را رد کنم؟",
  "tone": "friendly",
  "format": "paragraph",
  "language": "en",
  "followUps": false,
  "conversationHistory": [],
  "timeZone": "UTC",
  "file": { "data": "<base64 without the data: prefix>", "type": "image/png", "name": "photo.jpg" }
}
```

`conversationHistory`, `interactionProof`, `sig` and `timeZone` are sent as the
page sends them; the route does not consult the page's human check
(`interactionProof` / `sig` may be ignored — the service signature replaces
them). `file` is the screenshot, the same base64 the page sends.

## Response

The route answers **the model's own answer**, exactly as the site's chat route
answers it: a JSON body `{"answer":"…"}` or server-sent events of
`data: {"token":"…"}` lines ending in `data: [DONE]`.

It must **never** answer with either visitor gate:

- not the email gate: `{"answer":"Please connect your email to keep chatting…","verify":true,"journeyMust":true}`;
- not the human check: `{"answer":"Before I answer, I just need to check you're human. Please tick the box below.","softBlock":true,"clickCheck":true}`.

(If the model itself cannot answer, answer `503 {"error":"…"}`; the coach
reports that failure and does not turn it into a web guide.)

## Reference route (Astro / Node)

`apps/api/scripts/aifreeforever_s2s_reference.mjs` is a reference
implementation of this route for an Astro endpoint
(`src/pages/api/internal/aigameria/answer.js`). It keeps the site's Turnstile
and email gate code untouched; only this new file is added.

## Coach side (already implemented)

- `AIGAMERIA_AIFREE_S2S_PATH=/api/internal/aigameria/answer`
- `AIGAMERIA_AIFREE_S2S_SECRET=<the shared secret>`

When both are set, `BridgeRouter._aifree_chat()` posts the signed body to the
service route instead of the visitor route, and sends no cookie. The coach's own
server-to-server route for AIGAMERIA callers is `POST /api/v1/service/ask`
(dedicated `AIGAMERIA_S2S_SECRET`, optional `AIGAMERIA_S2S_ALLOW` IP/CIDR
list, `AIGAMERIA_S2S_RATE_PER_MINUTE`), see `apps/api/README.md`.
