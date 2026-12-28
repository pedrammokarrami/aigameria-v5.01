from __future__ import annotations

import asyncio
import logging
import re
import time
from typing import Any, Dict, List, Optional

from .adk_agent import GamingAgent
from .cache import ResponseCache, digest
from .config import Settings
from .deep_search import DeepSearch
from .router import BridgeRouter
from .schemas import AskRequest, AskResponse, GameAnswer, Source
from .singleflight import SingleFlight
from .speech import speech_plan
from .smalltalk import greeting_reply
from .translator import detect_language, normalize_question, translate_bundle
from .utils import as_string_list, collapse

log = logging.getLogger(__name__)

TOPIC_RULES = [
    (("sensitivity", "dpi", "edpi", "ads", "aim"), "sensitivity and aim settings"),
    (("fov", "graphics", "resolution", "settings", "config"), "best settings"),
    (("build", "loadout", "gear", "runes", "talents", "weapon", "class"), "build and loadout"),
    (("patch", "update", "nerf", "buff", "season", "meta", "tier list"), "patch notes and meta"),
    (("boss", "raid", "dungeon"), "boss guide"),
    (("quest", "walkthrough", "chapter", "mission", "campaign", "story"), "walkthrough"),
    (("counter", "beat", "defeat", "kill", "weakness"), "counters and strategy"),
    (("xp", "leveling", "progression", "farm"), "progression"),
    (("controls", "button", "keybind"), "controls"),
]

# The games the coach is asked about most, so a question names its game the way
# the web does even when the player writes it differently. A longer name wins,
# so "Warzone" never answers for "Call of Duty Warzone".
KNOWN_GAMES = (
    "Call of Duty Warzone",
    "Call of Duty",
    "Warzone",
    "Counter-Strike 2",
    "CS2",
    "CS:GO",
    "Valorant",
    "Overwatch 2",
    "Apex Legends",
    "Fortnite",
    "Dota 2",
    "League of Legends",
    "Teamfight Tactics",
    "Rocket League",
    "Rainbow Six Siege",
    "Escape from Tarkov",
    "Helldivers 2",
    "Destiny 2",
    "Marvel Rivals",
    "Genshin Impact",
    "Baldur's Gate 3",
    "Cyberpunk 2077",
    "Elden Ring",
    "Dark Souls",
    "Sekiro",
    "Bloodborne",
    "God of War",
    "Assassin's Creed",
    "Hollow Knight",
    "Stardew Valley",
    "Terraria",
    "Minecraft",
    "Among Us",
    "Roblox",
    "Free Fire",
    "Mobile Legends",
    "Clash Royale",
    "Clash of Clans",
    "Hearthstone",
    "Age of Empires",
    "Civilization",
    "Total War",
    "Street Fighter 6",
    "Tekken 8",
    "Mortal Kombat 1",
    "Gran Turismo 7",
    "NBA 2K",
    "EA Sports FC",
    "FC 26",
    "FC 27",
    "FIFA",
    "PUBG",
    "Rust",
    "GTA",
)

