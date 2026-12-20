# Aigameria ADK Backend

Standalone, **$0-cost** gaming coach microservice: internal DeepSearch + a Google ADK
gaming specialist agent + a keyless model bridge pool, behind a multi-tier cache.
Runs completely isolated from `gaming-ai-router` (own folder, own Compose project,
own Redis, own loopback port `8095`, own Nginx route `/aigameria-ai/api/v1/`).

## Architecture

```
client ──► Nginx /aigameria-ai/api/v1/ask
              │
              ▼
        FastAPI (uvicorn, async, port 8095)
              │
        language detect ──► English normalization (cache-key sharing)
              │
        cache tier 1: in-memory LRU (sub-50ms repeats)
        cache tier 2: Redis  aigameria_adk:*  (exact + shared English bundle)
        singleflight: one upstream run shared by all identical concurrent asks
              │
        DeepSearch (keyless: DDGS/DDG-HTML + httpx + BeautifulSoup)
              │        query expansion, page extraction, dedupe, capped context
              ▼
        Google ADK agent (LiteLlm → local OpenAI-compatible layer → bridge pool)
              │        iterative follow-up search when steps are missing
              ▼
        structured JSON (game, topic, summary, steps, loadout_or_settings,
                         pro_tips, sources, language) + markdown
              │
        translate back into the user's exact language (gaming terms preserved)
```

### Anti-rate-limit & speed stack

| Layer | File | What it does |
|---|---|---|
| LRU + Redis answer cache | `app/cache.py` | Exact + normalized keys, 24h answers / 6h shared English bundle, isolated `aigameria_adk:` namespace |
| Request coalescing | `app/singleflight.py` | Identical simultaneous questions run upstream **once**; all waiters share the result |
| Bridge pool | `app/router.py` | Pollinations (OpenAI-compatible), DuckDuckGo AI Chat (`x-vqd-4`), Pollinations text GET, optional local OpenAI-compatible endpoints; UA/session rotation, timeouts, circuit breakers, instant failover |
| Language core | `app/translator.py` | Detect `fa/en/ar/es/fr/de/ru/tr/pt/it/zh/ja/ko/hi/…`; normalize to English for search + cache; translate the answer back through a keyless chain — self-hosted **LibreTranslate** (Compose) → `translate.googleapis.com/translate_a/single` → SimplyTranslate → Argos → Lingva → short Pollinations → deep-translator → bridge — with `L1 R2 FPS DPS FOV ADS DPI` masked so they survive |
| DeepSearch | `app/deep_search.py` | Multi-angle query expansion incl. `site:reddit.com` gaming-subreddit queries, keyless search (DDGS with DuckDuckGo HTML fallback), page fetch + extraction (Reddit rewritten to `old.reddit.com`), line scoring for concrete steps/numbers, dedupe, context cap, verified `sources` |
| ADK agent | `app/adk_agent.py` | `LlmAgent` + `Runner` with the Aigameria Gaming Coach persona, `follow_up_search` tool, JSON contract, router fallback if ADK is unavailable |

## API

| Method | Path (public) | Path (container) | Purpose |
|---|---|---|---|
| GET | `/aigameria-ai/health` | `/health` | Health + redis + bridge circuit state |
| POST | `/aigameria-ai/api/v1/ask` | `/api/v1/ask` | Gaming coach answer |
| POST | internal only | `/v1/chat/completions` | OpenAI-compatible layer for the ADK model |
| GET | internal only | `/v1/models` | Model list for the ADK layer |
| GET | internal only | `/docs` | OpenAPI docs |

### `POST /api/v1/ask`

```json
{
  "question": "چطور بهترین تنظیمات حساسیت و لوداوت را در Warzone تنظیم کنم؟",
  "game": "Call of Duty Warzone",
  "topic": "best settings",
  "language": null,
  "include_sources": true,
  "use_cache": true
}
```

Response:

```json
{
  "ok": true,
  "cached": false,
  "cache_tier": "miss",
  "elapsed_ms": 8421,
  "answer_language": "fa",
  "query_english": "How do I set the best sensitivity settings and loadout in Warzone?",
  "markdown": "## Call of Duty Warzone — بهترین تنظیمات ...",
  "structured": {
    "game": "Call of Duty Warzone",
    "topic": "بهترین تنظیمات",
    "summary": "...",
    "steps": ["...", "..."],
    "loadout_or_settings": ["...", "..."],
    "pro_tips": ["..."],
    "sources": [{"title": "...", "url": "https://..."}],
    "language": "fa"
  }
}
```

`cache_tier` is one of `memory`, `redis`, `redis-shared`, `singleflight`, `miss`.

A photo of the screen the player is looking at travels with the question in
`image` as a base64 data URL (`data:image/jpeg;base64,…`, scaled on the page to
1024 px before it is sent):

```json
{
  "question": "چطور این مرحله را رد کنم؟",
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD…"
}
```

The coach then reads the photo first — the game, the place and the button
prompts it shows — and answers how to get past what it shows; only when that
pass fails does the web research answer instead. The photo is part of the cache
key, so the same words with another screen ask again.

## Deploy on the VPS (isolated from gaming-ai-router)

Everything lives in `/opt/aigameria-adk-backend`, in its own Compose project
(`aigameria-adk`), its own Redis container and loopback port `8095`.

The container honours `$PORT`. Compose pins `PORT=8095`; on the app platform
(Cloud Run behind Publish) the platform supplies `PORT=8080`, which is what the
startup probe checks, so publishing works without a fixed port in the image.

Compose also starts `aigameria-adk-libretranslate` (internal only, no published
port) so `fa`/`ar`/`es` translations never depend on public rate limits. The
first boot downloads the Argos models for `en,fa,ar,es` (a few hundred MB) into
the `aigameria-adk-lt-data` volume and needs ~1 GB RAM; after that it is offline
and keyless. Point `AIGAMERIA_LIBRETRANSLATE_URL` elsewhere if you prefer.

```bash
# 1. put this repository on the VPS
sudo git clone <this-repo-url> /opt/aigameria-adk-backend
cd /opt/aigameria-adk-backend

# 2. one-shot deploy: build, start, wait for /health, install Nginx snippet, smoke test
sudo bash scripts/deploy_vps.sh
```

Then add the route to the existing TLS vhost once:

```bash
sudo nano /etc/nginx/sites-available/aipetros
# inside the server { ... } that listens on 443, add:
#   include /etc/nginx/snippets/aigameria-ai.conf;

sudo nginx -t && sudo systemctl reload nginx
```

Verify:

```bash
curl -s https://<domain>/aigameria-ai/health | jq
curl -s -X POST https://<domain>/aigameria-ai/api/v1/ask \
  -H 'Content-Type: application/json' \
  -d '{"question":"بهترین تنظیمات حساسیت وارزون چیست؟"}' | jq '.answer_language, .structured.steps'
python3 scripts/smoke_test.py --base https://<domain>/aigameria-ai
```

Manual control:

```bash
cd /opt/aigameria-adk-backend
sudo docker compose ps
sudo docker compose logs -f --tail=100 aigameria-adk-backend
sudo docker compose restart aigameria-adk-backend
sudo docker compose down          # stops ONLY this service
```

Nothing here touches `gaming-ai-router`: separate images, containers, network,
Redis, port and Nginx location.

## Configuration

Copy `.env.example` → `.env` and edit. Key values:

- `AIGAMERIA_REDIS_URL` — `redis://aigameria-adk-redis:6379/3` inside Compose.
- `AIGAMERIA_REDIS_PREFIX` — `aigameria_adk:` (never collides with other services).
- `AIGAMERIA_LOCAL_OPENAI_BASE` — optional free OpenAI-compatible endpoints, comma separated; tried **before** the keyless public bridges. On the server this is the node's own free model gateway (`http://127.0.0.1:18900/v1`), set by Compose; its live `/v1/models` list names the vision models it serves (`-vl`, `omni`) and its local key is written into the server's `.env` by publish (never in git).
- `AIGAMERIA_AIFREE_BASE` — the first bridge: AIFreeForever
  (`https://aifreeforever.com`), **no key and no sign-up**. Its model list is
  read live (`GET /api/chat-models`, cached for `AIGAMERIA_MODEL_CATALOG_TTL`)
  and each model is asked on the route that list gives it (`-openai` for
  GPT-6.3 Astra, `-openrouter`, `-anthropic`, `-vertex`); the best model is
  asked first, and it reads a photo sent with the question. The site's own
  human check (`softBlock` / "tick the box") and its email gate (`verify` +
  `journeyMust`, or HTTP 503 with `x-error-reason: email requests…`) are
  reported as verification events (`/health` `check`, `/api/v1/diagnostics`
  stage `vision.verify`) and never read as a model answer; a photo then says
  the check stopped it and no web guide stands in. `AIGAMERIA_AIFREE_COOKIE`
  passes the site's own session cookie when one exists (never logged), and
  `AIGAMERIA_AIFREE_MODEL` pins a model and
  `AIGAMERIA_AIFREE_ENABLED=false` turns the bridge off.
- `AIGAMERIA_POLLINATIONS_MODEL` — the newest model the classic keyless pool can
  ask for (`openai-fast`, GPT-6 Luna); what each source can and cannot serve is
  in [`docs/MODEL_SOURCES.md`](./docs/MODEL_SOURCES.md).
