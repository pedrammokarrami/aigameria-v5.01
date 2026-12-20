from __future__ import annotations

from app.cache import digest
from app.adk_agent import PHOTO_PROMPT_TEMPLATE
from app.deep_search import DeepSearch
from app.pipeline import IMAGE_NOT_READ, VISION_CHECK, AigameriaPipeline, clean_image, guess_game, guess_topic, render_markdown
from app.router import (
    AllBridgesFailed,
    Bridge,
    BridgeRouter,
    HumanCheckRequired,
    aifree_catalog,
    aifree_client_fields,
    aifree_payload,
    has_image,
    is_human_block,
    model_tier,
    model_version,
    parse_aifree_answer,
    parse_catalog,
    local_catalog,
    rank_models,
)
from app.translator import _chunk_text, detect_language, mask_terms, unmask_terms
from app.utils import as_string_list, collapse, extract_json


def test_detect_english() -> None:
    assert detect_language("How do I beat Malenia in Elden Ring?") == "en"


def test_detect_persian_script() -> None:
    assert detect_language("چطور بهترین تنظیمات حساسیت را تنظیم کنم؟") == "fa"


def test_detect_persian_words_without_diacritics() -> None:
    assert detect_language("بهترین تنظیمات بازی") == "fa"


def test_detect_arabic() -> None:
    assert detect_language("كيف أضبط الإعدادات في اللعبة؟") == "ar"


def test_detect_other_scripts() -> None:
    assert detect_language("как настроить игру") == "ru"
    assert detect_language("游戏设置怎么调") == "zh"
    assert detect_language("ゲームの設定方法") == "ja"


def test_mask_roundtrip() -> None:
    text = "Use L1 and R2, then fix your FOV and DPI"
    masked, mapping = mask_terms(text)
    assert "L1" not in masked
    assert len(mapping) == 4
    assert unmask_terms(masked, mapping) == text


def test_extract_json_from_fence() -> None:
    parsed = extract_json('```json\n{"steps": ["a"]}\n```')
    assert parsed == {"steps": ["a"]}


def test_extract_json_with_surrounding_prose() -> None:
    parsed = extract_json('Here you go: {"summary": "ok", "steps": ["one"]} thanks')
    assert parsed["steps"] == ["one"]


def test_collapse_and_as_string_list() -> None:
    assert collapse("a   b \n c") == "a b c"
    assert as_string_list(["one", " one ", "two"]) == ["one", "two"]


def test_cache_digest_ignores_case_and_spacing() -> None:
    assert digest("Elden Ring", "Malenia", "How  do I win?") == digest(
        "elden ring", "malenia", "how do i win?"
    )


def test_guess_topic() -> None:
    assert guess_topic("best sensitivity settings for warzone") == "sensitivity and aim settings"
    assert guess_topic("best graphics settings for warzone") == "best settings"
    assert guess_topic("malenia boss guide") == "boss guide"


def test_guess_game_names_the_game_the_web_knows() -> None:
    assert guess_game("What is the best sensitivity in valorant?") == "Valorant"
    assert guess_game("best smoke lineups in CS2 on Mirage") == "CS2"
    assert guess_game("how do I get more wins in EA FC 27?") == "FC 27"
    assert guess_game("what changed in the warzone meta?") == "Warzone"


def test_guess_game_says_nothing_when_it_does_not_know() -> None:
    # A wrong game sends the research to the wrong guides, so an unknown
    # question names no game at all.
    assert guess_game("What are the best sensitivity settings?") == ""


def test_render_markdown_persian_headings() -> None:
    markdown = render_markdown(
        {
            "game": "Warzone",
            "topic": "best settings",
            "summary": "خلاصه",
            "steps": ["قدم اول"],
            "loadout_or_settings": [],
            "pro_tips": [],
            "sources": [{"title": "منبع", "url": "https://example.com"}],
            "language": "fa",
        }
    )
    assert "راهنمای گام‌به‌گام" in markdown
    assert "1. قدم اول" in markdown
    assert "https://example.com" in markdown



