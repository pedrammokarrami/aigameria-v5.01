from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import time
from typing import Dict, List, Optional, Tuple
from urllib.parse import quote

import httpx


def _load_translators():
    """Load the free keyless deep-translator engines independently."""
    google = mymemory = libre = None
    try:  # primary: Google endpoint behind deep-translator
        from deep_translator import GoogleTranslator as google  # type: ignore
    except Exception:
        google = None
    try:  # second free endpoint (no key required, small free quota)
        from deep_translator import MyMemoryTranslator as mymemory  # type: ignore
    except Exception:
        mymemory = None
    try:  # optional self-hosted/free LibreTranslate instance via env
        from deep_translator import LibreTranslate as libre  # type: ignore
    except Exception:
        libre = None
    return google, mymemory, libre


_GOOGLE, _MYMEMORY, _LIBRE = _load_translators()

from .router import BridgeRouter
from .specialists import prompt_for
from .utils import collapse, extract_json

log = logging.getLogger(__name__)

LANGUAGE_NAMES: Dict[str, str] = {
    "en": "English",
    "fa": "Persian (Farsi)",
    "ar": "Arabic",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "ru": "Russian",
    "tr": "Turkish",
    "pt": "Portuguese",
    "it": "Italian",
    "zh": "Chinese (Simplified)",
    "ja": "Japanese",
    "ko": "Korean",
    "hi": "Hindi",
    "he": "Hebrew",
    "id": "Indonesian",
    "th": "Thai",
    "vi": "Vietnamese",
    "nl": "Dutch",
    "pl": "Polish",
    "uk": "Ukrainian",
}

# deep-translator language codes (mostly identical; Chinese needs an explicit variant).
_DT_CODES: Dict[str, str] = {
    "zh": "zh-CN",
    "he": "iw",
}
# Per engine request limits; MyMemory rejects anything above ~500 chars.
_ENGINE_CHUNK_LIMITS: Dict[str, int] = {
    "google": 4500,
    "mymemory": 450,
    "libretranslate": 4000,
}
_TRANSLATE_TIMEOUT = float(os.getenv("AIGAMERIA_TRANSLATION_TIMEOUT", "6"))

_LIBRETRANSLATE_URL = os.getenv("AIGAMERIA_LIBRETRANSLATE_URL", "").strip()

