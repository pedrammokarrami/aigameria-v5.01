from __future__ import annotations

import asyncio
import json
from types import SimpleNamespace

from app import translator
from app.cache import digest
from app.adk_agent import (
    JSON_REPAIR_INSTRUCTION,
    PHOTO_PROMPT_TEMPLATE,
    SYSTEM_INSTRUCTION,
)
from app.config import Settings
from app.deep_search import DeepSearch
from app.pipeline import apply_game_aliases, clean_image, guess_game, guess_topic, render_markdown
from app.router import (
    BridgeRouter,
    aifree_catalog,
    aifree_payload,
    has_image,
    model_tier,
    model_version,
    parse_aifree_answer,
    parse_catalog,
    rank_models,
)
from app.specialists import SPECIALISTS, catalog as specialist_catalog, prompt_for, specialist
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
    # A translator that drops one bracket still restores the term.
    assert unmask_terms("set [K0]] to keep it", {"[[K0]]": "DPI"}) == "set DPI to keep it"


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
    # "solar" is not the "sol" tier; the tier name is its own token.
    assert model_tier("upstage/solar-mini-4-5-free") == 0
    assert model_version("openai/gpt-6.3-astra") == (6, 3)
    assert model_version("gpt-6-3-astra") == (6, 3)
    assert model_version("openai/gpt-6-luna") == (6,)
    # A parameter count is not a version: 30b is a size, not 30.
    assert model_version("nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free") == (3,)
    assert model_version("nemotron-3.5-super-vl-free") == (3, 5)
    assert model_version("mimo-v2.6-flash-free") == (2, 6)
    assert model_version("deepseek-v4.1-flash-free") == (4, 1)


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


# --- AI specialists, specialist training and the Petros API bridge ----------

EXPECTED_SECTIONS = {
    "coach",
    "coach_photo",
    "json_repair",
    "search_query",
    "game_sub",
    "game_sub_interface",
    "hub_search",
    "account_sub",
    "answer_localization",
}


def test_every_ai_section_has_its_own_training() -> None:
    assert EXPECTED_SECTIONS.issubset(set(SPECIALISTS))
    for item in specialist_catalog():
        assert item["id"]
        assert item["section"]
        assert item["title"]
        assert len(item["training"].strip()) > 80
    assert specialist(None).id == "game_sub"
    assert specialist("account_sub").id == "account_sub"
    assert specialist("not-a-section").id == "game_sub"
    assert specialist("not-a-string", "game_sub_interface").id == "game_sub_interface"


def test_modules_use_the_registered_specialist_prompts() -> None:
    assert SYSTEM_INSTRUCTION == prompt_for("coach")
    assert PHOTO_PROMPT_TEMPLATE == prompt_for("coach_photo")
    assert JSON_REPAIR_INSTRUCTION == prompt_for("json_repair")
    assert translator.TRANSLATE_SYSTEM == prompt_for("game_sub")
    assert translator.INTERFACE_SYSTEM == prompt_for("game_sub_interface")
    assert translator.BUNDLE_SYSTEM == prompt_for("answer_localization")


def test_petros_is_the_first_bridge_and_works_without_a_key() -> None:
    settings = Settings(
        petros_enabled=True,
        petros_base="https://aipetros.xyz/",
        petros_model="petros-auto",
        petros_api_key="",
        local_openai_base="",
    )
    router = BridgeRouter(settings, SimpleNamespace())
    first = router.bridges[0]
    assert first.name == "petros-api"
    assert first.kind == "openai_chat"
    assert first.base == "https://aipetros.xyz/v1"
    assert first.path == "/chat/completions"
    assert first.model == "petros-auto"
    assert first.api_key == ""
    # The Petros gateway forwards text only: a photo sent through it reaches the
    # model without its image, so photos go to the bridges that really read one.
    assert first.vision is False
    assert router.prefers_llm is True

    off = BridgeRouter(
        Settings(petros_enabled=False, local_openai_base=""),
        SimpleNamespace(),
    )
    assert all(bridge.name != "petros-api" for bridge in off.bridges)
    assert off.prefers_llm is False


class LlmRouter:
    prefers_llm = True

    def __init__(self, answer):
        self.answer = answer
        self.calls = []

    async def chat(self, messages, **kwargs):
        self.calls.append(messages)
        if isinstance(self.answer, Exception):
            raise self.answer
        return self.answer


