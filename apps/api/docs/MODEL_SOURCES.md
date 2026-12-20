# Model sources

What this service can ask for a model, which model it asks for, and what it was
offered and could not use. Audited 2026-12-20.

## The pool today

Every call funnels through `app/router.py`, which tries the bridges in order and
puts a failing one on a cooldown (`AIGAMERIA_BRIDGE_FAILURE_THRESHOLD`,
`AIGAMERIA_BRIDGE_COOLDOWN_SECONDS`).

| Bridge | Kind | Model asked for | What it actually serves |
|---|---|---|---|
| `local-openai-1..n` | `openai_chat` | `AIGAMERIA_LOCAL_OPENAI_MODEL` | whatever free OpenAI-compatible endpoint you point it at |
| `aifreeforever` | `aifree_chat` | the live catalog, best first (GPT-6.3 Astra) | AIFreeForever's own chat, no key and no sign-up, reads a photo too |
| `pollinations-gateway` | `openai_chat` | the live catalog, best first (GPT-6.3 Astra) | every model of the gateway, with a key (`AIGAMERIA_POLLINATIONS_TOKEN`) |
| `pollinations-openai` | `openai_chat` | `AIGAMERIA_POLLINATIONS_MODEL` | GPT-6 Luna, no reasoning (Azure), anonymous tier |
| `pollinations-text-post` | `text_post` | same | same, JSON body instead of a long URL |
| `duckduckgo-ai-chat` | `ddg_chat` | `AIGAMERIA_DDG_MODEL` | DuckDuckGo's own chat models |
| `pollinations-text` | `text_get` | same | same, via the short path-based GET |

### The model is checked, never assumed

The pool does not trust one pinned name: each bridge that lists its models has
its live catalog read (`GET {base}/models`, or `/api/chat-models` for
AIFreeForever, cached for `AIGAMERIA_MODEL_CATALOG_TTL`) and the model is
ranked from it, best first:

1. the tier — `astra`, then `sol`, then `terra`, then `luna`, then the other
   families the catalog carries;
2. the version number the id holds — `gpt-6.3-astra` before `gpt-6.2-astra`
   before `gpt-6.1-terra`;
3. whether the catalog has seen it answer (`health.status`, `success_rate`);
4. how recently it was added (`created`).

Only chat models (`/v1/chat/completions`) are kept, image models, embedding
models and `community/` models are not part of this pool, and a model without
the key's paid balance (`paid_only`) is left out when no key is set. A photo
goes only to a bridge marked `vision`: AIFreeForever and the gateway models
read images, the anonymous classic model reads text only.

When a model refuses — `401`/`402` (key or balance), `404` (gone) or `429`
(rate limit) — it is paused for a while (`MODEL_PAUSE_SECONDS`) and the next
model of the ranked list is asked, so one down model never costs the answer.
`/health` names the model each bridge last answered with.

## AIFreeForever (`https://aifreeforever.com`)

The user's own site, and the first bridge of the pool: **no key and no
sign-up**. Audited 2026-12-20 in a real browser, and its API re-checked the
same day.