def test_translation_chunks_roundtrip() -> None:
    text = ("Sentence one is here. " * 400).strip()
    chunks = _chunk_text(text, limit=500)
    assert len(chunks) > 1
    assert all(len(chunk) <= 600 for chunk in chunks)
    assert "".join(chunks) == text


def test_reddit_urls_rewritten_for_fetching() -> None:
    assert (
        DeepSearch._reddit_readable_url("https://www.reddit.com/r/Eldenring/comments/x")
        == "https://old.reddit.com/r/Eldenring/comments/x"
    )
    assert (
        DeepSearch._reddit_readable_url("https://reddit.com/r/x")
        == "https://old.reddit.com/r/x"
    )
    assert (
        DeepSearch._reddit_readable_url("https://example.com/guide")
        == "https://example.com/guide"
    )


def test_the_photo_the_page_sends_is_a_base64_image_data_url() -> None:
    photo = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ"
    assert clean_image(photo) == photo
    assert clean_image("data:image/png;base64,AAAA") == "data:image/png;base64,AAAA"
    # The words around a photo, or a link to it, are not the photo itself.
    assert clean_image("Attached image: screen.jpg") == ""
    assert clean_image("https://example.com/shot.jpg") == ""
    assert clean_image("data:image/jpeg,/9j/4AAQ") == ""
    assert clean_image(None) == ""


def test_a_message_with_a_photo_is_named_as_one() -> None:
    plain = [{"role": "user", "content": "how do I pass this level?"}]
    photo = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "how do I pass this level?"},
                {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64,AAAA"}},
            ],
        }
    ]
    assert has_image(plain) is False
    assert has_image(photo) is True


def test_the_photo_prompt_asks_how_to_get_past_what_it_shows() -> None:
    prompt = PHOTO_PROMPT_TEMPLATE.format(question="چطور این مرحله را رد کنم؟")
    assert "چطور این مرحله را رد کنم؟" in prompt
    assert "photo" in prompt.lower()
    assert "steps" in prompt


AIFREE_MODELS = {
    "models": [
        {"id": "gpt-6-3-astra", "name": "GPT-6.3 Astra", "available": True},
        {"id": "gpt-6-2-astra-pro", "name": "GPT-6.2 Astra Pro", "available": True},
        {"id": "gpt-6-2-astra", "name": "GPT-6.2 Astra", "available": False},
        {"id": "gpt-6-luna", "name": "GPT-6 Luna", "available": True},
        {"id": "deepseek-v4-1-flash-1214", "name": "DeepSeek V4.1 Flash 1214", "available": True},
    ]
}


def test_aifreeforever_lists_its_available_models_and_astra_comes_first() -> None:
    catalog = aifree_catalog(AIFREE_MODELS)
    ids = [entry["id"] for entry in catalog]
    assert "gpt-6-3-astra" in ids
    assert "gpt-6-2-astra" not in ids  # the catalog marks it unavailable
    ranked = rank_models(catalog)
    assert ranked[0] == "gpt-6-3-astra"
    assert ranked[1] == "gpt-6-2-astra-pro"
    assert "gpt-6-luna" in ranked
    # Every AIFreeForever model takes the photo with the question.
    assert "gpt-6-3-astra" in rank_models(catalog, image=True)


def test_aifreeforever_gets_one_question_and_its_photo() -> None:
    photo = "data:image/jpeg;base64,/9j/4AAQSkZJRg"
    messages = [
        {"role": "system", "content": "You are Aigameria, a gaming coach."},
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "how do I pass this level?"},
                {"type": "image_url", "image_url": {"url": photo}},
            ],
        },
    ]
    payload = aifree_payload(messages)
    assert "how do I pass this level?" in payload["question"]
    assert "You are Aigameria" in payload["question"]
    assert payload["file"] == {
        "data": "/9j/4AAQSkZJRg",
        "type": "image/jpeg",
        "name": "photo.jpg",
    }
    assert payload["language"] == "en"
    assert payload["conversationHistory"] == []
    # Without a photo no file is sent.
    assert "file" not in aifree_payload([{"role": "user", "content": "hi"}])