class JsonRouter:
    prefers_llm = True

    def __init__(self, prefix: str = "ترجمه "):
        self.prefix = prefix
        self.calls = []

    async def chat(self, messages, **kwargs):
        self.calls.append(messages)
        payload = messages[1]["content"]
        batch = json.loads(payload.rsplit("\n\n", 1)[-1])
        return json.dumps([self.prefix + str(item) for item in batch], ensure_ascii=False)


def test_a_game_sub_line_asks_the_petros_bridge_first(monkeypatch) -> None:
    called = []
    monkeypatch.setattr(
        translator,
        "_keyless_translate_sync",
        lambda *args, **kwargs: called.append(args) or "keyless",
    )
    router = LlmRouter("بارگذاری کن")
    result = asyncio.run(
        translator.translate_line("Reload!", "fa", router, source="en", section="game_sub")
    )
    assert result == {"ok": True, "text": "بارگذاری کن", "engine": "aigameria"}
    assert called == []
    assert len(router.calls) == 1
    assert "Game Sub" in router.calls[0][0]["content"]


def test_each_site_section_gets_its_own_specialist_prompt() -> None:
    hub = LlmRouter("بارگذاری")
    asyncio.run(
        translator.translate_line("Reload!", "fa", hub, source="en", section="hub_search")
    )
    account = LlmRouter("بارگذاری")
    asyncio.run(
        translator.translate_line("Reload!", "fa", account, source="en", section="account_sub")
    )
    assert "search-card" in hub.calls[0][0]["content"]
    assert "account hub" in account.calls[0][0]["content"]


def test_a_line_falls_back_when_petros_cannot_answer(monkeypatch) -> None:
    monkeypatch.setattr(
        translator,
        "_keyless_translate_sync",
        lambda text, target, source: "ترجمه جایگزین",
    )
    router = LlmRouter(RuntimeError("petros unavailable"))
    result = asyncio.run(
        translator.translate_line("Reload!", "fa", router, source="en")
    )
    assert result == {"ok": True, "text": "ترجمه جایگزین", "engine": "aigameria"}
    assert len(router.calls) == 1


def test_interface_words_go_to_petros_in_one_json_batch(monkeypatch) -> None:
    called = []
    monkeypatch.setattr(
        translator,
        "_keyless_translate_sync",
        lambda *args, **kwargs: called.append(args) or "keyless",
    )
    router = JsonRouter()
    result = asyncio.run(translator.translate_strings(["Hello", "World"], "fa", router))
    assert result == ["ترجمه Hello", "ترجمه World"]
    assert called == []
    assert len(router.calls) == 1
    assert "interface-localization" in router.calls[0][0]["content"]


def test_the_answer_bundle_falls_back_to_the_fast_translator_when_the_model_fails(monkeypatch) -> None:
    monkeypatch.setattr(translator, "_has_translators", lambda: True)
    monkeypatch.setattr(
        translator,
        "_keyless_translate_sync",
        lambda text, target, source: "ترجمه " + text,
    )

    class FailingRouter(PromptCaptureRouter):
        async def chat(self, messages, **kwargs):
            raise AssertionError("the model must not be asked when the fast translator answered")

    bundle = {
        "game": "Warzone",
        "topic": "best settings",
        "summary": "Use a lower sensitivity.",
        "steps": ["Open the settings menu."],
        "loadout_or_settings": [],
        "pro_tips": [],
        "sources": [],
        "language": "en",
    }
    result = asyncio.run(translator.translate_bundle(bundle, "fa", FailingRouter("")))
    assert result["language"] == "fa"
    assert result["summary"].startswith("ترجمه ")
    assert result["steps"][0].startswith("ترجمه ")


def test_named_terms_in_an_answer_stay_latin_when_machine_translated(monkeypatch) -> None:
    seen = []

    def translate(text, target, source):
        seen.append(text)
        return text

    monkeypatch.setattr(translator, "_keyless_translate_sync", translate)
    bundle = {
        "game": "Elden Ring",
        "topic": "boss guide",
        "summary": "In phase two, Malenia heals when she hits you; dodge Waterfowl Dance.",
        "steps": ["Use a bleed weapon against Malenia."],
        "loadout_or_settings": [],
        "pro_tips": [],
        "sources": [],
        "language": "en",
    }
    result = translator._translate_bundle_sync_deep(bundle, "fa")
    assert result["summary"] == bundle["summary"]
    flattened = " ".join(seen)
    assert "Malenia" not in flattened
    assert "Waterfowl Dance" not in flattened
    assert "Elden Ring" not in flattened


