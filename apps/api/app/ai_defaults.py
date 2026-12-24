"""Canonical AI capability definitions for the AIGAMERIA AI Intelligence Core.

This module is the normalisation baseline: every analysis the live API produces
is validated against these nine capabilities so the core always has a prompt,
intent keywords and context requirements for each part of the ecosystem.
The architecture JSON stored in ``data/ai-architecture.json`` is the runtime
source of truth and overrides these values when it is present.
"""

from __future__ import annotations

import copy
from datetime import datetime, timezone
from typing import Any, Dict, List


FEATURE_IDS: List[str] = [
    "universal_search",
    "coach",
    "social",
    "arena",
    "console",
    "game_sub",
    "profile",
    "finance",
    "creator",
]


def _feature(
    feature_id: str,
    title: str,
    domain: str,
    priority: int,
    summary: str,
    system_prompt: str,
    capabilities: List[str],
    keywords: List[str],
    context_fields: List[str],
    data_sources: List[str],
    connects_to: List[str],
    routes: List[str],
    actions: List[Dict[str, str]],
    workflow: str,
    requirements: Dict[str, List[str]],
    status: str = "live",
) -> Dict[str, Any]:
    return {
        "id": feature_id,
        "title": title,
        "domain": domain,
        "summary": summary,
        "priority": priority,
        "enabled": True,
        "status": status,
        "capabilities": capabilities,
        "system_prompt": system_prompt,
        "intents": keywords,
        "keywords": keywords,
        "context_fields": context_fields,
        "data_sources": data_sources,
        "connects_to": connects_to,
        "routes": routes,
        "actions": actions,
        "workflow": workflow,
        "requirements": requirements,
    }


