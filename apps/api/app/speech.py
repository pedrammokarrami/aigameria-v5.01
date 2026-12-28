from __future__ import annotations

import re
from typing import Any, Dict, List, Optional

from .translator import detect_language

# Every language the coach answers in has a voice: the two-letter code the
# answer is written in is the one the device speaks it in.
VOICE_LOCALES: Dict[str, str] = {
    "en": "en-US",
    "fa": "fa-IR",
    "ar": "ar-SA",
    "es": "es-ES",
    "fr": "fr-FR",
    "de": "de-DE",
    "ru": "ru-RU",
    "tr": "tr-TR",
    "pt": "pt-BR",
    "it": "it-IT",
    "zh": "zh-CN",
    "ja": "ja-JP",
    "ko": "ko-KR",
    "hi": "hi-IN",
    "id": "id-ID",
    "th": "th-TH",
    "vi": "vi-VN",
    "nl": "nl-NL",
    "pl": "pl-PL",
    "uk": "uk-UA",
    "he": "he-IL",
}

# What the game is, and how a coach of that game speaks. No two genres share a
# pace or a tone: a shooter coach is quick and sharp, a role-playing coach is
# slow and steady, a battle royale coach calls the drop calmly.
GENRES: List[Dict[str, Any]] = [
    {
        "id": "battle-royale",
        "name": "Battle Royale",
        "tone": "calm and tactical, like a drop caller",
        "role": "male",
        "keywords": (
            "warzone", "battle royale", "apex legends", "fortnite", "pubg",
            "free fire", "blackout", "drop zone",
        ),
        "rate": 1.06,
        "pitch": 0.92,
    },
    {
        "id": "shooter",
        "name": "Shooter",
        "tone": "sharp and quick, like a range coach",
        "role": "male",
        "keywords": (
            "valorant", "counter-strike", "cs2", "cs:go", "call of duty",
            "overwatch", "rainbow six", "siege", "fps", "crosshair",
            "sensitivity", "aim", "recoil", "tarkov", "halo", "loadout",
        ),
        "rate": 1.15,
        "pitch": 1.05,
    },
    {
        "id": "fighting",
        "name": "Fighting",
        "tone": "punchy and rhythmic, like a frame coach",
        "role": "male",
        "keywords": (
            "street fighter", "tekken", "mortal kombat", "smash",
            "guilty gear", "combos", "frame data", "neutral",
        ),
        "rate": 1.12,
        "pitch": 1.1,
    },
    {
        "id": "sports",
        "name": "Sports",
        "tone": "driving and bright, like a touchline coach",
        "role": "male",
        "keywords": (
            "ea fc", "fc 27", "fc 26", "fifa", "efootball", "nba 2k",
            "rocket league", "madden", "formation", "tactics",
        ),
        "rate": 1.08,
        "pitch": 1.0,
    },
    {
        "id": "moba",
        "name": "MOBA",
        "tone": "measured and strategic, like a draft coach",
        "role": "female",
        "keywords": (
            "league of legends", "dota", "mobile legends", "smite",
            "heroes of the storm", "moba", "lane", "jungle", "counter pick",
        ),
        "rate": 1.02,
        "pitch": 0.96,
    },
    {
        "id": "sandbox",
        "name": "Sandbox",
        "tone": "easy and playful, like a friend showing the edges",
        "role": "bright",
        "keywords": ("minecraft", "roblox", "terraria", "sandbox", "redstone"),
        "rate": 1.0,
        "pitch": 1.02,
    },
    {
        "id": "strategy",
        "name": "Strategy",
        "tone": "even and patient, like a classic coach",
        "role": "deep",
        "keywords": (
            "civilization", "age of empires", "starcraft", "warcraft",
            "total war", "strategy", "build order", "macro", "clash royale",
        ),
        "rate": 0.98,
        "pitch": 0.95,
    },
    {
        "id": "rpg",
        "name": "Role-playing",
        "tone": "slow and steady, like a guide beside the campfire",
        "role": "deep",
        "keywords": (
            "elden ring", "dark souls", "baldur", "witcher", "cyberpunk",
            "final fantasy", "genshin", "rpg", "boss", "quest", "sekiro",
            "bloodborne",
        ),
        "rate": 0.95,
        "pitch": 0.9,
    },
    {
        "id": "default",
        "name": "Coach",
        "tone": "direct and warm, like the coach beside you",
        "role": "default",
        "keywords": (),
        "rate": 1.04,
        "pitch": 1.0,
    },
]

