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
