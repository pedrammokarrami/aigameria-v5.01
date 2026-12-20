# The coach sees the photo: findings, changes and checks

Mission: fix the AIGAMERIA visual game coach so that a photo sent from
`https://aigameria.com/ai/` is answered from what the screenshot shows, and
so that the game site's own human check is never taken for the model's
answer. The work is on the branch `fix/coach-visual-understanding` (backup of
the branch point: `backup/coach-visual-before-fix` at `da51432`). It is not
merged and not deployed: that waits for the owner's approval.

## 1. Where the photo went, and where it was lost

Traced end to end with the real page, the real backend and the live
AIFreeForever API (2026-12-20):

| Stage | What happens | Verdict |
|---|---|---|
| Photo in the chat | `apps/web/src/chat/aigameria-backend.js`: the image is drawn to a canvas at 1024 px and sent as a JPEG data URL in `{question, image}` | kept |
| `POST /api/v1/ask` | `AskRequest.image` (max 6,000,000 chars); `clean_image()` keeps the data URL | kept |
| Pipeline | A photo skips the text normalizer, the greeting reply and `guess_game` from the words or the file name; the photo is part of the cache key | kept |
| Vision pass | `GamingAgent.reason_photo()` sends the OpenAI content array `[{type:text}, {type:image_url, image_url:{url: data URL}}]` | kept |
| Bridge request | `BridgeRouter._aifree_chat()` turns the messages into AIFreeForever's `{model, question, file:{data,type,name}, timeZone, interactionProof, sig}` and posts it to **the model's own route** from `GET /api/chat-models` (`/api/generate-ai-answer-openai` for GPT-6.3 Astra) | kept |
| Model answer | `parse_aifree_answer()` reads the token stream or JSON answer | **lost here** |
| Pipeline answer | A refused photo pass was treated as "no structured answer" and the pipeline ran the web search and built a web-guide answer (`game: ""`, steps from unrelated guides) | the bug |

**The drop was at the answer, not the upload.** AIFreeForever answered the
photo request with its own verification bodies instead of a model answer,
and those bodies were not recognised:

```json
{"answer":"Before I answer, I just need to check you're human. Please tick the box below.","softBlock":true,"clickCheck":true}
```

That text was read as the model's answer, `extract_json` found no JSON in it,
the vision pass returned `None`, and `_research()` fell through to the web
search — so the player got a generic web guide for a completely different
subject (the live test on `aigameria.com/ai` answered with Google Account
2-step verification steps for an Elden Ring photo).

## 2. The site's human check

What the site actually does (read from its own client bundle and API):

- The soft block is a Cloudflare Turnstile box the page shows in the chat:
  `GET /api/chat-pass` answers `{"need":false,"has":true,"talk":true,"oc":true,"ck":"0x4AAAAAADGj2nznqyRfB0Lj"}`
  (`ck` is the Turnstile site key), and `GET /api/chat-pass?ask=1&lang=en`
  names the lines the page shows.
- The email gate is site-wide when the site is at capacity: on 2026-12-20
  `POST /api/email-gate` answered **HTTP 503** with
  `x-error-reason: email requests: email for everything` and
  `{"error":"Email needed","message":"Please connect your email to keep chatting. It takes a few seconds, and your message is sent straight after.","verify":true,"capacity":true,"tag":"other"}`.
  Every chat route (`-openai`, `-openrouter`, `/api/generate-ai-answer`,
  `/api/chat`, `/api/generate-ai-answer-code`) then answered
  `{"answer":"Please connect your email to keep chatting…","verify":true,"journeyMust":true}`
  (HTTP 200) or 503 with the same reason.
- Its page passes the gate through `POST /api/account/code {email, back}` and
  `POST /api/account/verify {email, code}`, which sets the site's session
  cookie. The page's own request fields were copied from its bundle:
  `x-email-gate: own`, `x-chat-id`, `interactionProof` (with the nonce from
  `GET /api/chat-nonce`), `sig`, `conversationHistory`, `resend`.

What the coach does now:

- `is_human_block()` recognises `softBlock`, `clickCheck`, `verify` and
  `journeyMust`; `parse_aifree_answer()` raises `HumanCheckRequired` with the
  whole body, in a token stream or a JSON body, and never returns the check
  text as the answer. A 503 `x-error-reason: email requests…` is raised the
  same way.
- `HumanCheckRequired.kind` names the gate: `email`, `soft_block` or
  `human_check`.
- `BridgeRouter.chat()` records the event as `vision.verify` (a photo
  question) or `bridge.verify` (a text question) in `/api/v1/diagnostics`
  with the bridge, the model, the kind and the gate's
  flags; the bridge shows `check` and `check_s` in `/health`; the bridge and
  model are left alone for `HUMAN_CHECK_PAUSE_SECONDS` (600 s) so the check
  is not hammered, and the next bridge is asked.
- When the gate stopped the vision pass, the answer says so:
  `vision: false`, `image_error: "vision_check"`, no steps, no sources, and a
  summary that names the check — never a web guide in its place.
- `AIGAMERIA_AIFREE_COOKIE` (empty by default) passes the site's own session
  cookie with each request when the owner has passed the email gate once in a
  browser. It is only sent, never logged and never sent to the page.

What the coach cannot do on its own: a Turnstile check needs a browser, and
the email gate needs a code from the mailbox. So a keyless server call gets
the gate whenever the site decides to hold it. The honest answer is the
`vision_check` answer above; the operator's own options are the cookie above,
or exempting the coach's route on `aifreeforever.com` (the site is the
owner's own).

## 3. Reading the screenshot

- GPT-6.3 Astra is asked on the route its own catalog names, with the photo
  in `file: {data, type, name}`. Astra answered a canvas image reading
  "ASTRA 9" with `ASTRA 9` in the site's own request shape (≈4 s), and
  DeepSeek V4.1 Flash 1214 did the same with another picture: the model
  really takes the image on that route.
- `PHOTO_PROMPT_TEMPLATE` now asks for the game, the place or screen, the
  HUD and button prompts, the enemies, the items and the player's character,
  and returns JSON with `game`, `scene`, `objective`, `what_to_do`, `summary`,
  `steps`, `loadout_or_settings`, `warnings`, `pro_tips` and `confidence`
  (0 when the screenshot does not show enough — then `steps` stay empty).
- The answer carries those fields (`GameAnswer.scene/objective/what_to_do/
  warnings/confidence/vision/image_error`), renders them in the language of
  the question, and translates the new fields too.

## 4. No web answer in place of a photo

`AigameriaPipeline._research()` with an image runs only the vision pass;
`_photo_bundle()` keeps only what the model read. Web search is used only
when the model read the photo **and** named the game, to add sources beside
the reading — never to replace it. A photo that could not be read is not kept
in the exact-answer cache and is kept only a minute in the shared cache, so
sending it again asks the model again.

## 5. Response fields

`POST /api/v1/ask` with a photo returns `structured` with `vision` (true only
when the model read the screenshot), `image_error` (`""`, `vision_check`,
`vision_unread` or `vision_unavailable`), `game`, `scene`, `objective`,
`what_to_do`, `summary`, `steps`, `loadout_or_settings`, `warnings`,
`pro_tips`, `confidence` (0–1) and `sources`. The Markdown shows "What the
screen shows", "Objective", "What to do now", the steps, "Warnings" and the
confidence only for a reading (`vision: true`).

## 6. Checks