HEADINGS: Dict[str, Dict[str, str]] = {
    "en": {"summary": "Summary", "steps": "Step-by-step", "loadout": "Build, loadout & settings", "tips": "Pro tips", "sources": "Sources"},
    "fa": {"summary": "خلاصه", "steps": "راهنمای گام‌به‌گام", "loadout": "بیلد، لوداوت و تنظیمات", "tips": "نکات حرفه‌ای", "sources": "منابع"},
    "ar": {"summary": "الملخص", "steps": "الخطوات", "loadout": "البناء والإعدادات", "tips": "نصائح احترافية", "sources": "المصادر"},
    "es": {"summary": "Resumen", "steps": "Paso a paso", "loadout": "Build, loadout y ajustes", "tips": "Consejos pro", "sources": "Fuentes"},
    "fr": {"summary": "Résumé", "steps": "Étape par étape", "loadout": "Build, équipement et réglages", "tips": "Conseils pro", "sources": "Sources"},
    "de": {"summary": "Zusammenfassung", "steps": "Schritt für Schritt", "loadout": "Build, Loadout & Einstellungen", "tips": "Pro-Tipps", "sources": "Quellen"},
    "ru": {"summary": "Кратко", "steps": "Пошагово", "loadout": "Билд, лодаут и настройки", "tips": "Советы про", "sources": "Источники"},
    "tr": {"summary": "Özet", "steps": "Adım adım", "loadout": "Build, loadout ve ayarlar", "tips": "Pro ipuçları", "sources": "Kaynaklar"},
    "pt": {"summary": "Resumo", "steps": "Passo a passo", "loadout": "Build, loadout e ajustes", "tips": "Dicas pro", "sources": "Fontes"},
    "it": {"summary": "Riepilogo", "steps": "Passo dopo passo", "loadout": "Build, loadout e impostazioni", "tips": "Consigli pro", "sources": "Fonti"},
    "zh": {"summary": "摘要", "steps": "分步指南", "loadout": "配装与设置", "tips": "高手技巧", "sources": "来源"},
    "ja": {"summary": "概要", "steps": "手順", "loadout": "ビルドと設定", "tips": "プロのコツ", "sources": "出典"},
    "ko": {"summary": "요약", "steps": "단계별", "loadout": "빌드와 설정", "tips": "프로 팁", "sources": "출처"},
    "hi": {"summary": "सारांश", "steps": "चरण-दर-चरण", "loadout": "बिल्ड और सेटिंग्स", "tips": "प्रो टिप्स", "sources": "स्रोत"},
}


# Game names as players write them in their own language and script, mapped to
# the exact title the web writes. A declared game always wins over these.
GAME_ALIASES: Dict[str, str] = {
    "الدن رینگ": "Elden Ring",
    "الدن رينغ": "Elden Ring",
    "الدر رینگ": "Elden Ring",
    "الدرين رينغ": "Elden Ring",
    "إلدن رينغ": "Elden Ring",
    "دارک سولز": "Dark Souls",
    "دارك سولز": "Dark Souls",
    "بلادبورن": "Bloodborne",
    "سکیرو": "Sekiro",
    "سيكيرو": "Sekiro",
    "والورانت": "Valorant",
    "فالورانت": "Valorant",
    "فالورنت": "Valorant",
    "ولورانت": "Valorant",
    "کانتر استرایک": "Counter-Strike 2",
    "كانتر استرايك": "Counter-Strike 2",
    "کالاف دیوتی": "Call of Duty",
    "كول أوف ديوتي": "Call of Duty",
    "كال اوف ديوتي": "Call of Duty",
    "وارزون": "Warzone",
    "وورزون": "Warzone",
    "فورتنایت": "Fortnite",
    "فورتنايت": "Fortnite",
    "ماینکرفت": "Minecraft",
    "ماين كرافت": "Minecraft",
    "ماينكرافت": "Minecraft",
    "اپکس لجندز": "Apex Legends",
    "ایپکس لجندز": "Apex Legends",
    "أبيكس ليجندز": "Apex Legends",
    "دوتا ۲": "Dota 2",
    "دوتا 2": "Dota 2",
    "لیگ آو لجندز": "League of Legends",
    "ليگ آو لجندز": "League of Legends",
    "پابجی": "PUBG",
    "ببجي": "PUBG",
    "راکت لیگ": "Rocket League",
    "رینبو سیکس": "Rainbow Six Siege",
    "رينبو سيكس": "Rainbow Six Siege",
    "هلدایورز ۲": "Helldivers 2",
    "هلدایورز": "Helldivers 2",
    "دستینی ۲": "Destiny 2",
    "مارول ریوالز": "Marvel Rivals",
    "جنسین ایمپکت": "Genshin Impact",
    "جينشين": "Genshin Impact",
    "بالدرز گیت": "Baldur's Gate 3",
    "سایبرپانک": "Cyberpunk 2077",
    "گاد آو وار": "God of War",
    "هالو نایت": "Hollow Knight",
    "استاردو ولی": "Stardew Valley",
    "تراریا": "Terraria",
    "جی تی ای": "GTA",
    "جي تي ايه": "GTA",
    "فیفا": "FIFA",
    "کلش رویال": "Clash Royale",
    "کلش آو کلنز": "Clash of Clans",
    "هیرث استون": "Hearthstone",
    "اسکیپ فرام تارکوف": "Escape from Tarkov",
    "مورتال کامبت": "Mortal Kombat 1",
    "استریت فایتر": "Street Fighter 6",
}

