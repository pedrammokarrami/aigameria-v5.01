# The architecture of Aigameria V5

Two apps and the one contract they share. `code-studio` is a separate site and
app: it runs the order that keeps this repository in shape
(`aigameria v5 architecture`), it is not an app of it.

## The two apps

| App | What it is | It starts from | It never |
|---|---|---|---|
| `apps/web` | the Aigameria page: the 3D core, the conversation, the media, the voice note | `index.html` (static, no build step) | imports the coach, builds anything |
| `apps/api` | the coach: deep search, the ADK agent, the model bridge, the cache | `app/main.py` (FastAPI), `Dockerfile` | knows the page |

The apps talk over **HTTP only** (`POST /api/v1/ask`, `POST /api/v1/voice`):
no file crosses a boundary. `packages/contracts` holds the request and the
answer as JSON Schema, data only and no imports.

## The layers inside an app

`apps/web`

```
index.html          the page: markup, the import map, the one module entry
src/main.js         the wiring: state, composer, attachments, voice, lightbox
src/chat/           the only place the page reaches the network
  aigameria-adapter.js   what is sent, and what the answer becomes
  aigameria-backend.js   the ask route
  voice.js               the voice route
src/ai/              the core: scene, geometry, shaders, springs, pulse
  shaders/             one shader per file
src/ui/              the HUD, anchored to the 3D frame
src/styles.css       the liquid glass shell
```

`apps/api`

```
app/main.py          the entry: the FastAPI app
app/<name>.py        one concern per file: cache, singleflight, deep_search,
                     adk_agent, router, translator, config, schemas, audit
app/pipeline.py      the order the layers are called in
tests/               the offline tests (pytest)
scripts/             smoke and audit commands, the VPS deploy
deploy/              the nginx route
```

## The rules

1. **One module, one job.** A file is named for what it does; a name that
   needs an "and" is two modules.
2. **No sideways imports.** The page reaches the coach over HTTP and its own
   modules over relative imports; an import that climbs above the repository is
   an error.
3. **The network lives in one layer.** `apps/web/src/chat` and
   `apps/web/game-library/store-adapter.js` are the only places the page
   calls `fetch` (the chat's routes and the server's game list);
   `apps/api/app/router.py` is the only place a model is reached.
4. **The entries are the contract**: `apps/web/index.html`,
   `apps/api/app/main.py`, `apps/api/Dockerfile`.
5. **Names**: kebab-case in JS, HTML and CSS; snake_case in Python.
6. **No secret in the repository**: `.env`, a key, a token. The values live in
   the server's environment, named in `.env.example`.
7. **No dependency, no build output**: `node_modules`, `dist`, `build`,
   `coverage`, `__pycache__` are never committed.
8. **The law is run by code-studio** (`aigameria v5 architecture`): it checks
   the layout, the syntax and the live coach on the server, and keeps the
   repository in git at `main`.
