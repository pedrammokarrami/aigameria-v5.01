from __future__ import annotations

import asyncio
import json
from types import SimpleNamespace

import pytest

from app.ai_architecture import ArchitectureStore, normalize_architecture
from app.ai_core import AIIntelligenceCore, AIError
from app.ai_defaults import FEATURE_IDS
from app.ai_schemas import AIAskRequest
from app.config import Settings


class FakeRouter:
    def __init__(self, answer: str = "Use the practice range for ten minutes, then play one ranked match.") -> None:
        self.answer = answer
        self.calls: list = []
        self.last_messages = None

    async def chat(self, messages, **kwargs):
        self.calls.append({"messages": messages, **kwargs})
        self.last_messages = messages
        return self.answer

    def active_route(self):
        return {"bridge": "petros-pool", "model": "petros-auto"}


class StreamingRouter(FakeRouter):
    def __init__(self) -> None:
        super().__init__("Hello from the pool")
        self.pieces = ["Hello ", "from ", "the pool"]

    async def stream_chat(self, messages, **kwargs):
        self.calls.append({"messages": messages, **kwargs})
        for piece in self.pieces:
            yield piece


class FakeResponse:
    def __init__(self, payload):
        self._payload = payload

    def raise_for_status(self):
        return None

    def json(self):
        return self._payload


class FakeSiteClient:
    def __init__(self, responses):
        self.responses = responses
        self.paths = []

    async def get(self, url, **kwargs):
        self.paths.append(url)
        for suffix, payload in self.responses.items():
            if url.endswith(suffix):
                return FakeResponse(payload)
        return FakeResponse({"success": True, "data": {}})


def make_core(tmp_path, router=None, site_client=None, **overrides):
    settings = Settings(
        site_api_base="http://site.test" if site_client else "",
        ai_architecture_path=str(tmp_path / "ai-architecture.json"),
        ai_admin_token="test-admin",
        ai_rate_limit_per_minute=1000,
        ai_call_timeout=5.0,
    )
    for key, value in overrides.items():
        setattr(settings, key, value)
    return AIIntelligenceCore(settings, router or FakeRouter(), client=site_client)


def test_the_default_architecture_has_all_nine_capabilities(tmp_path):
    core = make_core(tmp_path)
    features = core.features(include_disabled=False)
    ids = [feature["id"] for feature in features]
    assert ids[: len(FEATURE_IDS)] == FEATURE_IDS
    for feature in features[: len(FEATURE_IDS)]:
        assert feature["system_prompt"].strip()
        assert feature["keywords"]
        assert feature["actions"]
        assert feature["enabled"] is True and feature["status"] == "live"
    assert core.architecture["architecture"]["policies"]["security"]


def test_normalisation_keeps_model_text_and_fills_missing_features(tmp_path):
    raw = {
        "source": "live-api-analysis",
        "business_model": {"summary": "Gaming ecosystem with connected AI rooms."},
        "architecture": {
            "overview": "Core routes all nine capabilities.",
            "features": [
                {
                    "id": "coach",
                    "title": "Petros Coach",
                    "summary": "A personal coach.",
                    "system_prompt": "You are the Petros coach. Ground every answer in the given game context and never invent patch facts or stat values. Use the visitor language and finish with one practice step.",
                    "keywords": ["coach", "training"],
                    "enabled": True,
                },
                {"id": "future_anti_cheat", "title": "Future", "system_prompt": ""},
            ],
            "gaps": ["anti-cheat queue"],
        },
    }
    document = normalize_architecture(raw)
    features = {f["id"]: f for f in document["architecture"]["features"]}
    assert features["coach"]["title"] == "Petros Coach"
    assert features["coach"]["system_prompt"].startswith("You are the Petros coach.")
    assert set(FEATURE_IDS).issubset(features)
    assert features["universal_search"]["system_prompt"]
    assert document["business_model"]["summary"] == "Gaming ecosystem with connected AI rooms."
    assert document["architecture"]["gaps"] == ["anti-cheat queue"]
    assert all(features[fid]["enabled"] for fid in FEATURE_IDS)
    # an extra capability without a prompt is ignored
    assert "future_anti_cheat" not in features