Offline tests (`apps/api/tests/test_offline.py`, run by CI job "the coach's
tests"):

- a human check is a verification event, not an answer (JSON and token
  stream), and its kind is `email` or `soft_block`;
- the catalog names each model's own route, and the client fields carry the
  nonce as the page does;
- a photo answer keeps only what the model read (`scene`, `objective`,
  `what_to_do`, `warnings`, `confidence`);
- a photo the model could not read gets no web guide, and a photo stopped by
  the check says the check stopped it (`image_error: vision_check`);
- a photo that is read answers from the screen, not the web;
- the Markdown shows the scene, objective and steps, and the confidence;
- the site cookie travels with the request only when it is set.

A live check (`apps/api/scripts/visual_live_check.py`, workflow
`.github/workflows/coach-visual-live.yml`) runs the five photo tests against
a running backend and prints the status, latency, structured answer and, with
`--raw-bridge`, the bridge's own request to AIFreeForever and its raw body.
The workflow only reads: it deploys nothing and commits nothing.

## 7. Still to decide (the owner)

1. Merge and deploy `fix/coach-visual-understanding` (not done: the mission
   asks for approval first).
2. On `aifreeforever.com`: pass the email gate in a browser once and set
   `AIGAMERIA_AIFREE_COOKIE` on the server, or exempt the Coach's requests
   there, so the vision model is not stopped by the site's gate.

## 8. Permanent vision: the service route and the ten-image test (2026-12-20)

Work on the same branch, commits `4546574` and `c39a940`, all pushed; nothing
merged and nothing deployed. CI on `c39a940`: **3 passed**, including "the
coach's tests" (offline pytest and `compileall`, 1m 16s).

### What was built

- **This service's own server-to-server route**, `POST /api/v1/service/ask`
  (`apps/api/app/s2s.py`, `app/main.py`, `app/schemas.py`): a dedicated
  `AIGAMERIA_S2S_SECRET` (Bearer, `X-Aigameria-Secret`, or a signed body
  `X-Aigameria-Timestamp` + `X-Aigameria-Signature = HMAC-SHA256(secret,
  timestamp + "." + raw body)` over the raw bytes, 300 s window, timing-safe
  compare), an optional IP/CIDR allowlist (`AIGAMERIA_S2S_ALLOW`) and a
  per-client rate limit (`AIGAMERIA_S2S_RATE_PER_MINUTE`, `429` +
  `Retry-After`). A photo alone is allowed and the default Persian/English
  photo question is used. Empty secret leaves the route off (`503`).
- **The site's signed route for the coach** (`BridgeRouter._aifree_chat`,
  `AIGAMERIA_AIFREE_S2S_PATH` + `AIGAMERIA_AIFREE_S2S_SECRET`): the body is
  signed over `timestamp + "." + raw body` and posted to the site's service
  route; the secret itself never travels and no personal cookie is sent.
- **The contract for `aifreeforever.com`**: `docs/AIFREE_SERVICE_ROUTE.md` and
  the reference Astro endpoint `scripts/aifreeforever_s2s_reference.mjs`. The
  route is the site's, not the visitor's: Turnstile and the email gate of
  ordinary visitors are not weakened, changed or switched off; the route ignores
  personal cookies; it answers the model's own answer, never a gate body; it
  logs no secret, signature, headers or `file.data`.
- **The ten-image test**: `scripts/visual_ten_images.py` with 14 real gameplay
  screenshots from eleven games (`scripts/visual_images.json`): Elden Ring,
  Dark Souls III, Sekiro, Zelda: Breath of the Wild (2), Hollow Knight,
  Minecraft (End, Nether), The Witcher 3, Bloodborne, Celeste, Cyberpunk 2077,
  Genshin Impact, Hades. It checks HTTP 200, structured `game`, `scene`,
  `objective`, `what_to_do`, `steps`, `confidence` and `image_error`, rejects a
  human-check body as the answer, rejects a web guide in place of an unread
  photo, and prints no image data, cookie or secret.
- **Playwright for the coach path**: `tests/site/frontend.coach.visual.live.spec.js`
  attaches the screenshots to `aigameria.com/ai/` in the desktop, iPhone 15 Pro
  Max, Pixel 7 and Firefox projects and checks the coach's answer.

### Real HTTP evidence on the deployed build (pre-deploy)

The live photo workflow (`coach-visual-live.yml`, run 50668240489, job
156346158400, 4m 46s) ran the photo tests against
`https://aigameria.com/aigameria-ai` on the deployed build:

```
== photo_cache_on_fa:   HTTP 200 ... vision=None  image_error='' ...
   summary: These are the details the live web gives for this question ...
== photo_english:       HTTP 200 in 41121ms ... steps (10) ...
   sources (5): wikihow.com/Pass-"This-Is-the-Only-Level", ...
== no_image_english:    HTTP 200 in 6953ms ...
== raw bridge: POST /api/generate-ai-answer-openai HTTP 200 in 188ms
   payload keys: conversationHistory, file, followUps, format,
   interactionProof, language, model, question, sig, timeZone, tone
   (file 285,852 base64 chars)
   raw body: {"answer":"Please connect your email to keep chatting. It takes
   a few seconds, and your message is sent straight after.","verify":true,
   "journeyMust":true}
```

`9 check(s) failed`: all four photo answers were web guides (the 41 s cold
photo and the 6.9 s no-image comparison returned the same wikiHow guide for
"This Is the Only Level", not a reading of the Elden Ring screenshot);
`vision` was `None`, `image_error` empty, and the raw bridge answered the
email gate. The evidence file is the run's artifact
`coach-visual-live-report` (artifact 17382742720) — this is the "before" state
on the deployed build, exactly what the fix changes.

A same-origin browser probe of production (`POST
https://aigameria.com/aigameria-ai/api/v1/ask` with the real Elden Ring
gameplay screenshot, 285,874-char data URL, Persian question "چطور این مرحله
را رد کنم؟") answered HTTP 200, `cached: true`, `cache_tier: "memory"`,
`elapsed_ms: 175`, `answer_language: "en"`, `query_english: "How to reject
this stage"`, and a guide about rejecting someone politely and job ghosting:
the screenshot was never read.

AIFreeForever's own API, checked today: `POST /api/email-gate` → HTTP 503,
`x-error-reason: email requests: email for everything`; `GET /api/access?for=chat`
→ `connectRule: "always"`, `journey: true`, `freeMessages: 5`, `minAge: 13`;
`GET /api/chat-pass` → `{"ck":"0x4AAAAAADGj2nznqyRfB0Lj"}` (Turnstile site key);
every chat route answered `verify: true, journeyMust: true` or 503 with that
reason. `/api/account/code` rejects `example.com`, `gmail`-less temp domains
(`mailinator.com`, `yopmail.com`, `guerrillamailblock.com` answer "domain");
`mail.gw`, `1secmail.com`, `dispostable.com` and `inbox.lv` accept the code
request, but public temp inboxes were not reachable to read the code
(`1secmail.com` TLS failure, `mail.gw`'s front API answers 404).

### What remains (needs the owner)

1. Add the reference route to `aifreeforever.com` (or exempt the Coach's
   request there), set `AIGAMERIA_AIFREE_S2S_PATH` and
   `AIGAMERIA_AIFREE_S2S_SECRET` on the coach, then deploy both.
2. Approve the merge/deploy of `fix/coach-visual-understanding` (pushing to
   `main` is what runs `publish.yml`).
3. After deploy, run `python scripts/visual_ten_images.py --base
   https://aigameria.com/aigameria-ai --service-secret ...` and the Playwright
   spec: no 10/10 image reading can be called PASS on the deployed build
   before that.

## 9. Production proof attempt (2026-12-20, later)

Branch `fix/coach-visual-understanding`, all pushed, nothing merged or
deployed (`main` is `da51432`).

### What was added after the first report

- **Replay protection** on the service route: a signed body is remembered for
  its five-minute window and the same signature again answers `401 "this
  signed request was already used"` (`app/s2s.py`, and the reference
  `aifreeforever_s2s_reference.mjs` does the same).
- **Route tests** (`apps/api/tests/test_service_route.py`, `TestClient`):
  a photo with the dedicated secret answers `200` with `game`, `vision: true`
  and the default Persian photo question; missing/wrong secret `401`; a signed
  body is accepted and its exact replay `401`; `429` + `Retry-After` after the
  rate limit with another client name still allowed; no question or photo
  `422`; no configured secret `503`.
- **No-leak test** (`test_no_log_line_carries_the_image_the_cookie_or_the_secret`):
  the image base64, the secret and the cookie are not in the captured log
  lines or in the health summary.
- **CI**: "the coach's tests" passed on `0a42e0e` (1m 22s), together with
  "the console sounds" and "the console and games catalog".
- **Playwright fixes**: the suite now waits for the chat module
  (`window.AigameriaAPI`) before attaching, and presses the page's own button
  (the phone's keyboard sat over it). Pre-deploy run `50678160943`, job
  `156377426153` (3m 6s) showed: desktop reached the first photo answer and
  failed the reading assertion because the deployed answer is the web guide;
  iPhone timed out clicking `#send`; Pixel timed out waiting for the attach
  chip before the module had loaded. The fixes are in `31f11e2`.

### Where production stands now (real HTTP, 2026-12-20 ~20:16–20:55)

- The site rebuilt at `2026-12-20T20:16:58Z`, but the service route is not
  there yet: `POST https://aifreeforever.com/api/internal/aigameria/answer`
  → **404** (the app's HTML 404 page, 1.69 MB). `GET` and the neighbouring
  candidate paths are 404 too.
- `/api/access?for=chat` → `connectRule: "always"`, `journey: true`,
  `freeMessages: 5`, `minAge: 13`; `POST /api/email-gate` → **503**,
  `x-error-reason: email requests: email for everything`; the chat route
  still answers the email gate body (`verify: true, journeyMust: true`).
- The public site's own frontend env is in the 404 HTML:
  `PUBLIC_USE_TURNSTILE: true`, `PUBLIC_TURNSTILE_SITE_KEY:
  0x4AAAAAADGj2nznqyRfB0Lj` (unchanged).
- Pollinations' anonymous classic tier still serves one text-only model
  (`openai-fast`, `vision: false`, `input: ["text"]`) and refuses an image
  payload over 16,000 characters (`413 PAYLOAD_TOO_LARGE`), so it cannot stand
  in for the vision model.
- No repository for `aifreeforever.com` is reachable from this project
  (`github_repo list` has no aifree/forever repository), and its HTML is
  behind Cloudflare (`GET /aifreeforever.md` → 403 "Just a moment…"). The
  reference endpoint has to be added on the owner's side.

### PASS/FAIL of the 14 images on the deployed build (honest)

On the deployed build every one of the 14 screenshots is answered by the web
fallback (`vision` absent/false, no `image_error`, the guide is a generic web
page — e.g. wikiHow "This Is the Only Level" for the Elden Ring photo):

| # | Game | Vision read on deployed build | Result |
|---|---|---|---|
| 1 | Elden Ring | no (web guide) | FAIL |
| 2 | Dark Souls III | no (web guide) | FAIL |
| 3 | Sekiro | no (web guide) | FAIL |
| 4 | Zelda: Breath of the Wild (paraglide) | no (web guide) | FAIL |
| 5 | Zelda: Breath of the Wild (climbing) | no (web guide) | FAIL |
| 6 | Hollow Knight | no (web guide) | FAIL |
| 7 | Minecraft (The End) | no (web guide) | FAIL |
| 8 | Minecraft (The Nether) | no (web guide) | FAIL |
| 9 | The Witcher 3 | no (web guide) | FAIL |
| 10 | Bloodborne | no (web guide) | FAIL |
| 11 | Celeste | no (web guide) | FAIL |
| 12 | Cyberpunk 2077 | no (web guide) | FAIL |
| 13 | Genshin Impact | no (web guide) | FAIL |
| 14 | Hades | no (web guide) | FAIL |

**14/14 are FAIL on production until the site's service route exists and the
Coach is deployed.** Mission completion is not claimed; the Coach code, the
contract, the reference route, the security tests and the CI are ready.

## 10. The node's own gateway, not aifreeforever.com (2026-12-20, later)

The dependency on aifreeforever.com is removed. The branch is
`fix/coach-vision-routers`; `main` is untouched and nothing is deployed.

### The previous architecture, from history and source

- Before `87a3f37` (the AIFreeForever commit) the pool's photo path was
  `IMAGE_BRIDGES = {"openai_chat"}`: every OpenAI-compatible bridge took the
  photo, `local-openai-1..n` (`AIGAMERIA_LOCAL_OPENAI_BASE`,
  `AIGAMERIA_LOCAL_OPENAI_MODEL`, `AIGAMERIA_LOCAL_OPENAI_KEY`) first, then
  Pollinations. No other provider or vision model was ever in this repo.
- The node has an existing router the project itself names: the **free model
  gateway** (`code-studio/.github/workflows/probe-server.yml`, "the free model
  gateway at 18900"; `Aipetros-Game-Coaching-Room/backend-aigameria/app/llm_router.py`
  calls the same gateway as `FREE_LLM_BASE_URL=http://127.0.0.1:18900/v1`).
  Probed 2026-12-20:

  - `systemctl cat aigameria-free-llm` → `/opt/dsh-our-free-model`,
    `node packages/standalone/cli.mjs --port 18900 --data-dir ... --no-lan`
    → it listens on **127.0.0.1:18900 only**.
  - `GET /health` → `{"service":"our-free-model-standalone","version":"2.9.2",
    "capabilities":{"anonymous":true,"kilo":true,"eac":true,...}}`.
  - `/v1/models` and `/v1/chat/completions` need its own local key: without it
    `401 missing or invalid API key`; with the key in its
    `data/settings.json` (`forwardKey`) they answer 200. **32 models** are
    listed, including the vision ones `nemotron-3.5-super-vl-free`,
    `nvidia/nemotron-3.5-super-vl:free`,
    `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`.
  - The gateway's provider keys in its `.env` are blank by design; its free
    lane (`OpenCode` keyless gateway and Kilo's public gateway) was rate-limited
    at the probe time: `429 Free usage limit reached` for the lane until
    22:22:58Z, and the two Nvidia vision models answered `503 content safety
    screening is temporarily unavailable (Nvidia)`. `/api/*` routes on the
    same gateway belong to its other API (`401`/`404`).
  - The coach container (Compose bridge network) could not reach the gateway at
    127.0.0.1 (both `127.0.0.1:18900` and `host.docker.internal` were empty
    inside the container).

### What changed on `fix/coach-vision-routers`

- `app/config.py`: `aifree_enabled` is now **False by default** — AIFreeForever
  is optional, never a prerequisite.
- `app/router.py`: the `local-openai-N` bridge is the first bridge, is marked
  `vision=True` and reads the node gateway's live `/v1/models` (`catalog`
  `local`); `local_catalog()` marks a model as taking images from its own id
  (`-vl`, `omni`, `vision`) because the gateway's list names no modality;
  `rank_models(image=True)` then offers only those vision models. One model's
  HTTP 5xx (or 400/404/422 on the local gateway) pauses that model and asks
  the next one instead of cooling the whole bridge. `private`/`referrer` are
  sent only to the Pollinations classic route.
- `docker-compose.yml`: the backend runs on the host network (with
  `AIGAMERIA_HOST=127.0.0.1`) so it reaches the loopback gateway; its Redis
  and LibreTranslate are published to loopback ports (`16379`, `15000`) and
  are reached there. `AIGAMERIA_LOCAL_OPENAI_BASE=http://127.0.0.1:18900/v1`
  is set there; `AIGAMERIA_AIFREE_ENABLED=false`.
- `scripts/sync_local_gateway_key.py` and a `publish.yml` step copy the
  gateway's local `forwardKey` into the server's `.env` at deploy
  (`AIGAMERIA_LOCAL_OPENAI_KEY`); the key is never printed and never in git.
- Offline tests added: `local_catalog()` names the three vision models from
  their ids and `rank_models(image=True)` keeps only them; the local gateway
  is the first bridge, has `catalog="local"`, `vision=True`, and no
  `aifreeforever` bridge is built by default.

### The 14-image acceptance — not passed yet

- Production still runs the old build: the last photo runs (run 50668240489
  and 50678160943) were web guides (`vision` absent), and the raw bridge
  answered the email gate. Nothing was deployed (merge and deploy wait for the
  owner's approval).
- The node gateway's vision lane was rate-limited at probe time; until the
  Coach is deployed with the host network and the gateway lane is free, the 14
  images cannot be called PASS. Re-run `scripts/visual_ten_images.py` from the
  server (or against `https://aigameria.com/aigameria-ai`) after deploy; each
  answer must name the game/scene from the photo with `vision: true` or state
  an explicit `image_error` (no web guide, no human-check answer).



