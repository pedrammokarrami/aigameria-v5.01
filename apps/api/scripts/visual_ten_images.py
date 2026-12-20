#!/usr/bin/env python3
"""The ten-image test of the AIGAMERIA coach's permanent vision path.

Uses only the Python standard library. It sends the real screenshots listed in
services/api/scripts/visual_images.json (eleven games and more) to the coach and
checks every answer:

    python3 scripts/visual_ten_images.py --base https://aigameria.com/aigameria-ai
    python3 scripts/visual_ten_images.py --base http://127.0.0.1:8095 \
        --service-secret "$AIGAMERIA_S2S_SECRET"

With ``--service-secret`` (or the AIGAMERIA_S2S_SECRET environment variable)
each request is signed and goes to the server-to-server route
``/api/v1/service/ask``; without it the public ``/api/v1/ask`` is asked.

For every screenshot the run requires an evaluable answer:

  * HTTP 200 and a structured answer;
  * a reading from the screenshot (``vision: true``) that names the game or the
    scene, the objective, the move to make and the steps, with a confidence,
    and/or an explicit ``image_error`` saying why the model could not read it;
  * never a human check body ("tick the box", "check you're human", "connect
    your email") as the model's answer;
  * never a web guide in place of the reading: a photo the model could not read
    carries no steps and no sources, and a reading keeps its game from the photo.

The report it writes (``--out``) and its lines never carry the image data, a
cookie or the service secret.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import hmac
import json
import os
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(HERE, "visual_images.json")
QUESTIONS = {
    "fa": "چطور این مرحله را رد کنم؟",
    "en": "How do I pass this level?",
}
CHECK_WORDS = ("tick the box", "check you're human", "connect your email")
USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"


def sign_body(secret: str, timestamp: str, body: bytes) -> str:
    message = timestamp.encode("utf-8") + b"." + body
    return hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()


def fetch_image(url: str, timeout: float) -> str:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        raw = response.read()
        kind = (response.headers.get("Content-Type") or "image/png").split(";")[0].strip()
    if kind not in ("image/jpeg", "image/png", "image/webp"):
        kind = "image/png"
    return f"data:{kind};base64,{base64.b64encode(raw).decode('ascii')}"


def ask(
    base: str,
    path: str,
    question: str,
    image: str,
    language: str,
    secret: str,
    timeout: float,
) -> dict:
    payload = {
        "question": question,
        "language": language,
        "include_sources": True,
        "use_cache": True,
        "image": image,
    }
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": USER_AGENT,
    }
    if secret:
        timestamp = str(int(time.time()))
        headers.update(
            {
                "x-aigameria-client": "visual-ten-images",
                "x-aigameria-timestamp": timestamp,
                "x-aigameria-signature": sign_body(secret, timestamp, body),
            }
        )
    request = urllib.request.Request(
        base.rstrip("/") + path, data=body, headers=headers, method="POST"
    )
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", "replace")
            status = response.status
            reason = response.headers.get("x-error-reason") or ""
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "replace")
        status = exc.code
        reason = (exc.headers or {}).get("x-error-reason") or ""
    elapsed = (time.perf_counter() - started) * 1000.0
    parsed = {}
    try:
        parsed = json.loads(raw)
    except Exception:  # noqa: BLE001 - the raw body is what came back
        parsed = {}
    return {
        "status": status,
        "ms": elapsed,
        "reason": reason,
        "body": parsed,
        "chars": len(raw),
    }


def judge(entry: dict, result: dict, label: str) -> list:
    """The failures of one screenshot test; empty when the answer is good."""
    failures = []
    if result["status"] != 200:
        failures.append(f"{label}: HTTP {result['status']} {result['reason']}".strip())
        return failures
    body = result["body"] or {}
    structured = body.get("structured") or {}
    markdown = str(body.get("markdown") or "")
    lowered = markdown.lower()
    if any(word in lowered for word in CHECK_WORDS):
        failures.append(f"{label}: a human check was printed as the answer")
    if not structured:
        failures.append(f"{label}: no structured answer")
        return failures
    vision = bool(structured.get("vision"))
    image_error = str(structured.get("image_error") or "")
    steps = structured.get("steps") or []
    sources = structured.get("sources") or []
    if vision:
        if not (structured.get("game") or structured.get("scene")):
            failures.append(f"{label}: the photo was read but the game and scene are empty")
        if not structured.get("what_to_do") and not steps:
            failures.append(f"{label}: no steps were given for a read photo")
        confidence = structured.get("confidence")
        if confidence is None or not (0.0 <= float(confidence) <= 1.0):
            failures.append(f"{label}: the confidence is not between 0 and 1")
        elif structured.get("game") and float(confidence) <= 0.0:
            failures.append(f"{label}: a named game has no confidence")
    else:
        if not image_error:
            failures.append(f"{label}: an unread photo does not say why")
        if steps or sources:
            failures.append(f"{label}: a web guide stands in for the photo reading")
    return failures


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="https://aigameria.com/aigameria-ai")
    parser.add_argument("--service-secret", default=os.environ.get("AIGAMERIA_S2S_SECRET", ""))
    parser.add_argument("--language", default="fa")
    parser.add_argument("--timeout", type=float, default=120.0)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--out", default="visual-ten-images.json")
    args = parser.parse_args()

    with open(IMAGES, "r", encoding="utf-8") as handle:
        images = json.load(handle)
    entries = images[: max(1, args.limit)]
    path = "/api/v1/service/ask" if args.service_secret else "/api/v1/ask"
    print(f"base={args.base} path={path} images={len(entries)} (secret is not printed)")

    report = {
        "base": args.base,
        "path": path,
        "language": args.language,
        "started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "tests": [],
    }
    failures = []
    for index, entry in enumerate(entries, 1):
        label = f"{index:02d} {entry.get('game', 'unknown')}"
        question = QUESTIONS.get(args.language, QUESTIONS["fa"])
        try:
            image = fetch_image(entry["url"], args.timeout)
            result = ask(
                args.base,
                path,
                question,
                image,
                args.language,
                args.service_secret,
                args.timeout,
            )
            failures.extend(judge(entry, result, label))
            body = result["body"] or {}
            structured = body.get("structured") or {}
            test = {
                "image": entry["url"],
                "game": entry.get("game", ""),
                "stage": entry.get("stage", ""),
                "status": result["status"],
                "ms": round(result["ms"]),
                "cache_tier": body.get("cache_tier"),
                "reason": result["reason"],
                "structured": structured,
                "markdown": str(body.get("markdown") or "")[:800],
            }
            report["tests"].append(test)
            print(
                "== {label}: HTTP {status} in {ms:.0f}ms vision={vision} "
                "image_error={error!r} game={game!r} steps={steps} sources={sources} "
                "confidence={confidence}".format(
                    status=test["status"],
                    ms=test["ms"],
                    vision=structured.get("vision"),
                    error=structured.get("image_error") or "",
                    game=structured.get("game") or "",
                    steps=len(structured.get("steps") or []),
                    sources=len(structured.get("sources") or []),
                    confidence=structured.get("confidence"),
                    label=label,
                )
            )
            for key in ("scene", "objective", "what_to_do", "summary"):
                if structured.get(key):
                    print(f"   {key}: {str(structured[key])[:200]}")
            for number, step in enumerate((structured.get("steps") or [])[:6], 1):
                print(f"   {number}. {str(step)[:160]}")
        except Exception as exc:  # noqa: BLE001 - a failed fetch is reported
            failures.append(f"{label}: {type(exc).__name__}: {exc}")
            report["tests"].append(
                {"image": entry["url"], "game": entry.get("game", ""), "error": f"{type(exc).__name__}: {exc}"}
            )
            print(f"== {label}: ERROR {type(exc).__name__}: {exc}")

    read = sum(1 for test in report["tests"] if (test.get("structured") or {}).get("vision"))
    check_answers = sum(
        1
        for test in report["tests"]
        if any(word in str(test.get("markdown") or "").lower() for word in CHECK_WORDS)
    )
    report["summary"] = {
        "tests": len(report["tests"]),
        "evaluable": len(report["tests"]) - sum(1 for test in report["tests"] if test.get("error")),
        "read_from_the_photo": read,
        "not_read_with_an_explicit_error": sum(
            1
            for test in report["tests"]
            if (test.get("structured") or {}).get("image_error")
        ),
        "human_check_printed_as_answer": check_answers,
        "failures": failures,
        "ok": not failures,
    }
    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=2)
    print()
    print(json.dumps(report["summary"], ensure_ascii=False, indent=2))
    print(f"report: {args.out}")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