def test_aifreeforever_answers_are_read_token_by_token() -> None:
    stream = 'data: {"token":"AST"}\n\ndata: {"token":"RA 9"}\n\ndata: [DONE]\n\n'
    assert parse_aifree_answer(stream) == "ASTRA 9"
    assert parse_aifree_answer('{"answer": "one answer"}') == "one answer"
    assert parse_aifree_answer("") == ""
    try:
        parse_aifree_answer('data: {"error":"Unknown model"}\n\n')
    except RuntimeError as err:
        assert "Unknown model" in str(err)
    else:  # pragma: no cover - the error must raise
        raise AssertionError("an error event must raise")


def test_a_human_check_is_a_verification_event_not_an_answer() -> None:
    check = {
        "answer": "Before I answer, I just need to check you're human. Please tick the box below.",
        "softBlock": True,
        "clickCheck": True,
    }
    assert is_human_block(check) is True
    assert is_human_block({"verify": True}) is True
    assert is_human_block({"answer": "ok"}) is False
    assert is_human_block(None) is False
    # A check in a JSON body raises — it is never returned as the coach's answer.
    try:
        parse_aifree_answer(__import__("json").dumps(check))
    except HumanCheckRequired as exc:
        assert exc.payload["softBlock"] is True
        assert "check you're human" in str(exc)
    else:  # pragma: no cover - the check must raise
        raise AssertionError("a human check must raise")
    # A check inside a token stream is caught the same way.
    try:
        parse_aifree_answer('data: {"answer": "Please tick the box", "softBlock": true}\n\n')
    except HumanCheckRequired:
        pass
    else:  # pragma: no cover
        raise AssertionError("a human check in a stream must raise")


def test_the_catalog_names_the_route_of_each_model() -> None:
    catalog = aifree_catalog(
        {
            "models": [
                {"id": "gpt-6-3-astra", "name": "GPT-6.3 Astra", "available": True},
                {"id": "gpt-6-2-sol-openai", "name": "GPT-6.2 Sol", "available": True},
                {"id": "glm-5-4", "name": "GLM 5.4", "available": True},
            ],
            "pages": [
                {"id": "gpt-6-3-astra", "endpoint": "/api/generate-ai-answer-openai"},
                {"id": "gpt-6-2-sol-openai", "endpoint": "/api/generate-ai-answer-openai"},
                {"id": "glm-5-4", "endpoint": "/api/generate-ai-answer-openrouter"},
            ],
        }
    )
    routes = {entry["id"]: entry["endpoint"] for entry in catalog}
    assert routes["gpt-6-3-astra"] == "/api/generate-ai-answer-openai"
    assert routes["glm-5-4"] == "/api/generate-ai-answer-openrouter"


def test_the_client_fields_carry_the_nonce_as_the_page_does() -> None:
    fields = aifree_client_fields("abc.def.ghi", "چطور این مرحله را رد کنم؟")
    proof = fields["interactionProof"]
    assert proof["nonce"] == "abc.def.ghi"
    assert proof["keystrokeCount"] > 0
    assert proof["submitTime"] >= proof["startTime"]
    assert fields["sig"]["len"] >= 8
    assert fields["followUps"] is False


def test_a_photo_answer_keeps_only_what_the_model_read() -> None:
    pipeline = AigameriaPipeline.__new__(AigameriaPipeline)
    bundle = pipeline._photo_bundle(
        {
            "game": "Elden Ring",
            "scene": "A ruined stone arch on a cliff with a large stone urn in front of it.",
            "objective": "Get past the ruin and the urn.",
            "what_to_do": "Walk around the urn on the right side.",
            "steps": ["Walk around the right of the urn.", "Climb the rubble and jump across."],
            "warnings": ["The urn breaks and alerts nearby enemies."],
            "confidence": 0.72,
        },
        "",
        "",
    )
    assert bundle["vision"] is True
    assert bundle["game"] == "Elden Ring"
    assert bundle["scene"].startswith("A ruined stone arch")
    assert bundle["objective"] == "Get past the ruin and the urn."
    assert bundle["what_to_do"].startswith("Walk around")
    assert bundle["steps"][0].startswith("Walk around")
    assert bundle["warnings"] == ["The urn breaks and alerts nearby enemies."]
    assert bundle["confidence"] == 0.72
    assert bundle["image_error"] == ""


