#!/usr/bin/env python3
"""Read-only probe of the node's existing free model gateway for vision.

    python3 scripts/vision_gateway_probe.py [--base http://127.0.0.1:18900] [--token aigameria]

It reads /health and /v1/models, names the vision models the gateway lists,
and sends one real screenshot with a vision model, printing the status and the
answer. When the model list is not readable it asks the models its router's
existing preferred list names (source of the game coaching room's router).
Nothing is written; no secret is printed.
"""

from __future__ import annotations

import argparse
import base64
import glob
import json
import urllib.error
import urllib.request

# The models the project's existing router (Aipetros game coaching room,
# app/llm_router.py PREFERRED_FREE_MODELS) asks the same gateway for, in order.
PREFERRED_MODELS = [
    "deepseek-v4.1-flash-free",
    "kimi-k3",
    "particle-ai/particle-1:free",
    "nvidia/nemotron-3.5-super-vl:free",
    "openrouter/free",
    "kilo-auto/free",
    "liquid/lfm-3-1.7b:free",
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "recursive/flint-v1.0:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "nvidia/nemotron-3.5-lightning:free",
    "baidu/ernie-5.5-flash-preview:free",
]
VISION_TOKENS = ("-vl", "vl-", "vision", "omni", "gemma-3", "gpt-4o", "qwen2.5-vl")


def call(base: str, path: str, payload=None, headers=None, timeout: float = 30.0):
    data = None
    method = "GET"
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        method = "POST"
    all_headers = {"Accept": "application/json", "Content-Type": "application/json"}
    if headers:
        all_headers.update(headers)
    request = urllib.request.Request(
        base.rstrip("/") + path, data=data, headers=all_headers, method=method
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode("utf-8", "replace")
    except Exception as exc:  # noqa: BLE001
        return 0, f"{type(exc).__name__}: {exc}"


def model_ids(body: str) -> list:
    try:
        payload = json.loads(body)
    except Exception:  # noqa: BLE001
        return []
    models = payload.get("data") if isinstance(payload, dict) else payload
    if not isinstance(models, list):
        return []
    return [
        str(entry.get("id") or entry.get("name") or "")
        for entry in models
        if isinstance(entry, dict) and (entry.get("id") or entry.get("name"))
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:18900")
    parser.add_argument("--token", default="aigameria")
    parser.add_argument("--image", default="/opt/aigameria-v5.01/tests/console-home/references/ps5.png")
    parser.add_argument("--timeout", type=float, default=90.0)
    args = parser.parse_args()
    auth = {"Authorization": f"Bearer {args.token}"}

    status, body = call(args.base, "/health", timeout=8)
    print(f"gateway /health: HTTP {status} {body[:300]}")

    for path in ("/v1/models", "/models"):
        for label, headers in (("no token", None), ("token", auth)):
            status, body = call(args.base, path, headers=headers, timeout=20)
            ids = model_ids(body)
            print(f"{path} ({label}): HTTP {status} ({len(body)} chars, {len(ids)} models)")
            if status == 200:
                print("  ids: " + ", ".join(ids[:60]))
                vision = [
                    model for model in ids
                    if any(token in model.lower() for token in VISION_TOKENS)
                ]
                print("  vision ids: " + ", ".join(vision[:12]))
                break
            else:
                print(f"  body: {body[:200]}")
        else:
            continue
        break

    paths = sorted(glob.glob(args.image))
    print(f"image: {paths[0] if paths else 'none'}")
    if not paths:
        return 1
    with open(paths[0], "rb") as handle:
        raw = handle.read()
    data_url = "data:image/png;base64," + base64.b64encode(raw).decode("ascii")
    print(f"image bytes={len(raw)} data_url={len(data_url)}")

    # A text request first, to see the gateway answer at all.
    for model in ["deepseek-v4.1-flash-free", "openrouter/free", "any"]:
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": "Say hello in one word."}],
            "max_tokens": 30,
        }
        status, body = call(args.base, "/v1/chat/completions", payload, headers=auth, timeout=30)
        print(f"gateway text {model}: HTTP {status} {body[:300]}")
        if status == 200:
            break

    vision_models = ["nvidia/nemotron-3.5-super-vl:free", "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"]
    for model in vision_models:
        payload = {
            "model": model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Describe what this image shows in one short sentence."},
                        {"type": "image_url", "image_url": {"url": data_url}},
                    ],
                }
            ],
            "max_tokens": 120,
        }
        status, body = call(args.base, "/v1/chat/completions", payload, headers=auth, timeout=args.timeout)
        print(f"gateway vision {model} (token): HTTP {status} {body[:500]}")
        status, body = call(args.base, "/v1/chat/completions", payload, timeout=args.timeout)
        print(f"gateway vision {model} (no token): HTTP {status} {body[:400]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