def test_model_analysis_can_add_an_enabled_extra_capability(tmp_path):
    raw = {
        "architecture": {
            "features": [
                {"id": "future_live_ops", "title": "Live Ops", "enabled": True, "system_prompt": "Watch live service events and summarise them for the operators in a clear list."}
            ]
        }
    }
    document = normalize_architecture(raw)
    features = {f["id"]: f for f in document["architecture"]["features"]}
    assert features["future_live_ops"]["enabled"] is True
    assert features["future_live_ops"]["status"] == "planned"


def test_context_sanitizer_removes_credentials_and_private_fields(tmp_path):
    core = make_core(tmp_path)
    clean = core.sanitize_context(
        {
            "page": "/social/",
            "profile": {"name": "Ali", "rank": "Gold", "email": "ali@example.com", "api_key": "secret"},
            "wallet": {"chain": "btc", "usd": 12.5, "address": "bc1qsecret", "mnemonic": "seed words"},
            "token": "pk_live_123",
            "authorization": "Bearer abc",
            "deep": {"password": "x", "keep": "yes"},
            "note": "x" * 5000,
        }
    )
    assert clean["page"] == "/social/"
    assert clean["profile"] == {"name": "Ali", "rank": "Gold"}
    assert clean["wallet"] == {"chain": "btc", "usd": 12.5}
    assert "token" not in clean and "authorization" not in clean
    assert clean["deep"] == {"keep": "yes"}
    assert len(clean["note"]) == 1200


def test_classifier_selects_each_capability_from_natural_language(tmp_path):
    core = make_core(tmp_path)
    samples = {
        "universal_search": "find me a zombie survival game to play",
        "coach": "how do I improve my sensitivity settings and beat this boss?",
        "social": "write a short post for the lounge and suggest friends to follow",
        "arena": "which tournament match fits my rank and analyse my recent results",
        "console": "which playstation 5 console game should I play from the store?",
        "game_sub": "translate this subtitle line and explain the slang meaning",
        "profile": "give me a profile insight about my avatar and rank",
        "finance": "explain my wallet balance and how can I earn money here",
        "creator": "give me content ideas and a marketing campaign for my audience",
    }
    for expected, message in samples.items():
        feature_id, intent = core.classify(message)
        assert feature_id == expected, (expected, feature_id, intent)
    explicit, intent = core.classify("hello", feature_hint="finance")
    assert explicit == "finance" and intent["method"] == "explicit"


def test_ask_uses_the_feature_prompt_and_reports_usage(tmp_path):
    router = FakeRouter()
    core = make_core(tmp_path, router=router)
    result = asyncio.run(core.ask({"message": "How do I improve my aim in Valorant?", "feature": "coach", "session_id": "s-1", "context": {"game": "Valorant"}}))
    assert result["ok"] is True
    assert result["feature"] == "coach"
    assert result["answer"].startswith("Use the practice range")
    assert result["provider"] == "petros-pool"
    assert result["usage"]["total_tokens"] > 0
    assert result["navigation"]
    system_prompt = router.last_messages[0]["content"]
    assert "Petros AI" in system_prompt
    assert "AIGAMERIA AI CORE CONTRACT" in system_prompt
    user_message = router.last_messages[-1]["content"]
    assert "Valorant" in user_message


def test_ask_memory_carries_between_turns_and_sections(tmp_path):
    router = FakeRouter("Noted: aim sensitivity 0.45.")
    core = make_core(tmp_path, router=router)
    asyncio.run(core.ask({"message": "My Valorant sensitivity is 0.45.", "feature": "coach", "session_id": "same"}))
    asyncio.run(core.ask({"message": "Now recommend a console game for me.", "feature": "console", "session_id": "same"}))
    second = router.last_messages
    roles = [m["role"] for m in second]
    assert "assistant" in roles
    assert any("0.45" in m["content"] for m in second if m["role"] == "user")
    assert any("Valorant" in m["content"] for m in second)


