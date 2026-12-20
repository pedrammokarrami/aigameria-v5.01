from __future__ import annotations

import hmac
import ipaddress
import hashlib
import json
import threading
import time
from collections import deque
from typing import Any, Deque, Dict, Optional, Tuple

from .config import Settings

# How far a signed service request's timestamp may be from now (seconds): a
# signed body cannot be replayed later than this.
SIGNATURE_WINDOW_SECONDS = 300.0


def sign_body(secret: str, timestamp: str, body: bytes) -> str:
    """The HMAC-SHA256 of ``timestamp.body`` with the shared service secret."""
    message = timestamp.encode("utf-8") + b"." + (body or b"")
    return hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()


def verify_signature(secret: str, timestamp: str, body: bytes, signature: str) -> bool:
    if not secret or not timestamp or not signature:
        return False
    try:
        age = abs(time.time() - float(timestamp))
    except (TypeError, ValueError):
        return False
    if age > SIGNATURE_WINDOW_SECONDS:
        return False
    return hmac.compare_digest(sign_body(secret, timestamp, body), str(signature).strip())


def _bearer(header: str) -> str:
    value = str(header or "").strip()
    if value.lower().startswith("bearer "):
        return value[7:].strip()
    return ""


class ServiceGuard:
    """The server-to-server gate of the AIGAMERIA service route.

    A trusted service presents the dedicated secret (``Authorization: Bearer``
    or ``X-Aigameria-Secret``), or a signed body (``X-Aigameria-Timestamp``
    with ``X-Aigameria-Signature = HMAC-SHA256(secret, timestamp + "." +
    body)``). An allowlist of IPs or CIDRs narrows who may call at all, and
    each client name may make only ``rate_per_minute`` requests a minute.
    Nothing here is logged with the secret, the cookie or the image.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.secret = (settings.s2s_secret or "").strip()
        self.rate_per_minute = max(1, int(settings.s2s_rate_per_minute or 30))
        self._allow = self._parse_allow(settings.s2s_allow or "")
        self._hits: Dict[str, Deque[float]] = {}
        self._seen: Dict[str, float] = {}
        self._lock = threading.Lock()

    @staticmethod
    def _parse_allow(raw: str) -> list:
        networks = []
        for piece in str(raw or "").split(","):
            text = piece.strip()
            if not text:
                continue
            try:
                networks.append(ipaddress.ip_network(text, strict=False))
            except ValueError:
                continue
        return networks

    @property
    def enabled(self) -> bool:
        return bool(self.secret)

    def allowed_ip(self, host: str) -> bool:
        if not self._allow:
            return True
        try:
            address = ipaddress.ip_address(str(host or "").strip())
        except ValueError:
            return False
        return any(address in network for network in self._allow)

    def check(self, host: str, headers: Dict[str, str], body: bytes = b"") -> Tuple[int, str, int]:
        """(status, reason, retry_after): 200 when allowed, else 401/403/429."""
        if not self.enabled:
            return 503, "the service route is not configured", 0
        if not self.allowed_ip(host):
            return 403, "this address is not allowed on the service route", 0
        lowered = {str(key).lower(): str(value) for key, value in (headers or {}).items()}
        secret = _bearer(lowered.get("authorization", "")) or lowered.get("x-aigameria-secret", "").strip()
        signature = lowered.get("x-aigameria-signature", "").strip()
        timestamp = lowered.get("x-aigameria-timestamp", "").strip()
        if signature:
            valid = verify_signature(self.secret, timestamp, body, signature)
            if valid and self._replayed(signature):
                # The same signed body again inside its window: a captured
                # request cannot be used a second time.
                return 401, "this signed request was already used", 0
        else:
            valid = bool(secret) and hmac.compare_digest(secret, self.secret)
        if not valid:
            return 401, "the service secret is not valid", 0
        client = lowered.get("x-aigameria-client", "aigameria").strip()[:40] or "aigameria"
        retry_after = self._take(client)
        if retry_after:
            return 429, f"the service rate limit is {self.rate_per_minute} requests a minute", retry_after
        if signature:
            self._remember(signature, float(timestamp) + SIGNATURE_WINDOW_SECONDS)
        return 200, "", 0

    def _replayed(self, signature: str) -> bool:
        with self._lock:
            until = self._seen.get(signature, 0.0)
            if until and until > time.time():
                return True
            if until:
                self._seen.pop(signature, None)
            return False

    def _remember(self, signature: str, until: float) -> None:
        now = time.time()
        with self._lock:
            if len(self._seen) > 4096:
                self._seen = {key: value for key, value in self._seen.items() if value > now}
            self._seen[signature] = until

    def _take(self, client: str) -> int:
        """Take one request for ``client``; 0 when allowed, else Retry-After."""
        now = time.time()
        window = 60.0
        with self._lock:
            hits = self._hits.setdefault(client, deque())
            while hits and now - hits[0] >= window:
                hits.popleft()
            if len(hits) >= self.rate_per_minute:
                return max(1, int(window - (now - hits[0])) + 1)
            hits.append(now)
            return 0


def service_path(settings: Settings) -> str:
    """The site's own service route (aifreeforever.com), when one is named."""
    path = (settings.aifree_s2s_path or "").strip()
    if not path or not (settings.aifree_s2s_secret or "").strip():
        return ""
    return path if path.startswith("/") else "/" + path


def service_headers(settings: Settings, body: bytes) -> Dict[str, str]:
    """Headers for the signed service request to aifreeforever.com.

    The shared secret itself is never sent: each request carries its timestamp
    and the HMAC of ``timestamp.body``, so a captured request is useless to
    another path and expires after five minutes.
    """
    secret = (settings.aifree_s2s_secret or "").strip()
    timestamp = str(int(time.time()))
    return {
        "Content-Type": "application/json",
        "Accept": "text/event-stream, application/json",
        "x-aigameria-client": "aigameria-coach",
        "x-aigameria-timestamp": timestamp,
        "x-aigameria-signature": sign_body(secret, timestamp, body),
    }


def safe_settings_summary(settings: Settings) -> Dict[str, Any]:
    """The S2S configuration with no secret and no cookie in it."""
    return {
        "service_route": settings.service_route_enabled,
        "rate_per_minute": int(settings.s2s_rate_per_minute or 30),
        "allow_listed": bool((settings.s2s_allow or "").strip()),
        "site_route": bool(service_path(settings)),
        "site_route_signed": bool(service_path(settings)),
        "cookie": bool((settings.aifree_cookie or "").strip()),
    }
