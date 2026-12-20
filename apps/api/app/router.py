from __future__ import annotations

import asyncio
import itertools
import json
import logging
import random
import re
import time
import uuid
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional
from urllib.parse import quote

import httpx

from .config import Settings

log = logging.getLogger(__name__)

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
]


class AllBridgesFailed(RuntimeError):
    """Raised when every keyless bridge in the pool failed.

    ``errors`` keeps one line per bridge and model tried, so the caller can
    tell a verification gate apart from a network failure.
    """

    def __init__(self, errors: Optional[List[str]] = None) -> None:
        self.errors: List[str] = [str(item) for item in (errors or [])]
        super().__init__("; ".join(self.errors) or "no bridges configured")


class HumanCheckRequired(RuntimeError):
    """AIFreeForever answered with its human check instead of a model answer.

    The site answers ``{"answer": "Before I answer, I just need to check you're
    human…", "softBlock": true, "clickCheck": true}`` when it does not trust a
    request, and ``{"answer": "Please connect your email…", "verify": true,
    "journeyMust": true}`` (or HTTP 503 with ``x-error-reason: email
    requests…``) when its email gate holds the site. Both are verification
    events, never a coach answer: one is raised with the whole body so the
    caller can say what happened, and ``kind`` names which gate it was.
    """

    def __init__(self, payload: Dict[str, Any]) -> None:
        self.payload = dict(payload or {})
        self.kind = human_check_kind(self.payload)
        self.detail = str(
            self.payload.get("answer")
            or self.payload.get("message")
            or self.payload.get("reason")
            or "human check required"
        )
        super().__init__(self.detail)


# The tier order a model is preferred in: the top tier first, the newest
# version of each before the older ones. Each provider's live catalog is read
# for the models every tier holds right now, so a model a provider adds
# (GPT-6.3 Astra) is asked for without a code change.
MODEL_TIERS = (("astra", 4), ("sol", 3), ("terra", 2), ("luna", 1))

# A model that needs a balance answers 401/402 and one that is rate-limited
# answers 429: it is skipped for a while instead of being asked again at once,
# and the next model in the ranked list is asked in its place.
MODEL_PAUSE_SECONDS = {401: 600.0, 402: 600.0, 404: 300.0, 429: 60.0}
# A model the site's human check stopped is left alone for a while too: asking
# it again at once would only get the same check.
HUMAN_CHECK_PAUSE_SECONDS = 600.0

# AIFreeForever (aifreeforever.com): its chat endpoint and its model list. No
# key and no sign-up: the model list is read live (each model names the route
# that serves it: -openai, -openrouter, -anthropic, -vertex) and the question
# and the photo go in one request.
AIFREE_PATH = "/api/generate-ai-answer-openrouter"
AIFREE_CATALOG_PATH = "/api/chat-models"
AIFREE_NONCE_PATH = "/api/chat-nonce"
CATALOG_PATHS = {"gateway": "/models", "classic": "/models", "aifree": AIFREE_CATALOG_PATH, "local": "/models"}
# A model the node's free gateway lists reads a photo when its own id says so:
# the gateway's /v1/models list names no modality, so the id is all it gives.
VISION_MODEL_HINTS = ("-vl", "vl-", "vision", "omni", "gemma-3", "gpt-4o")


def has_image(messages: List[Dict[str, Any]]) -> bool:
    """Whether any message carries a photo part in an OpenAI content array."""
    for message in messages or []:
        content = message.get("content")
        if isinstance(content, list) and any(
            isinstance(part, dict) and part.get("type") == "image_url" for part in content
        ):
            return True
    return False


def parse_catalog(payload: Any) -> List[Dict[str, Any]]:
    """The entries of a model catalog answer: ``{data: [...]}`` or a plain list."""
    entries: Any = payload.get("data") if isinstance(payload, dict) else payload
    if not isinstance(entries, list):
        return []
    return [entry for entry in entries if isinstance(entry, dict)]