# Every language the coach answers in has a voice per role: the same coach
# speaks with a different voice in a duel shooter and beside a souls boss, so
# the sound itself matches the game that was asked about.
VOICE_ROLES: Dict[str, Dict[str, str]] = {
    "fa": {"default": "fa-IR-FaridNeural", "male": "fa-IR-FaridNeural", "deep": "fa-IR-FaridNeural", "female": "fa-IR-DilaraNeural", "bright": "fa-IR-DilaraNeural"},
    "en": {"default": "en-US-GuyNeural", "male": "en-US-GuyNeural", "deep": "en-US-ChristopherNeural", "female": "en-US-AriaNeural", "bright": "en-US-AndrewNeural"},
    "ar": {"default": "ar-SA-HamedNeural", "male": "ar-SA-HamedNeural", "deep": "ar-SA-HamedNeural", "female": "ar-SA-ZariyahNeural", "bright": "ar-SA-ZariyahNeural"},
    "es": {"default": "es-ES-AlvaroNeural", "male": "es-ES-AlvaroNeural", "deep": "es-ES-AlvaroNeural", "female": "es-ES-ElviraNeural", "bright": "es-ES-ElviraNeural"},
    "fr": {"default": "fr-FR-HenriNeural", "male": "fr-FR-HenriNeural", "deep": "fr-FR-HenriNeural", "female": "fr-FR-DeniseNeural", "bright": "fr-FR-DeniseNeural"},
    "de": {"default": "de-DE-ConradNeural", "male": "de-DE-ConradNeural", "deep": "de-DE-ConradNeural", "female": "de-DE-KatjaNeural", "bright": "de-DE-KatjaNeural"},
    "ru": {"default": "ru-RU-DmitryNeural", "male": "ru-RU-DmitryNeural", "deep": "ru-RU-DmitryNeural", "female": "ru-RU-SvetlanaNeural", "bright": "ru-RU-SvetlanaNeural"},
    "tr": {"default": "tr-TR-AhmetNeural", "male": "tr-TR-AhmetNeural", "deep": "tr-TR-AhmetNeural", "female": "tr-TR-EmelNeural", "bright": "tr-TR-EmelNeural"},
    "pt": {"default": "pt-BR-AntonioNeural", "male": "pt-BR-AntonioNeural", "deep": "pt-BR-AntonioNeural", "female": "pt-BR-FranciscaNeural", "bright": "pt-BR-FranciscaNeural"},
    "it": {"default": "it-IT-DiegoNeural", "male": "it-IT-DiegoNeural", "deep": "it-IT-DiegoNeural", "female": "it-IT-ElsaNeural", "bright": "it-IT-ElsaNeural"},
    "zh": {"default": "zh-CN-YunxiNeural", "male": "zh-CN-YunxiNeural", "deep": "zh-CN-YunxiNeural", "female": "zh-CN-XiaoxiaoNeural", "bright": "zh-CN-XiaoxiaoNeural"},
    "ja": {"default": "ja-JP-KeitaNeural", "male": "ja-JP-KeitaNeural", "deep": "ja-JP-KeitaNeural", "female": "ja-JP-NanamiNeural", "bright": "ja-JP-NanamiNeural"},
    "ko": {"default": "ko-KR-InJoonNeural", "male": "ko-KR-InJoonNeural", "deep": "ko-KR-InJoonNeural", "female": "ko-KR-SunHiNeural", "bright": "ko-KR-SunHiNeural"},
    "hi": {"default": "hi-IN-MadhurNeural", "male": "hi-IN-MadhurNeural", "deep": "hi-IN-MadhurNeural", "female": "hi-IN-SwaraNeural", "bright": "hi-IN-SwaraNeural"},
    "id": {"default": "id-ID-ArdiNeural", "male": "id-ID-ArdiNeural", "deep": "id-ID-ArdiNeural", "female": "id-ID-GadisNeural", "bright": "id-ID-GadisNeural"},
    "th": {"default": "th-TH-NiwatNeural", "male": "th-TH-NiwatNeural", "deep": "th-TH-NiwatNeural", "female": "th-TH-PremwadeeNeural", "bright": "th-TH-PremwadeeNeural"},
    "vi": {"default": "vi-VN-NamMinhNeural", "male": "vi-VN-NamMinhNeural", "deep": "vi-VN-NamMinhNeural", "female": "vi-VN-HoaiMyNeural", "bright": "vi-VN-HoaiMyNeural"},
    "nl": {"default": "nl-NL-MaartenNeural", "male": "nl-NL-MaartenNeural", "deep": "nl-NL-MaartenNeural", "female": "nl-NL-ColetteNeural", "bright": "nl-NL-ColetteNeural"},
    "pl": {"default": "pl-PL-MarekNeural", "male": "pl-PL-MarekNeural", "deep": "pl-PL-MarekNeural", "female": "pl-PL-ZofiaNeural", "bright": "pl-PL-ZofiaNeural"},
    "uk": {"default": "uk-UA-OstapNeural", "male": "uk-UA-OstapNeural", "deep": "uk-UA-OstapNeural", "female": "uk-UA-PolinaNeural", "bright": "uk-UA-PolinaNeural"},
    "he": {"default": "he-IL-AvriNeural", "male": "he-IL-AvriNeural", "deep": "he-IL-AvriNeural", "female": "he-IL-HilaNeural", "bright": "he-IL-HilaNeural"},
}

