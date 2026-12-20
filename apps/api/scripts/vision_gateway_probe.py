#!/usr/bin/env python3
"""Read-only probe of the node's existing free model gateway for vision.

    python3 scripts/vision_gateway_probe.py [--base http://127.0.0.1:18900] [--token aigameria]

It reads /health and /v1/models, names the vision models the gateway lists,
and sends one real screenshot with a vision model, printing the status and the
answer. Nothing is written; no secret is printed.
"""

from __future__ import annotations

import argparse
import base64
import glob
import json
import urllib.error
import urllib.request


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


def vision_models(models: list) -> list:
    found = []
    for entry in models:
        if not isinstance(entry, dict):
            continue
        model_id = str(entry.get("id") or entry.get("name") or "")
        architecture = entry.get("architecture") if isinstance(entry.get("architecture"), dict) else {}
        modalities = [
            str(item).lower()
            for item in (
                entry.get("input_modalities")
                or architecture.get("input_modalities")
                or []
            )
        ]
        modality = str(architecture.get("modality") or entry.get("modality") or "")
        name = model_id.lower()
        if (
            "image" in modalities
            or "image" in modality.lower()
            or any(token in name for token in ("-vl", "vl-", "vision", "omni", "gemma-3", "gpt-4o", "qwen2.5-vl"))
        ):
            found.append(model_id)
    return found


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:18900")
    parser.add_argument("--token", default="aigameria")
    parser.add_argument("--image", default="/opt/aigameria-v5.01/tests/console-home/references/ps5.png")
    parser.add_argument("--timeout", type=float, default=90.0)
    args = parser.parse_args()

    status, body = call(args.base, "/health", timeout=8)
    print(f"gateway /health: HTTP {status} {body[:400]}")

    status, body = call(args.base, "/v1/models", timeout=20)
    print(f"gateway /v1/models: HTTP {status} ({len(body)} chars)")
    models = []
    try:
        payload = json.loads(body)
        models = payload.get("data") if isinstance(payload, dict) else payload
        if not isinstance(models, list):
            models = []
    except Exception:  # noqa: BLE001
        models = []
    print(f"models: {len(models)}")
    ids = [str(entry.get("id") or entry.get("name") or "") for entry in models if isinstance(entry, dict)]
    print("model ids: " + ", ".join(ids[:60]))
    vision = vision_models(models)
    print("vision candidates: " + ", ".join(vision[:20]))

    paths = sorted(glob.glob(args.image))
    print(f"image: {paths[0] if paths else 'none'}")
    if not paths:
        return 1
    with open(paths[0], "rb") as handle:
        raw = handle.read()
    data_url = "data:image/png;base64," + base64.b64encode(raw).decode("ascii")
    print(f"image bytes={len(raw)} data_url={len(data_url)}")

    candidates = vision[:3] or ids[:1]
    for model in candidates:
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
            "max_tokens": 200,
        }
        status, body = call(
            args.base,
            "/v1/chat/completions",
            payload,
            headers={"Authorization": f"Bearer {args.token}"},
            timeout=args.timeout,
        )
        print(f"gateway vision {model} with token: HTTP {status} {body[:800]}")
    payload["model"] = candidates[0]
    status, body = call(args.base, "/v1/chat/completions", payload, timeout=args.timeout)
    print(f"gateway vision {candidates[0]} no token: HTTP {status} {body[:500]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
