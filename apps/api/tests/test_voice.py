from __future__ import annotations

from app.hear import _language_code, _run, hear
from app.say import VOICES, say_options
from app.speech import GENRES
from app.translator import LANGUAGE_NAMES


class _FakeInfo:
    language = "fa"


class _FakeSegment:
    text = " سلام"


class _FakeModel:
    """Stands in for the loaded Whisper model: records how it was asked."""

    def __init__(self, unknown_languages=()):
        self.calls = []
        self.unknown = set(unknown_languages)

    def transcribe(self, audio, **options):
        self.calls.append(options)
        if options.get("language") in self.unknown:
            raise ValueError("unknown language")
        return iter([_FakeSegment()]), _FakeInfo()


def test_auto_asks_the_hearing_for_every_language() -> None:
    assert _language_code(None) is None
    assert _language_code("") is None
    assert _language_code("auto") is None
    assert _language_code("fa-IR") == "fa"
    assert _language_code("EN_us") == "en"
    assert _language_code("not a language") is None


def test_the_hearing_answers_all_languages_with_its_best_accuracy() -> None:
    model = _FakeModel()
    text, detected = _run(model, b"audio", "auto")
    assert text == "سلام"
    assert detected == "fa"
    call = model.calls[0]
    assert call["language"] is None
    assert call["beam_size"] == 5
    assert call["vad_filter"] is True
    assert call["condition_on_previous_text"] is False

    model = _FakeModel()
    _run(model, b"audio", "en-US")
    assert model.calls[0]["language"] == "en"


def test_an_unknown_language_falls_back_to_auto_instead_of_failing() -> None:
    model = _FakeModel(unknown_languages={"zz"})
    text, _detected = _run(model, b"audio", "zz")
    assert text == "سلام"
    assert [call["language"] for call in model.calls] == ["zz", None]


def test_every_language_has_a_coach_voice() -> None:
    for language in LANGUAGE_NAMES:
        options = say_options("default", language)
        assert options["voice"], language
        assert options["voice"].split("-")[0] == language
    assert set(VOICES) >= set(LANGUAGE_NAMES) | {"he"}
    assert say_options("default", "fa")["voice"] == "fa-IR-FaridNeural"


def test_no_two_genres_are_said_the_same_way() -> None:
    seen = set()
    for genre in GENRES:
        options = say_options(genre["id"], "fa")
        key = (options["rate"], options["pitch"])
        assert key not in seen, genre["id"]
        seen.add(key)


def test_a_shooter_is_said_quicker_than_a_role_playing_answer() -> None:
    shooter = say_options("shooter", "fa")
    rpg = say_options("rpg", "fa")
    assert int(shooter["rate"].rstrip("%")) > int(rpg["rate"].rstrip("%"))
    assert int(shooter["pitch"].rstrip("Hz")) > int(rpg["pitch"].rstrip("Hz"))
    assert shooter["rate"].startswith("+")


async def _hear(audio, **kwargs):
    return await hear(audio, **kwargs)


def test_nothing_to_hear_asks_for_no_words() -> None:
    import asyncio

    answer = asyncio.run(_hear(b"", language="fa"))
    assert answer["ok"] is False
    assert answer["text"] == ""
    assert answer["reason"]


def test_nothing_to_say_asks_for_no_voice() -> None:
    import asyncio

    from app.say import say

    answer = asyncio.run(say("   ", language="fa"))
    assert answer["ok"] is False
    assert answer["audio"] == b""
    assert answer["reason"]


def test_a_model_that_does_not_fit_steps_down_to_one_that_does(monkeypatch) -> None:
    import app.hear as hear_module

    monkeypatch.setattr(hear_module, "_available_mb", lambda: 4000)
    assert hear_module._fitted("small") == "small"
    monkeypatch.setattr(hear_module, "_available_mb", lambda: 500)
    assert hear_module._fitted("small") == "base"
    monkeypatch.setattr(hear_module, "_available_mb", lambda: 300)
    assert hear_module._fitted("small") == "tiny"


def test_a_hearing_that_runs_out_of_time_is_told_rather_than_left_waiting(monkeypatch) -> None:
    import asyncio
    import time

    import app.hear as hear_module

    def slow_load(size):
        time.sleep(1.2)
        return _FakeModel()

    monkeypatch.setattr(hear_module, "_load", slow_load)
    answer = asyncio.run(_hear(b"audio", language="auto", model_size="tiny", timeout=0.2))
    assert answer["ok"] is False
    assert answer["text"] == ""
    assert "still loading" in answer["reason"] or "too long" in answer["reason"]
