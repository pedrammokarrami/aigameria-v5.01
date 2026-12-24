"""Request bodies for the AIGAMERIA AI Intelligence Core endpoints."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class AIAskRequest(BaseModel):
    message: str = ""
    feature: Optional[str] = None
    context: Dict[str, Any] = Field(default_factory=dict)
    session_id: Optional[str] = None
    history: List[Dict[str, str]] = Field(default_factory=list)
    stream: bool = False
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None


class AIAnalyzeRequest(BaseModel):
    focus: str = ""
    language: str = "en"


class AIFeedbackRequest(BaseModel):
    request_id: str = ""
    feature: str = ""
    rating: int = 0
    note: str = ""