def test_a_photo_the_model_could_not_read_gets_no_web_guide() -> None:
    pipeline = AigameriaPipeline.__new__(AigameriaPipeline)
    empty = pipeline._photo_bundle(None, "", "")
    assert empty["vision"] is False
    assert empty["steps"] == []
    assert empty["image_error"] == "vision_unavailable"
    assert empty["summary"].startswith(IMAGE_NOT_READ)
    unread = pipeline._photo_bundle({"game": "", "summary": "The image is too dark to tell."}, "", "")
    assert unread["vision"] is False
    assert unread["steps"] == []
    assert unread["confidence"] == 0.0
    assert "too dark" in unread["summary"]


def test_the_markdown_shows_scene_objective_and_steps() -> None:
    markdown = render_markdown(
        {
            "game": "Elden Ring",
            "scene": "A stone ruin with an urn.",
            "objective": "Get past the ruin.",
            "what_to_do": "Go around the right of the urn.",
            "summary": "Go around the right of the urn.",
            "steps": ["Walk past the urn.", "Climb the rubble."],
            "warnings": ["The urn alerts enemies."],
            "confidence": 0.7,
            "vision": True,
            "language": "en",
        }
    )
    assert "### What the screen shows" in markdown
    assert "A stone ruin with an urn." in markdown
    assert "### Objective" in markdown
    assert "### What to do now" in markdown
    assert "1. Walk past the urn." in markdown
    assert "### Warnings" in markdown
    assert "Confidence: 70%" in markdown


CATALOG = [
    {
        "id": "openai/gpt-6.3-astra", "category": "text", "paid_only": True, "created": 1796947200,
        "input_modalities": ["text", "image"], "supported_endpoints": ["/v1/chat/completions"],
        "health": {"status": "down", "success_rate": 47.0},
    },
    {
        "id": "openai/gpt-6.2-astra", "category": "text", "paid_only": False, "created": 1794873600,
        "input_modalities": ["text", "image"], "supported_endpoints": ["/v1/chat/completions"],
        "health": {"status": "healthy", "success_rate": 100.0},
    },
    {
        "id": "openai/gpt-6.1-terra", "category": "text", "paid_only": False, "created": 1792972800,
        "input_modalities": ["text", "image"], "supported_endpoints": ["/v1/chat/completions"],
        "health": {"status": "healthy", "success_rate": 99.0},
    },
    {
        "id": "openai/gpt-6-luna", "category": "text", "paid_only": False, "created": 1792022400,
        "input_modalities": ["text"], "supported_endpoints": ["/v1/chat/completions"],
        "health": {"status": "healthy", "success_rate": 99.0},
    },
    {
        "id": "google/gemini-4-neon", "category": "text", "paid_only": True, "created": 1794960000,
        "input_modalities": ["text", "image"], "supported_endpoints": ["/v1/chat/completions"],
        "health": {"status": "healthy", "success_rate": 100.0},
    },
    {
        "id": "openai/gpt-image-2", "category": "image", "paid_only": True, "created": 1796000000,
        "input_modalities": ["text"], "supported_endpoints": ["/v1/images/generations"],
    },
    {
        "id": "community/pollinations-ai/polli", "category": "text", "paid_only": False,
        "created": 1797000000, "input_modalities": ["text", "image"],
        "supported_endpoints": ["/v1/chat/completions"],
    },
]