def test_identical_ask_is_deduplicated(tmp_path):
    router = FakeRouter()
    core = make_core(tmp_path, router=router)
    payload = {"message": "Recommend a console game for me", "feature": "console"}
    first = asyncio.run(core.ask(payload))
    second = asyncio.run(core.ask(payload))
    assert first["cached"] is False
    assert second["cached"] is True
    assert len(router.calls) == 1


def test_rate_limit_returns_a_clear_error(tmp_path):
    core = make_core(tmp_path, ai_rate_limit_per_minute=2)
    asyncio.run(core.ask({"message": "first question", "feature": "coach"}, client_ip="1.2.3.4"))
    asyncio.run(core.ask({"message": "second question", "feature": "coach"}, client_ip="1.2.3.4"))
    with pytest.raises(AIError) as caught:
        asyncio.run(core.ask({"message": "third question", "feature": "coach"}, client_ip="1.2.3.4"))
    assert caught.value.code == "rate_limited" and caught.value.status_code == 429


def test_context_enrichment_reads_the_live_site_api(tmp_path):
    games = {
        "success": True,
        "data": {
            "games": [
                {"game_id": "proj-zomboid", "name": "Project Zomboid", "realm": "story", "genre": "survival", "platforms": ["pc"]},
                {"game_id": "apex", "name": "Apex Legends", "realm": "shooter", "genre": "battle_royale", "platforms": ["pc", "ps5"]},
            ]
        },
    }
    search = {"success": True, "data": {"query": "zombie", "match_type": "unmatched", "hits": []}}
    rooms = {"success": True, "data": {"rooms": [{"room_id": "r1", "room_name": "Project Zomboid Lounge", "game_id": "proj-zomboid", "message_count": 4, "occupants": 2}]}}
    arena = {"success": True, "data": {"matches": [{"title": "FC 27 Cup", "game_id": "fc27", "status": "completed", "mode": "battle", "wager_coins": 100}]}}
    comps = {"matches": [{"title": "FC 27 Cup", "game": "FC 27", "mode": "solo", "status": "COMPLETED"}]}
    client = FakeSiteClient({"/api/v1/games": games, "/api/v1/search?q=zombie": search, "/api/v1/social/rooms": rooms, "/api/v1/arena/matches": arena, "/api/v1/competitions": comps})
    core = make_core(tmp_path, site_client=client)
    site = asyncio.run(core.enrich_context("universal_search", "zombie survival", {}))
    assert site["archive_count"] == 2
    assert site["games"][0]["game_id"] == "proj-zomboid"
    assert site["rooms"][0]["name"] == "Project Zomboid Lounge"
    assert site["arena_matches"][0]["title"] == "FC 27 Cup"
    assert site["competitions"][0]["game"] == "FC 27"


def test_streaming_yields_meta_tokens_and_done(tmp_path):
    router = StreamingRouter()
    core = make_core(tmp_path, router=router)

    async def collect():
        return [event async for event in core.stream({"message": "recommend a console game", "feature": "console"})]

    events = asyncio.run(collect())
    names = [event["event"] for event in events]
    assert names == ["meta", "token", "token", "token", "done"]
    assert "".join(event["text"] for event in events if event["event"] == "token") == "Hello from the pool"
    assert events[-1]["usage"]["total_tokens"] > 0
    assert events[-1]["feature"] == "console"


def test_first_run_analysis_is_stored_as_json(tmp_path):
    analysis = {
        "business_model": {"summary": "A gaming ecosystem."},
        "architecture": {
            "overview": "One core.",
            "features": [
                {"id": fid, "title": fid.title(), "system_prompt": f"Prompt for {fid}: answer from the provided AIGAMERIA context only and reply in the visitor's language."}
                for fid in FEATURE_IDS
            ],
            "roadmap": [{"phase": 1, "title": "Core", "why": "Unify AI"}],
        },
    }
    router = FakeRouter("```json\n" + json.dumps(analysis) + "\n```")
    core = make_core(tmp_path, router=router)
    result = asyncio.run(core.analyze(focus="test", language="en"))
    assert result["ok"] is True and result["parsed_json"] is True
    saved = ArchitectureStore(str(tmp_path / "ai-architecture.json")).load(create_if_missing=False)
    assert saved["source"] == "live-api-analysis"
    assert saved["architecture"]["overview"] == "One core."
    assert saved["architecture"]["features"][0]["id"] == "universal_search"
    assert saved["roadmap"] if "roadmap" in saved else saved["architecture"]["roadmap"][0]["title"] == "Core"
    assert saved["generated_by"]["mode"] == "live-api-analysis"