def test_persian_machine_terms_are_cleaned() -> None:
    fixed = translator._fix_machine_terms("ضربدر خود را ثابت نگه دارید", "fa")
    assert "کراس‌هیر" in fixed
    english = "Keep the crosshair steady"
    assert translator._fix_machine_terms(english, "en") == english


def test_the_answer_bundle_is_translated_field_by_field(monkeypatch) -> None:
    calls = []

    def translate(value, target, source):
        calls.append(value)
        return value.replace("Open the settings menu.", "منوی تنظیمات را باز کن.").replace(
            "Lower the sensitivity.", "حساسیت را کم کن."
        )

    monkeypatch.setattr(translator, "_keyless_translate_sync", translate)
    bundle = {
        "game": "Warzone",
        "topic": "best settings",
        "summary": "Lower the sensitivity.",
        "steps": ["Open the settings menu."],
        "loadout_or_settings": [],
        "pro_tips": [],
        "sources": [],
        "language": "en",
    }
    result = translator._translate_bundle_sync_deep(bundle, "fa")
    assert result["summary"] == "حساسیت را کم کن."
    assert result["steps"] == ["منوی تنظیمات را باز کن."]
    assert result["language"] == "fa"
    # One request per non-empty field, so no field can be merged into another.
    assert len(calls) == 3
    assert "Open the settings menu." in calls


def test_the_answer_bundle_asks_petros_first(monkeypatch) -> None:
    monkeypatch.setattr(translator, "_has_translators", lambda: False)
    router = JsonRouter()
    bundle = {
        "game": "Warzone",
        "topic": "best settings",
        "summary": "Use a lower sensitivity.",
        "steps": ["Open the settings menu."],
        "loadout_or_settings": ["FOV 100"],
        "pro_tips": ["Keep the crosshair centred."],
        "sources": [],
        "language": "en",
    }
    result = asyncio.run(translator.translate_bundle(bundle, "fa", router))
    assert result["language"] == "fa"
    assert result["summary"].startswith("ترجمه ")
    assert result["game"] == "Warzone"
    assert len(router.calls) == 1
    assert "guide-localization" in router.calls[0][0]["content"]


def test_the_specialists_route_is_registered() -> None:
    from app.main import app

    paths = {getattr(route, "path", "") for route in app.routes}
    assert "/api/v1/specialists" in paths


# --- the coach's answer quality: photos, language, sources and freshness -----


import base64
from datetime import datetime, timezone

from app.adk_agent import PROMPT_TEMPLATE, photo_answer_unreadable
from app.deep_search import unwrap_redirect_url
from app.pipeline import AigameriaPipeline


class PromptCaptureRouter:
    prefers_llm = True

    def __init__(self, answer):
        self.answer = answer
        self.calls = []

    async def chat(self, messages, **kwargs):
        self.calls.append(messages)
        return self.answer


def bing_link(target: str) -> str:
    token = base64.urlsafe_b64encode(target.encode("utf-8")).decode("ascii").rstrip("=")
    return "https://www.bing.com/ck/a?!&pp=&p=1234&u=a1" + token + "&ntb=1"


def test_a_bing_redirect_is_unwrapped_to_the_real_source() -> None:
    real = "https://eldenring.wiki.fextralife.com/Malenia_Blade_of_Miquella"
    assert unwrap_redirect_url(bing_link(real)) == real
    plain = "https://www.polygon.com/elden-ring-guide"
    assert unwrap_redirect_url(plain) == plain
    assert unwrap_redirect_url("") == ""
    assert unwrap_redirect_url("not a url") == ""


def test_game_names_are_read_in_persian_and_arabic() -> None:
    assert guess_game("بهترین بیلد و لوداوت برای باس مالنیا در الدن رینگ چیه؟") == "Elden Ring"
    assert guess_game("بهترین تنظیمات فالورانت چیه؟") == "Valorant"
    assert guess_game("بهترین کانتر استرایک ۲") == "Counter-Strike 2"
    assert guess_game("كيف أهزم مالينيا في إلدن رينغ؟") == "Elden Ring"
    assert guess_game("بهترین تنظیمات بازی") == ""