def test_a_model_id_names_its_tier_and_version() -> None:
    assert model_tier("openai/gpt-6.3-astra") == 4
    assert model_tier("gpt-6-3-astra") == 4
    assert model_tier("openai/gpt-6.2-sol") == 3
    assert model_tier("openai/gpt-6.1-terra") == 2
    assert model_tier("openai/gpt-6-luna") == 1
    assert model_tier("google/gemini-4-neon") == 0
    assert model_version("openai/gpt-6.3-astra") == (6, 3)
    assert model_version("gpt-6-3-astra") == (6, 3)
    assert model_version("openai/gpt-6-luna") == (6,)


def test_the_newest_top_tier_model_is_asked_first() -> None:
    ranked = rank_models(CATALOG)
    assert ranked[0] == "openai/gpt-6.3-astra"
    assert ranked[1] == "openai/gpt-6.2-astra"
    assert ranked[2] == "openai/gpt-6.1-terra"
    assert ranked[3] == "openai/gpt-6-luna"
    assert "google/gemini-4-neon" in ranked
    # An image model is not a chat model, and a community model is not this pool.
    assert "openai/gpt-image-2" not in ranked
    assert "community/pollinations-ai/polli" not in ranked


def test_a_model_without_a_paid_balance_is_left_out() -> None:
    ranked = rank_models(CATALOG, allow_paid=False)
    assert "openai/gpt-6.3-astra" not in ranked
    assert "google/gemini-4-neon" not in ranked
    assert ranked[0] == "openai/gpt-6.2-astra"


def test_a_photo_goes_only_to_a_model_that_reads_images() -> None:
    ranked = rank_models(CATALOG, image=True)
    assert all(model != "openai/gpt-6-luna" for model in ranked)
    assert ranked[0] == "openai/gpt-6.3-astra"


def test_a_catalog_answer_is_read_in_both_shapes() -> None:
    assert parse_catalog({"object": "list", "data": CATALOG})[0]["id"] == "openai/gpt-6.3-astra"
    assert parse_catalog([{"name": "openai-fast"}])[0]["name"] == "openai-fast"
    assert parse_catalog({"error": "nope"}) == []
    assert parse_catalog(None) == []


class _NoVision:
    async def reason_photo(self, *, question: str, image: str):
        return None

    async def reason(self, **kwargs):  # pragma: no cover - must not be reached
        raise AssertionError("the text model must not answer for a photo")


class _Reading:
    async def reason_photo(self, *, question: str, image: str):
        return {
            "game": "Elden Ring",
            "scene": "A stone ruin with a large urn on a cliff.",
            "objective": "Get past the ruin.",
            "what_to_do": "Walk around the right side of the urn.",
            "steps": ["Walk around the right of the urn.", "Climb the rubble."],
            "warnings": ["The urn alerts nearby enemies."],
            "confidence": 0.7,
        }

    async def reason(self, **kwargs):  # pragma: no cover
        raise AssertionError("the text model must not answer for a photo")


class _NeverSearch:
    async def run(self, **kwargs):  # pragma: no cover - must not be reached first
        raise AssertionError("web search must not stand in for the photo")


def _pipeline_with(agent) -> AigameriaPipeline:
    from app.cache import ResponseCache
    from app.config import Settings
    from app.singleflight import SingleFlight

    settings = Settings()
    return AigameriaPipeline(
        settings=settings,
        router=object(),  # type: ignore[arg-type]
        search=_NeverSearch(),  # type: ignore[arg-type]
        agent=agent,  # type: ignore[arg-type]
        cache=ResponseCache(settings),
        singleflight=SingleFlight(),
    )


def test_a_photo_that_cannot_be_read_never_falls_back_to_the_web() -> None:
    import asyncio

    pipeline = _pipeline_with(_NoVision())
    bundle = asyncio.run(
        pipeline._research(
            "", "", "how do I pass this level?", "photo-key", None, image="data:image/jpeg;base64,AAAA"
        )
    )
    assert bundle["vision"] is False
    assert bundle["steps"] == []
    assert bundle["sources"] == []
    assert bundle["image_error"] == "vision_unavailable"
    assert bundle["summary"].startswith(IMAGE_NOT_READ)


