"""What the player is really asking for, read before anything is answered.

A short Persian message next to a photo is not a search query: "این بازیه" asks
the coach to name the game, "چرا مردم" asks why the player just died, and
"نشد" asks for a different way than the one already given. Reading the goal
first is what stops the coach from answering a photo question with a list of
search results, and from starting over when the conversation was already under
way.

Nothing here calls a model: these are the words players actually type, in
Persian (with or without spaces) and in English.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Iterable, Tuple

# Goals a message can carry.
IDENTIFY = "identify"
GUIDE = "guide"
BOSS = "boss"
DEATH = "death"
TRANSLATE = "translate"
COMPARE = "compare"
SETTINGS = "settings"
PATCH = "patch"
CONTINUE = "continue"
RETRY = "retry"
GENERAL = "general"

GOAL_LABELS = {
    IDENTIFY: "name the game shown",
    GUIDE: "how to get past this part",
    BOSS: "how to beat a boss",
    DEATH: "why the player died and what to do differently",
    TRANSLATE: "read and translate what is on screen",
    COMPARE: "compare the options shown",
    SETTINGS: "the right settings",
    PATCH: "current patch and meta",
    CONTINUE: "carry on from the previous answer",
    RETRY: "a different way, because the last one did not work",
    GENERAL: "answer the question",
}

# A goal whose answer can only come from the live web: the screen never shows
# the current patch notes or the best build.
RESEARCH_GOALS = (SETTINGS, PATCH, COMPARE)

# Words that ask for current information even inside another goal.
RESEARCH_WORDS = (
    "جدید", "جدیدترین", "آخرین", "بهترین بیلد", "بیلد", "لوداوت", "متا",
    "پچ", "آپدیت", "سیزن", "تیرلیست", "تییر لیست", "بهترین سلاح", "بهترین گان",
    "latest", "best build", "build", "loadout", "meta", "patch", "tier list",
    "best weapon", "best settings",
)

_SHORT_QUESTION = re.compile(r"\?|؟")


@dataclass(frozen=True)
class CoachIntent:
    """The goal and the shape of the answer the player asked for."""

    goal: str = GENERAL
    needs_identification: bool = False
    needs_research: bool = False
    spoiler_free: bool = True
    shorter: bool = True

    def media_instructions(self, *, has_history: bool = False) -> str:
        """How a media answer is shaped for this goal, as one prompt block."""
        lines = [
            f"The player's goal: {GOAL_LABELS.get(self.goal, GOAL_LABELS[GENERAL])}.",
            "- Your only source of visual truth is the attached media. Never describe a HUD value, "
            "menu, map, enemy or event that the media does not show.",
            "- Put the next action the player can take right now first, then the sign that shows it worked.",
            "- Answer in short, everyday spoken language: the player is holding a controller, not reading a manual.",
        ]
        if self.goal == IDENTIFY:
            lines += [
                "- If the evidence in the media is enough, name the exact game and give the one or two "
                "details that identify it (logo, HUD, character, location).",
                "- If two games really fit the evidence, say both and how they differ instead of guessing one.",
                "- If the evidence is not enough, say what is missing and ask for one precise photo "
                "(for example the map or the title screen). Never make up a percentage of confidence.",
            ]
        if self.goal == DEATH:
            lines += [
                "- Follow the frames in the order they were taken, cite the second each event happened, "
                "and separate the probable cause from the event you actually saw.",
                "- If the cause is outside the frame, say the clip does not show it.",
            ]
        if self.goal == TRANSLATE:
            lines += ["- Give the original line, then its translation, then what it means for the player."]
        if self.goal == COMPARE:
            lines += ["- List the options the screen shows and say which one to take and why."]
        if self.goal == RETRY:
            lines += [
                "- The player already tried what was suggested before; give a different approach, "
                "not the same steps again.",
            ]
        if self.goal == CONTINUE or has_history:
            lines += ["- Continue from the previous answer and the state the player is in now."]
        if self.shorter:
            lines += ["- Keep the summary to two or three sentences; the steps carry the detail."]
        if self.spoiler_free:
            lines += ["- No story spoilers: do not name later chapters, later bosses or plot twists."]
        lines += [
            "- If the media shows the game's version, mode or platform, use it; never name a button "
            "for a platform the media does not show.",
        ]
        return "\n".join(lines)

    def text_instructions(self, *, has_history: bool = False) -> str:
        """How a text answer is shaped for this goal, as one prompt block."""
        lines = [
            f"The player's goal: {GOAL_LABELS.get(self.goal, GOAL_LABELS[GENERAL])}.",
            "- Lead with the action that unblocks the player, then the detail.",
        ]
        if self.goal == RETRY:
            lines += ["- The player already tried the previous suggestion; give a different way."]
        if self.goal == CONTINUE or has_history:
            lines += ["- Continue the conversation from the previous turns instead of starting over."]
        if self.spoiler_free:
            lines += ["- No story spoilers unless the player asked for them."]
        lines += ["- Keep it short and practical; a player is reading this mid-game."]
        return "\n".join(lines)


def fold(text: str) -> str:
    """Persian/Arabic letters folded to one shape, punctuation spaced out."""
    table = str.maketrans(
        {
            "ي": "ی", "ك": "ک", "ة": "ه", "ۀ": "ه", "أ": "ا", "إ": "ا", "آ": "ا",
            "ٱ": "ا", "\u200c": " ", "\u0640": "", "\u064b": "", "\u064c": "",
            "\u064d": "", "\u064e": "", "\u064f": "", "\u0650": "", "\u0651": "",
            "\u0652": "",
        }
    )
    folded = (text or "").translate(table)
    folded = re.sub(r"[،؛؟٪\"'`.,!?()\[\]{}:;ـ]", " ", folded)
    return re.sub(r"\s+", " ", folded).strip().lower()


def _any(haystack: str, words: Iterable[str]) -> bool:
    return any(word in haystack for word in words)


def _has_phrase(haystack: str, phrases: Iterable[Tuple[str, ...]]) -> bool:
    """Whether every word of one phrase appears in the message."""
    tokens = set(haystack.split())
    for phrase in phrases:
        if all(word in tokens for word in phrase):
            return True
    return False


IDENTIFY_PHRASES: Tuple[Tuple[str, ...], ...] = (
    ("این", "بازی"), ("این", "بازیه"), ("چه", "بازی"), ("اسم", "بازی"),
    ("اسمش", "چیه"), ("این", "چیه"), ("بازی", "چیه"), ("چه", "بازیه"),
    ("what", "game"), ("which", "game"), ("name", "game"), ("identify", "game"),
)
DEATH_PHRASES: Tuple[Tuple[str, ...], ...] = (
    ("چرا", "مردم"), ("چرا", "کشته"), ("مردم", "چرا"), ("کشته", "شدم"),
    ("چرا", "باختم"), ("این", "باختم"), ("why", "died"), ("why", "die"),
    ("why", "lost"),
)
RETRY_PHRASES: Tuple[Tuple[str, ...], ...] = (
    ("نشد",), ("جواب", "نداد"), ("کار", "نکرد"), ("امتحان", "کردم"),
    ("نمی", "شه"), ("نمی‌شه",), ("didnt", "work"), ("didn't", "work"),
)
CONTINUE_PHRASES: Tuple[Tuple[str, ...], ...] = (
    ("بعدش",), ("ادامه",), ("بعد", "چی"), ("حالا", "چی"), ("next",), ("what", "now"),
)


def read_intent(
    question: str,
    *,
    has_media: bool = False,
    has_history: bool = False,
    spoiler_free: bool = True,
) -> CoachIntent:
    """Read what the message asks for, from its words and what came with it."""
    text = fold(question)
    no_spoiler = _any(text, ("بدون اسپویل", "اسپویل نکن", "لو نده", "no spoiler", "spoiler free", "no spoilers"))
    wants_spoiler = ("اسپویل" in text or "spoiler" in text) and not no_spoiler
    keep_spoilers_out = no_spoiler or (spoiler_free and not wants_spoiler)

    goal = GENERAL
    if has_media and (_has_phrase(text, IDENTIFY_PHRASES) or _any(text, ("این چی", "چی هست این"))):
        goal = IDENTIFY
    elif _has_phrase(text, DEATH_PHRASES) or _any(text, ("مردم", "کشته شدم", "باختم")):
        goal = DEATH
    elif _any(text, ("باس", "boss")):
        goal = BOSS
    elif _any(text, ("ترجمه", "معنی", "چی میگه", "چی نوشته", "translate", "what does it say")):
        goal = TRANSLATE
    elif has_media and _any(text, ("کدوم", "بهتره", "بهتر", "compare", "which is better")):
        goal = COMPARE
    elif _any(text, ("تنظیمات", "حساسیت", "settings", "sensitivity", "dpi", "fov")):
        goal = SETTINGS
    elif _any(text, ("پچ", "آپدیت", "متا", "پچ نوت", "patch", "meta", "tier list")):
        goal = PATCH
    elif has_history and _has_phrase(text, CONTINUE_PHRASES):
        goal = CONTINUE
    elif _any(text, ("نشد", "کار نکرد", "جواب نداد")) or _has_phrase(text, RETRY_PHRASES):
        goal = RETRY
    elif _any(text, ("چطور", "چیکار", "چی کار", "کجا", "راهنما", "how do i", "how to", "where do i")):
        goal = GUIDE
    elif has_media:
        # A screen with a question about it: the player wants that part passed
        # unless the words above said otherwise.
        goal = GUIDE

    needs_identification = has_media and goal in (IDENTIFY, GENERAL)
    needs_research = goal in RESEARCH_GOALS or _any(text, RESEARCH_WORDS)
    # A very short question with an attachment wants the answer, not an essay.
    shorter = len(text) <= 60 or bool(_SHORT_QUESTION.search(question or ""))
    return CoachIntent(
        goal=goal,
        needs_identification=needs_identification,
        needs_research=needs_research,
        spoiler_free=keep_spoilers_out,
        shorter=shorter,
    )
