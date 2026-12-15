# The repository, as it is

One repository for Aigameria: the page (front) and the coach (back), and the one
contract they share. Nothing else sits here.

```
docs/                  MIGRATION.md, REPOSITORY.md (this file)
packages/contracts/    ask.request.schema.json, ask.response.schema.json,
                       index.js (the paths), README.md
apps/web/              the page: index.html, README.md,
                       src/{chat, ai, ai/shaders, ui}, src/styles.css, vendor/
  src/chat/            the only place the page reaches the network:
                       aigameria-adapter.js, aigameria-backend.js, voice.js
apps/api/              the coach: app/ (one file per concern), pipeline.py,
                       tests/ (pytest), scripts/ (smoke, audits, VPS deploy),
                       deploy/ (the nginx route), Dockerfile, docker-compose.yml,
                       requirements*.txt, pytest.ini, .env.example, README.md
.github/CODEOWNERS     one person reads every change
```

## The order to split in

`apps/web/src` is the only code here that is still growing; the coach is one
module per concern already. When a file of the page grows past its budget
(450 lines of JS, 650 of CSS), it splits in a change of its own:

| File | Lines | How it splits |
|---|---|---|
| `apps/web/src/styles.css` | 1414 | `src/styles/`: stage, shell, media, glass, composer, chat, responsive, imported in that order |
| `apps/web/src/main.js` | 829 | `src/ui/`: the turns (markdown), the attachments, the microphone, the lightbox |

## What runs it

`code-studio` is a separate site and app. It runs the order for this repository
as the mission `aigameria v5 architecture`: the layout and the syntax are checked
on the server at `/opt/aigameria-v5`, the tree is kept in git at `main`, and the
published coach is read back.
