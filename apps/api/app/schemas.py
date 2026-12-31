from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class Attachment(BaseModel):
    """One file the page sends with a question.

    A photo carries its data URL. A video travels as its ``frame`` entries, each
    with the second it was taken from, next to one ``video`` entry that carries
    the clip's own facts. A file that could not be read keeps its place with
    ``status: "failed"`` and its reason, so the coach can say it never saw it.
    """

    kind: str = Field(default="image", max_length=12)  # image | frame | video | audio | file
    name: str = Field(default="", max_length=200)
    mime: str = Field(default="", max_length=60)
    data_url: Optional[str] = Field(default=None, max_length=6_000_000)
    width: Optional[int] = Field(default=None, ge=0, le=20000)
    height: Optional[int] = Field(default=None, ge=0, le=20000)
    timestamp: Optional[float] = Field(default=None, ge=0, le=200000)
    duration: Optional[float] = Field(default=None, ge=0, le=200000)
    status: str = Field(default="ready", max_length=16)  # ready | failed
    error: Optional[str] = Field(default=None, max_length=300)


class Turn(BaseModel):
    """One earlier exchange of the same conversation, as the page keeps it."""

    question: str = Field(default="", max_length=2000)
    answer: str = Field(default="", max_length=4000)
    game: Optional[str] = Field(default=None, max_length=120)


class MediaReport(BaseModel):
    """What arrived with the question and what the coach really saw."""

    received: int = 0
    images: int = 0
    frames: int = 0
    videos: int = 0
    failed: int = 0
    analyzed: bool = False
    errors: List[str] = Field(default_factory=list)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    game: Optional[str] = Field(default=None, max_length=120)
    topic: Optional[str] = Field(default=None, max_length=120)
    language: Optional[str] = Field(default=None, max_length=12)
    include_sources: bool = True
    use_cache: bool = True
    # A photo of the screen the player sent with the question: a base64 data URL
    # of the image, scaled on the page before it is sent.
    image: Optional[str] = Field(default=None, max_length=6_000_000)
    # Photos and video frames of the screens the player sent, in the order they
    # showed them. A file that failed says so instead of disappearing.
    attachments: List[Attachment] = Field(default_factory=list, max_length=32)
    # The earlier turns of this conversation, so "بعدش؟" continues instead of
    # starting over.
    history: List[Turn] = Field(default_factory=list, max_length=8)
    # The console the player is on, when the page knows it (ps5, xbox, pc).
    platform: Optional[str] = Field(default=None, max_length=24)
    # Whether the answer keeps story spoilers out unless the player asked.
    spoiler_free: bool = True


class Source(BaseModel):
    title: str = ""
    url: str = ""


class GameAnswer(BaseModel):
    game: str = ""
    topic: str = ""
    summary: str = ""
    steps: List[str] = Field(default_factory=list)
    loadout_or_settings: List[str] = Field(default_factory=list)
    pro_tips: List[str] = Field(default_factory=list)
    sources: List[Source] = Field(default_factory=list)
    language: str = "en"


class VoiceProfile(BaseModel):
    language: str = "en"
    locale: str = "en-US"
    style: str = "Coach"
    tone: str = ""
    rate: float = 1.0
    pitch: float = 1.0
    volume: float = 1.0
    # The Edge voice the coach reads with, and its role (male/deep/female/bright).
    voice: str = ""
    role: str = ""


class SpeechPlan(BaseModel):
    ok: bool = False
    language: str = "en"
    genre: str = "default"
    # The exact game whose coach speaks this answer, when one was named.
    game: str = ""
    style: str = "Coach"
    tone: str = ""
    text: str = ""
    voice: VoiceProfile = Field(default_factory=VoiceProfile)


class SpeechRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    language: Optional[str] = Field(default=None, max_length=12)
    game: Optional[str] = Field(default=None, max_length=120)
    question: Optional[str] = Field(default=None, max_length=400)


class SayRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    language: Optional[str] = Field(default=None, max_length=12)
    game: Optional[str] = Field(default=None, max_length=120)
    genre: Optional[str] = Field(default=None, max_length=40)
    voice: Optional[str] = Field(default=None, max_length=120)


class TranslateRequest(BaseModel):
    """One subtitle line read by Game Sub, from the OCR source to the target."""

    text: str = Field(..., min_length=1, max_length=2000)
    target: str = Field(..., min_length=2, max_length=12)
    source: Optional[str] = Field(default=None, max_length=12)
    # The site section that asked, which picks that section's specialist
    # training: game_sub, hub_search, account_sub or another registered part.
    section: Optional[str] = Field(default=None, max_length=40)


class TranslateResponse(BaseModel):
    ok: bool = True
    text: str = ""
    engine: str = "aigameria"
    source: str = "en"
    target: str = "fa"


class TranslateStringsRequest(BaseModel):
    """Game Sub's interface words, in the order the English table holds them."""

    strings: List[str] = Field(..., min_length=1, max_length=400)
    target: str = Field(..., min_length=2, max_length=12)
    source: Optional[str] = Field(default=None, max_length=12)
    section: Optional[str] = Field(default=None, max_length=40)


class TranslateStringsResponse(BaseModel):
    ok: bool = True
    translations: List[str] = Field(default_factory=list)
    engine: str = "aigameria"
    target: str = "fa"


class AskResponse(BaseModel):
    ok: bool = True
    cached: bool = False
    cache_tier: str = "miss"  # memory | redis | redis-shared | singleflight | miss
    elapsed_ms: int = 0
    answer_language: str = "en"
    query_english: str = ""
    markdown: str = ""
    structured: GameAnswer
    speech: Optional[SpeechPlan] = None
    # What the coach really saw: how many files arrived, how many reached the
    # model, and what went wrong for any that did not.
    media: Optional[MediaReport] = None
    # What the coach understood the player to be asking for.
    intent: str = ""