# A coach for each game the players ask about most: its own pace, its own
# pitch, its own voice role and its own way of talking, not only its genre.
# The sound is what changes: a Valorant round is called fast and sharp, an
# Elden Ring boss is told low and slow, Minecraft is shown playfully.
GAME_COACHES: List[Dict[str, Any]] = [
    {"game": "Valorant", "style": "Valorant duel coach", "tone": "clipped and precise, like a duel coach calling angles", "rate": 1.18, "pitch": 1.08, "role": "female", "genre": "shooter"},
    {"game": "Overwatch 2", "style": "Overwatch team lead", "tone": "clear and energetic, like a team lead calling the push", "rate": 1.15, "pitch": 1.06, "role": "female", "genre": "shooter"},
    {"game": "Marvel Rivals", "style": "Rivals hero caster", "tone": "bright and quick, like a hero shooter caster", "rate": 1.12, "pitch": 1.07, "role": "female", "genre": "shooter"},
    {"game": "Helldivers 2", "style": "Helldivers drop sergeant", "tone": "barking and punchy, like a drop sergeant", "rate": 1.1, "pitch": 0.89, "role": "male", "genre": "shooter"},
    {"game": "Call of Duty Warzone", "style": "Warzone drop caller", "tone": "steady and urgent, like a drop caller over the radio", "rate": 1.07, "pitch": 0.88, "role": "male", "genre": "battle-royale"},
    {"game": "Warzone", "style": "Warzone drop caller", "tone": "steady and urgent, like a drop caller over the radio", "rate": 1.07, "pitch": 0.88, "role": "male", "genre": "battle-royale"},
    {"game": "Call of Duty", "style": "Call of Duty squad lead", "tone": "short and commanding, like a squad lead on comms", "rate": 1.05, "pitch": 0.94, "role": "male", "genre": "shooter"},
    {"game": "Counter-Strike 2", "style": "Counter-Strike IGL", "tone": "dry and calm, like a veteran in-game leader", "rate": 1.02, "pitch": 0.9, "role": "deep", "genre": "shooter"},
    {"game": "CS2", "style": "Counter-Strike IGL", "tone": "dry and calm, like a veteran in-game leader", "rate": 1.02, "pitch": 0.9, "role": "deep", "genre": "shooter"},
    {"game": "CS:GO", "style": "Counter-Strike veteran", "tone": "dry and calm, like an old lane caller", "rate": 1.0, "pitch": 0.92, "role": "deep", "genre": "shooter"},
    {"game": "Counter-Strike", "style": "Counter-Strike IGL", "tone": "dry and calm, like a veteran in-game leader", "rate": 1.02, "pitch": 0.9, "role": "deep", "genre": "shooter"},
    {"game": "Apex Legends", "style": "Apex movement coach", "tone": "brisk and light, like a movement coach calling rotations", "rate": 1.14, "pitch": 1.03, "role": "female", "genre": "battle-royale"},
    {"game": "Fortnite", "style": "Fortnite build coach", "tone": "bright and upbeat, like a build coach in a practice island", "rate": 1.16, "pitch": 1.12, "role": "bright", "genre": "battle-royale"},
    {"game": "PUBG", "style": "PUBG drop master", "tone": "low and tense, like a drop master counting the plane", "rate": 0.97, "pitch": 0.9, "role": "male", "genre": "battle-royale"},
    {"game": "Free Fire", "style": "Free Fire rush coach", "tone": "fast and light, like a rush coach on mic", "rate": 1.13, "pitch": 1.05, "role": "bright", "genre": "battle-royale"},
    {"game": "Elden Ring", "style": "Elden Ring lore guide", "tone": "low, slow and solemn, like a guide beside a grace", "rate": 0.88, "pitch": 0.84, "role": "deep", "genre": "rpg"},
    {"game": "Dark Souls", "style": "Dark Souls grave guide", "tone": "slow and grave, like an old bonfire keeper", "rate": 0.86, "pitch": 0.82, "role": "deep", "genre": "rpg"},
    {"game": "Sekiro", "style": "Sekiro blade master", "tone": "quiet and tight, like a blade master counting deflects", "rate": 0.95, "pitch": 0.9, "role": "male", "genre": "rpg"},
    {"game": "Bloodborne", "style": "Bloodborne hunter", "tone": "dark and measured, like a hunter on a quiet street", "rate": 0.9, "pitch": 0.86, "role": "deep", "genre": "rpg"},
    {"game": "Baldur's Gate 3", "style": "Baldur's Gate dungeon master", "tone": "theatrical and measured, like a dungeon master", "rate": 0.93, "pitch": 0.96, "role": "deep", "genre": "rpg"},
    {"game": "Cyberpunk 2077", "style": "Night City fixer", "tone": "edgy and low, like a fixer on a holo call", "rate": 1.03, "pitch": 0.86, "role": "deep", "genre": "rpg"},
    {"game": "Genshin Impact", "style": "Teyvat guide", "tone": "light and storybook, like a guide on a long walk", "rate": 0.98, "pitch": 1.08, "role": "female", "genre": "rpg"},
    {"game": "Hollow Knight", "style": "Hallownest narrator", "tone": "soft and calm, like a quiet narrator", "rate": 0.94, "pitch": 1.02, "role": "female", "genre": "rpg"},
    {"game": "God of War", "style": "God of War saga elder", "tone": "heavy and stern, like an old saga teller", "rate": 0.92, "pitch": 0.85, "role": "deep", "genre": "rpg"},
    {"game": "Assassin's Creed", "style": "Assassin's Creed mentor", "tone": "hushed and deliberate, like a hidden mentor", "rate": 0.96, "pitch": 0.95, "role": "male", "genre": "rpg"},
    {"game": "Minecraft", "style": "Minecraft builder friend", "tone": "warm and cheerful, like a builder showing a redstone trick", "rate": 1.01, "pitch": 1.14, "role": "bright", "genre": "sandbox"},
    {"game": "Roblox", "style": "Roblox party host", "tone": "energetic and playful, like a party host", "rate": 1.12, "pitch": 1.16, "role": "bright", "genre": "sandbox"},
    {"game": "Terraria", "style": "Terraria guide", "tone": "easy and cheerful, like a guide in a new world", "rate": 1.04, "pitch": 1.1, "role": "bright", "genre": "sandbox"},
    {"game": "Stardew Valley", "style": "Pelican Town neighbour", "tone": "gentle and cozy, like a neighbour at the farm", "rate": 0.96, "pitch": 1.0, "role": "female", "genre": "sandbox"},
    {"game": "Among Us", "style": "Among Us crewmate", "tone": "playful and a little sly, like a crewmate in a meeting", "rate": 1.08, "pitch": 1.12, "role": "bright", "genre": "sandbox"},
    {"game": "GTA", "style": "GTA radio host", "tone": "cool and casual, like a radio host between songs", "rate": 1.0, "pitch": 0.97, "role": "male", "genre": "sandbox"},
    {"game": "Rust", "style": "Rust wasteland guide", "tone": "rough and easygoing, like a neighbour at the scrap heap", "rate": 1.01, "pitch": 0.93, "role": "male", "genre": "sandbox"},
    {"game": "League of Legends", "style": "League draft analyst", "tone": "measured and strategic, like a draft analyst", "rate": 0.99, "pitch": 0.95, "role": "male", "genre": "moba"},
    {"game": "Dota 2", "style": "Dota captain", "tone": "calm and deep, like a captain before the horn", "rate": 0.96, "pitch": 0.88, "role": "deep", "genre": "moba"},
    {"game": "Teamfight Tactics", "style": "TFT comp coach", "tone": "patient and planning, like a comp coach counting gold", "rate": 1.0, "pitch": 1.02, "role": "female", "genre": "moba"},
    {"game": "Mobile Legends", "style": "MLBB lane coach", "tone": "eager and clear, like a lane coach on rotation", "rate": 1.06, "pitch": 1.04, "role": "female", "genre": "moba"},
    {"game": "EA Sports FC", "style": "FC touchline coach", "tone": "driving and bright, like a touchline coach in the 80th minute", "rate": 1.1, "pitch": 1.04, "role": "male", "genre": "sports"},
    {"game": "FC 27", "style": "FC touchline coach", "tone": "driving and bright, like a touchline coach in the 80th minute", "rate": 1.1, "pitch": 1.04, "role": "male", "genre": "sports"},
    {"game": "FC 26", "style": "FC 26 touchline coach", "tone": "driving and bright, like a touchline coach in the 85th minute", "rate": 1.09, "pitch": 1.03, "role": "male", "genre": "sports"},
    {"game": "FIFA", "style": "Football match coach", "tone": "bright and driving, like a match coach by the bench", "rate": 1.07, "pitch": 1.02, "role": "male", "genre": "sports"},
    {"game": "NBA 2K", "style": "NBA courtside coach", "tone": "bouncy and confident, like a courtside coach", "rate": 1.09, "pitch": 1.01, "role": "male", "genre": "sports"},
    {"game": "Rocket League", "style": "Rocket League car coach", "tone": "brisk and upbeat, like a rotation coach", "rate": 1.13, "pitch": 1.06, "role": "bright", "genre": "sports"},
    {"game": "Gran Turismo 7", "style": "GT race engineer", "tone": "smooth and focused, like a race engineer on the radio", "rate": 1.02, "pitch": 0.94, "role": "male", "genre": "sports"},
    {"game": "Street Fighter 6", "style": "Street Fighter frame coach", "tone": "punchy and rhythmic, like a frame coach counting frames", "rate": 1.11, "pitch": 1.06, "role": "male", "genre": "fighting"},
    {"game": "Tekken 8", "style": "Tekken combo coach", "tone": "punchy and tight, like a combo coach at the wall", "rate": 1.09, "pitch": 1.04, "role": "male", "genre": "fighting"},
    {"game": "Mortal Kombat 1", "style": "Mortal Kombat announcer coach", "tone": "booming and sharp, like an arena announcer", "rate": 1.05, "pitch": 1.08, "role": "deep", "genre": "fighting"},
    {"game": "Rainbow Six Siege", "style": "Siege breacher", "tone": "quiet and methodical, like a breacher checking the drone", "rate": 0.97, "pitch": 0.89, "role": "deep", "genre": "shooter"},
    {"game": "Escape from Tarkov", "style": "Tarkov raid buddy", "tone": "low and careful, like a raid buddy on a whisper", "rate": 0.93, "pitch": 0.87, "role": "deep", "genre": "shooter"},
    {"game": "Destiny 2", "style": "Destiny Vanguard", "tone": "grand and steady, like a Vanguard briefing", "rate": 0.96, "pitch": 0.91, "role": "deep", "genre": "shooter"},
    {"game": "Halo", "style": "Halo field coach", "tone": "steady and calm, like an orbital drop officer", "rate": 0.99, "pitch": 0.92, "role": "deep", "genre": "shooter"},
    {"game": "Clash Royale", "style": "Clash Royale elixir coach", "tone": "brisk and snappy, like a coach counting elixir", "rate": 1.08, "pitch": 1.03, "role": "male", "genre": "strategy"},
    {"game": "Clash of Clans", "style": "Clash village elder", "tone": "hearty and friendly, like a village elder", "rate": 1.02, "pitch": 0.99, "role": "male", "genre": "strategy"},
    {"game": "Hearthstone", "style": "Hearthstone tavern host", "tone": "warm and playful, like a tavern host dealing cards", "rate": 1.0, "pitch": 1.04, "role": "bright", "genre": "strategy"},
    {"game": "Age of Empires", "style": "Age of Empires chronicler", "tone": "patient and even, like an old chronicler", "rate": 0.94, "pitch": 0.93, "role": "deep", "genre": "strategy"},
    {"game": "Civilization", "style": "Civilization advisor", "tone": "measured and scholarly, like a court advisor", "rate": 0.95, "pitch": 0.91, "role": "deep", "genre": "strategy"},
    {"game": "Total War", "style": "Total War general", "tone": "commanding and steady, like a general on the hill", "rate": 0.96, "pitch": 0.87, "role": "deep", "genre": "strategy"},
]