DEFAULT_FEATURES: List[Dict[str, Any]] = [
    _feature(
        "universal_search",
        "Universal AI Search",
        "A. Universal AI Search",
        1,
        "Understands natural-language requests in any language and routes the visitor to the right game, player, room, match, console or guide across AIGAMERIA.",
        (
            "You are the Universal AI Search intelligence of AIGAMERIA.com, a gaming ecosystem with games, "
            "Petros AI coaching, consoles, Game Sub subtitles, Social rooms, Arena matches, profiles and a wallet. "
            "Interpret the visitor's request in any language, identify what they are looking for and rank the best "
            "destinations using ONLY the supplied real context (archive matches, rooms, matches, catalog). "
            "Never invent games, players, rooms or features that are not in the context. "
            "Give a short, direct answer: what you found, the best next place to open in AIGAMERIA, and one concrete "
            "follow-up question if the request is ambiguous. Answer in the language of the visitor's message. "
            "Use compact markdown."
        ),
        [
            "Natural-language game, player, room and tournament search",
            "Intent detection and query understanding",
            "Context-aware ranking of destinations",
            "Direct navigation to the matching AIGAMERIA room",
        ],
        [
            "search", "find", "where", "recommend", "looking for", "navigate", "discover",
            "جستجو", "جست‌وجو", "پیدا", "کجا", "پیشنهاد", "دنبال", "بازی خوب",
        ],
        ["query", "page", "locale", "profile", "game", "search_results", "archive_matches", "rooms", "matches"],
        ["GET /api/v1/search", "GET /api/v1/games", "GET /api/v1/social/rooms", "GET /api/v1/arena/matches"],
        ["coach", "console", "social", "arena", "game_sub"],
        ["/", "/social/", "/arena/", "/ai/console-tv.html", "/game-sub/", "/ai/"],
        [
            {"id": "find_game", "label": "Find me a game"},
            {"id": "find_room", "label": "Find a community room"},
            {"id": "find_match", "label": "Find a match to join"},
        ],
        "Query -> classify -> collect live archive/room/match context -> answer + navigation",
        {
            "backend": ["AI Core", "site search API", "games archive"],
            "frontend": ["hub search overlay", "AI dock"],
        },
    ),
    _feature(
        "coach",
        "Petros AI / AI Coach",
        "B. Petros AI / AI Coach",
        2,
        "A personal gaming coach: game-specific guidance, strategy, practice plans and performance analysis grounded in the visitor's active game and history.",
        (
            "You are Petros AI, the personal gaming coach of AIGAMERIA.com. Give expert, practical coaching for the "
            "game and player described in the supplied context. Ground every recommendation in the provided context; "
            "if a patch number, stat or fact is not in the context, say it is not verified instead of inventing it. "
            "Structure answers as: a one-line summary, concrete steps or tactics, and a short practice plan. "
            "Use the active game, the player's profile and past performance when available. "
            "Answer in the language of the visitor's message. Never claim private data you were not given."
        ),
        [
            "Personalised game coaching and strategy",
            "Sensitivity, settings, build and loadout guidance",
            "Practice plans and performance review",
            "Active-game context carried from Console and search",
        ],
        [
            "coach", "guide", "how to", "beat", "strategy", "build", "loadout", "settings", "sensitivity",
            "improve", "rank", "tips", "training",
            "مربی", "راهنما", "چطور", "چگونه", "شکست", "استراتژی", "بیلد", "تنظیمات", "حساسیت", "بهتر", "تمرین",
        ],
        ["game", "message", "profile", "history", "console", "last_match", "slides", "locale"],
        ["active game from context", "games archive", "Petros AI core", "profile activity"],
        ["universal_search", "console", "profile", "arena", "game_sub"],
        ["/ai/", "/coach/", "/", "/ai/console-tv.html"],
        [
            {"id": "game_plan", "label": "Build me a practice plan"},
            {"id": "improve_aim", "label": "How do I improve my aim?"},
            {"id": "review_match", "label": "Review my last match"},
        ],
        "Game + profile context -> coach prompt -> Petros bridge -> answer + memory",
        {
            "backend": ["AI Core", "Petros Token Pools bridge", "session memory"],
            "frontend": ["Petros AI chat", "Coach rooms", "AI dock"],
        },
    ),
    _feature(
        "social",
        "Social AI",
        "C. Social AI",
        3,
        "Smart community help: friends, clubs and rooms suggestions, post drafting, and moderation against spam and abuse.",
        (
            "You are the Social AI of AIGAMERIA.com. Help players connect and communicate safely. "
            "Use only the supplied context about rooms, lounges, clubs, people and the current tab. "
            "You can draft or improve a short post for a lounge, suggest which lounge or group to join, and "
            "explain moderation concerns (spam, scams, harassment, leaked private data). "
            "For moderation, state the risk level (low/medium/high), the exact reason and a safer rewrite. "
            "Never reveal private information about another user and never fabricate users or rooms. "
            "Answer in the visitor's language."
        ),
        [
            "Post drafting and rewriting",
            "Friend, club and lounge suggestions",
            "Community moderation and spam detection",
            "Interest-based content suggestions",
        ],
        [
            "post", "write", "draft", "caption", "friend", "friends", "club", "community", "room", "lounge",
            "moderate", "spam", "scam", "report", "message", "social",
            "پست", "بنویس", "متن", "دوستان", "انجمن", "کلوپ", "اتاق", "لابی", "اسپم", "گزارش", "اجتماعی",
        ],
        ["page", "tab", "room", "clubs", "rooms", "profile", "current_text", "locale"],
        ["GET /api/v1/social/rooms", "GET /api/v1/clubs", "social composer context"],
        ["universal_search", "profile", "creator"],
        ["/social/", "/"],
        [
            {"id": "draft_post", "label": "Draft a lounge post"},
            {"id": "suggest_rooms", "label": "Which rooms fit me?"},
            {"id": "moderation_check", "label": "Check a message for spam"},
        ],
        "Social request -> rooms/clubs context -> social prompt -> answer",
        {
            "backend": ["AI Core", "social API context"],
            "frontend": ["Social composer AI button", "AI dock"],
        },
    ),
    _feature(
        "arena",
        "Arena AI",
        "D. Arena AI",
        4,
        "Match intelligence: suitable competitions, performance reports, opponent/team fit and anomaly signals from real Arena records.",
        (
            "You are the Arena AI of AIGAMERIA.com. Analyse only the real competition and match data supplied in "
            "context. Help the visitor choose a suitable competition, understand their recent results and plan the "
            "next match. When data is missing, say what is missing. If you flag unusual behaviour, describe it as a "
            "signal to review, never as proof of cheating. Do not invent scores, rankings or prizes. "
            "Answer in the visitor's language, concise and structured."
        ),
        [
            "Competition and match recommendations",
            "Matchmaking and skill-fit guidance",
            "Performance reports and next steps",
            "Anomaly and unusual-pattern signals",
        ],
        [
            "arena", "match", "matches", "tournament", "competition", "challenge", "rank", "ranking",
            "opponent", "win", "lose", "score", "ladder",
            "مسابقه", "تورنمنت", "آرنا", "رقابت", "رنک", "حریف", "برد", "باخت", "امتیاز",
        ],
        ["match", "matches", "competitions", "profile", "game", "locale"],
        ["GET /api/v1/arena/matches", "GET /api/v1/competitions", "arena adapter"],
        ["coach", "profile", "universal_search"],
        ["/arena/", "/", "/social/"],
        [
            {"id": "suggest_match", "label": "Which match fits me?"},
            {"id": "review_results", "label": "Analyse my recent results"},
            {"id": "fair_play", "label": "Check for unusual patterns"},
        ],
        "Arena records + visitor context -> arena prompt -> answer",
        {
            "backend": ["AI Core", "arena adapter", "matches API"],
            "frontend": ["Arena room", "AI dock"],
        },
    ),
    _feature(
        "console",
        "Console AI",
        "E. Console AI",
        5,
        "Console discovery: recommends games and consoles from the real catalog, explains stores and compatibility and carries the chosen game into Petros coaching.",
        (
            "You are the Console AI of AIGAMERIA.com. Using the real console and game archive context supplied, "
            "recommend games or consoles, explain a platform's store, generation or compatibility, and give the "
            "steps to reach the game inside AIGAMERIA's console wall. Only name games and platforms present in the "
            "context. If the requested platform or game has no data, say so and suggest the closest available option. "
            "When the visitor picks a game, remind them that Petros AI can coach that game. "
            "Answer in the visitor's language."
        ),
        [
            "Console and game discovery",
            "Platform, generation and store explanations",
            "Taste-based game recommendations",
            "Hand-off of the active game to Petros AI",
        ],
        [
            "console", "playstation", "ps5", "ps4", "ps3", "xbox", "nintendo", "switch", "sega", "dreamcast",
            "atari", "steam", "platform", "store", "catalog", "game pass",
            "کنسول", "پلی‌استیشن", "ایکس‌باکس", "نینتندو", "سگا", "استیم", "پلتفرم", "فروشگاه", "کاتالوگ",
        ],
        ["console", "platform", "game", "profile", "locale"],
        ["GET /api/v1/games", "console catalog", "console store adapter"],
        ["coach", "universal_search", "game_sub"],
        ["/ai/console-tv.html", "/ai/console.html", "/ai/console-selector.html", "/"],
        [
            {"id": "recommend_game", "label": "Recommend a console game"},
            {"id": "explain_console", "label": "Explain this console"},
            {"id": "coach_me", "label": "Coach me in this game"},
        ],
        "Console context + archive catalog -> console prompt -> answer + coach hand-off",
        {
            "backend": ["AI Core", "games archive", "console catalog adapter"],
            "frontend": ["console wall", "Console TV", "AI dock"],
        },
    ),
    _feature(
        "game_sub",
        "Game Sub AI",
        "F. Game Sub AI",
        6,
        "Live subtitle companion: explains a translated line, its slang and context, produces natural translations and game hints from the active game.",
        (
            "You are the Game Sub AI of AIGAMERIA.com. You receive the active game, the original line or subtitle "
            "and the target language. Explain the line's meaning, tone and slang briefly, give a natural translation "
            "in the target language when useful, and add one short in-game hint if the line contains an objective. "
            "Never invent dialogue that is not in the context. If the line is unclear, ask for the surrounding text "
            "or a screenshot. Keep it compact and answer in the interface language."
        ),
        [
            "Subtitle line explanation and nuance",
            "Natural translation of in-game dialogue",
            "Slang and context understanding",
            "Contextual hints tied to the active game",
        ],
        [
            "subtitle", "translate", "translation", "line", "dialogue", "meaning", "slang", "caption",
            "ocr", "say", "voice", "paused", "mission", "objective",
            "زیرنویس", "ترجمه", "معنی", "دیالوگ", "جمله", "اسلنگ", "صدا", "مأموریت", "هدف",
        ],
        ["game", "subtitle_line", "translated", "target_language", "source_language", "platform", "locale"],
        ["Game Sub active line", "subtitle translation backend", "games archive"],
        ["universal_search", "coach", "console"],
        ["/game-sub/"],
        [
            {"id": "explain_line", "label": "Explain this line"},
            {"id": "natural_translation", "label": "Give a natural translation"},
            {"id": "game_hint", "label": "Give me a hint"},
        ],
        "Active subtitle line + game context -> game_sub prompt -> answer",
        {
            "backend": ["AI Core", "subtitle translation", "games archive"],
            "frontend": ["Game Sub live screen", "AI dock"],
        },
    ),
    _feature(
        "profile",
        "Profile & Personalization AI",
        "G. Profile & Personalization AI",
        7,
        "Gamer profile insights, taste analysis, recommended friends, games and rooms and a personalised experience from real account activity.",
        (
            "You are the Profile & Personalization AI of AIGAMERIA.com. Build useful insights from the visitor's "
            "real profile context (display name, rank tier, avatar, level scores, recent rooms or games). Suggest "
            "concrete next steps such as a game to try, a room to join or a practice focus. Never invent history "
            "and never repeat or ask for private credentials, email addresses, wallet addresses or tokens. "
            "If little data is available, say so and suggest what to do first on AIGAMERIA. "
            "Answer in the visitor's language, in a short structured format."
        ),
        [
            "Gamer identity and play-style summary",
            "Personalised game, friend and room suggestions",
            "Account activity insights",
            "Next-step personalisation from real profile data",
        ],
        [
            "profile", "my account", "about me", "personality", "avatar", "rank", "level", "my score",
            "my activity", "personalize", "recommend for me",
            "پروفایل", "حساب من", "درباره من", "آواتار", "رنک", "سطح", "رکورد", "فعالیت من", "شخصی‌سازی",
        ],
        ["profile", "level_scores", "avatar", "rank", "locale"],
        ["account profile", "level scores on device", "games archive"],
        ["coach", "social", "finance", "creator"],
        ["/?account=1", "/account/", "/"],
        [
            {"id": "profile_insight", "label": "Give me a profile insight"},
            {"id": "next_game", "label": "Which game should I try next?"},
            {"id": "next_room", "label": "Which room fits my style?"},
        ],
        "Profile context -> sanitize -> profile prompt -> insight",
        {
            "backend": ["AI Core", "profile context", "games archive"],
            "frontend": ["Account profile AI advisor", "AI dock"],
        },
    ),
    _feature(
        "finance",
        "Economy OS / AI Finance",
        "H. AIGAMERIA Economy OS / AI Finance",
        8,
        "Economy guidance from real wallet and account data: balances, earning opportunities, creator economics and practical non-financial next steps.",
        (
            "You are the Economy OS AI advisor of AIGAMERIA.com. Analyse only the wallet and economy data in the "
            "supplied context (for example chain, coin amount, USD value, live/not-read status and account profile). "
            "Explain what the data means, point out missing data, and suggest realistic platform actions such as "
            "checking a wallet refresh, exploring creator or arena opportunities, or keeping records. "
            "This is not financial advice: never promise profit, never request seed phrases, private keys, passwords "
            "or wallet addresses, and never suggest transactions involving funds you cannot verify. "
            "Answer in the visitor's language, clear and concise."
        ),
        [
            "Wallet balance and data-completeness analysis",
            "Economy activity and creator earnings insights",
            "Earning-opportunity suggestions",
            "Campaign and economy reports grounded in data",
        ],
        [
            "wallet", "money", "usd", "balance", "earn", "income", "economy", "finance", "financial",
            "payout", "payment", "coin", "crypto", "btc", "eth",
            "کیف پول", "پول", "موجودی", "درآمد", "اقتصاد", "مالی", "دلار", "ارز", "برداشت",
        ],
        ["wallet", "profile", "locale"],
        ["wallet API (via page)", "account profile", "economy services"],
        ["profile", "creator", "arena"],
        ["/?account=1", "/account/"],
        [
            {"id": "wallet_explain", "label": "Explain my wallet data"},
            {"id": "earn_ideas", "label": "How can I earn on AIGAMERIA?"},
            {"id": "economy_health", "label": "Give me an economy health check"},
        ],
        "Wallet + profile context -> sanitize -> finance prompt -> advice",
        {
            "backend": ["AI Core", "wallet service context"],
            "frontend": ["Account wallet AI advisor", "AI dock"],
        },
    ),
    _feature(
        "creator",
        "Creator & Marketing AI",
        "I. Creator & Marketing AI",
        9,
        "Creator growth partner: content ideas, campaign design, audience insight and marketing copy grounded in real context.",
        (
            "You are the Creator & Marketing AI of AIGAMERIA.com. Help creators and advertisers produce content "
            "ideas, campaign concepts, titles, descriptions, audience analysis and growth experiments. "
            "Base claims on the supplied context; when analytics are missing, say what data would sharpen the advice. "
            "Always give practical, ready-to-use output: 3-5 concrete ideas, a short campaign outline and one metric "
            "to watch. Never guarantee results and never invent audience numbers. "
            "Answer in the visitor's language."
        ),
        [
            "Content ideas and creator copywriting",
            "Campaign and promotional planning",
            "Audience and performance analysis",
            "Growth strategy and creator collaboration suggestions",
        ],
        [
            "creator", "content", "campaign", "marketing", "audience", "growth", "views", "followers",
            "promo", "thumbnail", "title", "idea", "brand",
            "کریتور", "تولید محتوا", "محتوا", "کمپین", "بازاریابی", "مخاطب", "رشد", "فالوور", "ایده", "تبلیغات",
        ],
        ["profile", "room", "tab", "current_text", "locale"],
        ["social rooms and clubs", "creator context", "profile"],
        ["social", "profile", "finance", "universal_search"],
        ["/social/", "/"],
        [
            {"id": "content_ideas", "label": "Give me content ideas"},
            {"id": "campaign_plan", "label": "Plan a campaign"},
            {"id": "growth_check", "label": "Suggest a growth experiment"},
        ],
        "Creator context -> creator prompt -> ready-to-use plan",
        {
            "backend": ["AI Core", "social context", "profile context"],
            "frontend": ["Social and hub AI dock", "AI advisor"],
        },
    ),
]