# Keyless public translation APIs (no signup, no key): Lingva, SimplyTranslate,
# Argos. They are the reliable fallback when Google's endpoint throttles.
_LINGVA_HOSTS = (
    "lingva.ml",
    "lingva.lunar.icu",
    "translate.plausibility.cloud",
)
_WEB_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json,text/plain,*/*",
    "Accept-Language": "en-US,en;q=0.9",
}


def _engines() -> List[Tuple[str, object]]:
    """Ordered free translation engines: Google, MyMemory, optional LibreTranslate."""
    engines: List[Tuple[str, object]] = []
    if _GOOGLE is not None:
        engines.append(("google", _GOOGLE))
    if _MYMEMORY is not None:
        engines.append(("mymemory", _MYMEMORY))
    if _LIBRE is not None and _LIBRETRANSLATE_URL:
        engines.append(
            (
                "libretranslate",
                lambda source, target: _LIBRE(  # type: ignore[operator]
                    source=source,
                    target=target,
                    base_url=_LIBRETRANSLATE_URL,
                ),
            )
        )
    return engines


def _has_translators() -> bool:
    return bool(_engines())

_SCRIPT_PATTERNS: Dict[str, re.Pattern] = {
    "arabic": re.compile(r"[\u0600-\u06FF\u0750-\u077F]"),
    "cyrillic": re.compile(r"[\u0400-\u04FF]"),
    "hebrew": re.compile(r"[\u0590-\u05FF]"),
    "devanagari": re.compile(r"[\u0900-\u097F]"),
    "thai": re.compile(r"[\u0E00-\u0E7F]"),
    "hangul": re.compile(r"[\uAC00-\uD7AF\u1100-\u11FF]"),
    "hiragana": re.compile(r"[\u3040-\u309F]"),
    "katakana": re.compile(r"[\u30A0-\u30FF]"),
    "cjk": re.compile(r"[\u4E00-\u9FFF]"),
}

_PERSIAN_LETTERS = re.compile(r"[\u067E\u0686\u0698\u06AF]")  # پ چ ژ گ
_PERSIAN_WORDS = (
    "چیست", "چگونه", "بهترین", "برای", "بازی", "تنظیمات", "چطور",
    "کدام", "آیا", "باید", "کنم", "دهید", "است", "راهنما", "لوداوت",
)
_UKRAINIAN_LETTERS = re.compile(r"[\u0404\u0407\u0490\u0454\u0457\u0491]")

_LATIN_HINTS: Dict[str, Tuple[str, ...]] = {
    "en": (
        "the", "how", "what", "best", "for", "settings", "game", "guide",
        "build", "loadout", "tips", "walkthrough", "boss", "patch", "whats",
    ),
    "es": (
        "cómo", "como", "mejor", "para", "configuración", "juego", "cuál",
        "que", "el", "la", "los", "guía", "consejos", "ajustes",
    ),
    "fr": (
        "comment", "meilleur", "pour", "jeu", "paramètres", "quel", "les",
        "est", "guide", "conseils", "réglages", "astuces",
    ),
    "de": (
        "wie", "beste", "für", "spiel", "einstellungen", "welche", "und",
        "ist", "leitfaden", "tipps", "anleitung", "build",
    ),
    "pt": (
        "como", "melhor", "para", "jogo", "configurações", "qual", "não",
        "guia", "dicas", "ajustes", "passo",
    ),
    "it": (
        "come", "migliore", "per", "gioco", "impostazioni", "quale",
        "guida", "consigli", "passaggi", "migliori",
    ),
    "tr": (
        "nasıl", "en", "iyi", "için", "oyun", "ayarlar", "hangi", "rehber",
        "ipuçları", "adım",
    ),
    "id": (
        "cara", "terbaik", "untuk", "game", "pengaturan", "panduan",
        "tips", "langkah", "build",
    ),
    "nl": (
        "hoe", "beste", "voor", "spel", "instellingen", "welke", "gids",
        "tips", "stappen",
    ),
    "pl": (
        "jak", "najlepszy", "dla", "gra", "ustawienia", "który", "poradnik",
        "wskazówki", "kroki",
    ),
    "vi": (
        "cách", "tốt", "nhất", "cho", "trò", "chơi", "cài", "đặt", "hướng",
        "dẫn",
    ),
}

_LATIN_DIACRITICS: Dict[str, str] = {
    "tr": "çğıöşü",
    "es": "ñáéíóú¿¡",
    "de": "ßäöü",
    "fr": "àâçéèêëîïôùûüÿœ",
    "pt": "ãõáâçéêíóôú",
    "it": "àèéìòù",
    "pl": "ąćęłńóśźż",
    "vi": "ăâđêôơư",
    "nl": "ëïé",
}

# Game terms that must survive normalization/translation untouched.
GAMING_TERMS: List[str] = [
    "L3+R3", "K/D", "FPS", "TPS", "DPS", "Meta", "FOV", "ADS", "DPI",
    "HP", "MP", "XP", "NPC", "PvP", "PvE", "AoE", "Cooldown", "CC",
    "DLC", "MMORPG", "MMO", "MOBA", "RPG", "BR", "GG", "ELO", "MMR",
    "SMG", "LMG", "DMR", "AR", "HUD", "QTE", "BiS", "Nerf", "Buff",
    "L1", "L2", "R1", "R2", "L3", "R3", "L4", "R4",
]

_TERM_PATTERN = re.compile(
    r"(?<![A-Za-z0-9])(" + "|".join(re.escape(term) for term in sorted(GAMING_TERMS, key=len, reverse=True)) + r")(?![A-Za-z0-9])",
    re.IGNORECASE,
)

TRANSLATE_SYSTEM = prompt_for("game_sub")


def detect_language(text: str) -> str:
    """Detect the user's language from script, diacritics and stopwords."""
    raw = (text or "").strip()
    if not raw:
        return "en"

    if _SCRIPT_PATTERNS["arabic"].search(raw):
        if _PERSIAN_LETTERS.search(raw):
            return "fa"
        low = collapse(raw).lower()
        if any(word in low for word in _PERSIAN_WORDS):
            return "fa"
        return "ar"
    if _SCRIPT_PATTERNS["hebrew"].search(raw):
        return "he"
    if _SCRIPT_PATTERNS["cyrillic"].search(raw):
        return "uk" if _UKRAINIAN_LETTERS.search(raw) else "ru"
    if _SCRIPT_PATTERNS["devanagari"].search(raw):
        return "hi"
    if _SCRIPT_PATTERNS["thai"].search(raw):
        return "th"
    if _SCRIPT_PATTERNS["hangul"].search(raw):
        return "ko"
    if _SCRIPT_PATTERNS["hiragana"].search(raw) or _SCRIPT_PATTERNS["katakana"].search(raw):
        return "ja"
    if _SCRIPT_PATTERNS["cjk"].search(raw):
        return "zh"

    low = " " + re.sub(r"[^\w\s'’-]", " ", collapse(raw).lower()) + " "
    scores: Dict[str, float] = {}
    for lang, words in _LATIN_HINTS.items():
        hits = sum(1 for word in words if f" {word} " in low)
        scores[lang] = float(hits)
    for lang, chars in _LATIN_DIACRITICS.items():
        if any(ch in low for ch in chars):
            scores[lang] = scores.get(lang, 0.0) + 2.0

    best_lang = max(scores, key=lambda key: scores[key]) if scores else "en"
    if scores.get(best_lang, 0.0) < 1.0:
        return "en"
    return best_lang


def mask_terms(text: str, extra: Optional[List[str]] = None) -> Tuple[str, Dict[str, str]]:
    """Replace gaming terms with placeholders so translations keep them intact.

    ``extra`` holds whole phrases that must come back exactly as written, such
    as the game title the player asked about ("Elden Ring", "Counter-Strike 2"):
    a translator that never sees that title cannot rename it to another game.
    """
    mapping: Dict[str, str] = {}

    def _replace(match: re.Match) -> str:
        token = f"[[K{len(mapping)}]]"
        mapping[token] = match.group(0)
        return token

    working = text or ""
    phrases = [str(item).strip() for item in (extra or []) if str(item or "").strip()]
    phrases = sorted({p for p in phrases if len(p) >= 2}, key=len, reverse=True)
    if phrases:
        extra_pattern = re.compile("|".join(re.escape(p) for p in phrases), re.IGNORECASE)
        working = extra_pattern.sub(_replace, working)
    masked = _TERM_PATTERN.sub(_replace, working)
    return masked, mapping


def unmask_terms(text: str, mapping: Dict[str, str]) -> str:
    """Restore placeholders produced by :func:`mask_terms`.

    A translator sometimes drops one of the two brackets around a placeholder
    ("[K2]]"), so one or two brackets on each side are accepted.
    """
    restored = text or ""
    for token, original in mapping.items():
        index = token.strip("[]").lstrip("K")
        pattern = re.compile(r"\[{1,2}\s*[Kk]?\s*" + re.escape(index) + r"\s*\]{1,2}")
        restored = pattern.sub(lambda _m, value=original: value, restored)
    return restored


def _dt_lang(code: str) -> str:
    return _DT_CODES.get((code or "en").lower(), (code or "en"))


def _web_lang(code: str) -> str:
    """Public translation APIs use plain ISO codes (zh, fa, ar, es …)."""
    code = (code or "en").lower()
    if code in ("zh-cn", "zh-tw", "zh-hans", "zh-hant"):
        return "zh"
    if code == "iw":
        return "he"
    return code


def _language_label(code: str) -> str:
    """A human-readable language name for a specialist prompt."""
    key = _web_lang(code)
    return LANGUAGE_NAMES.get(key, LANGUAGE_NAMES.get(str(code or "").lower(), code))


def _line_prompt(masked: str, target: str, source: str) -> str:
    return (
        f"Target language: {_language_label(target)}\n"
        f"Source language: {_language_label(source)}\n\n"
        f"Text to translate:\n{masked}"
    )


async def _bridge_translate_line(
    masked: str,
    target: str,
    source: str,
    router: BridgeRouter,
    section: str = "game_sub",
    timeout: float = 12.0,
) -> str:
    """One line through the model bridge with that section's specialist training."""
    raw = await router.chat(
        [
            {"role": "system", "content": prompt_for(section, "game_sub")},
            {"role": "user", "content": _line_prompt(masked, target, source)},
        ],
        temperature=0.1,
        max_tokens=max(400, min(4000, len(masked))),
        timeout=timeout,
    )
    return (raw or "").strip()


async def _bridge_translate_strings(
    values: List[str],
    target: str,
    router: BridgeRouter,
    section: str = "game_sub_interface",
) -> List[str]:
    """A batch of interface strings as one JSON array through the bridge."""
    out: List[str] = []
    system = prompt_for(section, "game_sub_interface")
    for start in range(0, len(values), 40):
        batch = values[start : start + 40]
        if not any(item.strip() for item in batch):
            out.extend(batch)
            continue
        prompt = (
            f"Target language: {_language_label(target)}\n"
            f"This JSON array contains {len(batch)} strings. Translate every string "
            f"into the target language and return ONE JSON array with exactly "
            f"{len(batch)} strings in the same order. Keep placeholders unchanged. "
            "Output only the JSON array.\n\n"
            + json.dumps(batch, ensure_ascii=False)
        )
        raw = await router.chat(
            [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
            temperature=0.1,
            max_tokens=max(600, min(4000, 120 * len(batch))),
            timeout=20.0,
        )
        parsed = extract_json(raw)
        if not isinstance(parsed, list) or len(parsed) != len(batch):
            raise ValueError("length")
        out.extend(collapse(str(item)) for item in parsed)
    return out


def _lingva_sync(text: str, target: str, source: str) -> str:
    errors: List[str] = []
    for host in _LINGVA_HOSTS:
        try:
            response = httpx.get(
                f"https://{host}/api/v1/{_web_lang(source)}/{_web_lang(target)}/{quote(text, safe='')}",
                headers=_WEB_HEADERS,
                timeout=3.0,
                follow_redirects=True,
            )
            response.raise_for_status()
            translated = str((response.json() or {}).get("translation") or "").strip()
            if translated:
                return translated
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{host}: {type(exc).__name__}: {exc}")
    raise RuntimeError("lingva: " + "; ".join(errors))


def _libretranslate_sync(text: str, target: str, source: str) -> str:
    """Self-hosted / free LibreTranslate (no key when API keys are disabled)."""
    if not _LIBRETRANSLATE_URL:
        raise RuntimeError("libretranslate: AIGAMERIA_LIBRETRANSLATE_URL is not set")
    response = httpx.post(
        f"{_LIBRETRANSLATE_URL.rstrip('/')}/translate",
        json={
            "q": text,
            "source": _web_lang(source),
            "target": _web_lang(target),
            "format": "text",
        },
        headers=_WEB_HEADERS,
        timeout=3.0,
        follow_redirects=True,
    )
    response.raise_for_status()
    translated = str((response.json() or {}).get("translatedText") or "").strip()
    if not translated:
        raise RuntimeError("libretranslate: empty translation")
    return translated


def _parse_gtranslate(payload: object) -> str:
    if not isinstance(payload, list) or not payload or not isinstance(payload[0], list):
        raise RuntimeError("gtranslate: unexpected payload")
    pieces = [
        str(part[0])
        for part in payload[0]
        if isinstance(part, list) and part and part[0]
    ]
    translated = "".join(pieces).strip()
    if not translated:
        raise RuntimeError("gtranslate: empty translation")
    return translated


def _site_translate_sync(text: str, target: str, source: str) -> str:
    """The site's own /translate route (Nginx → Google), proven fast on the node."""
    response = httpx.get(
        "https://aigameria.com/translate/translate_a/single",
        params={
            "client": "gtx",
            "sl": _web_lang(source),
            "tl": _web_lang(target),
            "dt": "t",
            "q": text,
        },
        headers=_WEB_HEADERS,
        timeout=max(_TRANSLATE_TIMEOUT, 8.0),
        follow_redirects=True,
    )
    response.raise_for_status()
    return _parse_gtranslate(response.json())


def _gtranslate_sync(text: str, target: str, source: str) -> str:
    """Keyless Google web endpoint (the one browser extensions use, no API key)."""
    response = httpx.get(
        "https://translate.googleapis.com/translate_a/single",
        params={
            "client": "gtx",
            "sl": _web_lang(source),
            "tl": _web_lang(target),
            "dt": "t",
            "q": text,
        },
        headers=_WEB_HEADERS,
        timeout=_TRANSLATE_TIMEOUT,
        follow_redirects=True,
    )
    response.raise_for_status()
    return _parse_gtranslate(response.json())


def _simplytranslate_sync(text: str, target: str, source: str) -> str:
    response = httpx.get(
        "https://simplytranslate.org/api/translate/",
        params={
            "engine": "google",
            "from": _web_lang(source),
            "to": _web_lang(target),
            "text": text,
        },
        headers=_WEB_HEADERS,
        timeout=_TRANSLATE_TIMEOUT,
        follow_redirects=True,
    )
    response.raise_for_status()
    translated = str((response.json() or {}).get("translated-text") or "").strip()
    if not translated:
        raise RuntimeError("simplytranslate: empty translation")
    return translated


def _argos_sync(text: str, target: str, source: str) -> str:
    response = httpx.post(
        "https://translate.argosopentech.com/translate",
        json={
            "q": text,
            "source": _web_lang(source),
            "target": _web_lang(target),
            "format": "text",
        },
        headers=_WEB_HEADERS,
        timeout=_TRANSLATE_TIMEOUT,
        follow_redirects=True,
    )
    response.raise_for_status()
    translated = str((response.json() or {}).get("translatedText") or "").strip()
    if not translated:
        raise RuntimeError("argos: empty translation")
    return translated


def _pollinations_short_sync(text: str, target: str, source: str) -> str:
    """Very short GET prompts: the only free endpoint that answered from the host.

    Long prompts 404 on the path-based API, so each chunk stays under ~600
    characters and the request URL under the gateway limit.
    """
    language = LANGUAGE_NAMES.get(target, target)
    prompt = (
        f"Translate the following {LANGUAGE_NAMES.get(source, source)} text into "
        f"{language}. Output only the translation, keep names and button labels: "
        f"{text}"
    )
    response = httpx.get(
        f"https://text.pollinations.ai/{quote(prompt, safe='')}",
        params={"model": "openai", "private": "true"},
        headers=_WEB_HEADERS,
        timeout=_TRANSLATE_TIMEOUT,
        follow_redirects=True,
    )
    response.raise_for_status()
    translated = (response.text or "").strip()
    if not translated or len(translated) > len(prompt) * 4:
        raise RuntimeError("pollinations short: unusable response")
    return translated


def _keyless_translate_sync(text: str, target: str, source: str = "en") -> str:
    """Translate through keyless public APIs, chunked on sentence boundaries."""
    if not (text or "").strip() or _web_lang(target) == _web_lang(source):
        return text
    engines = (
        ("site-translate", _site_translate_sync, 1500),
        ("gtranslate", _gtranslate_sync, 1500),
        ("libretranslate", _libretranslate_sync, 1500),
        ("simplytranslate", _simplytranslate_sync, 1500),
        ("argos", _argos_sync, 1500),
        ("lingva", _lingva_sync, 800),
        ("pollinations-short", _pollinations_short_sync, 520),
    )
    errors: List[str] = []
    for name, engine, chunk_limit in engines:
        try:
            parts = [
                engine(chunk, target, source)
                for chunk in _chunk_text(text, limit=chunk_limit)
            ]
            if all(part.strip() for part in parts):
                return "".join(parts)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{name}: {type(exc).__name__}: {exc}")
            from .diagnostics import record

            record("translate.engine", f"{name}: {type(exc).__name__}: {str(exc)[:160]}")
    raise RuntimeError("keyless translation failed: " + "; ".join(errors))


def _chunk_text(text: str, limit: int = 4500) -> List[str]:
    """Split long text on sentence/line boundaries for the free translator."""
    chunks: List[str] = []
    remaining = text or ""
    while len(remaining) > limit:
        window = remaining[:limit]
        cut = max(
            window.rfind("\n"),
            window.rfind(". "),
            window.rfind("! "),
            window.rfind("? "),
        )
        if cut < limit // 2:
            cut = window.rfind(" ")
        if cut < limit // 4:
            cut = limit
        chunks.append(remaining[: cut + 1])
        remaining = remaining[cut + 1 :]
    if remaining:
        chunks.append(remaining)
    return chunks


def _translate_with_engine(
    engine: object,
    text: str,
    target: str,
    source: str,
    limit: int,
) -> str:
    parts: List[str] = []
    attempt = 0
    while True:
        try:
            for chunk in _chunk_text(text, limit=limit):
                translator = engine(  # type: ignore[operator]
                    source=_dt_lang(source),
                    target=_dt_lang(target),
                )
                translated = translator.translate(chunk)
                if translated is None:
                    raise RuntimeError("engine returned no text")
                parts.append(str(translated))
            return "".join(parts)
        except Exception as exc:  # noqa: BLE001
            retry = attempt == 0 and (
                "TooManyRequests" in type(exc).__name__
                or "TooManyRequests" in str(exc)
                or "429" in str(exc)
            )
            if not retry:
                raise
            # Google allows 5 requests/second; wait out the window once.
            time.sleep(1.2)
            parts = []
            attempt = 1


def _deep_translate_sync(text: str, target: str, source: str = "auto") -> str:
    """Blocking keyless translation through the free deep-translator chain."""
    if not (text or "").strip():
        return text
    engines = _engines()
    if not engines:
        raise RuntimeError("deep-translator is not installed")
    errors: List[str] = []
    for name, engine in engines:
        try:
            return _translate_with_engine(
                engine,
                text,
                target,
                source,
                _ENGINE_CHUNK_LIMITS.get(name, 4500),
            )
        except Exception as exc:  # noqa: BLE001 - a throttled engine falls through
            errors.append(f"{name}: {type(exc).__name__}: {exc}")
            log.info("deep-translator engine %s failed: %s", name, exc)
    raise RuntimeError("all deep-translator engines failed: " + "; ".join(errors))


async def _deep_translate(text: str, target: str, source: str = "auto") -> str:
    """Async wrapper with a hard timeout around the free translator."""
    return await asyncio.wait_for(
        asyncio.to_thread(_deep_translate_sync, text, target, source),
        timeout=_TRANSLATE_TIMEOUT,
    )


# A symbol a translator keeps as it is: the entries of one answer bundle are
# separated by it, so every field comes back to the field it belongs to even
# when the translator merges lines.
BUNDLE_SEPARATOR = "\u241f"


def split_translated_bundle(text: str, count: int) -> Optional[List[str]]:
    """Split a translated bundle back into its fields, or None if unclear."""
    raw = text or ""
    for separator in (BUNDLE_SEPARATOR, "|||"):
        if separator in raw:
            parts = [collapse(part) for part in raw.split(separator)]
            parts = [part for part in parts if part]
            if len(parts) == count:
                return parts
    lines = [collapse(line) for line in raw.splitlines()]
    lines = [line for line in lines if line]
    if len(lines) == count:
        return lines
    return None


# Words a sentence starts with that are not names: a proper-noun keeper skips
# them so ordinary verbs stay translated.
_ENGLISH_PROMPT_WORDS = frozenset(
    """
    use the and for with your this that from into when then each every most many
    some other another same best good great high low new old first second third
    final last next more less open set keep move stay bring after before during
    avoid focus learn apply start watch choose follow play check note add equip
    find make wait hold press never always only also these those what which where
    while because since once both are was were will can not you they their them
    its his her our out off take pick build test change heal break block dodge
    roll attack run fire buy spend swap try read ask see look get go move
    lower raise increase reduce higher small large ensure confirm verify
    prioritize expect remember consider practice aim equip
    """.split()
)

# Terms a literal machine translation gets wrong in a game guide; the gamer's
# word is put back when the model bridge could not write the answer itself.
_PERSIAN_FIXES = (
    ("ضربدر", "کراس‌هیر"),
    ("چهارراه", "کراس‌هیر"),
    ("تلاقی", "کراس‌هیر"),
    ("تلنگر", "فلیک"),
)


def keep_phrases(values: List[str], game: str = "") -> List[str]:
    """Names in the English answer that stay Latin in another language.

    Bosses, weapons, skills and the game's own title ("Malenia", "Waterfowl
    Dance", "Elden Ring") are masked before the machine translator sees them, so
    they come back spelled as players know them. Only a name inside a sentence
    is taken: a word a sentence starts with is usually an ordinary verb or
    adjective ("Open", "Adjust", "Calculate"), and masking those would leave
    English words in the translated answer.
    """
    found: set = set()
    for value in values or []:
        text = str(value or "")
        for match in re.finditer(
            r"\b[A-Z][A-Za-z'’-]{2,}(?:\s+[A-Z][A-Za-z'’-]{2,}){0,2}\b", text
        ):
            phrase = collapse(match.group(0))
            if len(phrase) < 4 or phrase.split()[0].lower() in _ENGLISH_PROMPT_WORDS:
                continue
            before = text[: match.start()].rstrip()
            if not before:
                continue
            if not ((before[-1].isalpha() and before[-1].islower()) or before[-1] in ",;"):
                continue
            found.add(phrase)
    if game:
        found.add(collapse(game))
    return sorted(found, key=len, reverse=True)


def _fix_machine_terms(text: str, target: str) -> str:
    """Put the gamer's Persian word where a literal translation guessed wrong."""
    if not str(target or "").lower().startswith("fa"):
        return text
    fixed = text or ""
    for wrong, right in _PERSIAN_FIXES:
        if wrong in fixed and right not in fixed:
            fixed = fixed.replace(wrong, right)
    return fixed


def _translate_bundle_sync_deep(bundle: Dict[str, object], target: str) -> Dict[str, object]:
    """Translate every field of the bundle, a field per text, never merged.

    A field comes back as the field it was: nothing is parsed out of one long
    translated document, so a translator that merges lines or drops a symbol
    cannot move a step into a tip. Named terms are masked so they stay Latin.
    """
    from concurrent.futures import ThreadPoolExecutor

    entries: List[Tuple[str, int, str]] = [("summary", 0, str(bundle.get("summary") or ""))]
    entries.append(("topic", 0, str(bundle.get("topic") or "")))
    for key in ("steps", "loadout_or_settings", "pro_tips"):
        for index, item in enumerate(bundle.get(key) or []):
            entries.append((key, index, str(item)))
    entries = [entry for entry in entries if entry[2].strip()]
    if not entries:
        return dict(bundle)
    game = str(bundle.get("game") or "")
    values = [entry[2] for entry in entries]
    keep = keep_phrases(values, game)

    def translate_one(value: str) -> str:
        masked, mapping = mask_terms(value, extra=keep)
        try:
            translated = _keyless_translate_sync(masked, target, source="en")
        except Exception as exc:  # noqa: BLE001
            from .diagnostics import record

            record("translate.keyless", exc)
            translated = _deep_translate_sync(masked, target, source="en")
        restored = unmask_terms(collapse(translated), mapping)
        return _fix_machine_terms(restored, target)

    if len(values) == 1:
        parts = [translate_one(values[0])]
    else:
        with ThreadPoolExecutor(max_workers=3) as pool:
            parts = list(pool.map(translate_one, values))

    out = dict(bundle)
    for key in ("steps", "loadout_or_settings", "pro_tips"):
        out[key] = list(bundle.get(key) or [])
    for (key, index, _), line in zip(entries, parts):
        if key in ("summary", "topic"):
            out[key] = line
        else:
            out[key][index] = line
    out["language"] = target
    return out


async def translate_text(
    text: str,
    target: str,
    router: BridgeRouter,
    temperature: float = 0.1,
    section: str = "game_sub",
) -> str:
    """Translate free text, keeping built-in gaming terms untouched.

    Primary path: the Aigameria Petros API bridge with this section's specialist
    training. Fallback: free keyless engines, deep-translator and bridge pool.
    """
    if not (text or "").strip() or target == "en":
        return text

    masked, mapping = mask_terms(text)
    if getattr(router, "prefers_llm", False):
        try:
            raw = await _bridge_translate_line(masked, target, "en", router, section)
            result = unmask_terms(raw, mapping)
            if result.strip():
                return result
        except Exception as exc:  # noqa: BLE001
            log.warning("Petros translation failed (%s); trying keyless", exc)

    try:
        translated = await asyncio.wait_for(
            asyncio.to_thread(_keyless_translate_sync, masked, target, "en"),
            timeout=8.0,
        )
        result = unmask_terms(translated.strip(), mapping)
        if result.strip():
            return result
    except Exception as exc:  # noqa: BLE001
        log.warning("keyless translation failed (%s); trying deep-translator", exc)

    if _has_translators():
        try:
            translated = await _deep_translate(masked, target, source="en")
            return unmask_terms(translated.strip(), mapping)
        except Exception as exc:  # noqa: BLE001
            log.warning("deep-translator failed (%s); falling back to the bridge", exc)

    raw = await router.chat(
        [
            {"role": "system", "content": prompt_for(section, "game_sub")},
            {"role": "user", "content": _line_prompt(masked, target, "en")},
        ],
        temperature=temperature,
        max_tokens=max(400, min(4000, len(masked))),
        timeout=12.0,
    )
    return unmask_terms(raw.strip(), mapping)


INTERFACE_SYSTEM = prompt_for("game_sub_interface")


async def translate_strings(
    strings: List[str],
    target: str,
    router: BridgeRouter,
    section: str = "game_sub_interface",
) -> List[str]:
    """One interface language's words, in the order the English table holds them.

    Primary path: the Petros API bridge with the Game Sub interface specialist,
    in JSON batches. Fallback: the keyless chain eight at a time, then the bridge
    for any string left over; when an answer comes back short, the whole answer
    is refused so the page keeps English and says so on its ready screen.
    """
    values = [str(item or "") for item in strings]
    if not values:
        return []
    tgt = (target or "").strip().lower()[:12]
    if not tgt:
        raise ValueError("target")
    if tgt == "en":
        return values

    masked = [mask_terms(item) for item in values]

    if getattr(router, "prefers_llm", False):
        try:
            translated = await _bridge_translate_strings(
                [item[0] for item in masked], tgt, router, section
            )
            words = [
                unmask_terms(collapse(item), masked[index][1])
                for index, item in enumerate(translated)
            ]
            if len(words) == len(values) and all(
                (word or not values[index].strip()) for index, word in enumerate(words)
            ):
                return [str(word or "") for word in words]
        except Exception as exc:  # noqa: BLE001
            log.warning("Petros interface translation failed (%s); trying keyless", exc)

    gate = asyncio.Semaphore(8)

    async def one(text: str, mapping: Dict[str, str]) -> Optional[str]:
        if not text.strip():
            return ""
        async with gate:
            try:
                translated = await asyncio.wait_for(
                    asyncio.to_thread(_keyless_translate_sync, text, tgt, "en"),
                    timeout=12.0,
                )
            except Exception as exc:  # noqa: BLE001
                log.warning("keyless interface word failed (%s); asking the bridge", exc)
                return None
        word = unmask_terms(collapse(translated), mapping)
        return word or None

    out: List[Optional[str]] = list(
        await asyncio.gather(*(one(text, mapping) for text, mapping in masked))
    )

    missing = [index for index, word in enumerate(out) if word is None]
    for start in range(0, len(missing), 20):
        group = missing[start : start + 20]
        batch = [masked[index][0] for index in group]
        prompt = (
            f"Target language: {_language_label(tgt)}\n"
            f"This JSON array contains {len(batch)} interface strings. Translate "
            f"every string into the target language and return ONE JSON array "
            f"with exactly {len(batch)} strings in the same order. Keep "
            "placeholders like {n}, {total}, {name} and {ms} unchanged. Output "
            "only the JSON array.\n\n"
            + json.dumps(batch, ensure_ascii=False)
        )
        raw = await router.chat(
            [
                {"role": "system", "content": prompt_for(section, "game_sub_interface")},
                {"role": "user", "content": prompt},
            ],
            temperature=0.1,
            max_tokens=1200,
            timeout=20.0,
        )
        parsed = extract_json(raw)
        if not isinstance(parsed, list) or len(parsed) != len(group):
            raise ValueError("length")
        for index, translated in zip(group, parsed):
            mapping = masked[index][1]
            word = unmask_terms(collapse(str(translated)), mapping)
            out[index] = word or None

    if any(word is None for word in out):
        raise ValueError("length")
    return [str(word) for word in out]


async def translate_line(
    text: str,
    target: str,
    router: BridgeRouter,
    source: str = "en",
    section: str = "game_sub",
) -> Dict[str, object]:
    """One subtitle line in, one translated line out, with the engine's name.

    The line first goes to the Aigameria Petros API bridge with the specialist
    training of the page that asked (Game Sub, hub search or the account panel),
    carrying the source language the OCR engine actually read (never assumed to
    be English). Fallbacks: the free keyless endpoints, deep-translator and the
    bridge pool. `engine` is always the backend's own name — the line the Game
    Sub screen shows is "Aigameria backend", never the name of a public site it
    happened to fall back to.
    """
    said = (text or "").strip()
    if not said:
        return {"ok": False, "text": "", "engine": "", "reason": "empty"}
    src = (source or "auto").strip().lower()[:12] or "auto"
    if src == "auto":
        src = detect_language(said) or "en"
    tgt = (target or "").strip().lower()[:12]
    if not tgt:
        return {"ok": False, "text": "", "engine": "", "reason": "target"}
    if _web_lang(src) == _web_lang(tgt):
        return {"ok": True, "text": said, "engine": "aigameria"}

    masked, mapping = mask_terms(said)
    tried_bridge = False
    if getattr(router, "prefers_llm", False):
        tried_bridge = True
        try:
            raw = await _bridge_translate_line(masked, tgt, src, router, section)
            result = unmask_terms(raw, mapping)
            if result:
                return {"ok": True, "text": result, "engine": "aigameria"}
        except Exception as exc:  # noqa: BLE001
            log.warning("Petros line translation failed (%s); trying keyless", exc)

    try:
        translated = await asyncio.wait_for(
            asyncio.to_thread(_keyless_translate_sync, masked, tgt, src),
            timeout=8.0,
        )
        result = unmask_terms(translated.strip(), mapping)
        if result:
            return {"ok": True, "text": result, "engine": "aigameria"}
    except Exception as exc:  # noqa: BLE001
        log.warning("keyless line translation failed (%s); trying deep-translator", exc)

    if _has_translators():
        try:
            translated = await _deep_translate(masked, tgt, source=src)
            result = unmask_terms(translated.strip(), mapping)
            if result:
                return {"ok": True, "text": result, "engine": "aigameria"}
        except Exception as exc:  # noqa: BLE001
            log.warning("deep-translator line failed (%s); falling back to the bridge", exc)

    if tried_bridge:
        return {"ok": False, "text": "", "engine": "", "reason": "translate"}
    try:
        raw = await _bridge_translate_line(masked, tgt, src, router, section)
        result = unmask_terms(raw, mapping)
        if result:
            return {"ok": True, "text": result, "engine": "aigameria"}
    except Exception as exc:  # noqa: BLE001
        log.warning("bridge line translation failed (%s)", exc)
    return {"ok": False, "text": "", "engine": "", "reason": "translate"}


async def normalize_question(
    question: str,
    lang: str,
    router: BridgeRouter,
    game: str = "",
) -> str:
    """Normalize the user's question to English so cache hits are shared.

    When the game is known (declared on the request or named in the question),
    it travels into the prompt and the mask: the English question must name it
    exactly as the web writes it, never another game the translator guessed.
    """
    text = collapse(question)
    if not text:
        return ""
    if lang == "en":
        return text

    game = collapse(game or "")
    game_line = (
        f"The game is: {game}. Write that exact title, spelled exactly like that "
        "(the question may name it in another language or script).\n"
        if game
        else ""
    )
    # The keyless translator comes first: it is fast and it turns "مالنیا" in
    # "الدن رینگ" into "Malenia in Elden Ring", while a model asked to
    # "rewrite" the question paraphrases the name away ("Malne", "best way to
    # beat"). The model bridge is kept for the cases where it fails.
    masked, mapping = mask_terms(text, extra=[game] if game else None)
    try:
        translated = await asyncio.wait_for(
            asyncio.to_thread(_keyless_translate_sync, masked, "en", lang),
            timeout=8.0,
        )
        normalized = unmask_terms(collapse(translated), mapping)
        if len(normalized) >= 2:
            return normalized
    except Exception as exc:  # noqa: BLE001
        log.warning("keyless normalization failed (%s); trying deep-translator", exc)

    if _has_translators():
        try:
            masked, mapping = mask_terms(text, extra=[game] if game else None)
            translated = await _deep_translate(masked, "en", source=lang)
            normalized = unmask_terms(collapse(translated), mapping)
            if len(normalized) >= 2:
                return normalized
        except Exception as exc:  # noqa: BLE001
            log.warning("deep-translator normalization failed (%s); trying the bridge", exc)

    if getattr(router, "prefers_llm", False):
        masked, mapping = mask_terms(text, extra=[game] if game else None)
        prompt = (
            "Rewrite this video-game question in natural English. "
            "Keep game titles, boss names, button names and stat abbreviations "
            "unchanged. Return only the rewritten English question.\n\n"
            f"{game_line}{masked}"
        )
        try:
            raw = await router.chat(
                [
                    {"role": "system", "content": prompt_for("search_query")},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.0,
                max_tokens=200,
                timeout=8.0,
            )
            normalized = unmask_terms(collapse(raw), mapping)
            if len(normalized) >= 2:
                return normalized
        except Exception as exc:  # noqa: BLE001
            log.warning("Petros query normalization failed (%s); using the question", exc)

    return text


BUNDLE_SYSTEM = prompt_for("answer_localization")


async def _translate_bundle_bridge(
    bundle: dict,
    target: str,
    router: BridgeRouter,
    section: str = "answer_localization",
) -> dict:
    entries: List[Tuple[str, int, str]] = [("summary", 0, str(bundle.get("summary") or ""))]
    entries.append(("topic", 0, str(bundle.get("topic") or "")))
    for key in ("steps", "loadout_or_settings", "pro_tips"):
        for index, item in enumerate(bundle.get(key) or []):
            entries.append((key, index, str(item)))
    entries = [entry for entry in entries if entry[2].strip()]
    if not entries:
        raise ValueError("nothing to translate")
    values = [entry[2] for entry in entries]

    masked_json, mapping = mask_terms(
        json.dumps(values, ensure_ascii=False),
        extra=[str(bundle.get("game") or "")],
    )
    prompt = (
        f"Target language: {_language_label(target)}\n"
        f"This JSON array contains {len(values)} strings. Translate every string "
        f"into the target language and return ONE JSON array with exactly "
        f"{len(values)} strings in the same order. Keep game titles, button names "
        "and stat abbreviations (L1, R2, FPS, DPS, FOV, ADS, DPI) in Latin "
        "characters. Keep [[K...]] placeholders unchanged. Output only the JSON "
        f"array.\n\n{masked_json}"
    )
    raw = await router.chat(
        [
            {"role": "system", "content": prompt_for(section, "answer_localization")},
            {"role": "user", "content": prompt},
        ],
        temperature=0.1,
        max_tokens=2400,
        timeout=12.0,
    )
    parsed = extract_json(unmask_terms(raw, mapping))
    if not isinstance(parsed, list) or len(parsed) != len(values):
        raise ValueError(
            "expected "
            f"{len(values)} translated strings, got "
            f"{len(parsed) if isinstance(parsed, list) else type(parsed).__name__}"
        )

    out = dict(bundle)
    for key in ("steps", "loadout_or_settings", "pro_tips"):
        out[key] = list(bundle.get(key) or [])
    for entry, value in zip(entries, (collapse(str(item)) for item in parsed)):
        key, index, _ = entry
        if key in ("summary", "topic"):
            if value:
                out[key] = value
        elif value:
            out[key][index] = value
    out["language"] = target
    out["game"] = bundle.get("game", "")
    out["sources"] = list(bundle.get("sources", []) or [])
    return out


async def translate_bundle(bundle: dict, target: str, router: BridgeRouter) -> dict:
    """Translate every field of an English answer bundle into ``target``.

    Order: the fast keyless translator first, field by field (it returns in a
    few seconds with fluent full sentences and keeps the names), then the model
    bridge with the answer-localization specialist, then English as the honest
    fallback.
    """
    if target == "en":
        result = dict(bundle)
        result["language"] = "en"
        return result

    from .diagnostics import record

    if _has_translators():
        try:
            return await asyncio.wait_for(
                asyncio.to_thread(_translate_bundle_sync_deep, bundle, target),
                timeout=14.0,
            )
        except Exception as exc:  # noqa: BLE001
            log.warning("keyless bundle translation failed (%s); using the model", exc)
            record("translate.deep", exc)

    if getattr(router, "prefers_llm", False):
        try:
            return await asyncio.wait_for(
                _translate_bundle_bridge(bundle, target, router),
                timeout=8.0,
            )
        except Exception as exc:  # noqa: BLE001
            log.warning("model bundle translation failed (%s); keeping English", exc)
            record("translate.bridge", exc)

    result = dict(bundle)
    result["language"] = "en"
    return result
