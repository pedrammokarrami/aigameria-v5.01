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
AIGAMERIA.com is one gaming platform: a ~200-game archive, Petros AI coach, a 53-console wall with
stores and game pages, Game Sub live in-game subtitle translation, Social lounges/clubs/posts, Arena
matches and tournaments, Universal Search over every room, Profile with avatars/level scores/wallet,
and Creator tools. The stack is a static vanilla-JS hub plus a Python FastAPI AI backend (apps/api,
/ aigameria-ai/) with a central AI Intelligence Core (nine capabilities, context from the site API,
Petros Token Pools OpenAI-compatible provider gateway, SSE streaming, memory, usage ledger).
"""

def build_analysis_messages(focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """The one-call comprehensive prompt for the first-run architecture analysis."""
    feature_shape = (
        '{"id":"universal_search","title":"...","domain":"...","summary":"...","priority":1,'
        '"enabled":true,"status":"live","capabilities":["2-3"],"system_prompt":"25-50 words, role + grounding + language rule",'
        '"keywords":["2-4 incl Persian"],"context_fields":["2-3"],"data_sources":["2-3"],"connects_to":["2-3 ids"],'
        '"routes":["1-3"],"actions":[{"id":"snake_case","label":"short"}],"workflow":"trigger -> context -> prompt -> answer",'
        '"requirements":{"backend":["..."],"frontend":["..."]}}'
    )
    user = (
        SITE_FACTS.strip()
        + "\nProduce the complete architecture analysis as ONE JSON object with: business_model, ai_strategy, "
        + "architecture{overview,central_core,features,relationships,workflows,policies,requirements,gaps,roadmap}, implementation."
        + "\nRequired capability ids (all nine, enabled true, status live): " + ", ".join(FEATURE_IDS) + "."
        + "\nEach feature uses this shape: " + feature_shape
        + "\n2-3 short items per list; whole JSON under 900 words. Return ONLY the JSON object, no prose, no fences."
        + (f"\nOperator focus: {focus.strip()}." if focus.strip() else "")
        + f"\nProse fields in {language}."
    )
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user},
    ]


GLOBAL_SCHEMA = """
Return ONLY one JSON object (no prose, no fences):
{
  "business_model": {"summary": "...", "value": "...", "audiences": ["..."]},
  "ai_strategy": {"vision": "...", "principles": ["2-3"]},
  "architecture": {
    "overview": "...",
    "central_core": {"responsibilities": ["2-3"], "endpoints": ["2-3"]},
    "relationships": [{"from": "...", "to": "...", "via": "...", "why": "..."}],
    "workflows": [{"name": "...", "trigger": "...", "steps": ["..."]}],
    "policies": {"privacy": ["..."], "security": ["..."], "cost_and_quota": ["..."], "reliability": ["..."], "experience": ["..."]},
    "requirements": {"backend": ["2-3"], "frontend": ["2-3"]},
    "gaps": ["2-3"],
    "roadmap": [{"phase": 1, "title": "...", "why": "..."}]
  }
}
Keep every list to 2-3 concise items and the JSON under 500 words. Think briefly, then output only the JSON.
"""


def build_global_messages(focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """The cross-cutting half of the analysis: model, strategy, flows and policies."""
    extra = [f"Prose fields in {language}."]
    if focus.strip():
        extra.append(f"Operator focus: {focus.strip()}")
    user = (
        SITE_FACTS.strip()
        + "\nDesign the business model understanding, AI strategy, central core, relationships, workflows, policies, requirements, gaps and roadmap.\n"
        + GLOBAL_SCHEMA.strip()
        + "\n"
        + " ".join(extra)
    )
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user},
    ]


def build_feature_messages(feature_id: str, meta: Dict[str, Any], focus: str = "", language: str = "en") -> List[Dict[str, str]]:
    """The per-capability half of the analysis: one complete feature design."""
    extra = [f"Prose fields in {language}."]
    if focus.strip():
        extra.append(f"Operator focus: {focus.strip()}")
    schema = {
        "id": feature_id,
        "title": meta.get("title", feature_id),
        "domain": meta.get("domain", ""),
        "summary": "one sentence",
        "priority": meta.get("priority", 50),
        "enabled": True,
        "status": "live",
        "capabilities": ["2-3 concrete abilities"],
        "system_prompt": "25 to 50 words: role, goals, grounding rules, output format, reply in visitor language",
        "keywords": ["2-4 intent keywords including Persian"],
        "context_fields": ["2-3 context fields"],
        "data_sources": ["2-3 real AIGAMERIA sources"],
        "connects_to": ["2-3 other capability ids"],
        "routes": ["1-3 site routes"],
        "actions": [{"id": "snake_case", "label": "short button label"}],
        "workflow": "trigger -> context -> prompt -> answer",
        "requirements": {"backend": ["..."], "frontend": ["..."]},
    }
    user = (
        SITE_FACTS.strip()
        + f"\nDesign ONE capability: id={feature_id}; title={meta.get('title', '')}; domain={meta.get('domain', '')}."
        + f"\nAbilities: {'; '.join(meta.get('capabilities') or [])}."
        + f"\nRoutes: {', '.join(meta.get('routes') or [])}."
        + "\nReturn ONLY JSON with this shape and 2-3 short items per list; system_prompt must be specific and non-empty:\n"
        + json.dumps(schema, ensure_ascii=False, separators=(",", ":"))
        + "\n"
        + " ".join(extra)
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
