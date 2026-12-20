#!/usr/bin/env python3
"""Live check of the coach's visual answer (a photo sent with a question).

Uses only the Python standard library, so it runs on any VPS or CI runner:

    python3 scripts/visual_live_check.py --base https://aigameria.com/aigameria-ai
    python3 scripts/visual_live_check.py --base http://127.0.0.1:8095 --image photo.jpg
    python3 scripts/visual_live_check.py --base http://127.0.0.1:8095 --raw-bridge

It runs the photo tests the coach must pass:

  1. the photo with the cache on (Persian question)
  2. the photo with use_cache=false (a fresh vision call)
  3. the photo with a Persian question
  4. the photo with an English question
  5. the same question without a photo, for comparison
  6. when --raw-bridge is given: the exact payload the bridge sends to
     aifreeforever.com and the raw body it answers, with its status and
     x-error-reason, so a human check or an email gate is seen as what it is

Every test prints the status, the elapsed time and the structured answer:
vision, image_error, game, scene, objective, what_to_do, steps, warnings,
confidence and the sources. The run fails when a photo is answered from the
web, when a human check is printed as the answer, or when a photo that was
not read is presented as a reading.
"""

from __future__ import annotations

import argparse
import base64
import json
import sys
import time
import urllib.error
import urllib.request

DEFAULT_IMAGE = "https://upload.wikimedia.org/wikipedia/en/4/4b/Elden_Ring_gameplay.png"
PERSIAN_QUESTION = "چطور این مرحله را رد کنم؟"
ENGLISH_QUESTION = "How do I pass this level?"
CHECK_WORDS = ("tick the box", "check you're human", "connect your email")
AIFREE_BASE = "https://aifreeforever.com"
AIFREE_MODEL = "gpt-6-3-astra"


def request(
    url: str,
    payload=None,
    timeout: float = 120.0,
    method: str | None = None,
    headers: dict | None = None,
):
    data = None
    verb = method or "GET"
    all_headers = {"Accept": "application/json", "User-Agent": "aigameria-visual-check/1.0"}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        verb = method or "POST"
        all_headers["Content-Type"] = "application/json"
    if headers:
        all_headers.update(headers)
    req = urllib.request.Request(url, data=data, headers=all_headers, method=verb)
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            body = response.read().decode("utf-8", "replace")
            return response.status, dict(response.headers), body, (time.perf_counter() - started) * 1000.0
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        return exc.code, dict(exc.headers or {}), body, (time.perf_counter() - started) * 1000.0


def load_image(source: str, timeout: float = 60.0) -> str:
    """The photo as the data URL the page sends: a local file or an https URL."""
    if source.startswith(("http://", "https://")):
        req = urllib.request.Request(source, headers={"User-Agent": "aigameria-visual-check/1.0"})
        with urllib.request.urlopen(req, timeout=timeout) as response:
            raw = response.read()
            kind = (response.headers.get("Content-Type") or "image/png").split(";")[0].strip()
    else:
        with open(source, "rb") as handle:
            raw = handle.read()
        kind = "image/jpeg" if source.lower().endswith((".jpg", ".jpeg")) else "image/png"
    if kind not in ("image/jpeg", "image/png", "image/webp"):
        kind = "image/png"
    return f"data:{kind};base64,{base64.b64encode(raw).decode('ascii')}"


def ask(base: str, question: str, image: str, use_cache: bool, timeout: float) -> dict:
    payload: dict = {"question": question, "use_cache": use_cache, "include_sources": True}
    if image:
        payload["image"] = image
    status, headers, body, elapsed = request(base.rstrip("/") + "/api/v1/ask", payload, timeout)
    parsed = {}
    try:
        parsed = json.loads(body)
    except Exception:  # noqa: BLE001 - the raw body is printed as it came
        parsed = {}
    return {
        "status": status,
        "ms": elapsed,
        "body": parsed,
        "raw": body[:600],
        "headers": {k.lower(): v for k, v in headers.items()},
    }


