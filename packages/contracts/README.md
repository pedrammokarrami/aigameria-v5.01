# contracts

The one contract the two apps share: the ask route and the voice route.

| File | What it is |
|---|---|
| `index.js` | the paths, the cache tiers and the two checks, framework-free |
| `ask.request.schema.json` | the body of `POST /api/v1/ask` |
| `ask.response.schema.json` | what it answers |

The coach validates its body with these checks (`app/schemas.py` keeps the Python
models) and the page reads the answer by them
(`apps/web/src/chat/aigameria-backend.js`). A change to a route changes this
package first, then the two sides in the same pull request.
