"""The first-run analysis prompt and parser for the AIGAMERIA AI architecture."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Dict, List

from .ai_defaults import FEATURE_IDS

SYSTEM_PROMPT = (
    "You are the principal AI architect of AIGAMERIA.com. You design one central AI Intelligence Core "
    "that serves every part of a gaming ecosystem. You answer with valid JSON only, no prose outside it, "
    "no markdown fences. Ground every recommendation in the platform facts supplied by the user."
)

SITE_FACTS = """
PLATFORM FACTS (the live AIGAMERIA.com ecosystem):
- AIGAMERIA.com is one gaming world: Games archive (about 200 games from GET /api/v1/games with id, name,
  realm, genre, platforms), Petros AI (the 3D AI core chat and coach), Console (a 53-console wall, platform
  stores, game detail pages, a mock player), Game Sub (real-time in-game subtitle translation at /game-sub/),
  Social (feed, lounges, clubs, notifications, posts and live rooms at /social/), Arena (matches, challenges,
  tournaments and rankings at /arena/, arena adapter service), Coach (game coaching rooms), Universal Search
  (hub search over games, rooms, arena, consoles and Petros AI at /), Profile (account, ten game avatars,
  level scores, wallet at /?account=1 and /account/), Economy OS (wallet service and ledger, live crypto
  wallet balances in USD), and Creator features (community creators, clubs, content and campaigns).
- Current stack: a static vanilla-JS hub (site/hub, site/social, site/account, site/game-sub, site/ai) served
  by the AIGAMERIA server; a Python FastAPI coach/AI backend (apps/api, port 8095) reachable at
  /aigameria-ai/; a second FastAPI coach at /aigameria-ask/ (port 8080); a site API at port 8090
  (/api/v1/games, /api/v1/search, /api/v1/social/rooms, /api/v1/arena/matches, /api/v1/users); a Node
  arena adapter (port 8092); a Node wallet service (port 8096); and Petros Token Pools (port 8097), the
  OpenAI-compatible pool at https://aigameria.com/v1 that is the single upstream AI provider gateway.
- The new central AI Intelligence Core lives in apps/api: it selects one of nine capabilities, sanitizes
  and enriches context from the site API, composes a feature prompt, calls Petros Token Pools through the
  bridge router, supports JSON and SSE streaming, keeps bounded session memory, coalesces duplicate
  requests, rate limits per visitor, records usage and exposes the architecture JSON.
- Sections that need AI: universal search, Petros AI / AI coach, social, arena, console, game sub,
  profile and personalization, economy/finance, creator and marketing.

YOUR TASK:
Produce the complete architecture analysis for AIGAMERIA's AI ecosystem. The nine required capability ids
are exactly: universal_search, coach, social, arena, console, game_sub, profile, finance, creator.
For each, write a distinct, production-ready system_prompt (English, role + goals + grounding rules +
output format + language rule), concrete capabilities, intent keywords (include some Persian words),
context_fields, data_sources, connects_to, routes, actions, workflow and backend/frontend requirements.
Also design the business model understanding, AI strategy, relationships between capabilities, workflows,
policies, platform requirements, gaps that do not exist yet but are needed, and a phased roadmap.
Set status "live" and enabled true for the nine capabilities because they are being shipped now.

