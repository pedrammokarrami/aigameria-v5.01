from __future__ import annotations

import asyncio
from typing import Any, Dict, Optional

from .speech import GENRES, VOICE_ROLES, coach_style, voice_for

# The coach's voice in each language: the keyless Edge voice that reads it,
# one default voice per language, the same list of languages the coach answers
# in. A game's own coach may ask for another role voice (see VOICE_ROLES).
VOICES: Dict[str, str] = {
    code: roles.get("default", "") for code, roles in VOICE_ROLES.items()
}


def say_options(
    genre_id: str,
    language: str,
    voice: Optional[str] = None,
    profile: Optional[Dict[str, Any]] = None,
) -> Dict[str, str]:
    """The voice, the pace and the pitch of one genre or exact game, in a language."""
    code = str(language or "en").strip().lower()[:2] or "en"
    genre = next((item for item in GENRES if item["id"] == genre_id), GENRES[-1])
    item = profile or genre
    rate = round((float(item.get("rate", genre["rate"])) - 1) * 100)
    pitch = round((float(item.get("pitch", genre["pitch"])) - 1) * 100)
    role = str(item.get("role") or genre.get("role") or "default")
    return {
        "language": code,
        "voice": voice or voice_for(code, role),
        "genre": str((profile or {}).get("genre") or genre["id"]),
        "game": str((profile or {}).get("game") or ""),
        "style": str((profile or {}).get("style") or genre["name"]),
        "tone": str((profile or {}).get("tone") or genre["tone"]),
        "rate": f"{rate:+d}%",
        "pitch": f"{pitch:+d}Hz",
    }


async def say(
    text: str,
    *,
    language: str = "fa",
    genre: Optional[str] = None,
    voice: Optional[str] = None,
    game: str = "",
    timeout: float = 12.0,
) -> Dict[str, Any]:
    """One answer as speech: mp3 read by the keyless Edge voice of its game."""
    said = str(text or "").strip()
    if not said:
        return {"ok": False, "audio": b"", "reason": "nothing to say"}
    style = coach_style(said, game or "", genre or "")
    options = say_options(style["genre"], language, voice, profile=style)
    try:
        import edge_tts
    except Exception as error:  # noqa: BLE001
        return {"ok": False, "audio": b"", "reason": f"edge-tts is not installed: {error}", **options}

    async def speak_with(voice_name: str) -> bytes:
        communicate = edge_tts.Communicate(
            said, voice_name, rate=options["rate"], pitch=options["pitch"]
        )
        audio = bytearray()
        async for chunk in communicate.stream():
            if chunk.get("type") == "audio" and chunk.get("data"):
                audio.extend(chunk["data"])
        return bytes(audio)

    chosen = options["voice"]
    try:
        audio = await asyncio.wait_for(speak_with(chosen), timeout=timeout)
        if not audio:
            raise RuntimeError("the voice gave no audio")
    except Exception as error:  # noqa: BLE001
        # A role voice this Edge build does not carry falls back to the
        # language's default voice, so the answer is still said aloud.
        fallback = voice_for(language, "default")
        if chosen == fallback:
            return {"ok": False, "audio": b"", "reason": f"the voice did not answer: {error}", **options}
        options = {**options, "voice": fallback}
        try:
            audio = await asyncio.wait_for(speak_with(fallback), timeout=timeout)
        except Exception as second:  # noqa: BLE001
            return {"ok": False, "audio": b"", "reason": f"the voice did not answer: {second}", **options}
        if not audio:
            return {"ok": False, "audio": b"", "reason": "the voice gave no audio", **options}
    return {"ok": True, "audio": audio, "mime": "audio/mpeg", **options}
