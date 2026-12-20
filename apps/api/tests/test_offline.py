from __future__ import annotations

from app.cache import digest
from app.adk_agent import PHOTO_PROMPT_TEMPLATE
from app.deep_search import DeepSearch
from app.pipeline import clean_image, guess_game, guess_topic, render_markdown
from app.router import (
    aifree_catalog,
    aifree_payload,
    has_image,
    model_tier,
    model_version,
    parse_aifree_answer,
    parse_catalog,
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