def test_a_game_named_in_persian_becomes_its_english_title_before_translation() -> None:
    assert "Valorant" in apply_game_aliases("بهترین تنظیمات فالورانت چیه؟")
    assert "Elden Ring" in apply_game_aliases("راهنمای باس در الدن رینگ")
    assert apply_game_aliases("How do I beat Malenia?") == "How do I beat Malenia?"


def test_the_game_title_is_masked_so_a_translator_cannot_rename_it() -> None:
    text = "What is the best build for Elden Ring against Malenia?"
    masked, mapping = mask_terms(text, extra=["Elden Ring"])
    assert "Elden Ring" not in masked
    assert unmask_terms(masked, mapping) == text


def test_the_normalizer_is_told_which_game_the_question_is_about(monkeypatch) -> None:
    def no_keyless(*args, **kwargs):
        raise RuntimeError("no keyless translator in this test")

    monkeypatch.setattr(translator, "_keyless_translate_sync", no_keyless)
    monkeypatch.setattr(translator, "_has_translators", lambda: False)
    router = PromptCaptureRouter("What is the best build for Elden Ring against Malenia?")
    result = asyncio.run(
        translator.normalize_question(
            "بهترین بیلد برای مالنیا در الدن رینگ چیه؟",
            "fa",
            router,
            game="Elden Ring",
        )
    )
    assert "Elden Ring" in result
    prompt = router.calls[0][1]["content"]
    assert "The game is: Elden Ring" in prompt


def test_the_keyless_translator_normalizes_the_question_before_the_model(monkeypatch) -> None:
    seen = []

    def translate(text, target, source):
        seen.append((text, target, source))
        return "What is the best build and guide to defeat Malenia in Elden Ring?"

    class NeverRouter(PromptCaptureRouter):
        async def chat(self, messages, **kwargs):
            raise AssertionError("the model must not be asked when the translator answered")

    monkeypatch.setattr(translator, "_keyless_translate_sync", translate)
    result = asyncio.run(
        translator.normalize_question(
            "بهترین بیلد و راهنمای شکست دادن مالنیا در Elden Ring چیه؟",
            "fa",
            NeverRouter(""),
            game="Elden Ring",
        )
    )
    assert "Malenia" in result and "Elden Ring" in result
    # The game title was masked before the translator saw the question.
    assert "[[K" in seen[0][0]


def test_the_prompt_carries_today_and_a_numbered_source_list() -> None:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    rendered = PROMPT_TEMPLATE.format(
        today=today,
        game="Elden Ring",
        topic="boss guide",
        question="how do I beat Malenia?",
        context="context",
        sources="[1] Elden Ring Wiki: https://eldenring.wiki.fextralife.com/Malenia",
    )
    assert f"TODAY'S DATE (UTC): {today}" in rendered
    assert "used_sources" in rendered
    assert "[1] Elden Ring Wiki" in rendered


def test_an_answer_that_never_saw_the_photo_is_treated_as_a_failure() -> None:
    blind = {
        "game": "unknown",
        "summary": "The user cannot see the photo mentioned and asks for the image to be uploaded.",
        "steps": ["Upload the image.", "Include the game title."],
        "pro_tips": [],
    }
    assert photo_answer_unreadable(blind) is True
    real = {
        "game": "Elden Ring",
        "summary": "Malenia, Blade of Miquella is shown at the bottom of the Haligtree.",
        "steps": ["Dodge her Waterfowl Dance by rolling to the side.", "Use a bleed weapon."],
        "pro_tips": ["Keep at least 40 Vigor."],
    }
    assert photo_answer_unreadable(real) is False
    assert photo_answer_unreadable({}) is True


def test_the_photo_prompt_asks_for_the_game_name_shown_in_the_picture() -> None:
    prompt = PHOTO_PROMPT_TEMPLATE.format(question="چطور این باس را شکست بدهم؟")
    lowered = prompt.lower()
    assert "photo" in lowered
    assert "never name a different game" in lowered


