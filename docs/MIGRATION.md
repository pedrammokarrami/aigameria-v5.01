# Where the code came from

Aigameria V5 holds Aigameria's two pieces in one repository: the page and the
coach. The code moved as it was, into the folder that names the app it belongs
to. `code-studio` stayed where it is: it is a separate site and app of its own.

## What moved where

| From | To | Moved as it was |
|---|---|---|
| `Aigameria/` (the 3D core and the page, static) | `apps/web/` | `index.html`, `src/`, `vendor/`, `README.md` |
| `../aigameria--backend-v2/app/` | `apps/api/app/` | the coach's modules |
| `../aigameria--backend-v2/{tests,scripts,deploy,docs}/` | `apps/api/` | its tests, commands, the nginx route, the model sources |
| `../aigameria--backend-v2/{Dockerfile,requirements*.txt,docker-compose.yml,README.md,.env.example,.dockerignore}` | `apps/api/` | the entry and its documentation |

The commit history of the two repositories stays where it was: this repository
starts at the move. The old folders are read-only from now on, and the next
change lands here.

## What was left behind, and why

| Left | Why |
|---|---|
| `Aigameria/account-preview.html` | untracked scratch preview of the account screen, not part of the product |
| `code-studio/` and everything in it (`server/`, `site/`, `public/`, `scripts/`, `tests/`, `tools/`, its workflows and its skills) | it is a separate site and app: not part of Aigameria |

## What the move changed

1. `apps/web/src/main.js`: the voice note called `fetch` itself, outside
   `src/chat`. The call moved to `apps/web/src/chat/voice.js`; the composer
   keeps its messages and its behaviour as it was.
2. `apps/api/app/utils.py` and `app/pipeline.py`: two of the coach's own tests
   were failing — `collapse` did not read a newline as whitespace, and
   `Warzone` was not a game it could name. Both were fixed, and its offline
   tests pass.
