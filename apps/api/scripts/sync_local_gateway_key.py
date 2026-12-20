#!/usr/bin/env python3
"""Copy the node's own free model gateway key into this service's .env.

    python3 scripts/sync_local_gateway_key.py \
        --settings /opt/dsh-our-free-model/data/settings.json \
        --env /opt/aigameria-v5.01/apps/api/.env

The gateway's local API key (``forwardKey`` in its own settings.json) is
written into ``AIGAMERIA_LOCAL_OPENAI_KEY`` in the server's .env, so the coach
can call the gateway on 127.0.0.1:18900. It is never printed and never enters
git; when the gateway has no key yet, the .env is left as it was.
"""

from __future__ import annotations

import argparse
import json
import pathlib


def upsert(text: str, key: str, value: str) -> str:
    lines = text.splitlines()
    prefix = key + "="
    out = []
    done = False
    for line in lines:
        if line.startswith(prefix):
            out.append(prefix + value)
            done = True
        else:
            out.append(line)
    if not done:
        out.append(prefix + value)
    return "\n".join(out) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--settings", default="/opt/dsh-our-free-model/data/settings.json")
    parser.add_argument("--env", default=".env")
    parser.add_argument("--base", default="")
    args = parser.parse_args()

    settings_path = pathlib.Path(args.settings)
    key = ""
    if settings_path.exists():
        try:
            payload = json.loads(settings_path.read_text(encoding="utf-8"))
            if isinstance(payload, dict):
                key = str(payload.get("forwardKey") or "").strip()
        except Exception as exc:  # noqa: BLE001
            print(f"gateway settings could not be read: {type(exc).__name__}")
    if not key:
        print("the gateway has no forwardKey: the .env is left as it was")
        return 0

    env_path = pathlib.Path(args.env)
    text = env_path.read_text(encoding="utf-8") if env_path.exists() else ""
    text = upsert(text, "AIGAMERIA_LOCAL_OPENAI_KEY", key)
    if args.base:
        text = upsert(text, "AIGAMERIA_LOCAL_OPENAI_BASE", args.base)
    env_path.write_text(text, encoding="utf-8")
    print(f"AIGAMERIA_LOCAL_OPENAI_KEY set ({len(key)} chars), never printed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