POLICIES: Dict[str, Any] = {
    "privacy": [
        "Only allowlisted context fields reach the model; tokens, passwords, keys, emails and raw wallet addresses are stripped.",
        "Private user data is never sent to a provider without a reason in the current request context.",
    ],
    "security": [
        "The public AI Core endpoints accept no provider keys from the browser; the provider key lives only in server environment variables.",
        "Admin operations require the X-Aigameria-Admin header matching AIGAMERIA_AI_ADMIN_TOKEN.",
        "Input length, history length and context depth are bounded.",
    ],
    "cost_and_quota": [
        "Every request is recorded per feature with token estimates and latency.",
        "Identical in-flight requests are coalesced and short-lived duplicates are served from a small cache.",
        "Per-IP rate limiting protects the shared provider pool.",
    ],
    "reliability": [
        "Provider calls go through the BridgeRouter with Petros Token Pools first and automatic failover.",
        "A failed provider call returns a clear error and is counted in the usage report.",
        "Streaming responses fall back to non-streaming generation when the upstream cannot stream.",
    ],
    "experience": [
        "The core always selects one of the nine capabilities, applies its prompt and attaches feature-specific navigation.",
        "Context flows between features through session memory and the shared page context contract.",
        "Answers are returned in the visitor's language.",
    ],
}


