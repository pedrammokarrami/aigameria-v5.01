"""Offline tests for the media path: photos, video frames, intent and honesty.

No network, no model: the agent, the search and the cache are replaced with
small stand-ins so what is checked is this repository's own behaviour — that a
picture really reaches the model, that a file that failed says so instead of
turning into a text question, and that a follow-up continues the conversation.
"""
from __future__ import annotations

import asyncio
import base64

from app import pipeline as pipeline_module
from app.attachments import MAX_FRAMES, collect
from app.cache import ResponseCache
from app.config import Settings
from app.intent import (
    CONTINUE,
    DEATH,
    IDENTIFY,
    RETRY,
    SETTINGS,
    read_intent,
)
from app.pipeline import AigameriaPipeline
from app.schemas import AskRequest, Attachment, Turn
from app.singleflight import SingleFlight


def jpeg_data_url(marker: bytes = b"\xff\xd8\xff\xe0", size: int = 400) -> str:
    raw = marker + b"\x01" * size
    return "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii")


def heic_data_url() -> str:
    raw = b"\x00\x00\x00\x18ftypheic" + b"\x00" * 400
    return "data:image/heic;base64," + base64.b64encode(raw).decode("ascii")


# --- what arrived, what the coach can see -----------------------------------


def test_a_real_photo_is_usable_and_labelled() -> None:
    req = AskRequest(question="what game is this", attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())])
    bundle = collect(req)
    assert bundle.received == 1
    assert bundle.images == 1
    assert bundle.failed == 0
    assert bundle.requested is True
    assert len(bundle.items) == 1
    assert "photo 1" in bundle.items[0].label
    assert bundle.report(analyzed=True).analyzed is True


def test_a_file_that_failed_keeps_its_place_and_its_reason() -> None:
    req = AskRequest(
        question="what game is this",
        attachments=[Attachment(kind="image", name="screen.jpg", status="failed", error="the picture could not be opened")],
    )
    bundle = collect(req)
    assert bundle.requested is True
    assert bundle.items == []
    assert bundle.failed == 1
    assert any("could not be opened" in line for line in bundle.errors)


def test_a_heic_photo_says_it_could_not_be_converted() -> None:
    req = AskRequest(question="what game is this", attachments=[Attachment(kind="image", name="IMG_0001.HEIC", data_url=heic_data_url())])
    bundle = collect(req)
    assert bundle.items == []
    assert bundle.failed == 1
    assert any("HEIC" in line for line in bundle.errors)


def test_something_that_is_not_an_image_is_refused_with_a_reason() -> None:
    text = "data:image/jpeg;base64," + base64.b64encode(b"this is only text, not a picture" * 12).decode()
    bundle = collect(AskRequest(question="look", attachments=[Attachment(kind="image", name="note.jpg", data_url=text)]))
    assert bundle.items == []
    assert any("not an image" in line for line in bundle.errors)


def test_video_frames_come_in_the_order_they_were_taken() -> None:
    attachments = [
        Attachment(kind="frame", name="clip.mp4", timestamp=12.5, data_url=jpeg_data_url(b"\xff\xd8\xff\xe1")),
        Attachment(kind="frame", name="clip.mp4", timestamp=2.0, data_url=jpeg_data_url(b"\xff\xd8\xff\xe2")),
        Attachment(kind="video", name="clip.mp4", duration=30.0),
    ]
    bundle = collect(AskRequest(question="why did I die", attachments=attachments))
    assert bundle.frames == 2
    assert bundle.videos == 1
    assert [item.timestamp for item in bundle.items] == [2.0, 12.5]
    assert "12.50s" in bundle.items[1].label


def test_a_clip_with_no_frames_says_so() -> None:
    bundle = collect(
        AskRequest(question="why did I die", attachments=[Attachment(kind="video", name="clip.mp4", duration=20.0)])
    )
    assert bundle.items == []
    assert bundle.failed == 1
    assert any("frames" in line for line in bundle.errors)


def test_too_many_frames_are_capped() -> None:
    attachments = [
        Attachment(kind="frame", name="clip.mp4", timestamp=float(i), data_url=jpeg_data_url())
        for i in range(MAX_FRAMES + 6)
    ]
    bundle = collect(AskRequest(question="look", attachments=attachments))
    assert bundle.frames == MAX_FRAMES


def test_the_older_single_photo_field_still_works() -> None:
    bundle = collect(AskRequest(question="look at this", image=jpeg_data_url()))
    assert bundle.images == 1
    assert bundle.items[0].kind == "image"