# Arabic and Persian write some letters differently for the same name: fold them
# so "الدن رينغ" and "الدن رینگ" are the same game to the match.
_FOLD_LETTERS = str.maketrans(
    {
        "ي": "ی",
        "ك": "ک",
        "ة": "ه",
        "ۀ": "ه",
        "أ": "ا",
        "إ": "ا",
        "آ": "ا",
        "ٱ": "ا",
        "\u0640": "",
        "\u064b": "",
        "\u064c": "",
        "\u064d": "",
        "\u064e": "",
        "\u064f": "",
        "\u0650": "",
        "\u0651": "",
        "\u0652": "",
    }
)


def _fold_game_text(text: str) -> str:
    folded = (text or "").translate(_FOLD_LETTERS)
    # Arabic punctuation (؟ ، ؛) sits inside the Arabic block, so it is spaced
    # out before matching: "الدن رینغ؟" must still end at a word boundary.
    folded = re.sub(r"[،؛؟٪\"'`.,!?()\[\]{}:;ـ]", " ", folded)
    return collapse(folded).lower()


def apply_game_aliases(text: str) -> str:
    """Write the games a question names in their English titles.

    "فالورانت" and "الدن رینگ" become "Valorant" and "Elden Ring" before the
    question is translated, so a translator cannot turn them into other words.
    """
    out = collapse(text)
    for alias in sorted(GAME_ALIASES, key=len, reverse=True):
        canonical = GAME_ALIASES[alias]
        out = re.sub(re.escape(alias), lambda _m, name=canonical: name, out, flags=re.IGNORECASE)
    return collapse(out)


def guess_game(text: str) -> str:
    """The game a question names, as the web writes it, or nothing at all.

    A wrong game is worse than none: it sends the research to the wrong
    guides, so this only answers when the question really names a game.
    Persian, Arabic and other scripts name the games in their own letters, so
    those names are read through the alias table first.
    """
    cleaned = collapse(text)
    lowered = _fold_game_text(cleaned)
    for alias in sorted(GAME_ALIASES, key=len, reverse=True):
        folded = _fold_game_text(alias)
        if not folded:
            continue
        pattern = (
            r"(?<![\w\u0600-\u06FF])"
            + re.escape(folded)
            + r"(?![\w\u0600-\u06FF])"
        )
        if re.search(pattern, lowered):
            return GAME_ALIASES[alias]
    for name in sorted(KNOWN_GAMES, key=len, reverse=True):
        if name.lower() in lowered:
            return name
    quoted = re.findall(r"[\"'«“]([^\"'”»]{2,60})[\"'”»]", cleaned)
    if quoted:
        first = collapse(quoted[0])
        if 1 < len(first) <= 60:
            return first
    # "… in Cyberpunk" / "… for Helldivers 2": the tail after in/for/on is the game.
    tail = re.search(
        r"(?:^|\s)(?:in|for|on)\s+([A-Z][\w:'\-]*(?:\s+[A-Z0-9][\w:'\-]*){0,3})\s*[?!.]*$",
        cleaned,
    )
    if tail:
        candidate = collapse(tail.group(1))
        if 1 < len(candidate) <= 60:
            return candidate
    return ""


def guess_topic(text: str) -> str:
    low = collapse(text).lower()
    for keys, topic in TOPIC_RULES:
        if any(key in low for key in keys):
            return topic
    return ""


def _headings(lang: str) -> Dict[str, str]:
    return HEADINGS.get(lang, HEADINGS["en"])