def test_a_photo_that_is_read_answers_from_the_screen_not_the_web() -> None:
    import asyncio

    pipeline = _pipeline_with(_Reading())
    bundle = asyncio.run(
        pipeline._research(
            "", "", "how do I pass this level?", "photo-key-2", None, image="data:image/jpeg;base64,AAAA"
        )
    )
    assert bundle["vision"] is True
    assert bundle["game"] == "Elden Ring"
    assert bundle["scene"].startswith("A stone ruin")
    assert bundle["what_to_do"].startswith("Walk around")
    assert bundle["steps"][0].startswith("Walk around")
    assert bundle["confidence"] == 0.7
    assert bundle["sources"] == []  # the search stub never supplied a guide


class _Checked:
    async def reason_photo(self, *, question: str, image: str):
        raise AllBridgesFailed(["aifreeforever/gpt-6-3-astra: human check required (email)"])

    async def reason(self, **kwargs):  # pragma: no cover
        raise AssertionError("the text model must not answer for a photo")


def test_a_check_is_reported_as_the_site_gate_it_is() -> None:
    email = HumanCheckRequired(
        {
            "answer": "Please connect your email to keep chatting. It takes a few seconds, and your message is sent straight after.",
            "verify": True,
            "journeyMust": True,
        }
    )
    assert email.kind == "email"
    assert "connect your email" in str(email)
    soft = HumanCheckRequired(
        {
            "answer": "Before I answer, I just need to check you're human. Please tick the box below.",
            "softBlock": True,
            "clickCheck": True,
        }
    )
    assert soft.kind == "soft_block"
    reason = HumanCheckRequired({"reason": "email requests: email for everything", "status": 503})
    assert reason.kind == "email"
    assert reason.payload["status"] == 503
    failed = AllBridgesFailed(["aifreeforever/gpt-6-3-astra: human check required (email)"])
    assert failed.errors == ["aifreeforever/gpt-6-3-astra: human check required (email)"]


def test_a_check_stopped_photo_says_the_check_stopped_it() -> None:
    pipeline = AigameriaPipeline.__new__(AigameriaPipeline)
    bundle = pipeline._photo_bundle(None, "", "", failure="check")
    assert bundle["vision"] is False
    assert bundle["steps"] == []
    assert bundle["sources"] == []
    assert bundle["image_error"] == "vision_check"
    assert bundle["summary"] == VISION_CHECK


def test_a_photo_stopped_by_the_human_check_never_falls_back_to_the_web() -> None:
    import asyncio

    pipeline = _pipeline_with(_Checked())
    bundle = asyncio.run(
        pipeline._research(
            "", "", "how do I pass this level?", "photo-key-3", None, image="data:image/jpeg;base64,AAAA"
        )
    )
    assert bundle["vision"] is False
    assert bundle["steps"] == []
    assert bundle["sources"] == []
    assert bundle["image_error"] == "vision_check"
    assert bundle["summary"] == VISION_CHECK


def test_the_site_cookie_travels_with_the_request_only_when_it_is_set() -> None:
    from app.config import Settings

    router = object.__new__(BridgeRouter)
    bridge = Bridge(name="aifreeforever", kind="aifree_chat", base="https://aifreeforever.com")
    router.settings = Settings(aifree_cookie="aiff_visit=abc; aiff_pass=xyz")
    headers = router._aifree_headers(bridge)
    assert headers["Cookie"] == "aiff_visit=abc; aiff_pass=xyz"
    assert headers["x-email-gate"] == "own"
    router.settings = Settings(aifree_cookie="")
    assert "Cookie" not in router._aifree_headers(bridge)


def test_the_service_route_signs_each_request_with_the_shared_secret() -> None:
    import time

    from app.s2s import sign_body, verify_signature

    timestamp = str(int(time.time()))
    body = b'{"model":"gpt-6-3-astra","question":"how do I pass this level?"}'
    signature = sign_body("the-shared-secret", timestamp, body)
    assert verify_signature("the-shared-secret", timestamp, body, signature) is True
    assert verify_signature("another-secret", timestamp, body, signature) is False
    assert verify_signature("the-shared-secret", timestamp, body + b" ", signature) is False
    assert verify_signature("the-shared-secret", "1000", body, signature) is False


