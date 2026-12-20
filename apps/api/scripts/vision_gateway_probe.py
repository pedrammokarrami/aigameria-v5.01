#!/usr/bin/env python3
"""Probe the node's free model gateway with its local key: models + one screenshot."""
from __future__ import annotations

import argparse
import base64
import glob
import json
import urllib.error
import urllib.request

VISION = ("-vl", "vl-", "omni", "vision", "gpt-4o")


def call(base, path, payload=None, headers=None, timeout=60):
    data = json.dumps(payload, ensure_ascii=False).encode() if payload is not None else None
    h = {"Accept": "application/json", "Content-Type": "application/json"}
    if headers:
        h.update(headers)
    req = urllib.request.Request(base.rstrip("/") + path, data=data, headers=h, method="POST" if data else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        return 0, f"{type(e).__name__}: {e}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:18900")
    ap.add_argument("--token", default="")
    ap.add_argument("--image", default="/opt/aigameria-v5.01/tests/console-home/references/ps5.png")
    ap.add_argument("--timeout", type=float, default=90.0)
    args = ap.parse_args()
    auth = {"Authorization": f"Bearer {args.token}"}
    s, b = call(args.base, "/v1/models", headers=auth, timeout=20)
    print(f"models: HTTP {s} ({len(b)} chars)")
    ids = []
    try:
        d = json.loads(b)
        ids = [str(m.get("id")) for m in (d.get("data") or []) if isinstance(m, dict) and m.get("id")]
    except Exception:
        pass
    print(f"model count: {len(ids)}")
    print("ids: " + ", ".join(ids[:40]))
    vis = [m for m in ids if any(t in m.lower() for t in VISION)]
    print("vision: " + ", ".join(vis))
    files = sorted(glob.glob(args.image))
    if not files:
        print("no image")
        return 1
    raw = open(files[0], "rb").read()
    url = "data:image/png;base64," + base64.b64encode(raw).decode()
    print(f"image bytes={len(raw)}")
    for model in (vis[:3] or ids[:1]):
        payload = {"model": model, "messages": [{"role": "user", "content": [
            {"type": "text", "text": "Describe what this image shows in one sentence."},
            {"type": "image_url", "image_url": {"url": url}}]}], "max_tokens": 120}
        s, b = call(args.base, "/v1/chat/completions", payload, headers=auth, timeout=args.timeout)
        print(f"vision {model}: HTTP {s} {b[:500].replace(chr(10), ' ')}")
    for model in (ids[:1] or ["auto"]):
        payload = {"model": model, "messages": [{"role": "user", "content": "Say hello in one word."}], "max_tokens": 20}
        s, b = call(args.base, "/v1/chat/completions", payload, headers=auth, timeout=40)
        print(f"text {model}: HTTP {s} {b[:300].replace(chr(10), ' ')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