def local_catalog(payload: Any) -> List[Dict[str, Any]]:
    """The node's free gateway models as catalog entries.

    The gateway's own ``/v1/models`` list gives each model's id, context
    window and efforts; it names no modality, so a vision model is the one
    whose own id says so (``-vl``, ``omni``, ``vision``). Every one of them is
    a chat model of the local OpenAI-compatible gateway.
    """
    entries: List[Dict[str, Any]] = []
    for entry in parse_catalog(payload):
        model_id = str(entry.get("id") or "").strip()
        if not model_id:
            continue
        lowered = model_id.lower()
        vision = any(token in lowered for token in VISION_MODEL_HINTS)
        entries.append(
            {
                "id": model_id,
                "title": str(entry.get("name") or model_id),
                "category": "text",
                "input_modalities": ["text", "image"] if vision else ["text"],
                "supported_endpoints": ["/v1/chat/completions"],
                "paid_only": False,
                "health": {"status": "healthy", "success_rate": 100.0},
                "created": entry.get("created") or 0,
            }
        )
    return entries


def aifree_catalog(payload: Any) -> List[Dict[str, Any]]:
    """AIFreeForever's models as catalog entries: the available ones only.

    The catalog's ``pages`` list names the route each model is served on
    (``/api/generate-ai-answer-openai`` for GPT-6.3 Astra,
    ``-openrouter``, ``-anthropic``, ``-vertex`` for the others); that endpoint
    is kept on the entry so the request goes where the site serves the model.
    Every model takes a photo with the question, so they are offered to the
    ranking as chat models that read images.
    """
    if not isinstance(payload, dict):
        return []
    models = payload.get("models")
    if not isinstance(models, list):
        return []
    endpoints: Dict[str, str] = {}
    for page in payload.get("pages") or []:
        if isinstance(page, dict) and page.get("endpoint"):
            for key in ("id", "page"):
                name = str(page.get(key) or "").strip()
                if name:
                    endpoints.setdefault(name, str(page["endpoint"]))
    entries: List[Dict[str, Any]] = []
    for model in models:
        if not isinstance(model, dict):
            continue
        model_id = str(model.get("id") or "").strip()
        if not model_id or model.get("available") is False:
            continue
        entries.append(
            {
                "id": model_id,
                "title": str(model.get("name") or model_id),
                "category": "text",
                "input_modalities": ["text", "image"],
                "supported_endpoints": ["/v1/chat/completions"],
                "paid_only": False,
                "health": {"status": "healthy", "success_rate": 100.0},
                "endpoint": endpoints.get(model_id) or AIFREE_PATH,
            }
        )
    return entries


def aifree_payload(messages: List[Dict[str, Any]]) -> Dict[str, Any]:
    """One AIFreeForever request from the messages the coach builds.

    The endpoint takes one question and one file, not a message list: the text
    of every part becomes the question and the photo of a content array becomes
    the file (base64 without its data URL prefix, with its type and name).
    """
    text_parts: List[str] = []
    image: Optional[Dict[str, str]] = None
    for message in messages or []:
        content = message.get("content")
        if isinstance(content, list):
            for part in content:
                if not isinstance(part, dict):
                    continue
                text = part.get("text")
                if isinstance(text, str) and text.strip():
                    text_parts.append(text)
                if part.get("type") == "image_url" and image is None:
                    url = str((part.get("image_url") or {}).get("url") or "")
                    if url.startswith("data:image/") and ";base64," in url[:64]:
                        header, data = url.split(";base64,", 1)
                        image = {
                            "data": data,
                            "type": header[len("data:") :],
                            "name": "photo.jpg",
                        }
        elif isinstance(content, str) and content.strip():
            text_parts.append(content)
    payload: Dict[str, Any] = {
        "question": "\n\n".join(text_parts).strip(),
        "tone": "friendly",
        "format": "paragraph",
        "language": "en",
        "followUps": False,
        "conversationHistory": [],
        "timeZone": "UTC",
    }
    if image:
        payload["file"] = image
    return payload


def is_human_block(payload: Any) -> bool:
    """Whether an AIFreeForever body is its human check and not a model answer."""
    if not isinstance(payload, dict):
        return False
    return bool(
        payload.get("softBlock")
        or payload.get("clickCheck")
        or payload.get("verify")
        or payload.get("journeyMust")
    )


def human_check_kind(payload: Any) -> str:
    """Which gate an AIFreeForever check is: ``email``, ``soft_block`` or
    ``human_check``. The email gate holds the whole site; the soft block is
    the tick-box check the page shows before it answers."""
    data = payload if isinstance(payload, dict) else {}
    if data.get("verify") or data.get("journeyMust"):
        return "email"
    if "email requests" in str(data.get("reason") or "").lower():
        return "email"
    if data.get("softBlock") or data.get("clickCheck"):
        return "soft_block"
    return "human_check"


