from __future__ import annotations

import asyncio
import io
import logging
import os
import threading
from typing import Any, Dict, Optional

# The hearing: the lighter path for the voice. faster-whisper runs on the CPU
# (int8) on this service's own server, no outside voice service and no key, and
# reads whichever language was spoken. The model is loaded once and kept.
# `AIGAMERIA_STT_MODEL` names another size (tiny, base, small, medium, turbo).
DEFAULT_MODEL = "small"

# The hearing has a deadline: a page that waits for words is told that none are
# coming instead of being left at an empty message box.
HEAR_TIMEOUT_S = 25.0

# What "no language named" is called on the wire: the browser asks for `auto`
# and Whisper picks the language from the speech itself, so one button answers
# every language without a setting.
AUTO_LANGUAGES = {"", "auto", "any", "none", "*"}

log = logging.getLogger(__name__)

_models: Dict[str, Any] = {}
_load_lock = threading.Lock()


def _load(size: str):
    model = _models.get(size)
    if model is not None:
        return model
    # One load at a time: two recordings arriving on a cold server share the
    # model that is being read for them instead of loading a second copy.
    with _load_lock:
        model = _models.get(size)
        if model is None:
            from faster_whisper import WhisperModel

            model = WhisperModel(size, device="cpu", compute_type="int8")
            _models[size] = model
    return model


def _size(model_size: Optional[str] = None) -> str:
    return model_size or os.getenv("AIGAMERIA_STT_MODEL") or DEFAULT_MODEL


async def warm(model_size: Optional[str] = None) -> bool:
    """Load the hearing model before the first recording asks for it.

    The load runs in a worker thread, so the service keeps answering every page
    while a cold model is read: the first thing said on a fresh server is never
    the thing that pays for loading it. A model that cannot be loaded here is
    left for the first recording to report.
    """
    try:
        await asyncio.to_thread(_load, _size(model_size))
        return True
    except Exception as error:  # noqa: BLE001
        log.warning("the hearing model could not be loaded ahead of time: %s", error)
        return False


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
    timeout: float = HEAR_TIMEOUT_S,
) -> Dict[str, Any]:
    """The words of a recording, in the language that was said."""
    if not audio:
        return {"ok": False, "text": "", "language": language or "", "reason": "nothing was sent"}
    size = _size(model_size)
    # One budget covers the load and the reading together, so a slow model and
    # a long recording can never add up to a page left waiting.
    deadline = asyncio.get_running_loop().time() + max(1.0, float(timeout))
    # The model is loaded and the recording is read in worker threads: neither
    # ever holds the service's event loop, so every other page keeps answering
    # while a cold model is being read.
    try:
        model = await asyncio.wait_for(
            asyncio.to_thread(_load, size), timeout=max(0.1, deadline - asyncio.get_running_loop().time())
        )
    except asyncio.TimeoutError:
        return {
            "ok": False,
            "text": "",
            "language": language or "",
            "reason": "the hearing model is still loading",
        }
    except Exception as error:  # noqa: BLE001
        return {
            "ok": False,
            "text": "",
            "language": language or "",
            "reason": f"the hearing model is not ready: {error}",
        }
    left = deadline - asyncio.get_running_loop().time()
    if left <= 0:
        return {
            "ok": False,
            "text": "",
            "language": language or "",
            "reason": "the hearing took too long",
        }
    try:
        text, detected = await asyncio.wait_for(
            asyncio.to_thread(_run, model, audio, language), timeout=left
        )
    except asyncio.TimeoutError:
        return {
            "ok": False,
            "text": "",
            "language": language or "",
            "reason": "the hearing took too long",
        }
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