def test_another_screen_is_another_cache_key_and_a_renamed_one_is_not() -> None:
    photo = jpeg_data_url(b"\xff\xd8\xff\xe0")
    first = collect(AskRequest(question="look", attachments=[Attachment(kind="image", name="a.jpg", data_url=photo)]))
    renamed = collect(AskRequest(question="look", attachments=[Attachment(kind="image", name="another-name.jpg", data_url=photo)]))
    other = collect(AskRequest(question="look", attachments=[Attachment(kind="image", name="a.jpg", data_url=jpeg_data_url(b"\xff\xd8\xff\xe1"))]))
    assert first.digest_parts() == renamed.digest_parts()
    assert first.digest_parts() != other.digest_parts()


# --- what the player is asking for ------------------------------------------


def test_a_photo_with_this_is_the_game_asks_for_the_title() -> None:
    intent = read_intent("این بازیه", has_media=True)
    assert intent.goal == IDENTIFY
    assert intent.needs_identification is True


def test_persian_colloquial_intents_are_read() -> None:
    assert read_intent("چرا مردم", has_media=True).goal == DEATH
    assert read_intent("چرا اینجا کشته شدم", has_media=True).goal == DEATH
    assert read_intent("بهترین تنظیمات حساسیت فالورانت", has_media=False).needs_research is True
    assert read_intent("بهترین تنظیمات حساسیت فالورانت", has_media=False).goal == SETTINGS


def test_next_and_didnt_work_need_the_conversation() -> None:
    assert read_intent("بعدش؟", has_history=True).goal == CONTINUE
    assert read_intent("نشد", has_history=True).goal == RETRY
    # With no conversation there is nothing to continue from.
    assert read_intent("بعدش؟", has_history=False).goal != CONTINUE


def test_spoilers_stay_out_unless_asked_for() -> None:
    assert read_intent("how do i beat the boss").spoiler_free is True
    assert read_intent("how do i beat the boss, spoilers ok").spoiler_free is False
    assert read_intent("بدون اسپویل بگو چطور ردش کنم").spoiler_free is True


# --- the pipeline on the media path -----------------------------------------


class FakeSearch:
    def __init__(self) -> None:
        self.calls = 0

    async def run(self, **kwargs):
        self.calls += 1

        class Result:
            context = ""
            highlights: list = []
            sources: list = []

        return Result()


class FakeAgent:
    def __init__(self, answer=None, media_answer=None) -> None:
        self.answer = answer
        self.media_answer = media_answer
        self.media_calls = []
        self.text_calls = 0

    async def reason(self, **kwargs):
        self.text_calls += 1
        return self.answer

    async def reason_media(self, **kwargs):
        self.media_calls.append(kwargs)
        return self.media_answer


def build_pipeline(agent, search=None, monkeypatch=None) -> AigameriaPipeline:
    settings = Settings(redis_url="redis://127.0.0.1:1/0", request_timeout=45.0)
    if monkeypatch is not None:
        async def identity(question, lang, router, game=""):
            return question

        monkeypatch.setattr(pipeline_module, "normalize_question", identity)
    cache = ResponseCache(settings)
    return AigameriaPipeline(settings, None, search or FakeSearch(), agent, cache, SingleFlight())  # type: ignore[arg-type]


def ask(pipeline: AigameriaPipeline, **kwargs):
    return asyncio.run(pipeline.ask(AskRequest(**kwargs)))


def test_the_picture_really_reaches_the_model_with_its_label(monkeypatch) -> None:
    agent = FakeAgent(
        media_answer={
            "game": "Elden Ring",
            "summary": "Malenia is on screen.",
            "steps": ["Roll left through the second sweep.", "Punish after the third hit."],
        }
    )
    search = FakeSearch()
    pipeline = build_pipeline(agent, search, monkeypatch)
    response = ask(
        pipeline,
        question="what game is this",
        language="en",
        attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())],
    )
    assert response.media is not None
    assert response.media.received == 1
    assert response.media.analyzed is True
    assert response.intent == IDENTIFY
    call = agent.media_calls[0]
    assert call["items"][0]["data_url"].startswith("data:image/jpeg;base64,")
    assert "photo 1" in call["items"][0]["label"]
    # A photo answer is not a web search, so no search ran.
    assert search.calls == 0
    assert "Elden Ring" in response.markdown