- **The chat routes:** the live catalog's `pages` list names the route each
  model is served on: `/api/generate-ai-answer-openai` for `gpt-6-3-astra`,
  `/api/generate-ai-answer-openrouter`, `-anthropic` and `-vertex` for the
  rest. The bridge reads that map from `GET /api/chat-models` and posts to the
  model's own route. A route takes `{model, question, tone, format, language,
  file?, timeZone}` plus the fields the page sends (`interactionProof` with the
  nonce from `GET /api/chat-nonce`, `sig`, `conversationHistory`, `followUps`)
  and answers one body: server-sent events of `data: {"token": "..."}` lines
  ending in `data: [DONE]` (a plain JSON `{answer}` or `{error}` when it
  refuses).
- **Its human check is never an answer.** The site answers
  `{"answer": "Before I answer, I just need to check you're human. Please tick
  the box below.", "softBlock": true, "clickCheck": true}` when it does not
  trust a request. The page's check is a Cloudflare Turnstile box
  (`GET /api/chat-pass` names its site key, `ck`). The coach raises it as
  `HumanCheckRequired(kind="soft_block")`, records `vision.verify` (a photo
  question) or `bridge.verify` (a text question) with the bridge, model and
  kind, shows `check` and `check_s` in `/health`, and leaves the bridge alone
  for `HUMAN_CHECK_PAUSE_SECONDS`.
- **The email gate holds the whole site when capacity is short.** Checked
  2026-12-20: `POST /api/email-gate` answered `503` with
  `x-error-reason: email requests: email for everything`, and every chat route
  answered `{"answer": "Please connect your email to keep chatting…",
  "verify": true, "journeyMust": true}` (or HTTP 503 with the same reason).
  The page connects an email through `POST /api/account/code {email, back}`
  and `POST /api/account/verify {email, code}`, which sets its session cookie.
  The coach raises that as `HumanCheckRequired(kind="email")`; when
  `AIGAMERIA_AIFREE_COOKIE` is set, that cookie travels with the request so
  the gate does not hold the coach.
- **A photo is read from the screen, never from the web.** `file: {data:
  <base64 without the data: prefix>, type, name}` goes in the same request.
  Sent with an image of the text "ASTRA 9", GPT-6.3 Astra answered "ASTRA 9",
  and DeepSeek V4.1 Flash 1214 answered the same way with a different picture.
  When the site's check stops the vision model, the answer says so
  (`image_error: "vision_check"`, `vision: false`) and gives no web guide in
  its place; web sources are only added beside a reading that named the game.
- **The model list:** `GET /api/chat-models` answers 204 entries with
  `{id, name, available}`; the ones marked `available: false` are skipped.
  `gpt-6-3-astra` (GPT-6.3 Astra) is listed and available, and answers in
  about 4 seconds.
- **The HTML pages are behind Cloudflare** (`GET /` answers 403 to a plain HTTP
  client); the `/api/` routes answer JSON. Nothing is fetched from the HTML
  pages: only the API routes above.

## Pollinations, the keyless fallback

`GET https://text.pollinations.ai/models` answered on 2026-12-14 with one
anonymous-tier entry:

```json
[{"name":"openai-fast","description":"GPT-6 Luna, no reasoning (Azure)",
  "tier":"anonymous","aliases":["openai","gpt-oss","gpt-oss-20b","ovh-reasoning"]}]
```

That is the newest model the classic pool can reach without a key, so it is
pinned by name (`AIGAMERIA_POLLINATIONS_MODEL=openai-fast`). The classic route
answers `404` for any other model (`openai/gpt-6.2-astra` on 2026-12-20) and
limits a prompt to 16,000 characters — a base64 photo is refused with `413` —
so a photo is answered by the AIFreeForever bridge instead.

The gateway (`https://gen.pollinations.ai/v1`, model catalog at `/models`)
names 527 models on 2026-12-20, `openai/gpt-6.3-astra` and
`openai/gpt-6.2-astra` among them, and answers `401` for every text call
without a key: the gateway bridge is added only when
`AIGAMERIA_POLLINATIONS_TOKEN` is set.

## The newest and best model, per its tracker

Its LLM pricing tracker (last checked 2026-12-14) lists which models are free in
its chat. Newest first, the strong free ones:

| Model | Maker | Released | Price / 1M (in, out) | Best for |
|---|---|---|---|---|
| GPT-6.2 Astra | OpenAI | 2026-11-17 | $8.00, $40.00 | the newest top tier |
| Gemini 4 Neon | Google | 2026-11-18 | $3.00, $15.00 | research grounded in fresh pages |
| Kimi K3.1 Pro | Moonshot AI | 2026-10-23 | $2.00, $10.00 | long documents, 1M context |
| Claude Opus 5.5 | Anthropic | 2026-09-22 | $4.00, $20.00 | coding, long documents |
| Claude Sonnet 5.5 | Anthropic | 2026-09-28 | $2.00, $10.00 | code review, 1M context |
| Gemini 3.8 Flash | Google | 2026-09-02 | $0.75, $3.75 | fast, cheap everyday answers |
| Claude Haiku 5.5 | Anthropic | 2026-10-07 | $0.10, $0.50 | fast answers, long input |
| GPT-6 Luna | OpenAI | 2026-09-22 | $0.10, $0.50 | high-volume, low cost |

The pick for this coach — grounded steps, a strict JSON contract and a Persian
answer — is **Claude Opus 5.5**, with **GPT-6.2 Astra** as the second opinion.
Neither is reachable from here as an API, so the tracker is used to *choose* what
the pool asks for, never to call it: the pool keeps asking its own bridge for the
newest model that bridge actually serves (GPT-6 Luna above).

## The prompt

The service sends two layers, both in `app/adk_agent.py`:

1. `SYSTEM_INSTRUCTION` — the persona: the Aigameria gaming coach for every
   genre, answering for the exact game and topic, with a strict JSON contract and
   no invented steps, settings or numbers.
2. `PROMPT_TEMPLATE` — `GAME`, `TOPIC`, `USER QUESTION` and the retrieved live
   context, so the model writes from today's guides and patch notes rather than
   from memory. A failed parse is repaired by the second pass, which is told to
   return one valid JSON object only.

To check a free web model against that contract by hand, pick **Claude Opus 5.5**
(or **GPT-6.2 Astra**) in the AIFreeForever chat and paste:

```text
You are Aigameria, a gaming coach and walkthrough specialist, trained for every
video-game genre: FPS, third-person shooters, MOBA, MMO, battle royale, racing,
sports, fighting, strategy and indie titles.

Answer only for the exact game, mode and version asked. If the game, mode or patch
is unclear, say what you assumed. Never invent a step, a setting value, a loadout
item, a number or a source. If you do not know, say what is missing.

Return one valid JSON object only, no prose around it:
{"game": str, "topic": str, "summary": str, "steps": [str],
 "loadout_or_settings": [str], "pro_tips": [str],
 "sources": [{"title": str, "url": str}], "language": "en"}

GAME (best guess): Call of Duty Warzone
TOPIC: recoil control
USER QUESTION: how do I control recoil on the current meta SMG, step by step?

Steps must be ordered, concrete and testable in one match. Settings must carry the
exact values. Every source must be a real URL you actually read.
```