Return ONLY one JSON object with exactly this shape:
{
  "business_model": {"summary": "...", "value": "...", "audiences": ["..."]},
  "ai_strategy": {"vision": "...", "principles": ["..."]},
  "architecture": {
    "overview": "...",
    "central_core": {"responsibilities": ["..."], "endpoints": ["..."]},
    "features": [
      {
        "id": "universal_search",
        "title": "...", "domain": "...", "summary": "...",
        "priority": 1, "enabled": true, "status": "live",
        "capabilities": ["..."], "system_prompt": "...",
        "keywords": ["..."], "context_fields": ["..."],
        "data_sources": ["..."], "connects_to": ["..."],
        "routes": ["..."], "actions": [{"id": "...", "label": "..."}],
        "workflow": "...",
        "requirements": {"backend": ["..."], "frontend": ["..."]}
      }
    ],
    "relationships": [{"from": "...", "to": "...", "via": "...", "why": "..."}],
    "workflows": [{"name": "...", "trigger": "...", "steps": ["..."]}],
    "policies": {"privacy": ["..."], "security": ["..."], "cost_and_quota": ["..."], "reliability": ["..."], "experience": ["..."]},
    "requirements": {"backend": ["..."], "frontend": ["..."]},
    "gaps": ["..."],
    "roadmap": [{"phase": 1, "title": "...", "why": "..."}]
  },
  "implementation": {
    "features": {"universal_search": {"status": "live", "enabled": true}},
    "notes": "..."
  }
}
Every feature in "features" must have a non-empty system_prompt of 25 to 70 words. Keep every list to 2-4 concise items. Keep the entire JSON under about 1800 words.
"""


def build_analysis_messages(focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """Build the messages for the first-run comprehensive architecture call."""
    extra = []
    if focus.strip():
        extra.append(f"Extra focus from the operator: {focus.strip()}")
    extra.append(f"Today (UTC): {datetime.now(timezone.utc).isoformat()}")
    extra.append(f"Preferred language for prose fields inside the JSON: {language}.")
    extra.append(
        "Reminder: return ONLY the JSON object. Include all nine required feature ids: "
        + ", ".join(FEATURE_IDS)
    )
    user = SITE_FACTS.strip() + "\n\n" + "\n".join(extra)
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user},
    ]


GLOBAL_SCHEMA = """
Return ONLY one JSON object with this shape (no markdown fences, no prose):
{
  "business_model": {"summary": "...", "value": "...", "audiences": ["..."]},
  "ai_strategy": {"vision": "...", "principles": ["..."]},
  "architecture": {
    "overview": "...",
    "central_core": {"responsibilities": ["..."], "endpoints": ["..."]},
    "relationships": [{"from": "...", "to": "...", "via": "...", "why": "..."}],
    "workflows": [{"name": "...", "trigger": "...", "steps": ["..."]}],
    "policies": {"privacy": ["..."], "security": ["..."], "cost_and_quota": ["..."], "reliability": ["..."], "experience": ["..."]},
    "requirements": {"backend": ["..."], "frontend": ["..."]},
    "gaps": ["..."],
    "roadmap": [{"phase": 1, "title": "...", "why": "..."}]
  }
}
Keep every list to 2-4 concise items and the whole JSON under about 800 words.
"""


def build_global_messages(focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """The cross-cutting half of the analysis: model, strategy, flows and policies."""
    extra = [f"Preferred language for prose fields: {language}."]
    if focus.strip():
        extra.append(f"Extra focus from the operator: {focus.strip()}")
    user = SITE_FACTS.strip() + "\n\nDesign the global strategy, central core architecture, relationships, workflows, policies, requirements, gaps and roadmap for this ecosystem.\n" + GLOBAL_SCHEMA + "\n" + "\n".join(extra)
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user},
    ]


def build_feature_messages(feature_id: str, meta: Dict[str, Any], focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """The per-capability half of the analysis: one complete feature design."""
    extra = [f"Preferred language for prose fields: {language}."]
    if focus.strip():
        extra.append(f"Extra focus from the operator: {focus.strip()}")
    schema = {
        "id": feature_id,
        "title": meta.get("title", feature_id),
        "domain": meta.get("domain", ""),
        "summary": "one or two sentences",
        "priority": meta.get("priority", 50),
        "enabled": True,
        "status": "live",
        "capabilities": ["2-4 concrete abilities"],
        "system_prompt": "30 to 60 words: role, goals, grounding rules, output format and reply-in-visitor-language rule",
        "keywords": ["intent keywords, including Persian words"],
        "context_fields": ["context fields this capability needs"],
        "data_sources": ["real AIGAMERIA data sources"],
        "connects_to": ["other capability ids"],
        "routes": ["site routes that open this capability"],
        "actions": [{"id": "snake_case", "label": "short button label"}],
        "workflow": "trigger -> context -> prompt -> answer",
        "requirements": {"backend": ["..."], "frontend": ["..."]},
    }
    user = (
        SITE_FACTS.strip()
        + f"\n\nDesign ONE capability of the AIGAMERIA AI Intelligence Core.\n"
        + f"Capability id: {feature_id}\nTitle: {meta.get('title', '')}\nDomain: {meta.get('domain', '')}\n"
        + f"Reference abilities: {'; '.join(meta.get('capabilities') or [])}\n"
        + f"Suggested routes: {', '.join(meta.get('routes') or [])}\n"
        + "Return ONLY one JSON object with this shape:\n"
        + json.dumps(schema, ensure_ascii=False, indent=2)
        + "\nKeep every list to 2-4 concise items. The system_prompt must be specific and production-ready; never leave it empty."
        + "\n" + "\n".join(extra)
    )
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user},
    ]


def summarize_architecture(document: Dict[str, Any]) -> Dict[str, Any]:
    """A compact view used by the health endpoint and admin responses."""
    arch = document.get("architecture") if isinstance(document.get("architecture"), dict) else {}
    features = arch.get("features") if isinstance(arch.get("features"), list) else []
    return {
        "source": document.get("source", "unknown"),
        "generated_at": document.get("generated_at", ""),
        "generated_by": document.get("generated_by", {}),
        "schema_version": document.get("schema_version", "1.0"),
        "feature_count": len(features),
        "enabled_features": [f.get("id") for f in features if isinstance(f, dict) and f.get("enabled")],
        "business_model": document.get("business_model", {}),
        "strategy_vision": (document.get("ai_strategy") or {}).get("vision", ""),
        "policy_groups": sorted((arch.get("policies") or {}).keys()),
        "roadmap_steps": len(arch.get("roadmap") or []),
    }


def dumps_architecture(document: Dict[str, Any]) -> str:
    return json.dumps(document, ensure_ascii=False, indent=2)
