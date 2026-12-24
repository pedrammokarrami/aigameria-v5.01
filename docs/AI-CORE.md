# AIGAMERIA AI Intelligence Core

One central brain for every AI capability of AIGAMERIA.com. The browser asks the
core over same-origin HTTP; the core selects a capability, gathers and sanitises
real site context, calls Petros Token Pools through the bridge router, remembers
the session, records usage and answers with the places to go next. Nothing in
the frontend holds a provider key.

```
Browser page (hub / social / account / game-sub / consoles / Petros AI)
        │  window.AigameriaAI  (apps/web/ai-core.js)
        ▼
https://aigameria.com/aigameria-ai/api/v1/ai/*
        │
        ▼
apps/api — AIIntelligenceCore (app/ai_core.py)
  ├─ ArchitectureStore     data/ai-architecture.json (validated against defaults)
  ├─ intent classifier     9 capabilities + explicit hint
  ├─ context collector     /api/v1/games, /api/v1/search, /api/v1/social/rooms,
  │                        /api/v1/arena/matches, /api/v1/competitions
  ├─ context sanitiser     removes tokens, passwords, emails, raw addresses
  ├─ memory + singleflight session turns, duplicate coalescing, short cache
  ├─ rate limiter          per visitor IP
  ├─ usage ledger          per capability: requests, tokens, latency, errors
  └─ BridgeRouter.chat / stream_chat
        ▼
Petros Token Pools (127.0.0.1:8097, OpenAI-compatible, 9 provider key ring)
```

## Capabilities

| id | Section | Page hooks |
| --- | --- | --- |
| `universal_search` | Universal AI Search | Hub search overlay (fallback when the local archive has nothing, and on submit) |
| `coach` | Petros AI / AI Coach | Petros AI page (8080 coach + this core), hub dock |
| `social` | Social AI | Social composer "Draft with Petros AI"; AI dock |
| `arena` | Arena AI | `POST /api/v1/competitions/ai` on the arena adapter; AI dock |
| `console` | Console AI | Console wall, Console TV, console selector; AI dock |
| `game_sub` | Game Sub AI | Game Sub live screen (active game + subtitle line context); AI dock |
| `profile` | Profile & Personalization AI | Account profile "Profile insight" advisor; AI dock |
| `finance` | Economy OS / AI Finance | Account wallet "Finance insight" advisor; AI dock |
| `creator` | Creator & Marketing AI | AI dock quick actions and capability selector |

The AI dock (`window.AigameriaAI`, shadow-DOM widget in `apps/web/ai-core.js`)
loads on the hub, Social, Game Sub and console pages. It exposes every
capability, streams answers over SSE and shows the capability, model and latency
it used. It never stores or sends a provider key.

## Endpoints

All under `/api/v1/ai` of the AI backend (`/aigameria-ai/api/v1/ai/...` on the
public site):

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Core status, architecture source and enabled capabilities |
| GET | `/features` | Capability metadata for the UI |
| GET | `/architecture` | The complete stored architecture JSON |
| POST | `/ask` | One grounded answer; JSON response includes `answer`, `feature`, `intent`, `navigation`, `quick_actions`, `usage` |
| POST | `/stream` | The same request as Server-Sent Events: `meta`, `token`, `done`, `error` |
| GET | `/usage` | Request, token, latency and error counters per capability |
| POST | `/analyze` | Admin only (`X-Aigameria-Admin`): runs the comprehensive first-run analysis against the real API, validates and stores it in `data/ai-architecture.json` |

Request body for `/ask` and `/stream`:

```json
{
  "message": "Find me a zombie survival game",
  "feature": "universal_search",
  "context": { "page": "/", "query": "zombie survival" },
  "session_id": "web-...",
  "history": []
}
```

`feature` is optional: without it the core classifies the message by keywords
and page context (default `coach`).

## Architecture JSON

`apps/api/data/ai-architecture.json` is the runtime source of truth. On the
first run the core writes the canonical nine-capability baseline if the file is
missing. `POST /api/v1/ai/analyze` calls the configured API with the
comprehensive prompt in `app/ai_analysis.py`, validates the returned JSON with
`app/ai_architecture.py` (so all nine capabilities keep a usable prompt, intent
keywords, context fields and policies even if the model omits something) and
writes the document back. The mounted `data/` directory keeps it across container
restarts.