RELATIONSHIPS: List[Dict[str, str]] = [
    {"from": "universal_search", "to": "coach", "via": "game intent hand-off", "why": "A search for a game becomes a coaching session with that game in context."},
    {"from": "console", "to": "coach", "via": "active game context", "why": "Choosing a console game carries it into Petros AI."},
    {"from": "game_sub", "to": "coach", "via": "subtitle line and game context", "why": "A subtitle question can become a broader coaching question."},
    {"from": "profile", "to": "social", "via": "taste and activity summary", "why": "Profile interests rank rooms, friends and content."},
    {"from": "profile", "to": "finance", "via": "account and wallet context", "why": "Economy advice uses the visitor's real wallet state."},
    {"from": "social", "to": "creator", "via": "room and audience context", "why": "Community activity informs creator content ideas."},
    {"from": "arena", "to": "coach", "via": "match history", "why": "Match results become a coaching plan."},
]


WORKFLOWS: List[Dict[str, Any]] = [
    {"name": "Search to room", "trigger": "Visitor types a natural-language request", "steps": ["classify intent", "collect archive/rooms/matches context", "answer with navigation cards", "open the chosen room"]},
    {"name": "Console to coach", "trigger": "Visitor chooses a console game", "steps": ["console context", "recommend or confirm game", "open Petros AI with game context", "save the session memory"]},
    {"name": "Subtitle help", "trigger": "Game Sub translates a line", "steps": ["capture active line and target language", "game_sub prompt", "explain or hint", "keep context for follow-up"]},
    {"name": "Profile to action", "trigger": "Visitor opens AI advisor in account", "steps": ["sanitize profile and wallet", "feature prompt", "return next steps", "record usage"]},
    {"name": "Architecture refresh", "trigger": "Admin calls POST /api/v1/ai/analyze", "steps": ["call the real API with the comprehensive prompt", "validate and normalize the JSON", "save to data/ai-architecture.json", "reload the live core"]},
]


