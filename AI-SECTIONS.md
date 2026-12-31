# Every AI part of Aigameria and how it is connected

The Aigameria site is served from one repository and every AI part of it talks to
one backend (`apps/api`) through the same-origin routes below. The backend reaches
the open, keyless **Aigameria Petros API** (`https://aipetros.xyz/v1`,
`petros-auto`) first, over HTTPS, from whatever system it runs on (Linux, macOS,
Windows, a container or a VPS). Older keyless bridges and public translation
endpoints stay as fallbacks only when the Petros bridge is disabled, cooling down
or fails.

## The AI sections and their training

Each section has a written specialist training in `apps/api/app/specialists.py`.
The live list, including the exact instruction text, is at
`GET /api/v1/specialists` (or `/aigameria-ai/api/v1/specialists` through the site).

| Section of the site | Where it is used | Backend route | Specialist id |
|---|---|---|---|
| AI core / Coach room | `apps/web/src/chat`, `/ai/`, `/coach/` | `POST /api/v1/ask` | `coach` |
| Screen photo or video answer | photos and video frames attached in `/ai/` or `/coach/` | `POST /api/v1/ask` with `attachments` (or the older `image`) | `coach_photo` |
| Coach question normalization | before live guide research | internal (`normalize_question`) | `search_query` |
| Coach answer localization | answers in languages other than English | internal (`translate_bundle`) | `answer_localization` |
| Coach JSON repair | malformed structured answer | internal (`_repair_json`) | `json_repair` |
| Game Sub live subtitles | `site/game-sub` | `POST /aigameria-ai/api/v1/translate` | `game_sub` |
| Game Sub interface words | language chosen on step 1 of Game Sub | `POST /aigameria-ai/api/v1/translate/strings` | `game_sub_interface` |
| Hub live search cards | `site/hub/agc.js`, also `site/first-page` search | `POST /aigameria-ai/api/v1/translate` (`section: hub_search`) | `hub_search` |
| Account page Game Sub panel | `site/account/account.js` | `POST /aigameria-ai/api/v1/translate` (`section: account_sub`) | `account_sub` |
| Coach voice output | `/ai/`, `/coach/`, `site/game-sub` | `POST /api/v1/say` (Edge TTS on the server) | speech service (not an LLM prompt) |
| Voice note input | microphone in `/ai/` | `POST /api/v1/voice` (faster-whisper on the server) | speech service (not an LLM prompt) |

The hub cards and the account Game Sub panel ask the backend first; the older
public engines are only used if the backend cannot answer, and the page reports
which one answered.

## The Petros API bridge

- Config: `AIGAMERIA_PETROS_ENABLED=true`, `AIGAMERIA_PETROS_BASE=https://aipetros.xyz/v1`,
  `AIGAMERIA_PETROS_MODEL=petros-auto`, `AIGAMERIA_PETROS_API_KEY=` (empty by default).
- `apps/api/app/router.py` builds `petros-api` as the first bridge for every
  request: coach completions, query normalization, answer localization, Game Sub
  lines, interface strings and hub/account translations.
- When the Petros bridge is healthy (`BridgeRouter.prefers_llm`), translation
  specialists ask it before any public keyless engine; when it fails or is
  disabled, the existing keyless chain answers so the site keeps working.

## Run the server on any system

The backend is plain Python 3.12 with a `Dockerfile` and `docker-compose.yml`, and
it only needs outbound HTTPS to reach the Petros API; no provider key or local
model is required.

```bash
# Linux, macOS or Windows (PowerShell/cmd work the same with `python`)
cd apps/api
python -m venv .venv
# Linux/macOS: source .venv/bin/activate   Windows: .venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # cp on Linux/macOS; adjust only if needed
python -m app.main
```

or with Docker, on any machine with Docker installed:

```bash
cd apps/api
docker compose up -d --build
```

Check the connection:

```bash
curl -s http://127.0.0.1:8095/health
# expect "ai": {"primary_bridge":"petros-api","petros_enabled":true,...}
# and a "petros-api" entry in "bridges"
curl -s http://127.0.0.1:8095/api/v1/specialists
```