def test_sources_the_coach_used_are_kept_and_a_bing_link_is_unwrapped() -> None:
    sources = [
        {
            "title": "Shingles - Symptoms and causes - Mayo Clinic",
            "url": bing_link("https://www.mayoclinic.org/diseases-conditions/shingles"),
        },
        {
            "title": "Malenia location, weakness, and how to beat in Elden Ring",
            "url": "https://www.polygon.com/elden-ring-guide-walkthrough/malenia",
        },
    ]
    chosen = AigameriaPipeline._select_sources(sources, "Elden Ring", "boss guide", used=[2])
    assert len(chosen) == 1
    assert chosen[0]["url"].startswith("https://www.polygon.com")
    automatic = AigameriaPipeline._select_sources(sources, "Elden Ring", "boss guide")
    assert [item["url"] for item in automatic] == [
        "https://www.polygon.com/elden-ring-guide-walkthrough/malenia"
    ]


def test_the_fallback_answer_is_built_from_the_research_not_a_placeholder() -> None:
    pipeline = AigameriaPipeline(Settings(), None, None, None, None, None)  # type: ignore[arg-type]
    structured = pipeline._fallback_structured(
        "Elden Ring",
        "boss guide",
        "",
        [
            "Use a bleed weapon such as Bloodhound's Fang and stay on her left side.",
            "Dodge the Waterfowl Dance by rolling to the side on her second sweep at level 40 Vigor.",
        ],
    )
    assert len(structured["steps"]) == 2
    assert "verified step-by-step sequence" not in " ".join(structured["steps"])
    assert "Elden Ring" in structured["summary"]


def test_an_unreadable_photo_is_reported_honestly_without_a_guessed_game() -> None:
    structured = AigameriaPipeline._photo_unreadable_structured("")
    assert structured["game"] == ""
    assert len(structured["steps"]) >= 3
    assert "photo" in structured["summary"].lower()


def test_the_newest_question_searches_with_the_current_year() -> None:
    year = str(datetime.now(timezone.utc).year)
    queries = DeepSearch(Settings(), None).build_queries(  # type: ignore[arg-type]
        "Valorant",
        "patch notes and meta",
        "latest patch notes and meta changes in Valorant",
    )
    assert queries
    assert len(queries) <= 3
    assert any(year in query and ("patch" in query or "meta" in query) for query in queries)


def test_the_free_gateway_lane_marks_paid_models_and_vision_families() -> None:
    from app.router import local_catalog

    entries = local_catalog(
        {
            "data": [
                {"id": "opencode_go/gpt-6.2-astra"},
                {"id": "deepseek-v4.1-flash-free"},
                {"id": "nemotron-3.5-super-vl-free"},
            ]
        }
    )
    by_id = {entry["id"]: entry for entry in entries}
    assert by_id["opencode_go/gpt-6.2-astra"]["paid_only"] is True
    assert "image" in by_id["deepseek-v4.1-flash-free"]["input_modalities"]
    assert "image" in by_id["nemotron-3.5-super-vl-free"]["input_modalities"]
    ranked = rank_models(entries, image=True, allow_paid=False)
    assert "opencode_go/gpt-6.2-astra" not in ranked
    assert "deepseek-v4.1-flash-free" in ranked


def test_a_photo_is_offered_to_a_known_vision_model_first() -> None:
    from app.router import local_catalog

    entries = local_catalog(
        {
            "data": [
                {"id": "upstage/solar-mini-4-5-free"},
                {"id": "prime-intellect/intellect-4:free"},
                {"id": "deepseek-v4.1-flash-free"},
                {"id": "muse-ember-1.1-free"},
            ]
        }
    )
    ranked = rank_models(entries, image=True)
    assert ranked[0] == "deepseek-v4.1-flash-free"
    assert ranked[1] == "muse-ember-1.1-free"


def test_a_photo_is_routed_only_to_the_bridges_that_really_read_one() -> None:
    settings = Settings(
        petros_enabled=True,
        petros_base="https://aipetros.xyz/v1",
        local_openai_base="http://127.0.0.1:18900/v1",
        aifree_enabled=False,
        pollinations_token="",
    )
    router = BridgeRouter(settings, None)  # type: ignore[arg-type]
    petros = next(bridge for bridge in router.bridges if bridge.name == "petros-api")
    local = next(bridge for bridge in router.bridges if bridge.name == "local-openai-1")
    assert petros.vision is False
    assert local.vision is True
