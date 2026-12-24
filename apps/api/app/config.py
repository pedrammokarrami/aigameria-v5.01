from __future__ import annotations

import os
from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All runtime configuration, read from AIGAMERIA_* env vars / .env."""

    model_config = SettingsConfigDict(
        env_prefix="AIGAMERIA_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    service_name: str = "aigameria-adk-backend"
    version: str = "1.0.0"
    host: str = "0.0.0.0"
    # The platform (Cloud Run) injects PORT; the VPS Compose file sets AIGAMERIA_PORT.
    port: int = Field(
        default_factory=lambda: int(os.environ.get("PORT", "8095") or 8095)
    )
    log_level: str = "INFO"

    # ------------------------------------------------------------------
    # Cache: dedicated Redis DB + prefix, so nothing collides with other
    # services that share the same Redis instance.
    # ------------------------------------------------------------------
    redis_url: str = "redis://127.0.0.1:6379/3"
    redis_prefix: str = "aigameria_adk:"
    exact_cache_ttl: int = 60 * 60 * 24  # final answer per language: 24h
    shared_cache_ttl: int = 60 * 60 * 6  # shared English answer: 6h
    memory_cache_size: int = 512
    memory_cache_ttl: int = 120

    # ------------------------------------------------------------------
    # Upstream (keyless bridges + search)
    #
    # request_timeout stays below the 60s gateway limit in front of the
    # container, so the service answers with a clean JSON 504 before the
    # platform kills the request.
    # ------------------------------------------------------------------
    request_timeout: float = 45.0
    upstream_timeout: float = 20.0
    search_timeout: float = 6.0
    fetch_timeout: float = 4.0
    max_search_queries: int = 3
    max_search_results_per_query: int = 5
    reddit_search: bool = True
    max_pages: int = 3
    max_chars_per_page: int = 3500
    max_context_chars: int = 12000
    bridge_failure_threshold: int = 3
    bridge_cooldown_seconds: float = 90.0

    # Keyless bridge pool. No API keys, no signups, no credit cards.
    #
    # The node's own free model gateway (an OpenAI-compatible router on the
    # same server, 127.0.0.1:18900) is the first bridge for a photo: its live
    # /v1/models list names the vision models it serves, and its own local key
    # is passed with each request. Nothing on another site has to change.
    #
    # AIFreeForever (aifreeforever.com) is optional and off by default: its
    # email gate and human check held the photo, so the pool no longer waits
    # on that site. Turn it on with AIFREE_ENABLED=true when wanted.
    aifree_enabled: bool = False
    aifree_base: str = "https://aifreeforever.com"
    aifree_model: str = "gpt-6-3-astra"
    pollinations_base: str = "https://text.pollinations.ai"
    # Newest model on the anonymous tier: GET /models on 2026-12-14 answered
    # "openai-fast" — GPT-6 Luna, no reasoning (Azure). "openai" is still an
    # alias of it; the canonical name is pinned so a renamed alias cannot move
    # the pool onto an older model without saying so. See docs/MODEL_SOURCES.md.
    pollinations_model: str = "openai-fast"
    pollinations_token: str = ""  # optional free token, not required
    # The model gateway (gen.pollinations.ai/v1) serves every model its catalog
    # names and needs the key above; its list is read live too (no key needed to
    # list it). pollinations_gateway_model pins one model when set.
    pollinations_gateway_base: str = "https://gen.pollinations.ai/v1"
    pollinations_gateway_model: str = ""
    model_catalog_ttl: int = 300
    ddg_base: str = "https://duckduckgo.com"
    ddg_model: str = "gpt-4o-mini"
    # Optional local / already-free OpenAI-compatible endpoint, comma separated.
    local_openai_base: str = ""
    local_openai_model: str = ""
    local_openai_key: str = ""
    # Petros Token Pools: the Aigameria AI pool (OpenAI-compatible). When the
    # base URL and API key are set it is the first bridge for every answer;
    # empty keeps the keyless bridge pool exactly as it is.
    petros_base_url: str = ""
    petros_api_key: str = ""
    petros_model: str = "petros-auto"
    # A fast non-reasoning model on the same Petros pool, tried before the
    # auto-routed model so everyday answers and the architecture analysis do
    # not spend the completion budget on reasoning tokens. Empty disables it.
    petros_fast_model: str = ""

    # ------------------------------------------------------------------
    # AIGAMERIA AI Intelligence Core (one brain for the whole ecosystem).
    #
    # The core reads the site API for real context (games archive, rooms,
    # arena records), stores the AI architecture JSON and guards every
    # public request with rate limiting and bounded memory.
    # ------------------------------------------------------------------
    site_api_base: str = "http://127.0.0.1:8090"
    ai_admin_token: str = ""
    ai_architecture_path: str = ""
    ai_context_timeout: float = 2.5
    ai_call_timeout: float = 35.0
    ai_rate_limit_per_minute: int = 40
    ai_max_input_chars: int = 6000
    ai_memory_turns: int = 8

    # ------------------------------------------------------------------
    # Google ADK gaming agent.
    #
    # OFF by default: the ADK + LiteLlm stack is memory-heavy and its model
    # call goes back through this same container, which can stall when the
    # platform limits concurrent requests per instance. The direct router
    # pipeline serves the platform; enable ADK on a larger VPS, and point
    # adk_model_base at an external keyless endpoint to avoid the self-call.
    # ------------------------------------------------------------------
    adk_enabled: bool = False
    adk_model: str = "openai/aigameria-router"
    adk_model_base: str = ""
    adk_app_name: str = "aigameria"
    adk_user_id: str = "aigameria-user"

    cors_origins: str = "*"

    @property
    def cors_origin_list(self) -> List[str]:
        raw = (self.cors_origins or "*").strip()
        if not raw or raw == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @property
    def local_openai_bases(self) -> List[str]:
        return [base.strip().rstrip("/") for base in (self.local_openai_base or "").split(",") if base.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
