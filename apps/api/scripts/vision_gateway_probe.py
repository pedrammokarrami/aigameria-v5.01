#!/usr/bin/env python3
"""Read-only probe of the node's existing free AI gateway.

    python3 scripts/vision_gateway_probe.py [--base http://127.0.0.1:18900]

It reads the gateway's public model list, tries its anonymous chat route, and
sends one real screenshot when a vision model is listed. Nothing is written
and no secret is printed.
"""

from __future__ import annotations

import argparse
import base64
import glob
import json
import urllib.error
import urllib.request

VISION_TOKENS = ("-vl", "vl-", "vision", "omni", "gemma-3", "gpt-4o")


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
        models = payload.get("models") if isinstance(payload, dict) else []
    if not isinstance(models, list):
        return []
    ids = []
    for entry in models:
        if isinstance(entry, dict):
            model_id = str(entry.get("id") or entry.get("name") or entry.get("model") or "")
            if model_id:
                ids.append(model_id)
        elif isinstance(entry, str):
            ids.append(entry)
    return ids


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:18900")
    parser.add_argument("--image", default="/opt/aigameria-v5.01/tests/console-home/references/ps5.png")
    parser.add_argument("--timeout", type=float, default=90.0)
    args = parser.parse_args()

    ids = []
    for path in ("/api/v1/models", "/api/models/available", "/v1/models"):
        for label, headers in (
            ("none", None),
            ("bearer-anonymous", {"Authorization": "Bearer anonymous"}),
            ("bearer-aigameria", {"Authorization": "Bearer aigameria"}),
        ):
            status, body = call(args.base, path, headers=headers, timeout=20)
            found = model_ids(body)
            print(f"{path} [{label}]: HTTP {status} ({len(body)} chars, {len(found)} models)")
            if status == 200:
                print("  body: " + body[:500].replace("\n", " "))
                if not ids and found:
                    ids = found
                break
            if label == "none":
                print("  body: " + body[:160].replace("\n", " "))
        if ids:
            break
    print("models seen: " + ", ".join(ids[:40]))
    vision = [m for m in ids if any(t in m.lower() for t in VISION_TOKENS)]
    print("vision listed: " + ", ".join(vision[:12]))

    text_model = next((m for m in ids if m not in vision), ids[0] if ids else "auto")
    for path in ("/api/v1/chat/completions", "/api/proxy/v1/chat/completions", "/v1/chat/completions"):
        for label, headers in (("none", None), ("bearer-aigameria", {"Authorization": "Bearer aigameria"})):
            payload = {
                "model": text_model,
                "messages": [{"role": "user", "content": "Say hello in one word."}],
                "max_tokens": 30,
            }
            status, body = call(args.base, path, payload, headers=headers, timeout=30)
            print(f"text {path} [{label}] {text_model}: HTTP {status} {body[:260].replace(chr(10), ' ')}")
            if status == 200:
                break

    paths = sorted(glob.glob(args.image))
    print(f"image: {paths[0] if paths else 'none'}")
    if not paths or not vision:
        return 0
    with open(paths[0], "rb") as handle:
        raw = handle.read()
    data_url = "data:image/png;base64," + base64.b64encode(raw).decode("ascii")
    print(f"image bytes={len(raw)} data_url={len(data_url)}")
    for model in vision[:3]:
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
        for path in ("/api/v1/chat/completions", "/api/proxy/v1/chat/completions"):
            status, body = call(args.base, path, payload, headers={"Authorization": "Bearer aigameria"}, timeout=args.timeout)
            print(f"vision {path} {model}: HTTP {status} {body[:600].replace(chr(10), ' ')}")
            if status == 200:
                break
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