# The photo the page sends with a question: a base64 data URL of the screen.
IMAGE_PREFIXES = ("data:image/jpeg", "data:image/jpg", "data:image/png", "data:image/webp")


def clean_image(raw: Optional[str]) -> str:
    """The photo that came with the question, or '' when what arrived is not a
    base64 image data URL."""
    text = str(raw or "").strip()
    if not text or not text.lower().startswith(IMAGE_PREFIXES):
        return ""
    if ";base64," not in text[:64]:
        return ""
    return text


def render_markdown(answer: Dict[str, Any]) -> str:
    """Render the structured answer as readable Markdown in its own language."""
    labels = _headings(str(answer.get("language") or "en"))
    lines: List[str] = []
    title_parts = [part for part in (answer.get("game"), answer.get("topic")) if part]
    lines.append("## " + (" — ".join(title_parts) if title_parts else "Aigameria guide"))
    if answer.get("summary"):
        lines += ["", f"### {labels['summary']}", "", str(answer["summary"])]
    steps = answer.get("steps") or []
    if steps:
        lines += ["", f"### {labels['steps']}", ""]
        lines += [f"{index}. {step}" for index, step in enumerate(steps, 1)]
    loadout = answer.get("loadout_or_settings") or []
    if loadout:
        lines += ["", f"### {labels['loadout']}", ""]
        lines += [f"- {item}" for item in loadout]
    tips = answer.get("pro_tips") or []
    if tips:
        lines += ["", f"### {labels['tips']}", ""]
        lines += [f"- {tip}" for tip in tips]
    sources = answer.get("sources") or []
    if sources:
        lines += ["", f"### {labels['sources']}", ""]
        for source in sources:
            url = str(source.get("url") or "")
            if not url.startswith("http"):
                continue
            title = str(source.get("title") or url)
            lines.append(f"- [{title}]({url})")
    return "\n".join(lines).strip()