The document holds:

- `business_model` and `ai_strategy`
- `architecture.overview` and `architecture.central_core`
- `architecture.features[]` — per capability: `id`, `title`, `domain`,
  `summary`, `priority`, `enabled`, `status`, `capabilities`, `system_prompt`,
  `keywords`, `context_fields`, `data_sources`, `connects_to`, `routes`,
  `actions`, `workflow`, `requirements`
- `architecture.relationships`, `workflows`, `policies`, `requirements`, `gaps`,
  `roadmap`
- `implementation` status per capability and `generated_by` metadata

## Context, memory and privacy

- Client context is limited to page, locale, title, active game/console,
  subtitle line, room/tab, a small profile summary and a wallet summary.
- The sanitiser strips keys containing `token`, `password`, `secret`, `api_key`,
  `authorization`, `cookie`, `email`, `private_key`, `seed`, `mnemonic`,
  `wallet_address`, `session`, `prompt`, and exact `address`/`auth`/`keys`.
- The context collector fetches live public site data: games archive, search
  matches, social rooms, arena matches and competitions, with a bounded site
  context block (under ~5.5 KB) and a short cache.
- Session memory keeps the last `AIGAMERIA_AI_MEMORY_TURNS` turns and the last
  page/game/subtitle context so a console choice or Game Sub line follows the
  visitor into the coach.
- Identical requests within 20 seconds are served from a small cache; concurrent
  identical requests are coalesced by `SingleFlight`.
- Rate limit: `AIGAMERIA_AI_RATE_LIMIT_PER_MINUTE` (default 40) per visitor IP.

## Security

- Provider keys live only in server environment variables
  (`AIGAMERIA_PETROS_BASE_URL`, `AIGAMERIA_PETROS_API_KEY`); the browser only
  calls the core's same-origin endpoints.
- `POST /api/v1/ai/analyze` requires `X-Aigameria-Admin` equal to
  `AIGAMERIA_AI_ADMIN_TOKEN` (stored in the server's `.env`, never in git).
- Input length (`AIGAMERIA_AI_MAX_INPUT_CHARS`, default 6000), history length and
  context depth are bounded.
- Provider calls go through `BridgeRouter`: Petros Token Pools first, automatic
  failover to the keyless bridges, and streaming falls back to the regular pool
  when upstream SSE is unavailable.

## Environment

```dotenv
AIGAMERIA_PETROS_BASE_URL=http://127.0.0.1:8097
AIGAMERIA_PETROS_API_KEY=...
AIGAMERIA_PETROS_MODEL=petros-auto
# Fast route tried first on the same pool (production uses the fast NVIDIA model).
AIGAMERIA_PETROS_FAST_MODEL=nvidia/nemotron-3-nano-omni-30b-a3b-reasoning
AIGAMERIA_SITE_API_BASE=http://127.0.0.1:8090
AIGAMERIA_AI_ARCHITECTURE_PATH=/app/data/ai-architecture.json
AIGAMERIA_AI_ADMIN_TOKEN=...
AIGAMERIA_AI_RATE_LIMIT_PER_MINUTE=40
AIGAMERIA_AI_MEMORY_TURNS=8
AIGAMERIA_AI_CALL_TIMEOUT=60
```

The NVIDIA reasoning route accepts a completion budget of 1800 tokens by
default in the core; smaller budgets can be spent entirely on hidden reasoning
and produce empty visible text. The architecture analysis asks for 2400 tokens
per capability (two in flight at once), 2600 for the cross-cutting design, and
still validates the result against the nine-capability contract so a missing
capability is retried and the document is never stored incomplete.

## Verification

- `pytest -q tests` in `apps/api` (includes `tests/test_ai_core.py`)
- `node --check` on every AI-facing script and `node --test tests/ai-core.test.mjs`
- Live checks after deployment: `GET /aigameria-ai/api/v1/ai/health` reports nine
  enabled capabilities, every capability answers a real prompt, `/stream` emits
  `meta`/`token`/`done`, and the pages serve `/ai/ai-core.js`.
