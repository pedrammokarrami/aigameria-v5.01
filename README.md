# Aigameria v5.01

Aigameria in one public repository: the page (front), the coach (back), the
hub's pages (`site/`), the wallet and the arena adapter (`server/`).

**The server reads every piece from this repository itself** — at the commit that
was merged — and builds and updates every platform from it. A push to `main` runs
`.github/workflows/publish.yml`: one approval (the `production` environment),
then the server reads this repository, builds the page, the hub, the level, the
social page, the AI core and the coach, restarts the wallet and the arena
adapter, and reads every live address back. Nothing is copied onto the server by
hand.

```
apps/web/              the page: index.html, src/{chat, ai, ai/shaders, ui}, vendor/three
apps/api/              the coach: app/ (one file per concern), tests/, scripts/,
                       deploy/, Dockerfile, docker-compose.yml, pytest.ini
packages/contracts/    the ask route, its request and its answer, as JSON Schema
docs/                  MIGRATION.md (what moved here), REPOSITORY.md (the map)
```

`code-studio` is a separate site and app of its own, not part of this
repository. It runs the architecture order for this repository as a mission
(`aigameria v5 architecture`): it reads this repository on the server at
`/opt/aigameria-v5`, keeps it in git at `main`, and reads the published
coach back.

Every AI part of the site (coach, photo answer, subtitles, interface words, hub search cards, account panel, answer localization and voice) runs on this repository's backend with its own specialist training and reaches the keyless Petros API first. The list and the training of each section are in `docs/AI-SECTIONS.md` and at `GET /aigameria-ai/api/v1/specialists`.

## Run each app on its own

The page needs no build step: serve `apps/web` as it is and open `index.html`
(it maps `three` to the vendored copy; it reaches the coach at
`window.AIGAMERIA_BACKEND`, else `aigameria.com`).

The coach is a Python service: `docker build -t aigameria-api apps/api`, or
`pip install -r requirements.txt && python -m app.main` in `apps/api` on port
8095 (it reads `$PORT` on a platform).