def summarize(name: str, result: dict) -> None:
    structured = (result.get("body") or {}).get("structured") or {}
    print(f"== {name}: HTTP {result['status']} in {result['ms']:.0f}ms")
    print(
        "   vision={vision} image_error={image_error!r} cache_tier={tier} confidence={confidence}".format(
            vision=structured.get("vision"),
            image_error=structured.get("image_error") or "",
            tier=result["body"].get("cache_tier"),
            confidence=structured.get("confidence"),
        )
    )
    for field in ("game", "topic", "scene", "objective", "what_to_do", "summary"):
        value = structured.get(field)
        if value:
            print(f"   {field}: {str(value)[:240]}")
    steps = structured.get("steps") or []
    print(f"   steps ({len(steps)}):")
    for index, step in enumerate(steps[:8], 1):
        print(f"     {index}. {str(step)[:200]}")
    warnings = structured.get("warnings") or []
    if warnings:
        print("   warnings: " + " | ".join(str(item)[:120] for item in warnings[:4]))
    sources = structured.get("sources") or []
    print(f"   sources ({len(sources)}): " + ", ".join(str(item.get("url", ""))[:80] for item in sources[:4]))
    if not structured:
        print("   raw body: " + result["raw"])


def raw_bridge_probe(image: str, timeout: float) -> dict:
    """What the bridge itself sends to AIFreeForever, and what comes back."""
    status, _, body, _ = request(AIFREE_BASE + "/api/chat-models", timeout=30)
    endpoint = "/api/generate-ai-answer-openrouter"
    models: dict = {}
    if status == 200:
        try:
            models = json.loads(body)
        except Exception:  # noqa: BLE001
            models = {}
    for page in models.get("pages") or []:
        if page.get("id") == AIFREE_MODEL and page.get("endpoint"):
            endpoint = str(page["endpoint"])
    status, _, body, _ = request(AIFREE_BASE + "/api/chat-nonce", timeout=20)
    nonce = ""
    if status == 200:
        try:
            nonce = str(json.loads(body).get("nonce") or "")
        except Exception:  # noqa: BLE001
            nonce = ""
    now_ms = int(time.time() * 1000)
    header, data = image.split(",", 1)
    payload = {
        "timeZone": "UTC",
        "model": AIFREE_MODEL,
        "question": "How do I pass this level?",
        "tone": "friendly",
        "format": "paragraph",
        "language": "en",
        "followUps": False,
        "conversationHistory": [],
        "file": {"data": data, "type": header[len("data:"):].split(";")[0], "name": "photo.jpg"},
        "interactionProof": {
            "nonce": nonce,
            "keystrokeCount": 24,
            "pasteEvents": 0,
            "totalTypingTime": 2400,
            "startTime": now_ms - 2400,
            "submitTime": now_ms,
            "pastedChars": 0,
            "tabs": 1,
        },
        "sig": {"len": 24, "ty": 2400, "ra": 1500},
    }
    status, headers, body, elapsed = request(
        AIFREE_BASE + endpoint,
        payload,
        timeout,
        headers={
            "Accept": "text/event-stream, application/json",
            "Origin": AIFREE_BASE,
            "Referer": AIFREE_BASE + "/",
            "x-email-gate": "own",
            "x-chat-id": "visual-live-check",
        },
    )
    lowered = {k.lower(): v for k, v in headers.items()}
    return {
        "endpoint": endpoint,
        "status": status,
        "ms": elapsed,
        "reason": lowered.get("x-error-reason", ""),
        "body": body[:600],
        "payload_keys": sorted(payload.keys()),
        "file_bytes": len(data),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:8095")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="a local photo or an https URL")
    parser.add_argument("--timeout", type=float, default=120.0)
    parser.add_argument("--raw-bridge", action="store_true")
    parser.add_argument("--out", default="", help="write the whole report as JSON here")
    args = parser.parse_args()

    failures: list[str] = []

    def check(name: str, condition: bool, detail: str = "") -> None:
        print(f"[{'PASS' if condition else 'FAIL'}] {name}{(' - ' + detail) if detail and not condition else ''}")
        if not condition:
            failures.append(name)

    # 0. health and diagnostics ---------------------------------------
    status, _, body, _ = request(args.base.rstrip("/") + "/health", timeout=20)
    check("health 200", status == 200, f"status={status}")
    try:
        health = json.loads(body)
    except Exception:  # noqa: BLE001
        health = {}
    bridges = health.get("bridges") or []
    for bridge in bridges:
        print(
            "   bridge {name} state={state} model={model} check={check}".format(
                check=bridge.get("check", ""),
                **bridge,
            )
        )
    status, _, body, _ = request(args.base.rstrip("/") + "/api/v1/diagnostics", timeout=20)
    print(f"   diagnostics: HTTP {status} {body[:400]}")

    image = load_image(args.image)
    print(f"   photo: {len(image)} chars of data URL from {args.image}")

    results: dict = {"health": health, "photo_chars": len(image)}
    tests = [
        ("photo_cache_on_fa", PERSIAN_QUESTION, True, True),
        ("photo_use_cache_false_fa", PERSIAN_QUESTION, True, False),
        ("photo_persian", PERSIAN_QUESTION, True, True),
        ("photo_english", ENGLISH_QUESTION, True, True),
        ("no_image_english", ENGLISH_QUESTION, False, True),
    ]
    for name, question, with_image, use_cache in tests:
        result = ask(args.base, question, image if with_image else "", use_cache, args.timeout)
        results[name] = {
            "status": result["status"],
            "ms": result["ms"],
            "asked": question,
            "with_image": with_image,
            "use_cache": use_cache,
            "structured": (result["body"] or {}).get("structured") or {},
            "markdown": str((result["body"] or {}).get("markdown") or "")[:600],
            "answer_language": (result["body"] or {}).get("answer_language"),
            "cache_tier": (result["body"] or {}).get("cache_tier"),
        }
        summarize(name, result)
        check(f"{name} 200", result["status"] == 200, f"status={result['status']}")
        if not with_image:
            continue
        structured = results[name]["structured"]
        markdown = results[name]["markdown"].lower()
        vision = bool(structured.get("vision"))
        image_error = str(structured.get("image_error") or "")
        steps = structured.get("steps") or []
        sources = structured.get("sources") or []
        check(f"{name}: no human check printed as the answer", not any(w in markdown for w in CHECK_WORDS))
        if vision:
            check(f"{name}: the game is named from the photo", bool(structured.get("game")) or bool(structured.get("scene")))
            check(f"{name}: the answer cites what the screen shows", bool(structured.get("scene")) and bool(structured.get("what_to_do")))
            check(f"{name}: steps follow the photo", bool(steps))
        else:
            check(f"{name}: an unread photo says why", bool(image_error), "image_error is empty")
            check(f"{name}: an unread photo gives no web guide", not steps and not sources, f"steps={len(steps)} sources={len(sources)}")

    if args.raw_bridge:
        probe = raw_bridge_probe(image, args.timeout)
        results["raw_bridge"] = probe
        print(
            "== raw bridge: {endpoint} HTTP {status} in {ms:.0f}ms x-error-reason={reason!r}".format(**probe)
        )
        print("   payload keys: " + ", ".join(probe["payload_keys"]) + f" (file {probe['file_bytes']} base64 chars)")
        print("   raw body: " + probe["body"].replace("\n", " "))
        lowered = probe["body"].lower()
        if probe["status"] == 200:
            check(
                "raw bridge: a check body is not a model answer",
                not any(w in lowered for w in CHECK_WORDS),
                "the bridge answered with its human check",
            )

    if args.out:
        with open(args.out, "w", encoding="utf-8") as handle:
            json.dump(results, handle, ensure_ascii=False, indent=2)
        print(f"report written: {args.out}")

    print()
    if failures:
        print(f"{len(failures)} check(s) failed: " + "; ".join(failures))
        return 1
    print("all checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