- `AIGAMERIA_POLLINATIONS_TOKEN` — optional free key from
  [enter.pollinations.ai/keys](https://enter.pollinations.ai/keys): it adds the
  `pollinations-gateway` bridge (`AIGAMERIA_POLLINATIONS_GATEWAY_BASE`), which
  reads the gateway's live catalog and asks its best model first too.
- `AIGAMERIA_ADK_ENABLED` — `false` on the 512Mi platform (ADK+LiteLlm is heavy and its model call loops back through this container); set `true` on a larger VPS, optionally with `AIGAMERIA_ADK_MODEL_BASE` pointing at an external keyless OpenAI-compatible base.
- `AIGAMERIA_CORS_ORIGINS` — `*` or a comma separated origin list.
- `AIGAMERIA_LIBRETRANSLATE_URL` — keyless LibreTranslate base URL
  (`http://aigameria-adk-libretranslate:5000` in Compose); empty falls back to
  the public keyless chain.
- `AIGAMERIA_AIFREE_COOKIE` — optional: the session cookie the site's email
  gate set after it was passed once in a browser. Sent with each request and
  never logged.
- `AIGAMERIA_AIFREE_S2S_PATH` and `AIGAMERIA_AIFREE_S2S_SECRET` — the site's
  own signed service route for AIGAMERIA on aifreeforever.com: the body is
  signed with `timestamp.HMAC-SHA256` and no cookie or human check is used.
  The contract is [`docs/AIFREE_SERVICE_ROUTE.md`](./docs/AIFREE_SERVICE_ROUTE.md);
  the reference endpoint is `scripts/aifreeforever_s2s_reference.mjs`.
- `AIGAMERIA_S2S_SECRET`, `AIGAMERIA_S2S_ALLOW`, `AIGAMERIA_S2S_RATE_PER_MINUTE`
  — this service's own server-to-server route, `POST /api/v1/service/ask`:
  a dedicated secret (Bearer or `X-Aigameria-Secret`, or a signed body),
  an optional IP/CIDR allowlist and a per-client rate limit. Empty secret
  leaves the route off (`503`). Logs carry no secret, cookie or image.

No paid API keys, no credit cards, no user signups are required anywhere.

## Local checks

```bash
pip install -r requirements-dev.txt
pytest -q tests/test_offline.py     # offline unit tests (no network)
python -m app.main                   # run locally on :8095
python scripts/smoke_test.py         # live end-to-end test (needs network)
python scripts/visual_ten_images.py --base https://aigameria.com/aigameria-ai
                                     # ten real game screenshots (needs network)
```

The ten-image run sends the screenshots in `scripts/visual_images.json` (eleven
games and more) to the coach and checks every answer: a reading from the photo
with its game, objective, move, steps and confidence, or an explicit
`image_error`; never a human check as the answer and never a web guide in place
of the reading. With `--service-secret` (or `AIGAMERIA_S2S_SECRET`) it uses the
signed `POST /api/v1/service/ask`. The browser path is the Playwright test
`tests/site/frontend.coach.visual.live.spec.js` (desktop, iPhone and Pixel).

## Live curl evidence

`scripts/live_curl_tests.sh` runs the exact live checks (Persian build/loadout,
English FPS settings, then both repeats) and writes every raw JSON body plus
HTTP code and latency into a timestamped folder:

```bash
# against the container
bash scripts/live_curl_tests.sh http://127.0.0.1:8095

# against Nginx (public route)
bash scripts/live_curl_tests.sh https://<domain>/aigameria-ai
```

Each run prints `HTTP <code> in <ms>` and, when `jq` is installed,
`answer_language`, `cache_tier`, the number of `steps` and a Markdown preview,
so the exact endpoints and outputs can be pasted into a report.

## Deep audit (6 criteria, strict)

```bash
# full suite against the container (or the Nginx route)
python3 scripts/deep_audit_tests.py --base http://127.0.0.1:8095
bash scripts/deep_audit_tests.sh https://<domain>/aigameria-ai

# codebase-only $0 / keyless audit, no server needed
python3 scripts/deep_audit_tests.py --audit-only
```

It prints `[PASS]/[WEAK]/[FAIL]` per check and a summary table with status,
latency, language match, source count and observed weaknesses, then exits `1`
when any check fails. It covers: 4-language native output with gaming terms
intact, cold/warm/burst cache timings, the $0/keyless code+health audit,
freshness via real sources, five-game breadth incl. indie titles, and deep
non-obvious questions plus invalid-input honesty.

The same suite also runs in the browser at **`/audit`** (against the same origin,
so it works on the published app where no shell exists) and stores the table in
the page plus `window.__AUDIT_RESULTS__`. The keyless code audit alone is at
`GET /api/v1/audit/code` (server-side, scans `app/`, `requirements*.txt`,
`.env.example`, `Dockerfile`, `docker-compose.yml` for paid keys/SDKs).

## Notes

- `AIGAMERIA_REQUEST_TIMEOUT` (45s) stays under the 60s gateway in front of the
  container, so a slow question returns a clean JSON 504 instead of a platform
  503; search (6s, concurrent), per-URL fetch (4s, two UAs + reader + snippet
  fallback), the agent pass and the follow-up loop all have their own budgets.
- ADK is off by default on the platform (memory + self-HTTP concurrency); the
  direct keyless router pipeline answers instead. The ADK agent is the same
  code path, enabled by `AIGAMERIA_ADK_ENABLED=true`.
- Translation tries the self-hosted LibreTranslate first, then the keyless
  Google web endpoint, SimplyTranslate, Argos, Lingva, short Pollinations, the
  deep-translator engines and finally the model bridge. If every engine is
  blocked, the answer is returned in English with `language: "en"` rather than
  a wrong label — the `/api/v1/diagnostics` events say which stage failed.
- If a bridge answers 429, it is put on a cooldown (`AIGAMERIA_BRIDGE_COOLDOWN_SECONDS`)
  and skipped, so the pool never stalls on a throttled endpoint.
- If the same question arrives in several languages, they share the single English
  research bundle (one upstream run); only the final translation differs.
- If ADK cannot be imported or errors at runtime, the service logs it and answers
  through the router with the same persona and the same JSON contract.