class AigameriaPipeline:
    """Answer pipeline: language -> DeepSearch -> ADK agent -> localized answer."""

    def __init__(
        self,
        settings: Settings,
        router: BridgeRouter,
        search: DeepSearch,
        agent: GamingAgent,
        cache: ResponseCache,
        singleflight: SingleFlight,
    ) -> None:
        self.settings = settings
        self.router = router
        self.search = search
        self.agent = agent
        self.cache = cache
        self.singleflight = singleflight

    # -- public API ----------------------------------------------------
    async def ask(self, req: AskRequest) -> AskResponse:
        started = time.perf_counter()
        budget = max(15.0, self.settings.request_timeout - 3.0)
        deadline = started + budget
        question = collapse(req.question)
        image = clean_image(req.image)
        lang = (req.language or "").strip().lower() or detect_language(question)
        # The answer must still be written in the player's language: its
        # translation gets its own share of the budget, so the research stops
        # early instead of leaving the answer in English.
        reserve = 0.0 if lang == "en" else 22.0
        research_deadline = started + max(12.0, budget - reserve)
        # A photo is not a greeting: it is answered from what it shows.
        small = greeting_reply(question, lang) if not image else None
        if small is not None:
            # A greeting is not a question for the web: the coach answers it
            # itself, in the language it was said in, and asks for the game.
            answer, code = small
            structured = GameAnswer(summary=answer, language=code)
            return AskResponse(
                ok=True,
                cached=False,
                cache_tier="memory",
                elapsed_ms=int((time.perf_counter() - started) * 1000),
                answer_language=code,
                query_english=question,
                markdown=answer,
                structured=structured,
                speech=speech_plan(
                    structured.model_dump(),
                    question=question,
                    game=collapse(req.game or ""),
                    language=code,
                ),
            )
        # The game is known before the question is translated: the room may name
        # it, or the question itself does ("الدن رینگ" is Elden Ring). Its title
        # is written in English first, then handed to the translator as a masked
        # term, so it cannot be rewritten as another game on the way.
        prepared_question = apply_game_aliases(question)
        declared_game = collapse(req.game or "") or guess_game(prepared_question)
        question_en = await normalize_question(
            prepared_question, lang, self.router, game=declared_game
        )
        game = declared_game or guess_game(question_en)
        topic = collapse(req.topic or "") or guess_topic(question_en)
        if image:
            # The same words with another screen are another answer, so the
            # photo is part of the cache key.
            key_id = digest(game, topic, question_en, digest(image)[:24])
        else:
            key_id = digest(game, topic, question_en)
        lang_key = f"{lang}:{key_id}"
        prefix = self.settings.redis_prefix

        cached = self.cache.memory.get(lang_key) if req.use_cache else None
        if cached:
            return self._respond(
                cached,
                cached=True,
                tier="memory",
                started=started,
                lang=lang,
                question_en=question_en,
                include_sources=req.include_sources,
            )

        if req.use_cache:
            stored = await self.cache.get_json(prefix + "answer:" + lang_key)
            if stored:
                self.cache.memory.set(lang_key, stored)
                return self._respond(
                    stored,
                    cached=True,
                    tier="redis",
                    started=started,
                    lang=lang,
                    question_en=question_en,
                    include_sources=req.include_sources,
                )

        bundle: Optional[Dict[str, Any]] = None
        tier = "miss"
        if req.use_cache:
            bundle = await self.cache.get_json(prefix + "shared:" + key_id)
            if bundle:
                tier = "redis-shared"
        if bundle is None:
            bundle, leader = await self.singleflight.do(
                "shared:" + key_id,
                lambda: self._research(game, topic, question_en, key_id, research_deadline, image=image),
            )
            tier = "miss" if leader else "singleflight"

        remaining = deadline - time.perf_counter()
        try:
            answer = await asyncio.wait_for(
                self._localize(bundle, lang, key_id),
                timeout=max(4.0, min(remaining, 25.0)),
            )
        except asyncio.TimeoutError:
            log.warning("localization budget exhausted for %s; returning English", lang)
            answer = dict(bundle)
            answer["language"] = "en"
        # The user asked in a specific language: retry once if the bundle came
        # back in English instead of the requested language.
        if (
            lang != "en"
            and str(answer.get("language")) != lang
            and deadline - time.perf_counter() > 15.0
        ):
            log.warning("localization returned %s instead of %s; retrying", answer.get("language"), lang)
            remaining = deadline - time.perf_counter()
            try:
                answer = await asyncio.wait_for(
                    self._localize(bundle, lang, key_id, force=True),
                    timeout=max(4.0, min(remaining, 20.0)),
                )
            except asyncio.TimeoutError:
                log.warning("localization retry budget exhausted for %s", lang)
        # Always populate both tiers: a use_cache=false request bypasses reads,
        # but its result must still warm the cache for the following requests.
        await self.cache.set_json(
            prefix + "answer:" + lang_key,
            answer,
            ttl=self.settings.exact_cache_ttl,
        )
        self.cache.memory.set(lang_key, answer)
        return self._respond(
            answer,
            cached=tier != "miss",
            tier=tier,
            started=started,
            lang=lang,
            question_en=question_en,
            include_sources=req.include_sources,
        )

    # -- research ------------------------------------------------------
    async def _research(
        self,
        game: str,
        topic: str,
        question_en: str,
        key_id: str,
        deadline: Optional[float] = None,
        image: str = "",
    ) -> Dict[str, Any]:
        deadline = deadline or (time.perf_counter() + 40.0)
        if image:
            # The photo is what the player is looking at: the coach reads it
            # first and answers how to get past the part it shows. A text search
            # of the question alone names a different game, so when the photo
            # cannot be read the answer says so instead of guessing.
            structured = await self._photo_pass(image, question_en, deadline)
            if structured and structured.get("steps"):
                bundle = self._normalize_structured(structured, game, topic, [])
                await self.cache.set_json(
                    self.settings.redis_prefix + "shared:" + key_id,
                    bundle,
                    ttl=self.settings.shared_cache_ttl,
                )
                return bundle
            log.warning("the photo pass did not read the photo; answering honestly")
            structured = self._photo_unreadable_structured(game)
            bundle = self._normalize_structured(structured, game, topic, [])
            await self.cache.set_json(
                self.settings.redis_prefix + "shared:" + key_id,
                bundle,
                ttl=self.settings.shared_cache_ttl,
            )
            return bundle

        search = await self.search.run(game=game, topic=topic, question=question_en)
        sources = list(search.sources)

        if not search.context:
            # Nothing was retrieved: answer honestly and fast instead of asking a
            # model to fill the gap from memory.
            structured = self._fallback_structured(game, topic, "", [])
            bundle = self._normalize_structured(structured, game, topic, sources)
            await self.cache.set_json(
                self.settings.redis_prefix + "shared:" + key_id,
                bundle,
                ttl=self.settings.shared_cache_ttl,
            )
            return bundle

        context = search.context
        highlights = list(search.highlights)
        remaining = deadline - time.perf_counter()
        try:
            structured = await asyncio.wait_for(
                self.agent.reason(
                    game=game,
                    topic=topic,
                    question=question_en,
                    context=context,
                    sources=sources,
                ),
                timeout=max(5.0, min(remaining, self.settings.upstream_timeout + 2)),
            )
        except asyncio.TimeoutError:
            log.warning("agent pass exceeded the step budget; using what we have")
            structured = None

        if (not structured or not structured.get("steps")) and deadline - time.perf_counter() > 18.0:
            log.info("first pass incomplete; running a targeted follow-up DeepSearch")
            extra = " ".join(
                part for part in ((game or "").strip(), (topic or "").strip()) if part
            ) or question_en
            followup = await self.search.run(
                game=game,
                topic=topic,
                question=question_en,
                extra_query=f"{extra} latest patch step by step",
                exclude_urls={source.get("url", "") for source in sources},
                quick=True,
            )
            context = "\n\n".join(part for part in (search.context, followup.context) if part)
            merged_sources = self._merge_sources(sources, followup.sources)
            merged_highlights = list(search.highlights) + list(followup.highlights)
            remaining = deadline - time.perf_counter()
            try:
                structured = await asyncio.wait_for(
                    self.agent.reason(
                        game=game,
                        topic=topic,
                        question=question_en,
                        context=context,
                        sources=merged_sources,
                    ),
                    timeout=max(4.0, min(remaining, self.settings.upstream_timeout)),
                )
            except asyncio.TimeoutError:
                log.warning("follow-up agent pass timed out")
                structured = None
            sources = merged_sources
            highlights = merged_highlights

        # Whatever the model returned, an answer with no steps is built from the
        # research itself: the two placeholder lines are never shown.
        if not structured or not structured.get("steps"):
            structured = self._fallback_structured(game, topic, context, highlights)

        bundle = self._normalize_structured(structured, game, topic, sources)
        await self.cache.set_json(
            self.settings.redis_prefix + "shared:" + key_id,
            bundle,
            ttl=self.settings.shared_cache_ttl,
        )
        return bundle

    # -- shaping -------------------------------------------------------
    async def _photo_pass(
        self,
        image: str,
        question: str,
        deadline: float,
    ) -> Optional[Dict[str, Any]]:
        """The coach looks at the photo itself and answers from what it shows."""
        remaining = max(5.0, deadline - time.perf_counter())
        try:
            return await asyncio.wait_for(
                self.agent.reason_photo(image=image, question=question),
                timeout=min(remaining, 42.0),
            )
        except asyncio.TimeoutError:
            log.warning("the photo pass exceeded the step budget")
            from .diagnostics import record

            record("photo.timeout", "the photo pass exceeded the step budget")
            return None

    @staticmethod
    def _photo_unreadable_structured(game: str) -> Dict[str, Any]:
        """The honest answer when the photo itself could not be read."""
        return {
            "game": game,
            "topic": "photo answer",
            "summary": (
                "The photo arrived, but the image reader could not answer from it "
                "this time. Send the screenshot again and the coach will read the "
                "screen itself."
            ),
            "steps": [
                "Take a screenshot that shows the whole screen, including the HUD, the boss bar or the menu name.",
                "Send it again with a short note: the game, and the part you want to get past.",
                "If the screen is dark or a popup is open, show the gameplay screen itself.",
            ],
            "loadout_or_settings": [],
            "pro_tips": [],
        }

    @staticmethod
    def _select_sources(
        sources: List[dict],
        game: str,
        topic: str,
        used: Any = None,
    ) -> List[dict]:
        """The sources to show: the ones the coach used, never a junk redirect."""
        from urllib.parse import urlparse

        from .deep_search import clean_source_title, unwrap_redirect_url

        base = list(sources or [])[:8]

        def clean(source: dict) -> Optional[Dict[str, str]]:
            url = unwrap_redirect_url(str((source or {}).get("url") or ""))
            if not url.startswith("http"):
                return None
            host = (urlparse(url).netloc or "").lower().lstrip("www.")
            if host.endswith("bing.com") or host.endswith("google.com") or host.endswith("duckduckgo.com"):
                return None
            return {"title": clean_source_title(str((source or {}).get("title") or ""), url), "url": url}

        requested: List[dict] = []
        if isinstance(used, (list, tuple)):
            for item in used:
                try:
                    index = int(item)
                except (TypeError, ValueError):
                    continue
                if 1 <= index <= len(base):
                    cleaned = clean(base[index - 1])
                    if cleaned and all(cleaned["url"] != keep["url"] for keep in requested):
                        requested.append(cleaned)
        if requested:
            return requested[:8]

        tokens = {token for token in re.findall(r"[a-z0-9]{4,}", f"{game} {topic}".lower())}
        gaming_hints = (
            "fextralife", "wiki", "ign.com", "game8", "polygon", "pcgamer", "dexerto",
            "rockpapershotgun", "gamespot", "gamesradar", "eurogamer", "screenrant",
            "thegamer", "steamcommunity", "reddit.com", "youtube.com", "playvalorant",
            "callofduty", "fortnite", "epicgames", "minecraft", "prosettings",
            "tracker.gg", "op.gg", "codmunity", "wzstats", "liquipedia", "dotesports",
            "oneesports", "gamefaqs", "pushsquare", "nintendolife", "powerpyx",
            "steamdb", "cs2", "genshin", "prydwen", "hoyolab", "ludo.guide",
        )
        junk_hints = (
            "mayoclinic", "imdb.com", "gov.uk", "currys.co.uk", "nytimes.com",
            "usatoday.com", "whatsapp.com", "simplycodes", "brownells", "wikihow.com/Build-a-Computer",
        )
        scored: List[tuple] = []
        for index, source in enumerate(base):
            cleaned = clean(source)
            if not cleaned:
                continue
            haystack = f"{cleaned['url']} {cleaned['title']}".lower()
            score = 0
            if any(hint in cleaned["url"].lower() for hint in gaming_hints):
                score += 2
            if any(token in haystack for token in tokens):
                score += 3
            if any(hint in haystack for hint in junk_hints):
                score -= 2
            if score > 0:
                scored.append((score, index, cleaned))
        scored.sort(key=lambda item: (-item[0], item[1]))
        if not scored:
            # No clear winner: keep the first sources that are not redirects.
            return [clean(source) for source in base if clean(source)][:3]
        return [item[2] for item in scored][:8]

    def _normalize_structured(
        self,
        data: Dict[str, Any],
        game: str,
        topic: str,
        sources: List[dict],
    ) -> Dict[str, Any]:
        data = data or {}
        bundle: Dict[str, Any] = {
            "game": collapse(str(data.get("game") or game or "")),
            "topic": collapse(str(data.get("topic") or topic or "")),
            "summary": collapse(str(data.get("summary") or "")),
            "steps": as_string_list(data.get("steps"), limit=14),
            "loadout_or_settings": as_string_list(data.get("loadout_or_settings"), limit=14),
            "pro_tips": as_string_list(data.get("pro_tips"), limit=10),
            "sources": self._select_sources(sources, game, topic, data.get("used_sources")),
            "language": "en",
        }
        if not bundle["summary"]:
            summary_bits = bundle["steps"][:3] or bundle["loadout_or_settings"][:3]
            bundle["summary"] = (
                " ".join(summary_bits)
                if summary_bits
                else "Live research did not return a verified answer for this question."
            )
        if not bundle["steps"]:
            bundle["steps"] = [
                "Ask again in a moment for a fresh live answer.",
                "Add the exact boss, weapon or mission name if you can.",
            ]
        return bundle

    def _fallback_structured(
        self,
        game: str,
        topic: str,
        context: str,
        highlights: List[str],
    ) -> Dict[str, Any]:
        """A useful answer built from the research when the model gave no steps."""
        usable: List[str] = []
        for item in highlights or []:
            text = collapse(str(item or ""))
            if len(text) < 25 or text in usable:
                continue
            usable.append(text[:220])
            if len(usable) >= 8:
                break
        numeric = [item for item in usable if re.search(r"\d", item)][:5]
        if usable:
            subject = game or topic or "this question"
            return {
                "game": game,
                "topic": topic,
                "summary": (
                    f"These details come straight from the live guides found for {subject}; "
                    "nothing here is invented."
                ),
                "steps": usable[:6],
                "loadout_or_settings": numeric,
                "pro_tips": usable[6:8],
            }
        return {
            "game": game,
            "topic": topic,
            "summary": (
                "No live guide could be read for this question just now, so nothing is "
                "guessed here."
            ),
            "steps": [
                "Name the exact game, and the boss, weapon or mission you want help with.",
                "Ask again in a moment so the live guides can be read for it.",
            ],
            "loadout_or_settings": [],
            "pro_tips": [],
        }

    @staticmethod
    def _merge_sources(first: List[dict], second: List[dict]) -> List[dict]:
        merged: List[dict] = []
        seen = set()
        for source in list(first) + list(second):
            url = str(source.get("url", ""))
            if not url.startswith("http") or url in seen:
                continue
            seen.add(url)
            merged.append({"title": str(source.get("title", ""))[:200], "url": url})
        return merged[:8]

    # -- localization --------------------------------------------------
    async def _localize(
        self,
        bundle: Dict[str, Any],
        lang: str,
        key_id: str,
        force: bool = False,
    ) -> Dict[str, Any]:
        if lang == "en":
            result = dict(bundle)
            result["language"] = "en"
            return result

        if not force:
            cached = await self.cache.get_json(
                self.settings.redis_prefix + "answer:" + f"{lang}:{key_id}"
            )
            if cached:
                return cached

        attempts = 2 if force else 1
        localized: Dict[str, Any] = dict(bundle)
        for attempt in range(attempts):
            try:
                localized = await translate_bundle(bundle, lang, self.router)
                if str(localized.get("language")) == lang:
                    return localized
                log.warning(
                    "translation attempt %d returned %s instead of %s",
                    attempt + 1,
                    localized.get("language"),
                    lang,
                )
            except Exception as exc:  # noqa: BLE001
                log.warning("translation to %s failed (%s)", lang, exc)
                from .diagnostics import record

                record("translate.pipeline", exc)
        localized = dict(bundle)
        localized["language"] = "en"
        return localized

    # -- response ------------------------------------------------------
    def _respond(
        self,
        answer: Dict[str, Any],
        *,
        cached: bool,
        tier: str,
        started: float,
        lang: str,
        question_en: str,
        include_sources: bool,
    ) -> AskResponse:
        payload = dict(answer)
        if not include_sources:
            payload["sources"] = []
        model = GameAnswer(**payload)
        return AskResponse(
            ok=True,
            cached=cached,
            cache_tier=tier,
            elapsed_ms=int((time.perf_counter() - started) * 1000),
            answer_language=model.language or lang,
            query_english=question_en,
            markdown=render_markdown(model.model_dump()),
            structured=model,
            speech=speech_plan(
                model.model_dump(),
                question=question_en,
                game=model.game,
                language=model.language or lang,
            ),
        )