def test_the_service_route_checks_secret_address_and_rate() -> None:
    from app.config import Settings
    from app.s2s import ServiceGuard

    settings = Settings(
        s2s_secret="dedicated-service-secret",
        s2s_allow="10.0.0.0/8, 203.0.113.7",
        s2s_rate_per_minute=2,
    )
    guard = ServiceGuard(settings)
    bearer = {"Authorization": "Bearer dedicated-service-secret", "X-Aigameria-Client": "ci"}
    assert guard.check("10.1.2.3", bearer)[0] == 200
    assert guard.check("203.0.113.7", bearer)[0] == 200
    status, reason, retry_after = guard.check("10.1.2.3", bearer)
    assert status == 429 and "rate limit" in reason and retry_after >= 1
    assert guard.check("8.8.8.8", bearer)[0] == 403
    assert guard.check("10.9.9.9", {"X-Aigameria-Secret": "wrong"})[0] == 401
    assert ServiceGuard(Settings()).check("10.1.2.3", bearer)[0] == 503


def test_the_service_route_accepts_a_signed_body_without_the_secret() -> None:
    import time

    from app.config import Settings
    from app.s2s import ServiceGuard, sign_body

    secret = "dedicated-service-secret"
    guard = ServiceGuard(Settings(s2s_secret=secret, s2s_rate_per_minute=10))
    timestamp = str(int(time.time()))
    body = b'{"question":"how do I pass this level?"}'
    headers = {
        "x-aigameria-client": "aigameria-web",
        "x-aigameria-timestamp": timestamp,
        "x-aigameria-signature": sign_body(secret, timestamp, body),
    }
    assert guard.check("10.0.0.5", headers, body)[0] == 200
    assert guard.check("10.0.0.5", headers, body + b"!")[0] == 401
    assert secret not in str(headers)


def test_a_signed_request_cannot_be_replayed() -> None:
    import time

    from app.config import Settings
    from app.s2s import ServiceGuard, sign_body

    secret = "dedicated-service-secret"
    guard = ServiceGuard(Settings(s2s_secret=secret, s2s_rate_per_minute=10))
    timestamp = str(int(time.time()))
    body = b'{"question":"what is on the screen?"}'
    headers = {
        "x-aigameria-client": "aigameria-web",
        "x-aigameria-timestamp": timestamp,
        "x-aigameria-signature": sign_body(secret, timestamp, body),
    }
    assert guard.check("10.0.0.5", headers, body)[0] == 200
    status, reason, _ = guard.check("10.0.0.5", headers, body)
    assert status == 401 and "already used" in reason
    # A new body with the same timestamp is another signature and is accepted.
    other = b'{"question":"what is on the screen? "}'
    fresh = {**headers, "x-aigameria-signature": sign_body(secret, timestamp, other)}
    assert guard.check("10.0.0.5", fresh, other)[0] == 200


def test_no_log_line_carries_the_image_the_cookie_or_the_secret(caplog) -> None:
    import logging
    import time

    from app.config import Settings
    from app.s2s import ServiceGuard, safe_settings_summary, sign_body

    secret = "dedicated-service-secret"
    cookie = "aiff_visit=private-session"
    image = "data:image/png;base64,QUJDREVGR0hJSktMTU5PUA=="
    guard = ServiceGuard(Settings(s2s_secret=secret, s2s_rate_per_minute=5))
    timestamp = str(int(time.time()))
    headers = {
        "x-aigameria-client": "aigameria-web",
        "x-aigameria-timestamp": timestamp,
        "x-aigameria-signature": sign_body(secret, timestamp, image.encode()),
        "cookie": cookie,
    }
    with caplog.at_level(logging.DEBUG):
        assert guard.check("10.0.0.5", headers, image.encode())[0] == 200
        assert guard.check("10.0.0.5", headers, image.encode())[0] == 401
        summary = safe_settings_summary(Settings(s2s_secret=secret, aifree_cookie=cookie))
    text = caplog.text + str(summary)
    assert "QUJDREVGR0hJSktMTU5PUA" not in text
    assert secret not in text
    assert cookie not in text