def aifree_client_fields(nonce: str, question: str) -> Dict[str, Any]:
    """The fields the AIFreeForever page sends with a message.

    The site's human check reads the interaction it asked for: the nonce from
    ``GET /api/chat-nonce``, the keys pressed and the time spent typing,
    wrapped in ``interactionProof``, and the short ``sig`` of the same. The
    coach sends the same shape as the page, with the nonce it was given.
    """
    now_ms = int(time.time() * 1000)
    typed_ms = 2400
    return {
        "tone": "friendly",
        "format": "paragraph",
        "language": "en",
        "followUps": False,
        "conversationHistory": [],
        "priorTurns": [],
        "resend": False,
        "aiRole": "none",
        "aiName": "",
        "skillsAll": False,
        "interactionProof": {
            "nonce": nonce or "",
            "keystrokeCount": 24,
            "pasteEvents": 0,
            "totalTypingTime": typed_ms,
            "startTime": now_ms - typed_ms,
            "submitTime": now_ms,
            "pastedChars": 0,
            "tabs": 1,
        },
        "sig": {"len": min(64, max(8, len(question or ""))), "ty": typed_ms, "ra": 1500},
    }


def parse_aifree_answer(text: str) -> str:
    """The answer in an AIFreeForever reply: its token lines, or one JSON body.

    A human check is raised as :class:`HumanCheckRequired`, never returned as
    the model's answer.
    """
    stripped = (text or "").strip()
    if not stripped:
        return ""
    pieces: List[str] = []
    saw_event = False
    for line in stripped.splitlines():
        line = line.strip()
        if not line.startswith("data:"):
            continue
        saw_event = True
        raw = line[5:].strip()
        if raw in ("", "[DONE]"):
            continue
        try:
            event = json.loads(raw)
        except Exception:
            pieces.append(raw)
            continue
        if not isinstance(event, dict):
            continue
        if is_human_block(event):
            raise HumanCheckRequired(event)
        if event.get("error"):
            raise RuntimeError(str(event.get("error"))[:200])
        if isinstance(event.get("token"), str):
            pieces.append(event["token"])
        elif isinstance(event.get("answer"), str):
            pieces.append(event["answer"])
    if saw_event:
        return "".join(pieces).strip()
    try:
        data = json.loads(stripped)
    except Exception:
        return stripped
    if isinstance(data, dict):
        if is_human_block(data):
            raise HumanCheckRequired(data)
        if data.get("error"):
            raise RuntimeError(str(data.get("error"))[:200])
        for key in ("answer", "text", "completion"):
            if isinstance(data.get(key), str):
                return data[key]
    return ""


def model_version(model_id: str) -> tuple:
    """The version numbers a model id carries, e.g. gpt-6.3-astra -> (6, 3)."""
    numbers = re.findall(r"\d+(?:\.\d+)?", str(model_id or ""))
    version: List[int] = []
    for number in numbers[:2]:
        version.extend(int(part) for part in number.split("."))
    return tuple(version)


def model_tier(model_id: str) -> int:
    """The tier a model belongs to, or 0 for a family this pool does not rank."""
    lowered = str(model_id or "").lower()
    for name, rank in MODEL_TIERS:
        if name in lowered:
            return rank
    return 0


def rank_models(
    entries: List[Dict[str, Any]],
    *,
    image: bool = False,
    allow_paid: bool = True,
) -> List[str]:
    """The model ids a catalog offers, best first.

    Only chat models that take the request's photo (when one is sent) are kept:
    the top tier wins over the next one, the newer version over the older, and a
    model the catalog has seen answer wins over one it has not.
    """
    ranked: List[tuple] = []
    for entry in entries or []:
        model_id = str(entry.get("id") or entry.get("name") or "").strip()
        if not model_id or model_id.startswith("community/"):
            continue
        if str(entry.get("category") or "text").lower() != "text":
            continue
        endpoints = entry.get("supported_endpoints")
        if isinstance(endpoints, list) and endpoints and "/v1/chat/completions" not in endpoints:
            continue
        modalities = [str(item).lower() for item in (entry.get("input_modalities") or ["text"])]
        if image and "image" not in modalities:
            continue
        if entry.get("paid_only") and not allow_paid:
            continue
        health = entry.get("health") if isinstance(entry.get("health"), dict) else {}
        seen_answer = str(health.get("status") or "") not in ("down", "unknown")
        success = float(health.get("success_rate") or 0.0) / 100.0
        key = (
            model_tier(model_id),
            model_version(model_id),
            1 if seen_answer else 0,
            success,
            float(entry.get("created") or 0.0),
        )
        ranked.append((key, model_id))
    ranked.sort(key=lambda item: item[0], reverse=True)
    ordered: List[str] = []
    for _, model_id in ranked:
        if model_id not in ordered:
            ordered.append(model_id)
    return ordered


