from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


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


class ServiceAskRequest(AskRequest):
    """The body of the AIGAMERIA server-to-server route: a photo may come with
    no words at all, and the question is then the default photo question."""

    question: str = Field(default="", max_length=2000)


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
    # Read from the screenshot the player sent, when there was one: what the
    # screen shows, what the player is trying to do there, the move to make,
    # what to watch out for and how sure the coach is (0 to 1).
    scene: str = ""
    objective: str = ""
    what_to_do: str = ""
    warnings: List[str] = Field(default_factory=list)
    confidence: float = 0.0
    vision: bool = False  # the answer was read from the photo, not from the web
    image_error: str = ""  # why the photo could not be read, when it could not


class VoiceProfile(BaseModel):
    language: str = "en"
    locale: str = "en-US"
    style: str = "Coach"
    tone: str = ""
    rate: float = 1.0
    pitch: float = 1.0
    volume: float = 1.0


class SpeechPlan(BaseModel):
    ok: bool = False
    language: str = "en"
    genre: str = "default"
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