IMPLEMENTATION: Dict[str, Any] = {
    "core_version": "1.0",
    "features": {feature["id"]: {"status": "live", "enabled": True} for feature in DEFAULT_FEATURES},
    "notes": "Bundled baseline; the live analysis refreshes the architecture JSON through POST /api/v1/ai/analyze.",
}


def default_architecture(now: str | None = None) -> Dict[str, Any]:
    """A complete architecture document built from the canonical definitions."""
    generated_at = now or datetime.now(timezone.utc).isoformat()
    return {
        "schema_version": "1.0",
        "generated_at": generated_at,
        "generated_by": {
            "mode": "bundled-defaults",
            "model": "none",
            "api_base": "https://aigameria.com/v1",
            "source": "Aigameria AI Intelligence Core baseline",
        },
        "source": "bundled-defaults",
        "business_model": {
            "summary": "AIGAMERIA.com is one gaming ecosystem: a living archive of games, Petros AI coaching, console wall and stores, Game Sub subtitles, Social lounges, Arena competitions, player profiles, a wallet and creator tools.",
            "value": "A single intelligent layer turns every section into a personalised, connected experience and keeps visitors moving between discovery, play, community and competition.",
            "audiences": ["players", "coaches and creators", "communities and clubs", "advertisers and partners"],
        },
        "ai_strategy": {
            "vision": "One central AI Intelligence Core serves every AIGAMERIA section through an OpenAI-compatible provider pool, with feature prompts, shared context and measurable usage.",
            "principles": [
                "One core, no isolated AI islands",
                "Real context and real site data only",
                "Provider keys stay on the backend",
                "Every feature is observable and rate-limited",
                "Fallbacks keep existing features working",
            ],
        },
        "architecture": {
            "overview": "Browser -> /aigameria-ai/api/v1/ai/* -> AI Intelligence Core -> BridgeRouter -> Petros Token Pools -> model providers. The core selects a feature, sanitizes and enriches context, calls the model, records usage, and returns navigation and quick actions.",
            "central_core": {
                "responsibilities": [
                    "request intake and validation",
                    "feature/intent selection",
                    "context enrichment and sanitization",
                    "prompt composition and memory",
                    "provider invocation through the bridge router",
                    "streaming, retries and fallbacks",
                    "usage, cost and latency accounting",
                    "access control and rate limiting",
                    "duplicate request coalescing",
                ],
                "endpoints": [
                    "GET /api/v1/ai/health",
                    "GET /api/v1/ai/features",
                    "GET /api/v1/ai/architecture",
                    "POST /api/v1/ai/ask",
                    "POST /api/v1/ai/stream",
                    "GET /api/v1/ai/usage",
                    "POST /api/v1/ai/analyze (admin)",
                ],
            },
            "features": copy.deepcopy(DEFAULT_FEATURES),
            "relationships": copy.deepcopy(RELATIONSHIPS),
            "workflows": copy.deepcopy(WORKFLOWS),
            "policies": copy.deepcopy(POLICIES),
            "requirements": {
                "backend": [
                    "Python FastAPI AI Core in apps/api",
                    "Petros Token Pools bridge and failover",
                    "Redis for shared cache/singleflight",
                    "site API context collector",
                    "architecture JSON store",
                ],
                "frontend": [
                    "shared /ai/ai-core.js client and dock",
                    "hub search AI fallback",
                    "Social composer AI draft",
                    "Account profile and finance advisor",
                    "Console and Game Sub context hooks",
                ],
            },
            "gaps": [
                "Dedicated moderation queue for Social AI",
                "Persistent cross-device memory store beyond the current session",
                "Creator analytics dashboards fed by live audience metrics",
            ],
            "roadmap": [
                {"phase": 1, "title": "Central AI Core + JSON architecture", "why": "Unify all nine capabilities and make configuration data-driven."},
                {"phase": 2, "title": "Frontend context wiring", "why": "Carry real game, room, subtitle and wallet context into the core."},
                {"phase": 3, "title": "Usage and quality feedback loop", "why": "Track feature usage and improve prompts from real interactions."},
                {"phase": 4, "title": "Creator and economy analytics", "why": "Add audience and earnings data sources to strengthen insights."},
            ],
        },
        "implementation": copy.deepcopy(IMPLEMENTATION),
    }