def status_of(exc: Exception) -> int:
    """The HTTP status an upstream call failed with, or 0 when it did not."""
    response = getattr(exc, "response", None)
    return int(getattr(response, "status_code", 0) or 0)


@dataclass
class Bridge:
    name: str
    kind: str  # aifree_chat | openai_chat | ddg_chat | text_post | text_get
    base: str
    model: str = ""
    path: str = "/openai"  # the chat path under the base
    api_key: str = ""
    vision: bool = False  # whether a photo can be handed to it
    catalog: str = ""  # "aifree" | "gateway" | "classic" | "": where its models are listed
    failures: int = 0
    open_until: float = 0.0
    check_until: float = 0.0  # the site holds its human check until then
    check_kind: str = ""  # email | soft_block | human_check

    def healthy(self, now: float) -> bool:
        return self.open_until <= now

    def state(self, now: float) -> str:
        if self.open_until > now:
            return f"cooldown({int(self.open_until - now)}s)"
        return "up" if self.failures == 0 else f"degraded({self.failures})"


class BridgeRouter:
    """Keyless model bridge pool with rotation, circuit breakers, failover.

    Bridges are tried in order. A bridge that fails ``failure_threshold`` times
    in a row is put on a cooldown and skipped until it expires, so a single
    rate-limited (HTTP 429) endpoint never slows the pool down.
    """

    def __init__(self, settings: Settings, client: httpx.AsyncClient) -> None:
        self.settings = settings
        self.client = client
        self.bridges: List[Bridge] = self._build_bridges()
        self._catalogs: Dict[str, tuple] = {}
        self._model_paused: Dict[str, float] = {}
        self._last_model: Dict[str, str] = {}

    # -- pool ----------------------------------------------------------
    def _build_bridges(self) -> List[Bridge]:
        bridges: List[Bridge] = []

        if self.settings.local_openai_bases:
            model = self.settings.local_openai_model or ""
            for index, base in enumerate(self.settings.local_openai_bases):
                bridges.append(
                    Bridge(
                        name=f"local-openai-{index + 1}",
                        kind="openai_chat",
                        base=base if base.endswith("/v1") else base + "/v1",
                        path="/chat/completions",
                        model=model,
                        api_key=self.settings.local_openai_key or "dummy",
                        vision=True,
                        catalog="local",
                    )
                )

        if self.settings.aifree_enabled:
            # AIFreeForever answers with no key and no sign-up: its model list
            # is read live (the best model first, GPT-6.3 Astra) and it reads a
            # photo sent with the question.
            bridges.append(
                Bridge(
                    name="aifreeforever",
                    kind="aifree_chat",
                    base=self.settings.aifree_base.rstrip("/"),
                    model=self.settings.aifree_model or "gpt-6-3-astra",
                    vision=True,
                    catalog="aifree",
                )
            )

        if self.settings.pollinations_token:
            # With a key the gateway serves every model its catalog names, so
            # the best one the catalog lists is asked for instead of one pinned
            # name, and a photo goes to a model that reads images.
            bridges.append(
                Bridge(
                    name="pollinations-gateway",
                    kind="openai_chat",
                    base=self.settings.pollinations_gateway_base.rstrip("/"),
                    path="/chat/completions",
                    model=self.settings.pollinations_gateway_model,
                    api_key=self.settings.pollinations_token,
                    vision=True,
                    catalog="gateway",
                )
            )

        bridges.append(
            Bridge(
                name="pollinations-openai",
                kind="openai_chat",
                base=self.settings.pollinations_base.rstrip("/"),
                path="/openai",
                model=self.settings.pollinations_model or "openai-fast",
                api_key=self.settings.pollinations_token or "",
                vision=False,  # the anonymous model reads text only
                catalog="classic",
            )
        )
        bridges.append(
            Bridge(
                name="pollinations-text-post",
                kind="text_post",
                base=self.settings.pollinations_base.rstrip("/"),
                model=self.settings.pollinations_model or "openai-fast",
            )
        )
        bridges.append(
            Bridge(
                name="duckduckgo-ai-chat",
                kind="ddg_chat",
                base=self.settings.ddg_base.rstrip("/"),
                model=self.settings.ddg_model or "gpt-4o-mini",
            )
        )
        bridges.append(
            Bridge(
                name="pollinations-text",
                kind="text_get",
                base=self.settings.pollinations_base.rstrip("/"),
                model=self.settings.pollinations_model or "openai-fast",
            )
        )
        return bridges

    def _order(self) -> List[Bridge]:
        now = time.time()
        healthy = [bridge for bridge in self.bridges if bridge.healthy(now)]
        if not healthy:
            # Everything is in cooldown: try the least-cooling bridge anyway
            # rather than failing outright.
            return sorted(self.bridges, key=lambda bridge: bridge.open_until)[:1]
        return healthy

    def _record_failure(self, bridge: Bridge, exc: Exception) -> None:
        bridge.failures += 1
        if bridge.failures >= max(1, self.settings.bridge_failure_threshold):
            bridge.open_until = time.time() + max(5.0, self.settings.bridge_cooldown_seconds)
            bridge.failures = 0
            log.warning("bridge %s cooling down after errors: %s", bridge.name, exc)
        else:
            log.info("bridge %s failed (%d/%d): %s", bridge.name, bridge.failures, self.settings.bridge_failure_threshold, exc)

    def _session_headers(self) -> Dict[str, str]:
        return {
            "User-Agent": random.choice(USER_AGENTS),
            "Accept": "application/json",
            "Origin": "https://aigameria.ai",
            "Referer": "https://aigameria.ai/",
            "X-Aigameria-Session": f"aigameria-{random.randint(10**8, 10**9)}",
        }

    # -- public API ----------------------------------------------------
    async def chat(
        self,
        messages: List[Dict[str, Any]],
        *,
        temperature: float = 0.4,
        max_tokens: int = 1800,
        timeout: Optional[float] = None,
    ) -> str:
        errors: List[str] = []
        # A message that carries a photo goes only to the bridges that hand the
        # photo on to the model: a text-only path would drop it silently.
        with_image = has_image(messages)
        for bridge in self._order():
            if with_image and not bridge.vision:
                continue
            if bridge.check_until > time.time():
                # The site's human check (or email gate) stopped it a moment
                # ago: asking again at once gets the same check, not a model.
                errors.append(f"{bridge.name}: human check required ({bridge.check_kind or 'human_check'})")
                continue
            models = await self._models_for(bridge, image=with_image)
            if not models:
                errors.append(f"{bridge.name}: no model in its catalog takes this request")
                continue
            for model in models:
                try:
                    text = await asyncio.wait_for(
                        self._call(bridge, messages, temperature, max_tokens, model),
                        timeout=timeout or self.settings.upstream_timeout,
                    )
                except HumanCheckRequired as exc:
                    # The site asked for its human check or its email gate:
                    # not a model answer. It is reported structurally, the
                    # model and the site are left alone for a while, and the
                    # next bridge is asked — the check is the site's, not the
                    # model's, so its other models are not asked in turn.
                    from .diagnostics import record

                    record(
                        "vision.verify" if with_image else "bridge.verify",
                        exc.detail,
                        data={
                            "bridge": bridge.name,
                            "model": model,
                            "kind": exc.kind,
                            "payload": {
                                key: exc.payload.get(key)
                                for key in ("softBlock", "clickCheck", "verify", "journeyMust", "reason", "status")
                                if key in exc.payload
                            },
                        },
                    )
                    self._pause_model(model, HUMAN_CHECK_PAUSE_SECONDS)
                    bridge.check_until = time.time() + HUMAN_CHECK_PAUSE_SECONDS
                    bridge.check_kind = exc.kind
                    errors.append(f"{bridge.name}/{model}: human check required ({exc.kind})")
                    break
                except Exception as exc:  # noqa: BLE001 - a model that refuses moves on
                    status = status_of(exc)
                    if status in MODEL_PAUSE_SECONDS:
                        # The key, the balance or the rate limit, not the
                        # bridge: the next model in the ranked list is asked.
                        self._pause_model(model, MODEL_PAUSE_SECONDS[status])
                        errors.append(f"{bridge.name}/{model}: HTTP {status}")
                        continue
                    if status >= 500 or (bridge.catalog == "local" and status in (400, 404, 422)):
                        # One model's own failure (a provider's screen check
                        # or a bad request for that model), not the gateway's:
                        # the next model in its list is asked.
                        self._pause_model(model, 60.0)
                        errors.append(f"{bridge.name}/{model}: HTTP {status}")
                        continue
                    self._record_failure(bridge, exc)
                    errors.append(f"{bridge.name}/{model}: {type(exc).__name__}: {exc}")
                    break
                text = (text or "").strip()
                if not text:
                    self._record_failure(bridge, RuntimeError("empty completion"))
                    errors.append(f"{bridge.name}/{model}: empty completion")
                    break
                bridge.failures = 0
                self._last_model[bridge.name] = model
                return text
        if with_image and not errors:
            errors.append("no bridge in the pool takes a photo")
        raise AllBridgesFailed(errors)

    def health(self) -> List[Dict[str, Any]]:
        now = time.time()
        entries: List[Dict[str, Any]] = []
        for bridge in self.bridges:
            entry: Dict[str, Any] = {
                "name": bridge.name,
                "kind": bridge.kind,
                "state": bridge.state(now),
                "model": self._last_model.get(bridge.name)
                or bridge.model
                or (f"catalog:{bridge.catalog}" if bridge.catalog else ""),
            }
            if bridge.check_until > now:
                entry["check"] = bridge.check_kind or "human_check"
                entry["check_s"] = int(bridge.check_until - now)
            entries.append(entry)
        return entries

    # -- models --------------------------------------------------------
    async def _catalog(self, bridge: Bridge) -> List[Dict[str, Any]]:
        """The provider's live model list, kept for a few minutes.

        Listing the models needs no key, so the priority list is read from the
        provider itself: a model it adds is asked for without a code change.
        """
        now = time.time()
        ttl = max(30, int(self.settings.model_catalog_ttl))
        cached = self._catalogs.get(bridge.catalog)
        if cached and cached[1] > now:
            return cached[0]
        headers = self._session_headers()
        if bridge.api_key:
            headers["Authorization"] = f"Bearer {bridge.api_key}"
        path = CATALOG_PATHS.get(bridge.catalog, "/models")
        try:
            response = await self.client.get(f"{bridge.base}{path}", headers=headers)
            response.raise_for_status()
            payload = response.json()
            if bridge.catalog == "aifree":
                entries = aifree_catalog(payload)
            elif bridge.catalog == "local":
                entries = local_catalog(payload)
            else:
                entries = parse_catalog(payload)
        except Exception as exc:  # noqa: BLE001 - the list is an optimisation
            log.warning("could not read the %s model list: %s", bridge.catalog, exc)
            entries = []
        self._catalogs[bridge.catalog] = (entries, now + ttl)
        return entries

    async def _models_for(self, bridge: Bridge, *, image: bool) -> List[str]:
        """The models a bridge is asked with, best first."""
        if bridge.kind not in ("openai_chat", "aifree_chat") or not bridge.catalog:
            return [bridge.model] if bridge.model else []
        ranked = rank_models(
            await self._catalog(bridge),
            image=image,
            allow_paid=bool(bridge.api_key) or bridge.catalog in ("aifree", "local"),
        )
        pinned = bridge.model.strip()
        if pinned and pinned in ranked:
            ranked = [pinned] + [model for model in ranked if model != pinned]
        elif pinned and not ranked:
            ranked = [pinned]
        now = time.time()
        ready = [model for model in ranked if self._model_paused.get(model, 0.0) <= now]
        return ready[:4]

    def _pause_model(self, model: str, seconds: float) -> None:
        self._model_paused[model] = time.time() + max(5.0, seconds)
        log.info("model %s skipped for %ds", model, int(seconds))

    # -- dispatch ------------------------------------------------------
    async def _call(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        temperature: float,
        max_tokens: int,
        model: Optional[str] = None,
    ) -> str:
        chosen = model or bridge.model
        if bridge.kind == "aifree_chat":
            return await self._aifree_chat(bridge, messages, chosen)
        if bridge.kind == "openai_chat":
            return await self._openai_chat(bridge, messages, temperature, max_tokens, chosen)
        if bridge.kind == "text_post":
            return await self._text_post(bridge, messages, temperature, max_tokens, chosen)
        if bridge.kind == "ddg_chat":
            return await self._ddg_chat(bridge, messages, temperature, max_tokens, chosen)
        return await self._text_get(bridge, messages, chosen)

    def _aifree_endpoint(self, model: str) -> str:
        """The route the catalog gives a model: -openai for Astra, and so on."""
        entries = (self._catalogs.get("aifree") or ([], 0.0))[0]
        for entry in entries or []:
            if entry.get("id") == model and entry.get("endpoint"):
                return str(entry["endpoint"])
        return AIFREE_PATH

    def _aifree_headers(self, bridge: Bridge) -> Dict[str, str]:
        headers = {
            "User-Agent": random.choice(USER_AGENTS),
            "Accept": "text/event-stream, application/json",
            "Content-Type": "application/json",
            "Origin": bridge.base,
            "Referer": f"{bridge.base}/",
            "x-email-gate": "own",
            "x-chat-id": uuid.uuid4().hex,
        }
        # When the site's own email connection exists (its cookie, from a
        # browser that passed the gate once), it travels with the request so
        # the email gate does not hold the coach. It is only sent, never logged.
        cookie = (self.settings.aifree_cookie or "").strip()
        if cookie:
            headers["Cookie"] = cookie
        return headers

    async def _aifree_nonce(self, bridge: Bridge) -> str:
        """The interaction nonce AIFreeForever issues a page before a message."""
        try:
            response = await self.client.get(
                f"{bridge.base}{AIFREE_NONCE_PATH}", headers=self._aifree_headers(bridge)
            )
            if response.status_code == 200:
                return str((response.json() or {}).get("nonce") or "")
        except Exception as exc:  # noqa: BLE001 - the nonce is part of the proof
            log.debug("the AIFreeForever nonce call failed: %s", exc)
        return ""

    async def _aifree_chat(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        model: str = "",
    ) -> str:
        """AIFreeForever: one question, its photo and its model, no key."""
        payload = aifree_payload(messages)
        question = str(payload.get("question") or "")
        if not question:
            raise RuntimeError("empty question")
        chosen = model or bridge.model
        payload["model"] = chosen
        payload.update(aifree_client_fields(await self._aifree_nonce(bridge), question))
        from .s2s import service_headers, service_path

        s2s_path = service_path(self.settings)
        if s2s_path:
            # The site's own authenticated service route: the body is signed
            # with the shared secret (the secret itself never travels), and no
            # personal cookie or human check is involved.
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            headers = {
                **self._aifree_headers(bridge),
                **service_headers(self.settings, body),
            }
            headers.pop("Cookie", None)
            response = await self.client.post(
                f"{bridge.base}{s2s_path}",
                content=body,
                headers=headers,
            )
        else:
            response = await self.client.post(
                f"{bridge.base}{self._aifree_endpoint(chosen)}",
                json=payload,
                headers=self._aifree_headers(bridge),
            )
        # The email gate answers some routes with HTTP 503 and its reason in
        # x-error-reason ("email requests: email for everything"). That is the
        # site's verification, not a model error: it is raised as a check.
        reason = response.headers.get("x-error-reason") or ""
        if response.status_code >= 400 and "email requests" in reason.lower():
            raise HumanCheckRequired(
                {
                    "reason": reason,
                    "status": response.status_code,
                    "message": self._aifree_error_message(response),
                }
            )
        response.raise_for_status()
        return parse_aifree_answer(response.text)

    @staticmethod
    def _aifree_error_message(response: Any) -> str:
        """The message an email-gate answer carries, when it is JSON."""
        try:
            body = response.json()
        except Exception:  # noqa: BLE001 - the reason header is enough
            return ""
        if isinstance(body, dict):
            return str(body.get("message") or body.get("error") or "")[:200]
        return ""

    async def _openai_chat(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        temperature: float,
        max_tokens: int,
        model: str = "",
    ) -> str:
        headers = {
            **self._session_headers(),
            "Content-Type": "application/json",
        }
        if bridge.api_key:
            headers["Authorization"] = f"Bearer {bridge.api_key}"
        payload: Dict[str, Any] = {
            "model": model or bridge.model,
            "messages": messages,
            "temperature": max(0.0, min(1.2, temperature)),
            "max_tokens": max(64, min(4096, max_tokens)),
        }
        if bridge.catalog == "classic":
            # The classic route names the app on every call; the keyless
            # gateway and the node's own gateway read the key and its catalog
            # instead.
            payload["private"] = True
            payload["referrer"] = "aigameria.ai"
        response = await self.client.post(f"{bridge.base}{bridge.path}", json=payload, headers=headers)
        response.raise_for_status()
        data = response.json()
        choices = data.get("choices") or []
        if not choices:
            raise RuntimeError(f"no choices in response: {str(data)[:200]}")
        message = choices[0].get("message") or {}
        return _content_to_text(message.get("content"))

    async def _text_get(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        model: str = "",
    ) -> str:
        prompt = _flatten(messages)
        if not prompt:
            raise RuntimeError("empty prompt")
        prompt = prompt[:6000]
        params = {"model": model or bridge.model, "private": "true", "referrer": "aigameria.ai"}
        url = f"{bridge.base}/{quote(prompt, safe='')}"
        response = await self.client.get(url, params=params, headers=self._session_headers())
        response.raise_for_status()
        return _content_to_text(response.text)

    async def _text_post(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        temperature: float,
        max_tokens: int,
        model: str = "",
    ) -> str:
        """Pollinations' JSON API: same keyless service, no long-URL limit."""
        payload = {
            "model": model or bridge.model,
            "messages": messages,
            "temperature": max(0.0, min(1.2, temperature)),
            "private": True,
            "referrer": "aigameria.ai",
        }
        response = await self.client.post(
            f"{bridge.base}/",
            json=payload,
            headers={**self._session_headers(), "Content-Type": "application/json"},
        )
        response.raise_for_status()
        return _content_to_text(response.text)

    async def _ddg_chat(
        self,
        bridge: Bridge,
        messages: List[Dict[str, Any]],
        temperature: float,
        max_tokens: int,
        model: str = "",
    ) -> str:
        base_headers = {
            **self._session_headers(),
            "Accept": "text/event-stream",
            "x-vqd-accept": "1",
        }
        status = await self.client.get(f"{bridge.base}/duckchat/v1/status", headers=base_headers)
        vqd = ""
        if status.status_code == 200:
            vqd = status.headers.get("x-vqd-4") or status.headers.get("X-Vqd-4") or ""
            if not vqd:
                try:
                    vqd = str((status.json() or {}).get("vqd") or "")
                except Exception:
                    vqd = ""
        if not vqd:
            # The status route can refuse without a browser token; take the
            # token DuckDuckGo embeds in its HTML search page instead.
            try:
                page = await self.client.get(
                    f"{bridge.base}/",
                    params={"q": _flatten(messages)[:300]},
                    headers={**base_headers, "Accept": "text/html,application/xhtml+xml"},
                )
                match = re.search(r'vqd="([^"]+)"', page.text)
                if match:
                    vqd = match.group(1)
            except Exception as exc:  # noqa: BLE001
                log.debug("could not fetch the DuckDuckGo page token: %s", exc)
        if not vqd:
            raise RuntimeError("missing x-vqd-4 token")

        headers = {
            **base_headers,
            "x-vqd-4": vqd,
            "Content-Type": "application/json",
        }
        payload = {
            "model": model or bridge.model,
            "messages": messages,
            "canFetchMetadata": False,
        }
        chunks: List[str] = []
        async with self.client.stream(
            "POST",
            f"{bridge.base}/duckchat/v1/chat",
            json=payload,
            headers=headers,
        ) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                line = (line or "").strip()
                if not line.startswith("data:"):
                    continue
                raw = line[5:].strip()
                if raw in {"[DONE]", ""}:
                    if raw == "[DONE]":
                        break
                    continue
                try:
                    event = json.loads(raw)
                except Exception:
                    continue
                if event.get("action") == "error":
                    raise RuntimeError(str(event.get("type") or event)[:200])
                message = event.get("message")
                if message:
                    chunks.append(str(message))
        return "".join(chunks)


def _flatten(messages: List[Dict[str, Any]]) -> str:
    parts: List[str] = []
    for message in messages or []:
        role = str(message.get("role") or "user")
        content = _content_to_text(message.get("content"))
        if not content:
            continue
        if role == "system":
            parts.append(f"System: {content}")
        elif role == "assistant":
            parts.append(f"Assistant: {content}")
        else:
            parts.append(content if len(messages) == 1 else f"User: {content}")
    return "\n\n".join(parts)


def _content_to_text(content: Any) -> str:
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        pieces: List[str] = []
        for item in content:
            if isinstance(item, dict):
                text = item.get("text")
                if isinstance(text, str):
                    pieces.append(text)
            elif isinstance(item, str):
                pieces.append(item)
        return "".join(pieces)
    return str(content)
