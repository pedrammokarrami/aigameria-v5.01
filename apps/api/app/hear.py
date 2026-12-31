from __future__ import annotations

import asyncio
import io
import os
from typing import Any, Dict, Optional

# The hearing: the lighter path for the voice. faster-whisper runs on the CPU
# (int8) on this service's own server, no outside voice service and no key, and
# reads whichever language was spoken. The model is loaded once and kept.
# `AIGAMERIA_STT_MODEL` names another size (tiny, base, small, medium, turbo).
DEFAULT_MODEL = "small"

# What "no language named" is called on the wire: the browser asks for `auto`
# and Whisper picks the language from the speech itself, so one button answers
# every language without a setting.
AUTO_LANGUAGES = {"", "auto", "any", "none", "*"}

_models: Dict[str, Any] = {}


def _load(size: str):
    model = _models.get(size)
    if model is None:
        from faster_whisper import WhisperModel

        model = WhisperModel(size, device="cpu", compute_type="int8")
        _models[size] = model
    return model


def _language_code(language: Optional[str]) -> Optional[str]:
    """The two-letter language Whisper is asked to hear, or None for any."""
    code = str(language or "").strip().lower().replace("_", "-").split("-")[0]
    if code in AUTO_LANGUAGES:
        return None
    return code if len(code) == 2 and code.isalpha() else None


def _run(model, audio: bytes, language: Optional[str]) -> tuple[str, str]:
    options = {
        # A beam and voice-activity gate make short recordings accurate and keep
        # silence from being turned into invented words; no context is carried
        # between pieces, because each piece is heard on its own.
        "beam_size": 5,
        "vad_filter": True,
        "condition_on_previous_text": False,
        "without_timestamps": True,
    }
    code = _language_code(language)
    try:
        segments, info = model.transcribe(io.BytesIO(audio), language=code, **options)
    except ValueError:
        # A language code the model does not know falls back to hearing every
        # language rather than failing the recording.
        if not code:
            raise
        segments, info = model.transcribe(io.BytesIO(audio), language=None, **options)
    text = "".join(segment.text or "" for segment in segments).strip()
    return text, str(getattr(info, "language", "") or "")


async def hear(
    audio: bytes,
    *,
    language: Optional[str] = None,
    model_size: Optional[str] = None,
) -> Dict[str, Any]:
    """The words of a recording, in the language that was said."""
    if not audio:
        return {"ok": False, "text": "", "language": language or "", "reason": "nothing was sent"}
    size = model_size or os.getenv("AIGAMERIA_STT_MODEL") or DEFAULT_MODEL
    try:
        model = _load(size)
    except Exception as error:  # noqa: BLE001
        return {
            "ok": False,
            "text": "",
            "language": language or "",
            "reason": f"the hearing model is not ready: {error}",
        }
    try:
        text, detected = await asyncio.to_thread(_run, model, audio, language)
    except Exception as error:  # noqa: BLE001
        return {"ok": False, "text": "", "language": language or "", "reason": str(error)}
    if not text:
        return {
            "ok": False,
            "text": "",
            "language": language or detected,
            "reason": "nothing was said",
        }
    return {"ok": True, "text": text, "language": detected or _language_code(language) or ""}
