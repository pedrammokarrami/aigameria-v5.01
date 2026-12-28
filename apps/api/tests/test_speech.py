from __future__ import annotations

from app.say import say_options
from app.speech import (
    GAME_COACHES,
    GENRES,
    VOICE_LOCALES,
    VOICE_ROLES,
    coach_style,
    game_coach,
    genre_of,
    speech_plan,
    spoken_text,
    voice_profile,
)
from app.translator import LANGUAGE_NAMES


def test_every_language_the_coach_reads_has_a_voice() -> None:
    for language in LANGUAGE_NAMES:
        profile = voice_profile("default", language)
        assert profile["locale"], language
        assert profile["locale"].split("-")[0] == language
    assert "he" in VOICE_LOCALES


def test_no_two_genres_speak_alike() -> None:
    rates = [genre["rate"] for genre in GENRES]
    tones = [genre["tone"] for genre in GENRES]
    assert len(set(rates)) == len(GENRES), "every genre has its own pace"
    assert len(set(tones)) == len(GENRES), "and its own tone"


def test_the_game_names_its_genre() -> None:
    assert genre_of("best sensitivity in valorant")["id"] == "shooter"
    assert genre_of("", "Call of Duty Warzone")["id"] == "battle-royale"
    assert genre_of("boss guide with a build")["id"] == "rpg"
    assert genre_of("formation and tactics in EA FC 27")["id"] == "sports"
    assert genre_of("how do I play better today")["id"] == "default"


def test_a_shooter_coach_is_quicker_than_a_role_playing_coach() -> None:
    shooter = voice_profile("shooter", "en")
    rpg = voice_profile("rpg", "en")
    assert shooter["rate"] > rpg["rate"]
    assert shooter["pitch"] > rpg["pitch"]


def test_the_spoken_answer_is_short_and_in_its_language() -> None:
    plan = speech_plan(
        {"summary": "خلاصه", "steps": ["قدم اول", "قدم دوم", "قدم سوم", "قدم چهارم"], "pro_tips": ["نکته"]},
        question="بهترین تنظیمات حساسیت در Warzone؟",
        game="Call of Duty Warzone",
        language="fa",
    )
    assert plan["ok"] is True
    assert plan["language"] == "fa"
    assert plan["genre"] == "battle-royale"
    assert plan["game"] == "Call of Duty Warzone"
    assert plan["style"] == "Warzone drop caller"
    assert plan["tone"] == "steady and urgent, like a drop caller over the radio"
    assert plan["voice"]["locale"] == "fa-IR"
    assert plan["voice"]["role"] == "male"
    assert plan["voice"]["voice"] == "fa-IR-FaridNeural"
    assert plan["text"].startswith("خلاصه")
    assert "قدم چهارم" not in plan["text"], "the coach says three steps at most"
    assert len(plan["text"]) <= 600


def test_an_empty_answer_asks_for_no_voice() -> None:
    plan = speech_plan({}, question="", language="en")
    assert plan["ok"] is False
    assert plan["text"] == ""


def test_the_language_is_the_answer_s_own_when_it_is_not_named() -> None:
    plan = speech_plan({"summary": "Use a slower sense and hold the angle."}, question="aim tips", language=None)
    assert plan["language"] == "en"
    assert plan["voice"]["locale"] == "en-US"
    assert plan["genre"] == "shooter"


def test_a_long_answer_is_cut_at_a_sentence() -> None:
    text = "Hold the angle. " * 80
    spoken = spoken_text({"summary": text}, limit=120)
    assert len(spoken) <= 120
    assert spoken.endswith(".")


def test_every_game_has_its_own_coach() -> None:
    genre_ids = {genre["id"] for genre in GENRES}
    styles = {}
    for entry in GAME_COACHES:
        assert entry["genre"] in genre_ids, entry["game"]
        assert entry["role"] in VOICE_ROLES["en"], entry["game"]
        assert 0.6 <= float(entry["rate"]) <= 1.4, entry["game"]
        assert 0.6 <= float(entry["pitch"]) <= 1.4, entry["game"]
        assert game_coach(entry["game"]) == entry, entry["game"]
        styles.setdefault(entry["style"], set()).add(
            (entry["rate"], entry["pitch"], entry["role"])
        )
    pairs = []
    for style, keys in styles.items():
        assert len(keys) == 1, f"{style} has more than one way of speaking"
        pairs.append(next(iter(keys)))
    assert len(set(pairs)) == len(pairs), "no two games' coaches speak alike"


def test_a_known_game_speaks_in_its_own_voice_and_tone() -> None:
    valorant = speech_plan(
        {"summary": "Hold the angle."}, question="aim tips", game="Valorant", language="fa"
    )
    elden = speech_plan(
        {"summary": "Hold the line."}, question="boss tips", game="Elden Ring", language="fa"
    )
    assert valorant["game"] == "Valorant"
    assert valorant["genre"] == "shooter"
    assert valorant["style"] == "Valorant duel coach"
    assert valorant["voice"]["role"] == "female"
    assert valorant["voice"]["voice"] == "fa-IR-DilaraNeural"
    assert valorant["voice"]["rate"] == 1.18
    assert valorant["voice"]["pitch"] == 1.08
    assert elden["game"] == "Elden Ring"
    assert elden["genre"] == "rpg"
    assert elden["style"] == "Elden Ring lore guide"
    assert elden["voice"]["role"] == "deep"
    assert elden["voice"]["voice"] == "fa-IR-FaridNeural"
    assert elden["voice"]["rate"] == 0.88
    assert elden["voice"]["pitch"] == 0.84
    assert valorant["tone"] != elden["tone"]
    assert valorant["voice"]["voice"] != elden["voice"]["voice"]


def test_an_unknown_game_keeps_its_genre_and_names_itself() -> None:
    style = coach_style("boss fight tips", "Botworld")
    assert style["genre"] == "rpg"
    assert style["game"] == "Botworld"
    assert style["style"] == "Role-playing"
    assert style["tone"] == voice_profile("rpg", "en")["tone"]
    assert style["rate"] == voice_profile("rpg", "en")["rate"]


def test_the_speech_api_takes_the_game_profile() -> None:
    valorant = say_options("shooter", "fa", profile=coach_style("", "Valorant"))
    elden = say_options("rpg", "fa", profile=coach_style("", "Elden Ring"))
    assert valorant["voice"] == "fa-IR-DilaraNeural"
    assert valorant["game"] == "Valorant"
    assert valorant["style"] == "Valorant duel coach"
    assert valorant["tone"] == "clipped and precise, like a duel coach calling angles"
    assert valorant["rate"] == "+18%"
    assert valorant["pitch"] == "+8Hz"
    assert elden["voice"] == "fa-IR-FaridNeural"
    assert elden["game"] == "Elden Ring"
    assert elden["rate"] == "-12%"
    assert elden["pitch"] == "-16Hz"
    assert (valorant["voice"], valorant["rate"], valorant["pitch"]) != (
        elden["voice"],
        elden["rate"],
        elden["pitch"],
    )


def test_every_role_has_a_voice_in_each_language() -> None:
    assert voice_profile("default", "en", {"role": "deep"})["voice"] == "en-US-ChristopherNeural"
    assert voice_profile("default", "en", {"role": "bright"})["voice"] == "en-US-AndrewNeural"
    for code, roles in VOICE_ROLES.items():
        for role in ("default", "male", "deep", "female", "bright"):
            assert roles.get(role), f"{code} is missing the {role} voice"
            assert roles[role].startswith(f"{code}-"), roles[role]