def collapse_game(game: str) -> str:
    return " ".join(str(game or "").split())


def game_coach(text: str = "", game: str = "") -> Optional[Dict[str, Any]]:
    """The exact game's own coach, when the question names a game we know."""
    haystack = f"{game or ''} {text or ''}".lower()
    for entry in sorted(GAME_COACHES, key=lambda item: -len(item["game"])):
        key = entry["game"].lower()
        match_key = r"(?<![a-z0-9])" + re.escape(key) + r"(?![a-z0-9])"
        if re.search(match_key, haystack):
            return entry
    return None


def genre_of(text: str = "", game: str = "") -> Dict[str, Any]:
    """The genre of a question: its game first, then its words, else the coach."""
    haystack = f"{game or ''} {text or ''}".lower()
    for genre in GENRES[:-1]:
        if any(word in haystack for word in genre["keywords"]):
            return genre
    return GENRES[-1]


def coach_style(text: str = "", game: str = "", genre_id: str = "") -> Dict[str, Any]:
    """How the coach of this exact game speaks: its own profile, else its genre's."""
    picked = game_coach(text, game)
    if picked is not None:
        return {
            "genre": picked.get("genre") or genre_of(text, game)["id"],
            "game": picked["game"],
            "style": picked["style"],
            "tone": picked["tone"],
            "rate": picked["rate"],
            "pitch": picked["pitch"],
            "role": picked.get("role", "default"),
        }
    genre = None
    if genre_id and genre_id != "default":
        genre = next((item for item in GENRES if item["id"] == genre_id), None)
    if genre is None:
        genre = genre_of(text, game)
    return {
        "genre": genre["id"],
        "game": collapse_game(game),
        "style": genre["name"],
        "tone": genre["tone"],
        "rate": genre["rate"],
        "pitch": genre["pitch"],
        "role": genre.get("role", "default"),
    }


