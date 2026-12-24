# AI architecture data

`ai-architecture.json` is written here by the AI Intelligence Core after the
first live analysis (`POST /api/v1/ai/analyze`) and is served read-only by
`GET /api/v1/ai/architecture`. When the file is missing the core starts from
its canonical nine-capability baseline and writes that baseline here.

The file lives in this directory so the Docker image ships with it and the
Compose mount (`./data:/app/data`) keeps a refreshed analysis across restarts.