def test_the_site_service_route_is_signed_and_personal_cookies_are_left_alone() -> None:
    import time

    from app.config import Settings
    from app.s2s import service_headers, service_path, verify_signature

    settings = Settings(
        aifree_s2s_path="/api/internal/aigameria/answer",
        aifree_s2s_secret="site-shared-secret",
    )
    assert service_path(settings) == "/api/internal/aigameria/answer"
    assert service_path(Settings(aifree_s2s_path="/api/internal/aigameria/answer")) == ""
    body = b'{"model":"gpt-6-3-astra","question":"what is shown?"}'
    headers = service_headers(settings, body)
    assert "Cookie" not in headers
    assert "site-shared-secret" not in str(headers)
    assert headers["x-aigameria-client"] == "aigameria-coach"
    assert verify_signature(
        "site-shared-secret",
        headers["x-aigameria-timestamp"],
        body,
        headers["x-aigameria-signature"],
    )
    assert abs(time.time() - float(headers["x-aigameria-timestamp"])) < 10


def test_the_health_summary_names_the_service_route_with_no_secret_in_it() -> None:
    from app.config import Settings
    from app.s2s import safe_settings_summary

    settings = Settings(
        s2s_secret="dedicated-service-secret",
        s2s_allow="10.0.0.0/8",
        aifree_s2s_path="/api/internal/aigameria/answer",
        aifree_s2s_secret="site-shared-secret",
        aifree_cookie="aiff_visit=private-session",
    )
    summary = safe_settings_summary(settings)
    text = str(summary)
    assert summary["service_route"] is True
    assert summary["site_route"] is True
    assert summary["site_route_signed"] is True
    assert summary["allow_listed"] is True
    assert "dedicated-service-secret" not in text
    assert "site-shared-secret" not in text
    assert "private-session" not in text


NODE_GATEWAY_MODELS = {
    "object": "list",
    "data": [
        {"id": "big-pickle", "object": "model", "created": 1797803577, "context_window": 262144},
        {"id": "deepseek-v4.1-flash-free", "object": "model", "created": 1797803577},
        {"id": "nemotron-3.5-super-vl-free", "object": "model", "created": 1797803577},
        {"id": "nvidia/nemotron-3.5-super-vl:free", "object": "model"},
        {"id": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", "object": "model"},
    ],
}


def test_the_nodes_gateway_names_its_vision_models_from_their_ids() -> None:
    entries = local_catalog(NODE_GATEWAY_MODELS)
    assert len(entries) == 5
    vision = {entry["id"] for entry in entries if "image" in entry["input_modalities"]}
    assert vision == {
        "nemotron-3.5-super-vl-free",
        "nvidia/nemotron-3.5-super-vl:free",
        "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    }
    ranked = rank_models(entries, image=True)
    assert set(ranked) == vision
    assert "big-pickle" not in ranked
    assert "deepseek-v4.1-flash-free" not in ranked
    text = rank_models(entries, image=False)
    assert "big-pickle" in text and "deepseek-v4.1-flash-free" in text


def test_the_nodes_gateway_is_the_first_bridge_and_aifree_is_not_needed() -> None:
    from app.config import Settings

    router = object.__new__(BridgeRouter)
    router.settings = Settings(
        local_openai_base="http://127.0.0.1:18900/v1",
        local_openai_key="local-key",
    )
    bridges = router._build_bridges()
    first = bridges[0]
    assert first.name == "local-openai-1"
    assert first.kind == "openai_chat"
    assert first.base == "http://127.0.0.1:18900/v1"
    assert first.path == "/chat/completions"
    assert first.catalog == "local"
    assert first.vision is True
    assert first.api_key == "local-key"
    assert all(bridge.name != "aifreeforever" for bridge in bridges)
    assert [bridge.name for bridge in bridges][:3] == [
        "local-openai-1",
        "pollinations-openai",
        "pollinations-text-post",
    ]