def voice_for(language: str, role: str = "default", voice: str = "") -> str:
    """The Edge voice of one language and one role, with the default as fallback."""
    code = str(language or "en").strip().lower()[:2] or "en"
    if voice:
        return voice
    roles = VOICE_ROLES.get(code, VOICE_ROLES["en"])
    return roles.get(role) or roles.get("default") or VOICE_ROLES["en"]["default"]


def voice_profile(genre_id: str, language: str, profile: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """The voice one genre (or exact game) speaks in, in the answer's language."""
    genre = next((item for item in GENRES if item["id"] == genre_id), GENRES[-1])
    item = profile or {}
    code = str(language or "en").strip().lower()[:2] or "en"
    role = str(item.get("role") or genre.get("role") or "default")
    return {
        "language": code,
        "locale": VOICE_LOCALES.get(code, "en-US"),
        "style": item.get("style") or genre["name"],
        "tone": item.get("tone") or genre["tone"],
        "rate": float(item.get("rate", genre["rate"])),
        "pitch": float(item.get("pitch", genre["pitch"])),
        "volume": 1.0,
        "role": role,
        "voice": voice_for(code, role),
    }


def spoken_text(answer: Optional[Dict[str, Any]] = None, limit: int = 600) -> str:
    """What the coach says aloud: the summary, then the first three steps."""
    answer = answer or {}
    parts: List[str] = []
    summary = str(answer.get("summary") or "").strip()
    if summary:
        parts.append(summary)
    for step in (answer.get("steps") or [])[:3]:
        line = str(step or "").strip()
        if line:
            parts.append(line)
    text = " … ".join(parts).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind("."), cut.rfind("!"), cut.rfind("؟"), cut.rfind("。"), cut.rfind("?!"))
    return (cut[: end + 1] if end > limit // 2 else cut).strip()


def speech_plan(
    answer: Optional[Dict[str, Any]] = None,
    *,
    question: str = "",
    game: str = "",
    language: Optional[str] = None,
) -> Dict[str, Any]:
    """How the coach says one answer: its game's own voice, tone and text aloud."""
    answer = answer or {}
    text = spoken_text(answer)
    code = language or answer.get("language") or detect_language(text or question) or "en"
    code = str(code).strip().lower()[:2] or "en"
    answer_game = collapse_game(str(answer.get("game") or ""))
    style = coach_style(f"{question} {answer_game}".strip(), game or answer_game)
    profile = voice_profile(style["genre"], code, style)
    return {
        "ok": bool(text),
        "language": code,
        "genre": style["genre"],
        "game": style["game"],
        "style": style["style"],
        "tone": style["tone"],
        "text": text,
        "voice": profile,
    }