def test_analysis_falls_back_to_chunked_design_when_the_single_reply_is_not_json(tmp_path):
    class ChunkedRouter(FakeRouter):
        async def chat(self, messages, **kwargs):
            self.calls.append({"messages": messages, **kwargs})
            self.last_messages = messages
            user = str(messages[-1]["content"])
            if "Design the business model understanding" in user:
                return json.dumps({
                    "business_model": {"summary": "Chunked gaming ecosystem."},
                    "architecture": {
                        "overview": "Chunked central core.",
                        "relationships": [{"from": "console", "to": "coach", "via": "game context", "why": "carry the game"}],
                    },
                })
            if "Design ONE capability" in user:
                import re

                fid = re.search(r"id[=:]\s*(\w+)", user).group(1)
                return json.dumps({
                    "id": fid,
                    "title": fid.title(),
                    "summary": f"Chunked design for {fid}.",
                    "system_prompt": f"You are the {fid} capability of AIGAMERIA. Use only the real context provided and answer in the visitor's language with concrete steps.",
                    "keywords": ["coach" if fid == "coach" else fid, "test"],
                    "actions": [{"id": "go", "label": "Go"}],
                })
            return "Here is a prose analysis that is not JSON at all."

    router = ChunkedRouter()
    core = make_core(tmp_path, router=router)
    result = asyncio.run(core.analyze(focus="chunk", language="en"))
    assert result["ok"] is True
    assert result["analysis_mode"] == "chunked"
    assert result["parsed_json"] is True
    assert result["parsed_features"] == 9
    document = ArchitectureStore(str(tmp_path / "ai-architecture.json")).load(create_if_missing=False)
    assert document["source"] == "live-api-analysis"
    assert document["business_model"]["summary"] == "Chunked gaming ecosystem."
    features = {f["id"]: f for f in document["architecture"]["features"]}
    assert features["console"]["system_prompt"].startswith("You are the console capability")
    assert features["social"]["summary"] == "Chunked design for social."


def test_the_api_routes_are_registered_and_admin_is_protected():
    from app import main

    paths = {getattr(route, "path", "") for route in main.app.routes}
    assert {
        "/api/v1/ai/health",
        "/api/v1/ai/features",
        "/api/v1/ai/architecture",
        "/api/v1/ai/ask",
        "/api/v1/ai/stream",
        "/api/v1/ai/usage",
        "/api/v1/ai/analyze",
    }.issubset(paths)

    class FakeRequest:
        def __init__(self, admin: str = ""):
            self.headers = {"x-aigameria-admin": admin} if admin else {}
            self.client = SimpleNamespace(host="127.0.0.1")

    settings = Settings(ai_admin_token="secret-admin")
    main.app.state.services = SimpleNamespace(settings=settings)
    with pytest.raises(Exception) as denied:
        main._require_admin(FakeRequest("wrong"))
    assert getattr(denied.value, "status_code", None) == 401
    main._require_admin(FakeRequest("secret-admin"))


def test_ask_endpoint_returns_json_and_errors(tmp_path):
    from app import main

    router = FakeRouter("A real answer from Petros.")
    core = make_core(tmp_path, router=router)
    settings = core.settings
    main.app.state.services = SimpleNamespace(settings=settings, ai_core=core)

    class FakeRequest:
        headers = {}
        client = SimpleNamespace(host="127.0.0.1")

    response = asyncio.run(main.ai_ask(AIAskRequest(message="How do I get better at Apex?", feature="coach"), FakeRequest()))
    body = json.loads(response.body)
    assert response.status_code == 200 and body["ok"] is True and body["feature"] == "coach"
    assert "A real answer" in body["answer"]

    error = asyncio.run(main.ai_ask(AIAskRequest(message="", feature="coach"), FakeRequest()))
    assert error.status_code == 400
    assert json.loads(error.body)["error"] == "invalid_request"