def test_a_file_that_failed_is_answered_honestly_and_never_as_text(monkeypatch) -> None:
    agent = FakeAgent(media_answer={"game": "", "summary": "x", "steps": ["y"]})
    search = FakeSearch()
    pipeline = build_pipeline(agent, search, monkeypatch)
    response = ask(
        pipeline,
        question="این بازیه",
        language="en",
        attachments=[Attachment(kind="image", name="screen.jpg", status="failed", error="the picture could not be opened")],
    )
    assert response.media is not None
    assert response.media.failed == 1
    assert response.media.analyzed is False
    assert agent.media_calls == []
    assert agent.text_calls == 0
    assert search.calls == 0
    assert "photo" in response.markdown.lower()


def test_a_reader_that_saw_nothing_says_so_instead_of_guessing(monkeypatch) -> None:
    agent = FakeAgent(media_answer=None)
    search = FakeSearch()
    pipeline = build_pipeline(agent, search, monkeypatch)
    response = ask(
        pipeline,
        question="چرا مردم",
        language="en",
        attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())],
    )
    assert response.media is not None
    assert response.media.analyzed is False
    assert search.calls == 0
    assert "photo" in response.markdown.lower()


def test_the_goal_and_the_conversation_reach_the_picture_prompt(monkeypatch) -> None:
    agent = FakeAgent(media_answer={"game": "", "summary": "s", "steps": ["one", "two"]})
    pipeline = build_pipeline(agent, monkeypatch=monkeypatch)
    ask(
        pipeline,
        question="بعدش؟",
        language="en",
        attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())],
        history=[Turn(question="مالنیا رو چطور بزنم؟", answer="اول جاخالی بده بعد ضربه بزن.", game="Elden Ring")],
    )
    call = agent.media_calls[0]
    assert "Elden Ring" in call["game"]
    assert "مالنیا" in call["history"]
    assert "goal" in call["instructions"].lower()


def test_a_clip_frames_are_passed_with_their_seconds(monkeypatch) -> None:
    agent = FakeAgent(media_answer={"game": "Sekiro", "summary": "s", "steps": ["one"]})
    pipeline = build_pipeline(agent, monkeypatch=monkeypatch)
    attachments = [
        Attachment(kind="frame", name="clip.mp4", timestamp=12.5, data_url=jpeg_data_url(b"\xff\xd8\xff\xe1")),
        Attachment(kind="frame", name="clip.mp4", timestamp=3.0, data_url=jpeg_data_url(b"\xff\xd8\xff\xe2")),
        Attachment(kind="video", name="clip.mp4", duration=30.0),
    ]
    response = ask(pipeline, question="why did I die", language="en", attachments=attachments)
    call = agent.media_calls[0]
    assert [item["label"].split(" at ")[-1] for item in call["items"]] == ["3.00s", "12.50s"]
    assert response.media.frames == 2
    assert response.media.analyzed is True


def test_research_runs_for_a_media_question_once_the_game_is_known(monkeypatch) -> None:
    agent = FakeAgent(media_answer={"game": "Valorant", "summary": "s", "steps": ["one"]})
    search = FakeSearch()
    pipeline = build_pipeline(agent, search, monkeypatch)
    ask(
        pipeline,
        question="بهترین تنظیمات چیه",
        language="en",
        game="Valorant",
        attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())],
    )
    assert search.calls == 1
    assert agent.media_calls[0]["research"] == ""


def test_an_unknown_game_does_not_search_before_the_title_is_read(monkeypatch) -> None:
    agent = FakeAgent(media_answer={"game": "Elden Ring", "summary": "s", "steps": ["one"]})
    search = FakeSearch()
    pipeline = build_pipeline(agent, search, monkeypatch)
    ask(
        pipeline,
        question="بهترین بیلد چیه",
        language="en",
        attachments=[Attachment(kind="image", name="screen.jpg", data_url=jpeg_data_url())],
    )
    assert search.calls == 0


# --- sources ----------------------------------------------------------------


def test_an_adult_or_unrelated_link_is_never_shown_and_two_is_the_most() -> None:
    sources = [
        {"title": "porn video", "url": "https://www.xvideos.com/some-gaming-clip"},
        {"title": "Elden Ring Malenia guide", "url": "https://www.polygon.com/elden-ring-guide-walkthrough/malenia"},
        {"title": "Elden Ring wiki: Malenia", "url": "https://eldenring.wiki.fextralife.com/Malenia_Blade_of_Miquella"},
        {"title": "Elden Ring boss tips", "url": "https://www.ign.com/wikis/elden-ring/Malenia"},
    ]
    chosen = AigameriaPipeline._select_sources(sources, "Elden Ring", "boss guide")
    urls = [item["url"] for item in chosen]
    assert len(chosen) <= 2
    assert all("xvideos" not in url for url in urls)
    assert all("porn" not in item["title"].lower() for item in chosen)
